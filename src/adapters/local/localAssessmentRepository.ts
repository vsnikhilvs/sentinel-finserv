import { buildAuditEvent } from '../../domain/audit/buildAuditEvent';
import { buildFieldDiff } from '../../domain/audit/buildFieldDiff';
import { coerceAssessmentBooleans } from '../../domain/coerceBoolean';
import { enrichAssessment } from '../../domain/detectIssues';
import { applyKycPolicy } from '../../domain/kycPolicy';
import { evaluateRisk } from '../../domain/rulesEngine';
import { validateDraft, validateSubmit } from '../../domain/validation';
import type { AssessmentRepository } from '../../ports/AssessmentRepository';
import type { AuditRepository } from '../../ports/AuditRepository';
import type { SessionProvider } from '../../ports/SessionProvider';
import { VersionConflictError } from '../../types/api';
import type {
  AssessmentInput,
  ClientType,
  KycStatus,
  ListFilters,
  OnboardingAssessment,
  SourceOfFunds,
} from '../../types/assessment';
import { loadCsvSeed } from './csvSeedLoader';
import { STORAGE_KEYS } from './storageKeys';

let csvCache: OnboardingAssessment[] | null = null;

function readLocal(): OnboardingAssessment[] {
  const raw = localStorage.getItem(STORAGE_KEYS.assessments);
  return raw ? (JSON.parse(raw) as OnboardingAssessment[]) : [];
}

function writeLocal(assessments: OnboardingAssessment[]) {
  localStorage.setItem(STORAGE_KEYS.assessments, JSON.stringify(assessments));
}

function nextClientId(all: OnboardingAssessment[]): string {
  let max = 0;
  for (const a of all) {
    const m = /^CLT-(\d+)$/.exec(a.client_id);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `CLT-${String(max + 1).padStart(3, '0')}`;
}

function applyFilters(data: OnboardingAssessment[], filters?: ListFilters): OnboardingAssessment[] {
  let result = [...data];
  if (filters?.branch && filters.branch !== 'ALL') {
    result = result.filter((a) => a.branch === filters.branch);
  }
  if (filters?.risk && filters.risk !== 'ALL') {
    result = result.filter((a) => (a.computed_risk ?? a.risk_classification) === filters.risk);
  }
  if (filters?.status && filters.status !== 'ALL') {
    result = result.filter((a) => a.status === filters.status);
  }
  if (filters?.issuesOnly) {
    result = result.filter((a) => (a.validation_issues ?? []).some((i) => i.severity === 'error'));
  }
  if (filters?.search?.trim()) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter(
      (a) =>
        a.client_name.toLowerCase().includes(q) ||
        a.client_id.toLowerCase().includes(q),
    );
  }
  return result;
}

function mergeAssessments(csv: OnboardingAssessment[], local: OnboardingAssessment[]): OnboardingAssessment[] {
  const byId = new Map<string, OnboardingAssessment>();
  for (const row of csv) byId.set(row.id, row);
  for (const row of local) byId.set(row.id, row);
  return Array.from(byId.values());
}

function toAssessmentPayload(
  base: OnboardingAssessment,
  patch: AssessmentInput,
  session: { userId: string; displayName: string; branch: string },
): OnboardingAssessment {
  const coerced = coerceAssessmentBooleans({ ...base, ...patch } as Record<string, unknown>);
  const merged: OnboardingAssessment = {
    ...base,
    ...coerced,
    branch: session.branch,
    relationship_manager: session.displayName,
    annual_income: Number(coerced.annual_income ?? base.annual_income ?? 0),
    client_type: (coerced.client_type ?? base.client_type ?? 'INDIVIDUAL') as ClientType,
    source_of_funds: (coerced.source_of_funds ?? base.source_of_funds ?? 'Employment') as SourceOfFunds,
    kyc_status: (coerced.kyc_status ?? base.kyc_status ?? 'PENDING') as KycStatus,
    onboarding_date: String(coerced.onboarding_date ?? base.onboarding_date ?? new Date().toISOString().slice(0, 10)),
    id_verification_date:
      coerced.id_verification_date !== undefined
        ? (coerced.id_verification_date as string | null)
        : base.id_verification_date,
  };
  const evaluation = evaluateRisk(merged);
  const kyc_status = applyKycPolicy(evaluation.tier, merged.kyc_status);
  return enrichAssessment({
    ...merged,
    risk_classification: evaluation.tier,
    kyc_status,
    computed_risk: evaluation.tier,
  });
}

