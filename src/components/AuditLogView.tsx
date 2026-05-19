import { useAuditLog } from '../hooks/useAuditLog';
import { AuditTimeline } from './AuditTimeline';

export function AuditLogView() {
  const { events, loading, exportLog } = useAuditLog();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-halcyon-text">Audit Log</h2>
          <p className="mt-1 text-sm text-halcyon-text-muted">
            Immutable record of onboarding actions across all clients.
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" className="btn-secondary" onClick={() => void exportLog('csv')}>
            Export CSV
          </button>
          <button type="button" className="btn-secondary" onClick={() => void exportLog('pdf')}>
            Export PDF
          </button>
        </div>
      </div>
      <AuditTimeline events={events} loading={loading} />
    </div>
  );
}
