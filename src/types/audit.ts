import type { AssessmentStatus, OnboardingAssessment, RuleTrigger, RiskTier } from './assessment';

export type AuditAction =
  | 'ASSESSMENT_CREATED'
  | 'DRAFT_SAVED'
  | 'ASSESSMENT_UPDATED'
  | 'ASSESSMENT_SUBMITTED';

export interface FieldChange {
  field: string;
  previousValue: unknown;
  newValue: unknown;
}

export interface AuditActor {
  userId: string;
  displayName: string;
  branch: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  client_id: string;
  actor: AuditActor;
  action: AuditAction;
  changes?: FieldChange[];
  snapshot?: Partial<OnboardingAssessment>;
  metadata?: {
    computed_risk?: RiskTier;
    rule_triggers?: RuleTrigger[];
    ruleVersionId?: string;
    previous_status?: AssessmentStatus;
    new_status?: AssessmentStatus;
  };
}

export interface AuditListFilters {
  clientId?: string;
  action?: AuditAction;
}
