import { describe, expect, it } from 'vitest';
import { buildFieldDiff } from './buildFieldDiff';
import { buildAuditEvent } from './buildAuditEvent';

describe('buildFieldDiff', () => {
  it('detects changed fields', () => {
    const changes = buildFieldDiff(
      { client_name: 'A' },
      { client_name: 'B' },
    );
    expect(changes).toHaveLength(1);
    expect(changes[0].field).toBe('client_name');
  });
});

describe('buildAuditEvent', () => {
  it('includes actor and metadata', () => {
    const event = buildAuditEvent({
      id: '1',
      client_id: 'CLT-001',
      actor: { userId: 'u1', displayName: 'R. Patel', branch: 'Canary Wharf' },
      action: 'DRAFT_SAVED',
      evaluation: { tier: 'LOW', triggers: [], ruleVersionId: 'v1' },
    });
    expect(event.actor.displayName).toBe('R. Patel');
    expect(event.metadata?.computed_risk).toBe('LOW');
  });
});
