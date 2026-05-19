import { describe, expect, it } from 'vitest';
import { evaluateRisk } from './rulesEngine';

describe('rulesEngine', () => {
  it('HIGH for PEP', () => {
    const r = evaluateRisk({ pep_status: true });
    expect(r.tier).toBe('HIGH');
    expect(r.triggers.some((t) => t.ruleId === 'HIGH-PEP')).toBe(true);
  });

  it('HIGH for Russia', () => {
    const r = evaluateRisk({ country_of_tax_residence: 'Russia' });
    expect(r.tier).toBe('HIGH');
  });

  it('MEDIUM for ENTITY', () => {
    const r = evaluateRisk({ client_type: 'ENTITY', country_of_tax_residence: 'UK' });
    expect(r.tier).toBe('MEDIUM');
  });

  it('MEDIUM for income > 500k and Gift', () => {
    const r = evaluateRisk({
      annual_income: 600000,
      source_of_funds: 'Gift',
      country_of_tax_residence: 'France',
      client_type: 'INDIVIDUAL',
    });
    expect(r.tier).toBe('MEDIUM');
  });

  it('does not trigger MED-INCOME-SOF at exactly 500000', () => {
    const r = evaluateRisk({
      annual_income: 500000,
      source_of_funds: 'Gift',
      country_of_tax_residence: 'France',
      client_type: 'INDIVIDUAL',
    });
    expect(r.tier).toBe('LOW');
  });

  it('HIGH beats MEDIUM', () => {
    const r = evaluateRisk({
      client_type: 'ENTITY',
      pep_status: true,
      country_of_tax_residence: 'Germany',
    });
    expect(r.tier).toBe('HIGH');
  });

  it('LOW when no triggers', () => {
    const r = evaluateRisk({
      client_type: 'INDIVIDUAL',
      country_of_tax_residence: 'Netherlands',
      annual_income: 100000,
      source_of_funds: 'Employment',
    });
    expect(r.tier).toBe('LOW');
    expect(r.triggers).toHaveLength(0);
  });

  it('coerces empty pep to false', () => {
    const r = evaluateRisk({ pep_status: '', country_of_tax_residence: 'Netherlands' });
    expect(r.tier).toBe('LOW');
  });
});
