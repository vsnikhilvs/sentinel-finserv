import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { isKycLockedForHigh } from '../domain/kycPolicy';
import { evaluateRisk } from '../domain/rulesEngine';
import {
  createAssessmentSubmitResolver,
  getDraftFieldErrors,
} from '../domain/validation';
import { VersionConflictError } from '../types/api';
import {
  SOURCE_OF_FUNDS,
  type AssessmentInput,
  type KycStatus,
  type OnboardingAssessment,
} from '../types/assessment';
import { useAssessments } from '../hooks/useAssessments';
import { useSession } from '../hooks/useSession';
import { RiskBadge } from './RiskBadge';

const COUNTRIES = [
  'United Kingdom',
  'Netherlands',
  'Germany',
  'France',
  'Japan',
  'Australia',
  'UAE',
  'China',
  'Brazil',
  'Turkey',
  'South Africa',
  'Mexico',
  'Russia',
  'Belarus',
  'Venezuela',
  'Singapore',
  'Canada',
  'Spain',
  'Italy',
  'Switzerland',
];

const SAVE_LOADER_MS = 500;

function getDefaultFormValues(): AssessmentInput {
  return {
    client_name: '',
    client_type: 'INDIVIDUAL',
    country_of_tax_residence: 'United Kingdom',
    annual_income: 0,
    source_of_funds: 'Employment',
    pep_status: false,
    sanctions_screening_match: false,
    adverse_media_flag: false,
    onboarding_date: new Date().toISOString().slice(0, 10),
    id_verification_date: '',
    kyc_status: 'PENDING',
    documentation_complete: false,
  };
}

function assessmentToForm(a: OnboardingAssessment): AssessmentInput {
  return {
    client_name: a.client_name,
    client_type: a.client_type,
    country_of_tax_residence: a.country_of_tax_residence,
    annual_income: a.annual_income,
    source_of_funds: a.source_of_funds,
    pep_status: a.pep_status,
    sanctions_screening_match: a.sanctions_screening_match,
    adverse_media_flag: a.adverse_media_flag,
    onboarding_date: a.onboarding_date,
    id_verification_date: a.id_verification_date ?? '',
    kyc_status: a.kyc_status,
    documentation_complete: a.documentation_complete,
  };
}

function formSnapshot(form: AssessmentInput): string {
  return JSON.stringify({
    client_name: form.client_name ?? '',
    client_type: form.client_type ?? 'INDIVIDUAL',
    country_of_tax_residence: form.country_of_tax_residence ?? '',
    annual_income: Number(form.annual_income ?? 0),
    source_of_funds: form.source_of_funds ?? 'Employment',
    pep_status: !!form.pep_status,
    sanctions_screening_match: !!form.sanctions_screening_match,
    adverse_media_flag: !!form.adverse_media_flag,
    onboarding_date: form.onboarding_date ?? '',
    id_verification_date: form.id_verification_date ?? '',
    kyc_status: form.kyc_status ?? 'PENDING',
    documentation_complete: !!form.documentation_complete,
  });
}

async function waitMinMs(start: number, minMs: number) {
  const remaining = minMs - (Date.now() - start);
  if (remaining > 0) {
    await new Promise((resolve) => setTimeout(resolve, remaining));
  }
}

