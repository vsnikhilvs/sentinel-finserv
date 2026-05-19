import type { AuditEvent } from '../../types/audit';

export function formatAuditCsv(events: AuditEvent[]): string {
  const headers = [
    'event_id',
    'timestamp',
    'client_id',
    'action',
    'actor_user_id',
    'actor_name',
    'actor_branch',
    'field',
    'previous_value',
    'new_value',
    'computed_risk',
    'rule_ids',
  ];

  const rows: string[][] = [headers];

  for (const event of events) {
    const ruleIds = event.metadata?.rule_triggers?.map((t) => t.ruleId).join(';') ?? '';
    if (event.changes && event.changes.length > 0) {
      for (const change of event.changes) {
        rows.push([
          event.id,
          event.timestamp,
          event.client_id,
          event.action,
          event.actor.userId,
          event.actor.displayName,
          event.actor.branch,
          change.field,
          String(change.previousValue ?? ''),
          String(change.newValue ?? ''),
          event.metadata?.computed_risk ?? '',
          ruleIds,
        ]);
      }
    } else {
      rows.push([
        event.id,
        event.timestamp,
        event.client_id,
        event.action,
        event.actor.userId,
        event.actor.displayName,
        event.actor.branch,
        '',
        '',
        '',
        event.metadata?.computed_risk ?? '',
        ruleIds,
      ]);
    }
  }

  return rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
}

function escapeCsv(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
