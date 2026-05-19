import { describe, expect, it } from 'vitest';
import type { OnboardingAssessment } from '../types/assessment';
import { detectIssues, enrichAssessment } from './detectIssues';

const base: OnboardingAssessment = {
  id: '1',
  client_id: 'CLT-099',
  status: 'SUBMITTED',
  version: 1,
  branch: 'Mayfair',
  onboarding_date: '2024-01-01',
  client_name: 'Test',
  client_type: 'INDIVIDUAL',
  country_of_tax_residence: 'Netherlands',
  annual_income: 100000,
  source_of_funds: 'Employment',
  pep_status: true,
  sanctions_screening_match: false,
  adverse_media_flag: false,
  risk_classification: 'LOW',
  kyc_status: 'APPROVED',
  id_verification_date: '2024-01-01',
  relationship_manager: 'R. Patel',
  documentation_complete: true,
  source: 'csv',
  editable: false,
  created_at: '2024-01-01',
  updated_at: '2024-01-01',
  created_by: 'x',
};

describe('detectIssues', () => {
  it('flags classification mismatch on csv', () => {
    const issues = detectIssues({ ...base, computed_risk: 'HIGH' });
    expect(issues.some((i) => i.type === 'CLASSIFICATION_MISMATCH')).toBe(true);
  });

  it('flags HIGH_APPROVED', () => {
    const issues = detectIssues({
      ...base,
      source: 'local',
      risk_classification: 'HIGH',
      computed_risk: 'HIGH',
    });
    expect(issues.some((i) => i.type === 'HIGH_APPROVED')).toBe(true);
  });

  it('enrichAssessment sets computed_risk', () => {
    const enriched = enrichAssessment(base);
    expect(enriched.computed_risk).toBe('HIGH');
    expect(enriched.classification_mismatch).toBe(true);
  });
});
