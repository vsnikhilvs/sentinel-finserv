import type { KycStatus, RiskTier } from '../types/assessment';

export function applyKycPolicy(tier: RiskTier, currentKyc: KycStatus): KycStatus {
  if (tier === 'HIGH') return 'ENHANCED_DUE_DILIGENCE';
  if (currentKyc === 'ENHANCED_DUE_DILIGENCE') {
    return 'PENDING';
  }
  return currentKyc;
}

export function isKycLockedForHigh(tier: RiskTier): boolean {
  return tier === 'HIGH';
}