function scrollPageToTop() {
  const main = document.querySelector('main');
  if (main) {
    main.scrollTo({ top: 0, behavior: 'smooth' });
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

interface AssessmentFormProps {
  assessmentId?: string;
  onSaved: (id: string) => void;
  onDraftSaved?: (id: string) => void;
  onCancel: () => void;
}

export function AssessmentForm({ assessmentId, onSaved, onDraftSaved, onCancel }: AssessmentFormProps) {
  const { session } = useSession();
  const { createDraft, update, submit, getById } = useAssessments();
  const [loading, setLoading] = useState(!!assessmentId);
  const [savingAction, setSavingAction] = useState<'draft' | 'submit' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [record, setRecord] = useState<OnboardingAssessment | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState(() => formSnapshot(getDefaultFormValues()));

  const submitResolver = useMemo(() => createAssessmentSubmitResolver(session), [session]);

  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    getValues,
    setValue,
    setError: setFieldError,
    clearErrors,
    trigger,
    formState: { errors, isValid, isDirty },
  } = useForm<AssessmentInput>({
    defaultValues: getDefaultFormValues(),
    resolver: submitResolver,
    mode: 'onChange',
  });

  const formValues = watch();
  const saving = savingAction !== null;
  const isFormDirty = isDirty || formSnapshot(formValues) !== savedSnapshot;

  useEffect(() => {
    if (!assessmentId) return;
    void (async () => {
      setLoading(true);
      const a = await getById(assessmentId);
      if (a) {
        setRecord(a);
        const loaded = assessmentToForm(a);
        reset(loaded);
        setSavedSnapshot(formSnapshot(loaded));
      }
      setLoading(false);
    })();
  }, [assessmentId, getById, reset]);

  useEffect(() => {
    void trigger();
  }, [session, submitResolver, trigger]);

  const preview = evaluateRisk({
    ...formValues,
    client_type: formValues.client_type,
  });

  const kycLocked = isKycLockedForHigh(preview.tier);
  const sessionError = errors.root?.session?.message;

  useEffect(() => {
    if (kycLocked) {
      setValue('kyc_status', 'ENHANCED_DUE_DILIGENCE', { shouldValidate: true });
    }
  }, [kycLocked, setValue]);

  const handleSaveDraft = async () => {
    clearErrors();
    const draftErrors = getDraftFieldErrors(getValues());
    if (draftErrors.client_name) {
      setFieldError('client_name', { type: 'manual', message: draftErrors.client_name });
      scrollPageToTop();
      return;
    }

    const values = getValues();
    setSavingAction('draft');
    setError(null);
    const start = Date.now();
    try {
      if (record) {
        const result = await update(record.id, values, record.version);
        setRecord(result.assessment);
        setSavedSnapshot(formSnapshot(values));
        reset(values);
      } else {
        const result = await createDraft(values);
        setRecord(result.assessment);
        setSavedSnapshot(formSnapshot(values));
        reset(values);
        onDraftSaved?.(result.assessment.id);
      }
      await waitMinMs(start, SAVE_LOADER_MS);
      scrollPageToTop();
    } catch (e) {
      await waitMinMs(start, SAVE_LOADER_MS);
      if (e instanceof VersionConflictError) {
        setError('This record was updated elsewhere. Please refresh and try again.');
      } else {
        setError(e instanceof Error ? e.message : 'Save failed');
      }
    } finally {
      setSavingAction(null);
    }
  };

  const processSubmit = handleSubmit(
    async (values) => {
      if (!record) {
        setError('Save as draft first before submitting.');
        return;
      }
      setSavingAction('submit');
      setError(null);
      const start = Date.now();
      try {
        await update(record.id, values, record.version);
        const refreshed = await getById(record.id);
        if (!refreshed) throw new Error('Record not found');
        const result = await submit(refreshed.id, refreshed.version);
        await waitMinMs(start, SAVE_LOADER_MS);
        scrollPageToTop();
        onSaved(result.assessment.id);
      } catch (e) {
        await waitMinMs(start, SAVE_LOADER_MS);
        if (e instanceof VersionConflictError) {
          setError('Version conflict. Please refresh and try again.');
        } else {
          setError(e instanceof Error ? e.message : 'Submit failed');
        }
      } finally {
        setSavingAction(null);
      }
    },
    () => {
      scrollPageToTop();
    },
  );

  const handleCancel = () => {
    if (isFormDirty) {
      const confirmed = window.confirm(
        'You have unsaved changes. If you cancel, your data may be lost. Do you want to continue?',
      );
      if (!confirmed) return;
    }
    onCancel();
  };

  if (loading) return <p>Loading…</p>;

  const inputErrorClass = (field: keyof AssessmentInput) =>
    errors[field] ? 'border-halcyon-error focus:border-halcyon-error' : '';

  return (
    <>
      {savingAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-halcyon-text/20"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          <div className="flex items-center gap-3 rounded-lg bg-halcyon-card px-6 py-4 shadow-lg">
            <span
              className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-halcyon-primary/20 border-t-halcyon-primary"
              aria-hidden
            />
            <span className="text-sm font-medium text-halcyon-text">
              {savingAction === 'submit' ? 'Submitting…' : 'Saving draft…'}
            </span>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <h2 className="text-lg font-semibold">{record ? `Edit ${record.client_id}` : 'New assessment'}</h2>
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-halcyon-error">{error}</p>}

          <section className="rounded-lg bg-halcyon-card p-4 shadow-sm">
            <h3 className="mb-3 text-sm font-semibold text-halcyon-primary-light">Session (read-only)</h3>
            {sessionError && (
              <p className="mb-3 text-sm text-halcyon-error" role="alert">
                {sessionError}
              </p>
            )}
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Branch" value={session?.branch ?? '—'} readOnly />
              <Field label="Relationship manager" value={session?.displayName ?? '—'} readOnly />
            </div>
          </section>

          <section className="rounded-lg bg-halcyon-card p-4 shadow-sm space-y-3">
            <h3 className="text-sm font-semibold">Client</h3>
            <FormField label="Client name *" error={errors.client_name?.message} htmlFor="client_name">
              <input
                id="client_name"
                className={`input ${inputErrorClass('client_name')}`}
                disabled={saving}
                maxLength={50}
                {...register('client_name')}
              />
            </FormField>
            <FormField label="Client type *" error={errors.client_type?.message} htmlFor="client_type">
              <select
                id="client_type"
                className={`input ${inputErrorClass('client_type')}`}
                disabled={saving}
                {...register('client_type')}
              >
                <option value="INDIVIDUAL">INDIVIDUAL</option>
                <option value="ENTITY">ENTITY</option>
              </select>
            </FormField>
            <FormField
              label="Country of tax residence *"
              error={errors.country_of_tax_residence?.message}
              htmlFor="country_of_tax_residence"
            >
              <select
                id="country_of_tax_residence"
                className={`input ${inputErrorClass('country_of_tax_residence')}`}
                disabled={saving}
                {...register('country_of_tax_residence')}
              >
                {COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </FormField>
          </section>

          <section className="rounded-lg bg-halcyon-card p-4 shadow-sm space-y-3">
            <h3 className="text-sm font-semibold">Financial</h3>
            <FormField label="Annual income (GBP) *" error={errors.annual_income?.message} htmlFor="annual_income">
              <input
                id="annual_income"
                type="number"
                className={`input ${inputErrorClass('annual_income')}`}
                min={0}
                disabled={saving}
                {...register('annual_income', { valueAsNumber: true })}
              />
            </FormField>
            <FormField label="Source of funds *" error={errors.source_of_funds?.message} htmlFor="source_of_funds">
              <select
                id="source_of_funds"
                className={`input ${inputErrorClass('source_of_funds')}`}
                disabled={saving}
                {...register('source_of_funds')}
              >
                {SOURCE_OF_FUNDS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </FormField>
          </section>

          <section className="rounded-lg bg-halcyon-card p-4 shadow-sm space-y-3">
            <h3 className="text-sm font-semibold">Screening</h3>
            <Controller
              name="pep_status"
              control={control}
              render={({ field }) => (
                <ToggleField label="PEP status" error={errors.pep_status?.message}>
                  <ToggleCard
                    label="PEP status"
                    checked={!!field.value}
                    onChange={field.onChange}
                    disabled={saving}
                    invalid={!!errors.pep_status}
                  />
                </ToggleField>
              )}
            />
            <Controller
              name="sanctions_screening_match"
              control={control}
              render={({ field }) => (
                <ToggleField label="Sanctions screening match" error={errors.sanctions_screening_match?.message}>
                  <ToggleCard
                    label="Sanctions screening match"
                    checked={!!field.value}
                    onChange={field.onChange}
                    disabled={saving}
                    invalid={!!errors.sanctions_screening_match}
                  />
                </ToggleField>
              )}
            />
            <Controller
              name="adverse_media_flag"
              control={control}
              render={({ field }) => (
                <ToggleField label="Adverse media flag" error={errors.adverse_media_flag?.message}>
                  <ToggleCard
                    label="Adverse media flag"
                    checked={!!field.value}
                    onChange={field.onChange}
                    disabled={saving}
                    invalid={!!errors.adverse_media_flag}
                  />
                </ToggleField>
              )}
            />
          </section>

          <section className="rounded-lg bg-halcyon-card p-4 shadow-sm space-y-3">
            <h3 className="text-sm font-semibold">Compliance</h3>
            <FormField label="Onboarding date *" error={errors.onboarding_date?.message} htmlFor="onboarding_date">
              <input
                id="onboarding_date"
                type="date"
                className={`input ${inputErrorClass('onboarding_date')}`}
                disabled={saving}
                {...register('onboarding_date')}
              />
            </FormField>
            <FormField
              label="ID verification date *"
              error={errors.id_verification_date?.message}
              htmlFor="id_verification_date"
            >
              <input
                id="id_verification_date"
                type="date"
                className={`input ${inputErrorClass('id_verification_date')}`}
                disabled={saving}
                {...register('id_verification_date')}
              />
            </FormField>
            <FormField label="KYC status *" error={errors.kyc_status?.message} htmlFor="kyc_status">
              <Controller
                name="kyc_status"
                control={control}
                render={({ field }) => (
                  <select
                    id="kyc_status"
                    className={`input ${inputErrorClass('kyc_status')}`}
                    value={kycLocked ? 'ENHANCED_DUE_DILIGENCE' : field.value}
                    disabled={kycLocked || saving}
                    onChange={(e) => field.onChange(e.target.value as KycStatus)}
                    onBlur={field.onBlur}
                    ref={field.ref}
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="REJECTED">REJECTED</option>
                    <option value="ENHANCED_DUE_DILIGENCE">ENHANCED_DUE_DILIGENCE</option>
                  </select>
                )}
              />
            </FormField>
            <Controller
              name="documentation_complete"
              control={control}
              render={({ field }) => (
                <ToggleField label="Documentation complete" error={errors.documentation_complete?.message}>
                  <ToggleCard
                    label="Documentation complete"
                    checked={!!field.value}
                    onChange={field.onChange}
                    disabled={saving}
                    invalid={!!errors.documentation_complete}
                  />
                </ToggleField>
              )}
            />
          </section>

          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-secondary" disabled={saving} onClick={() => void handleSaveDraft()}>
              Save draft
            </button>
            <button
              type="button"
              className="btn-primary"
              disabled={saving || !record || !isValid}
              onClick={() => void processSubmit()}
            >
              Submit assessment
            </button>
            <button type="button" className="btn-secondary" disabled={saving} onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <div className="rounded-lg bg-halcyon-card p-6 shadow-sm">
            <h3 className="mb-4 text-sm font-semibold text-halcyon-neutral">Live risk classification</h3>
            <RiskBadge tier={preview.tier} size="lg" />
            {preview.tier === 'HIGH' && (
              <p className="mt-4 rounded-lg bg-risk-high-bg p-3 text-sm text-risk-high-text">
                Enhanced Due Diligence required. Senior compliance sign-off needed before approval.
              </p>
            )}
            {preview.triggers.length > 0 && (
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-halcyon-text">
                {preview.triggers.map((t) => (
                  <li key={t.ruleId}>{t.description}</li>
                ))}
              </ul>
            )}
            {preview.triggers.length === 0 && preview.tier === 'LOW' && (
              <p className="mt-4 text-sm text-halcyon-neutral">No regulatory triggers apply.</p>
            )}
          </div>
        </aside>
      </div>
    </>
  );
}

function FormField({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="block">
      <label htmlFor={htmlFor} className="mb-1 block text-[13px] font-medium text-halcyon-text">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-sm text-halcyon-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function ToggleField({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <span className="mb-1 block text-[13px] font-medium text-halcyon-text">{label}</span>
      {children}
      {error && (
        <p className="mt-1 text-sm text-halcyon-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function Field({ label, value, readOnly }: { label: string; value: string; readOnly?: boolean }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] font-medium">{label}</span>
      <input className="input bg-gray-50" value={value} readOnly={readOnly} />
    </label>
  );
}

function ToggleCard({
  label,
  checked,
  onChange,
  disabled,
  invalid,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      className={`flex min-h-[44px] w-full items-center justify-between rounded-lg border-2 px-4 py-3 text-left disabled:opacity-50 ${
        invalid
          ? 'border-halcyon-error'
          : checked
            ? 'border-halcyon-error bg-risk-high-bg/30'
            : 'border-gray-200'
      }`}
      onClick={() => onChange(!checked)}
    >
      <span className="font-medium">{label}</span>
      <span className="text-sm">{checked ? 'TRUE' : 'FALSE'}</span>
    </button>
  );
}
