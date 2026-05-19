import type { FieldChange } from '../../types/audit';

const TRACKED_FIELDS = [
  'client_name',
  'client_type',
  'country_of_tax_residence',
  'annual_income',
  'source_of_funds',
  'pep_status',
  'sanctions_screening_match',
  'adverse_media_flag',
  'onboarding_date',
  'id_verification_date',
  'kyc_status',
  'documentation_complete',
  'risk_classification',
  'kyc_status',
  'status',
] as const;

function serialize(v: unknown): string {
  return JSON.stringify(v ?? null);
}

export function buildFieldDiff(
  previous: Record<string, unknown>,
  current: Record<string, unknown>,
): FieldChange[] {
  const changes: FieldChange[] = [];
  const keys = new Set([...TRACKED_FIELDS, ...Object.keys(previous), ...Object.keys(current)]);

  for (const field of keys) {
    const prev = previous[field];
    const next = current[field];
    if (serialize(prev) !== serialize(next)) {
      changes.push({ field, previousValue: prev, newValue: next });
    }
  }
  return changes;
}