export function createLocalAssessmentRepository(
  sessionProvider: SessionProvider,
  auditRepo: AuditRepository,
): AssessmentRepository {
  return {
    async initialize() {
      if (!csvCache) csvCache = await loadCsvSeed();
    },

    async list(filters) {
      await this.initialize();
      const merged = mergeAssessments(csvCache ?? [], readLocal()).map(enrichAssessment);
      const data = applyFilters(merged, filters);
      return {
        data,
        meta: { total: data.length, filtersApplied: filters as Record<string, string> },
      };
    },

    async getById(id) {
      const { data } = await this.list();
      return data.find((a) => a.id === id) ?? null;
    },

    async evaluate(input) {
      return evaluateRisk(input);
    },

    async createDraft(input) {
      const session = await sessionProvider.getSession();
      const draftCheck = validateDraft({ client_name: input.client_name ?? '' });
      if (!draftCheck.success) {
        throw new Error(draftCheck.error.errors[0]?.message ?? 'Invalid draft');
      }
      const now = new Date().toISOString();
      const all = mergeAssessments(csvCache ?? [], readLocal());
      const client_id = nextClientId(all);
      const base: OnboardingAssessment = {
        id: crypto.randomUUID(),
        client_id,
        status: 'DRAFT',
        version: 1,
        branch: session.branch,
        onboarding_date: new Date().toISOString().slice(0, 10),
        client_name: input.client_name?.trim() ?? '',
        client_type: 'INDIVIDUAL',
        country_of_tax_residence: '',
        annual_income: 0,
        source_of_funds: 'Employment',
        pep_status: false,
        sanctions_screening_match: false,
        adverse_media_flag: false,
        risk_classification: 'LOW',
        kyc_status: 'PENDING',
        id_verification_date: null,
        relationship_manager: session.displayName,
        documentation_complete: false,
        source: 'local',
        editable: true,
        created_at: now,
        updated_at: now,
        created_by: session.userId,
      };
      const assessment = toAssessmentPayload(base, input, session);
      const local = readLocal();
      local.push(assessment);
      writeLocal(local);
      const evaluation = evaluateRisk(assessment);
      const auditEvent = await auditRepo.record(
        buildAuditEvent({
          id: crypto.randomUUID(),
          client_id: assessment.client_id,
          actor: { userId: session.userId, displayName: session.displayName, branch: session.branch },
          action: 'ASSESSMENT_CREATED',
          snapshot: assessment,
          evaluation,
          newStatus: 'DRAFT',
        }),
      );
      return { assessment, evaluation, auditEvent, version: assessment.version };
    },

    async update(id, patch, expectedVersion) {
      const session = await sessionProvider.getSession();
      const local = readLocal();
      const idx = local.findIndex((a) => a.id === id);
      if (idx < 0) throw new Error('Assessment not found');
      const existing = local[idx];
      if (existing.editable === false) throw new Error('Assessment is read-only');
      if (existing.version !== expectedVersion) {
        throw new VersionConflictError(expectedVersion, existing.version);
      }
      const previous = { ...existing };
      const updated = toAssessmentPayload(existing, patch, session);
      updated.version = existing.version + 1;
      updated.updated_at = new Date().toISOString();
      local[idx] = updated;
      writeLocal(local);
      const evaluation = evaluateRisk(updated);
      const changes = buildFieldDiff(previous as unknown as Record<string, unknown>, updated as unknown as Record<string, unknown>);
      const auditEvent = await auditRepo.record(
        buildAuditEvent({
          id: crypto.randomUUID(),
          client_id: updated.client_id,
          actor: { userId: session.userId, displayName: session.displayName, branch: session.branch },
          action: existing.status === 'DRAFT' ? 'DRAFT_SAVED' : 'ASSESSMENT_UPDATED',
          changes,
          snapshot: updated,
          evaluation,
          previousStatus: previous.status,
          newStatus: updated.status,
        }),
      );
      return { assessment: updated, evaluation, auditEvent, version: updated.version };
    },

    async submit(id, expectedVersion) {
      const session = await sessionProvider.getSession();
      const local = readLocal();
      const idx = local.findIndex((a) => a.id === id);
      if (idx < 0) throw new Error('Assessment not found');
      const existing = local[idx];
      if (existing.version !== expectedVersion) {
        throw new VersionConflictError(expectedVersion, existing.version);
      }
      const prepared = toAssessmentPayload(existing, {}, session);
      const submitCheck = validateSubmit({
        client_name: prepared.client_name,
        branch: prepared.branch,
        onboarding_date: prepared.onboarding_date,
        client_type: prepared.client_type,
        country_of_tax_residence: prepared.country_of_tax_residence,
        annual_income: prepared.annual_income,
        source_of_funds: prepared.source_of_funds,
        pep_status: prepared.pep_status,
        sanctions_screening_match: prepared.sanctions_screening_match,
        adverse_media_flag: prepared.adverse_media_flag,
        relationship_manager: prepared.relationship_manager,
        documentation_complete: prepared.documentation_complete,
        id_verification_date: prepared.id_verification_date ?? '',
        kyc_status: prepared.kyc_status,
      });
      if (!submitCheck.success) {
        throw new Error(submitCheck.error.errors.map((e) => e.message).join('; '));
      }
      const now = new Date().toISOString();
      const evaluation = evaluateRisk(prepared);
      const updated = enrichAssessment({
        ...prepared,
        status: 'SUBMITTED',
        version: existing.version + 1,
        submitted_at: now,
        submitted_by: session.userId,
        updated_at: now,
        risk_classification: evaluation.tier,
        kyc_status: applyKycPolicy(evaluation.tier, prepared.kyc_status),
      });
      local[idx] = updated;
      writeLocal(local);
      const auditEvent = await auditRepo.record(
        buildAuditEvent({
          id: crypto.randomUUID(),
          client_id: updated.client_id,
          actor: { userId: session.userId, displayName: session.displayName, branch: session.branch },
          action: 'ASSESSMENT_SUBMITTED',
          snapshot: updated,
          evaluation,
          previousStatus: existing.status,
          newStatus: 'SUBMITTED',
        }),
      );
      return { assessment: updated, evaluation, auditEvent, version: updated.version };
    },
  };
}
