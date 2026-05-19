export function coerceBoolean(value: unknown): boolean {
  if (value === true) return true;
  if (typeof value === 'string' && value.trim().toUpperCase() === 'TRUE') return true;
  return false;
}

export function coerceAssessmentBooleans<T extends Record<string, unknown>>(input: T): T {
  const keys = ['pep_status', 'sanctions_screening_match', 'adverse_media_flag', 'documentation_complete'] as const;
  const result = { ...input };
  for (const key of keys) {
    if (key in result) {
      (result as Record<string, unknown>)[key] = coerceBoolean(result[key]);
    }
  }
  return result;
}
