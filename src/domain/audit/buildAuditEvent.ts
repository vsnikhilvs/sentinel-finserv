import type { AuditAction, AuditActor, AuditEvent, FieldChange } from '../../types/audit';
import type { OnboardingAssessment, RiskEvaluation } from '../../types/assessment';

export function buildAuditEvent(params: {
  id: string;
  client_id: string;
  actor: AuditActor;
  action: AuditAction;
  changes?: FieldChange[];
  snapshot?: Partial<OnboardingAssessment>;
  evaluation?: RiskEvaluation;
  previousStatus?: OnboardingAssessment['status'];
  newStatus?: OnboardingAssessment['status'];
  timestamp?: string;
}): AuditEvent {
  return {
    id: params.id,
    timestamp: params.timestamp ?? new Date().toISOString(),
    client_id: params.client_id,
    actor: params.actor,
    action: params.action,
    changes: params.changes,
    snapshot: params.snapshot,
    metadata: {
      computed_risk: params.evaluation?.tier,
      rule_triggers: params.evaluation?.triggers,
      ruleVersionId: params.evaluation?.ruleVersionId,
      previous_status: params.previousStatus,
      new_status: params.newStatus,
    },
  };
}
