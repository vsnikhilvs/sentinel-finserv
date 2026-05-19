import { config } from '../config/env';
import type { AssessmentInput, RiskEvaluation, RiskTier, RuleTrigger } from '../types/assessment';
import { coerceAssessmentBooleans, coerceBoolean } from './coerceBoolean';

const HIGH_JURISDICTIONS = ['Russia', 'Belarus', 'Venezuela'];
const MEDIUM_JURISDICTIONS = ['Brazil', 'Turkey', 'South Africa', 'Mexico', 'UAE', 'China'];
const MEDIUM_SOF = ['Inheritance', 'Gift', 'Other'] as const;

export interface EvaluatableInput {
  client_type?: string;
  country_of_tax_residence?: string;
  annual_income?: number;
  source_of_funds?: string;
  pep_status?: unknown;
  sanctions_screening_match?: unknown;
  adverse_media_flag?: unknown;
}

export function evaluateRisk(
  raw: EvaluatableInput,
  ruleVersionId: string = config.ruleVersionId,
): RiskEvaluation {
  const input = coerceAssessmentBooleans(raw as Record<string, unknown>);
  const triggers: RuleTrigger[] = [];

  if (coerceBoolean(input.pep_status)) {
    triggers.push({
      ruleId: 'HIGH-PEP',
      tier: 'HIGH',
      description: 'Politically Exposed Person (PEP)',
      field: 'pep_status',
      condition: '= TRUE',
    });
  }
  if (coerceBoolean(input.sanctions_screening_match)) {
    triggers.push({
      ruleId: 'HIGH-SANCTIONS',
      tier: 'HIGH',
      description: 'Sanctions screening match',
      field: 'sanctions_screening_match',
      condition: '= TRUE',
    });
  }
  if (coerceBoolean(input.adverse_media_flag)) {
    triggers.push({
      ruleId: 'HIGH-ADVERSE-MEDIA',
      tier: 'HIGH',
      description: 'Adverse media flag',
      field: 'adverse_media_flag',
      condition: '= TRUE',
    });
  }
  const country = String(input.country_of_tax_residence ?? '').trim();
  if (HIGH_JURISDICTIONS.includes(country)) {
    triggers.push({
      ruleId: 'HIGH-JURISDICTION',
      tier: 'HIGH',
      description: `High-risk jurisdiction: ${country}`,
      field: 'country_of_tax_residence',
      condition: `in ${HIGH_JURISDICTIONS.join(', ')}`,
    });
  }

  const highTriggers = triggers.filter((t) => t.tier === 'HIGH');
  if (highTriggers.length > 0) {
    return { tier: 'HIGH', triggers: highTriggers, ruleVersionId };
  }

  const mediumTriggers: RuleTrigger[] = [];
  if (input.client_type === 'ENTITY') {
    mediumTriggers.push({
      ruleId: 'MED-ENTITY',
      tier: 'MEDIUM',
      description: 'Client type is ENTITY',
      field: 'client_type',
      condition: '= ENTITY',
    });
  }
  if (MEDIUM_JURISDICTIONS.includes(country)) {
    mediumTriggers.push({
      ruleId: 'MED-JURISDICTION',
      tier: 'MEDIUM',
      description: `Medium-risk jurisdiction: ${country}`,
      field: 'country_of_tax_residence',
      condition: `in ${MEDIUM_JURISDICTIONS.join(', ')}`,
    });
  }
  const income = Number(input.annual_income ?? 0);
  const sof = input.source_of_funds ?? '';
  if (income > 500_000 && MEDIUM_SOF.includes(sof as (typeof MEDIUM_SOF)[number])) {
    mediumTriggers.push({
      ruleId: 'MED-INCOME-SOF',
      tier: 'MEDIUM',
      description: `Income > £500,000 with source: ${sof}`,
      field: 'annual_income',
      condition: '> 500,000 AND source in Inheritance, Gift, Other',
    });
  }

  if (mediumTriggers.length > 0) {
    return { tier: 'MEDIUM', triggers: mediumTriggers, ruleVersionId };
  }

  return { tier: 'LOW', triggers: [], ruleVersionId };
}

export function evaluateAssessmentInput(input: AssessmentInput): RiskEvaluation {
  return evaluateRisk(input);
}

export function tierLabel(tier: RiskTier): string {
  return tier;
}
