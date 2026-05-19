import { describe, expect, it } from 'vitest';
import { formatAuditCsv } from './formatAuditCsv';
import type { AuditEvent } from '../../types/audit';

describe('formatAuditCsv', () => {
  it('includes headers and event row', () => {
    const events: AuditEvent[] = [
      {
        id: 'e1',
        timestamp: '2024-01-01T00:00:00Z',
        client_id: 'CLT-001',
        action: 'ASSESSMENT_SUBMITTED',
        actor: { userId: 'u1', displayName: 'R. Patel', branch: 'Canary Wharf' },
        metadata: { computed_risk: 'LOW', rule_triggers: [] },
      },
    ];
    const csv = formatAuditCsv(events);
    expect(csv).toContain('event_id');
    expect(csv).toContain('CLT-001');
    expect(csv).toContain('ASSESSMENT_SUBMITTED');
  });
});
