import { beforeEach, describe, expect, it } from 'vitest';
import { createLocalAssessmentRepository } from './localAssessmentRepository';
import { createLocalAuditRepository } from './localAuditRepository';
import { createLocalSessionProvider } from './localSessionProvider';
describe('localAssessmentRepository', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('creates draft and submits with HIGH PEP → EDD', async () => {
    const session = createLocalSessionProvider();
    const audit = createLocalAuditRepository();
    const repo = createLocalAssessmentRepository(session, audit);

    const draft = await repo.createDraft({ client_name: 'Test Client' });
    expect(draft.assessment.status).toBe('DRAFT');

    const updated = await repo.update(
      draft.assessment.id,
      {
        client_name: 'Test Client',
        client_type: 'INDIVIDUAL',
        country_of_tax_residence: 'Netherlands',
        annual_income: 100000,
        source_of_funds: 'Employment',
        pep_status: true,
        sanctions_screening_match: false,
        adverse_media_flag: false,
        onboarding_date: '2024-06-01',
        id_verification_date: '2024-05-01',
        kyc_status: 'PENDING',
        documentation_complete: true,
      },
      draft.version,
    );

    expect(updated.evaluation.tier).toBe('HIGH');

    const submitted = await repo.submit(updated.assessment.id, updated.version);
    expect(submitted.assessment.status).toBe('SUBMITTED');
    expect(submitted.assessment.kyc_status).toBe('ENHANCED_DUE_DILIGENCE');
  });

  it('throws version conflict on stale update', async () => {
    const session = createLocalSessionProvider();
    const audit = createLocalAuditRepository();
    const repo = createLocalAssessmentRepository(session, audit);
    const draft = await repo.createDraft({ client_name: 'Conflict Test' });
    await expect(repo.update(draft.assessment.id, { client_name: 'X' }, 999)).rejects.toMatchObject({
      code: 'VERSION_CONFLICT',
    });
  });
});
