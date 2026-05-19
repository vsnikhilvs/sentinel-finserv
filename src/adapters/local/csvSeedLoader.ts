import Papa from 'papaparse';
import { coerceBoolean } from '../../domain/coerceBoolean';
import { enrichAssessment } from '../../domain/detectIssues';
import type { ClientType, KycStatus, OnboardingAssessment, RiskTier, SourceOfFunds } from '../../types/assessment';

function newId(): string {
  return crypto.randomUUID();
}

function parseRow(row: Record<string, string>): OnboardingAssessment {
  const income = parseFloat(row.annual_income) || 0;
  const idVerification = row.id_verification_date?.trim() || null;
  const base: OnboardingAssessment = {
    id: newId(),
    client_id: row.client_id?.trim() ?? '',
    status: 'SUBMITTED',
    version: 1,
    branch: row.branch?.trim() ?? '',
    onboarding_date: row.onboarding_date?.trim() ?? '',
    client_name: row.client_name?.trim() ?? '',
    client_type: (row.client_type?.trim() ?? 'INDIVIDUAL') as ClientType,
    country_of_tax_residence: row.country_of_tax_residence?.trim() ?? '',
    annual_income: income,
    source_of_funds: (row.source_of_funds?.trim() ?? 'Other') as SourceOfFunds,
    pep_status: coerceBoolean(row.pep_status),
    sanctions_screening_match: coerceBoolean(row.sanctions_screening_match),
    adverse_media_flag: coerceBoolean(row.adverse_media_flag),
    risk_classification: (row.risk_classification?.trim() ?? 'LOW') as RiskTier,
    kyc_status: (row.kyc_status?.trim() ?? 'PENDING') as KycStatus,
    id_verification_date: idVerification,
    relationship_manager: row.relationship_manager?.trim() ?? '',
    documentation_complete: coerceBoolean(row.documentation_complete),
    source: 'csv',
    editable: false,
    created_at: row.onboarding_date ? `${row.onboarding_date}T12:00:00.000Z` : new Date().toISOString(),
    updated_at: row.onboarding_date ? `${row.onboarding_date}T12:00:00.000Z` : new Date().toISOString(),
    submitted_at: row.onboarding_date ? `${row.onboarding_date}T12:00:00.000Z` : undefined,
    created_by: 'legacy-import',
    submitted_by: 'legacy-import',
  };
  return enrichAssessment(base);
}

export async function loadCsvSeed(): Promise<OnboardingAssessment[]> {
  const response = await fetch('/client_onboarding.csv');
  const text = await response.text();
  const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true });
  return parsed.data.map(parseRow);
}
