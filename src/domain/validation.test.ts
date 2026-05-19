import { describe, expect, it } from 'vitest';
import {
  buildSubmitPayload,
  getDraftFieldErrors,
  getSubmitFieldErrors,
  validateDraft,
  validateSubmit,
} from './validation';
import type { AssessmentInput } from '../types/assessment';
import type { UserSession } from '../types/api';

const session: UserSession = {
  userId: 'u1',
  displayName: 'R. Patel',
  branch: 'Mayfair',
  role: 'RM',
};

const validForm: AssessmentInput = {
  client_name: 'Test User',
  client_type: 'INDIVIDUAL',
  country_of_tax_residence: 'United Kingdom',
  annual_income: 50000,
  source_of_funds: 'Employment',
  pep_status: false,
  sanctions_screening_match: false,
  adverse_media_flag: false,
  onboarding_date: '2024-06-01',
  id_verification_date: '2024-05-01',
  kyc_status: 'PENDING',
  documentation_complete: true,
};

describe('validation', () => {
  it('draft requires client_name', () => {
    expect(validateDraft({ client_name: 'A' }).success).toBe(false);
    expect(validateDraft({ client_name: 'Ab' }).success).toBe(true);
    expect(validateDraft({ client_name: 'a'.repeat(51) }).success).toBe(false);
    expect(validateDraft({ client_name: 'a'.repeat(50) }).success).toBe(true);
  });

  it('submit requires all fields', () => {
    const ok = validateSubmit(buildSubmitPayload(validForm, session));
    expect(ok.success).toBe(true);
  });

  it('getSubmitFieldErrors maps missing id verification date', () => {
    const errors = getSubmitFieldErrors({ ...validForm, id_verification_date: '' }, session);
    expect(errors.id_verification_date).toBeTruthy();
  });

  it('getSubmitFieldErrors maps short client name', () => {
    const errors = getSubmitFieldErrors({ ...validForm, client_name: 'A' }, session);
    expect(errors.client_name).toMatch(/at least 2/i);
  });

  it('getDraftFieldErrors maps client name', () => {
    expect(getDraftFieldErrors({ client_name: 'A' }).client_name).toBeTruthy();
    expect(getDraftFieldErrors({ client_name: 'Ab' }).client_name).toBeUndefined();
  });
});
