import { describe, expect, it } from 'vitest';
import { coerceBoolean } from './coerceBoolean';

describe('coerceBoolean', () => {
  it('returns true for boolean true', () => {
    expect(coerceBoolean(true)).toBe(true);
  });

  it('returns true for string TRUE variants', () => {
    expect(coerceBoolean('TRUE')).toBe(true);
    expect(coerceBoolean('true')).toBe(true);
  });

  it('returns false for everything else', () => {
    expect(coerceBoolean(false)).toBe(false);
    expect(coerceBoolean('FALSE')).toBe(false);
    expect(coerceBoolean('')).toBe(false);
    expect(coerceBoolean(null)).toBe(false);
    expect(coerceBoolean(undefined)).toBe(false);
    expect(coerceBoolean('yes')).toBe(false);
    expect(coerceBoolean(1)).toBe(false);
  });
});
