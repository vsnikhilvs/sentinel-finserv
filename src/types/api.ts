import type { OnboardingAssessment, RiskEvaluation } from './assessment';
import type { AuditEvent } from './audit';

export interface ListAssessmentsResult {
  data: OnboardingAssessment[];
  meta: { total: number; filtersApplied?: Record<string, string> };
}

export interface SaveAssessmentResult {
  assessment: OnboardingAssessment;
  evaluation: RiskEvaluation;
  auditEvent: AuditEvent;
  version: number;
}

export class VersionConflictError extends Error {
  readonly code = 'VERSION_CONFLICT' as const;
  constructor(
    public expectedVersion: number,
    public actualVersion: number,
  ) {
    super(`Version conflict: expected ${expectedVersion}, actual ${actualVersion}`);
    this.name = 'VersionConflictError';
  }
}

export interface UserSession {
  userId: string;
  displayName: string;
  branch: import('./assessment').Branch;
  role: 'RM' | 'COMPLIANCE' | 'AUDITOR';
}
