import type { OnboardingAssessment, ValidationIssue } from '../types/assessment';
import { evaluateRisk } from './rulesEngine';

const SUBMIT_REQUIRED: (keyof OnboardingAssessment)[] = [
  'client_name',
  'branch',
  'onboarding_date',
  'client_type',
  'country_of_tax_residence',
  'relationship_manager',
  'id_verification_date',
];

export function detectIssues(assessment: OnboardingAssessment): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const evaluation = evaluateRisk(assessment);
  const computed = evaluation.tier;

  if (assessment.status === 'DRAFT') {
    issues.push({
      type: 'INCOMPLETE_DRAFT',
      message: 'Assessment is still in draft',
      severity: 'warning',
    });
  }

  if (assessment.source === 'csv' || assessment.status === 'SUBMITTED') {
    for (const field of SUBMIT_REQUIRED) {
      const val = assessment[field];
      if (val === null || val === undefined || val === '') {
        issues.push({
          type: 'MISSING_FIELD',
          field: String(field),
          message: `Missing required field: ${field}`,
          severity: 'error',
        });
      }
    }
    if (assessment.annual_income === undefined || Number.isNaN(assessment.annual_income)) {
      issues.push({
        type: 'MISSING_FIELD',
        field: 'annual_income',
        message: 'Missing required field: annual_income',
        severity: 'error',
      });
    }
  }

  if (assessment.source === 'csv' && assessment.risk_classification !== computed) {
    issues.push({
      type: 'CLASSIFICATION_MISMATCH',
      message: `Stored ${assessment.risk_classification} but computed ${computed}`,
      severity: 'error',
    });
  }

  if (computed === 'HIGH' && assessment.kyc_status === 'APPROVED') {
    issues.push({
      type: 'HIGH_APPROVED',
      message: 'HIGH risk cannot have APPROVED KYC status',
      severity: 'error',
    });
  }

  if (assessment.documentation_complete === false && assessment.status === 'SUBMITTED') {
    issues.push({
      type: 'MISSING_DOCUMENTATION',
      message: 'Documentation is not complete',
      severity: 'warning',
    });
  }

  return issues;
}

export function enrichAssessment(assessment: OnboardingAssessment): OnboardingAssessment {
  const evaluation = evaluateRisk(assessment);
  const computed_risk = evaluation.tier;
  const classification_mismatch =
    assessment.source === 'csv' && assessment.risk_classification !== computed_risk;
  return {
    ...assessment,
    computed_risk,
    classification_mismatch,
    validation_issues: detectIssues({ ...assessment, computed_risk }),
  };
}
