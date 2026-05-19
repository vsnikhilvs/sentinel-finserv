import { z } from 'zod';
import type { FieldErrors, Resolver } from 'react-hook-form';
import { coerceAssessmentBooleans } from './coerceBoolean';
import { BRANCHES, SOURCE_OF_FUNDS, type AssessmentInput } from '../types/assessment';
import type { UserSession } from '../types/api';

const clientNameSchema = z
  .string()
  .trim()
  .min(2, 'Client name must be at least 2 characters')
  .max(50, 'Client name must be at most 50 characters');

export const draftSchema = z.object({
  client_name: clientNameSchema,
});

export const submitSchema = z
  .object({
    client_name: clientNameSchema,
    branch: z.enum(BRANCHES as [string, ...string[]], { message: 'Branch is required' }),
    onboarding_date: z.string().min(1, 'Onboarding date is required'),
    client_type: z.enum(['INDIVIDUAL', 'ENTITY'], { message: 'Client type is required' }),
    country_of_tax_residence: z.string().trim().min(1, 'Country of tax residence is required'),
    annual_income: z.number({ message: 'Annual income is required' }).min(0, 'Annual income must be 0 or greater'),
    source_of_funds: z.enum(SOURCE_OF_FUNDS, { message: 'Source of funds is required' }),
    pep_status: z.boolean(),
    sanctions_screening_match: z.boolean(),
    adverse_media_flag: z.boolean(),
    relationship_manager: z.string().trim().min(1, 'Relationship manager is required'),
    documentation_complete: z.boolean(),
    id_verification_date: z.string().min(1, 'ID verification date is required'),
    kyc_status: z.enum(['APPROVED', 'PENDING', 'REJECTED', 'ENHANCED_DUE_DILIGENCE'], {
      message: 'KYC status is required',
    }),
  })
  .superRefine((data, ctx) => {
    if (data.onboarding_date && isFutureDate(data.onboarding_date)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Onboarding date cannot be in the future',
        path: ['onboarding_date'],
      });
    }
    if (data.id_verification_date && isFutureDate(data.id_verification_date)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'ID verification date cannot be in the future',
        path: ['id_verification_date'],
      });
    }
  });

export type SubmitPayload = z.infer<typeof submitSchema>;

export type SubmitFormField = keyof SubmitPayload;

export function validateDraft(data: unknown) {
  return draftSchema.safeParse(data);
}

export function validateSubmit(data: unknown) {
  return submitSchema.safeParse(data);
}

export function isFutureDate(dateStr: string): boolean {
  const d = new Date(dateStr);
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return d > today;
}

export function buildSubmitPayload(form: AssessmentInput, session: UserSession | null): unknown {
  return coerceAssessmentBooleans({
    client_name: form.client_name ?? '',
    branch: session?.branch,
    onboarding_date: form.onboarding_date ?? '',
    client_type: form.client_type,
    country_of_tax_residence: form.country_of_tax_residence ?? '',
    annual_income: Number(form.annual_income ?? 0),
    source_of_funds: form.source_of_funds,
    pep_status: form.pep_status,
    sanctions_screening_match: form.sanctions_screening_match,
    adverse_media_flag: form.adverse_media_flag,
    relationship_manager: session?.displayName ?? '',
    documentation_complete: form.documentation_complete,
    id_verification_date: form.id_verification_date ?? '',
    kyc_status: form.kyc_status,
  });
}

export function mapZodErrorsToFields(error: z.ZodError): Partial<Record<SubmitFormField, string>> {
  const fields: Partial<Record<SubmitFormField, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && !(key in fields)) {
      fields[key as SubmitFormField] = issue.message;
    }
  }
  return fields;
}

export function getSubmitFieldErrors(
  form: AssessmentInput,
  session: UserSession | null,
): Partial<Record<SubmitFormField, string>> {
  const result = validateSubmit(buildSubmitPayload(form, session));
  if (result.success) return {};
  return mapZodErrorsToFields(result.error);
}

export function getDraftFieldErrors(form: AssessmentInput): Partial<Record<'client_name', string>> {
  const result = validateDraft({ client_name: form.client_name ?? '' });
  if (result.success) return {};
  return { client_name: result.error.issues[0]?.message ?? 'Client name is required' };
}

const SESSION_SUBMIT_FIELDS = new Set(['branch', 'relationship_manager']);

export function createAssessmentSubmitResolver(
  session: UserSession | null,
): Resolver<AssessmentInput> {
  return async (values) => {
    const result = validateSubmit(buildSubmitPayload(values, session));
    if (result.success) {
      return { values, errors: {} };
    }

    const errors: FieldErrors<AssessmentInput> = {};
    let sessionMessage: string | undefined;

    for (const issue of result.error.issues) {
      const key = issue.path[0];
      if (typeof key !== 'string') continue;

      if (SESSION_SUBMIT_FIELDS.has(key)) {
        sessionMessage ??= issue.message;
        continue;
      }

      if (!(key in errors)) {
        errors[key as keyof AssessmentInput] = {
          type: issue.code,
          message: issue.message,
        };
      }
    }

    if (sessionMessage) {
      errors.root = {
        session: { type: 'custom', message: sessionMessage },
      };
    }

    return { values: {}, errors };
  };
}
