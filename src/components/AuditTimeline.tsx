import { format } from 'date-fns';
import type { AuditEvent } from '../types/audit';

export function AuditTimeline({ events, loading }: { events: AuditEvent[]; loading?: boolean }) {
  if (loading) return <p className="text-halcyon-neutral">Loading audit log…</p>;
  if (events.length === 0) return <p className="text-halcyon-neutral">No audit events.</p>;

  return (
    <ol className="space-y-4">
      {events.map((event) => (
        <li
          key={event.id}
          className="rounded-lg border border-gray-100 bg-halcyon-card p-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-halcyon-primary">{event.action}</span>
            <time className="text-xs text-halcyon-neutral">
              {format(new Date(event.timestamp), 'dd MMM yyyy HH:mm')}
            </time>
          </div>
          <p className="mt-1 text-sm text-halcyon-text">
            {event.actor.displayName} · {event.actor.branch}
          </p>
          {event.metadata?.computed_risk && (
            <p className="mt-1 text-sm">
              Computed risk: <strong>{event.metadata.computed_risk}</strong>
            </p>
          )}
          {event.changes && event.changes.length > 0 && (
            <ul className="mt-2 space-y-1 text-sm text-halcyon-neutral">
              {event.changes.map((c) => (
                <li key={c.field}>
                  <span className="font-medium text-halcyon-text">{c.field}</span>:{' '}
                  {String(c.previousValue ?? '—')} → {String(c.newValue ?? '—')}
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ol>
  );
}
