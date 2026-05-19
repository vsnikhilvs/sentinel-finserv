import { describe, expect, it } from 'vitest';
import { applyKycPolicy } from './kycPolicy';

describe('kycPolicy', () => {
  it('HIGH forces EDD', () => {
    expect(applyKycPolicy('HIGH', 'APPROVED')).toBe('ENHANCED_DUE_DILIGENCE');
    expect(applyKycPolicy('HIGH', 'PENDING')).toBe('ENHANCED_DUE_DILIGENCE');
  });

  it('MEDIUM does not force EDD', () => {
    expect(applyKycPolicy('MEDIUM', 'PENDING')).toBe('PENDING');
  });

  it('downgrades EDD to PENDING when no longer HIGH', () => {
    expect(applyKycPolicy('LOW', 'ENHANCED_DUE_DILIGENCE')).toBe('PENDING');
  });
});
