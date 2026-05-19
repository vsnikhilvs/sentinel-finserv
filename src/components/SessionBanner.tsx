import { DEMO_SESSIONS } from '../adapters/local/localSessionProvider';
import { useSession } from '../hooks/useSession';

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function SessionBanner() {
  const { session, setSession } = useSession();
  if (!session) return null;

  return (
    <div className="flex items-center gap-3">
      <div
        className="flex h-10 w-10 items-center justify-center rounded-full bg-halcyon-secondary-container text-xs font-semibold text-halcyon-secondary"
        aria-hidden
      >
        {initials(session.displayName)}
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold text-halcyon-text">RM: {session.displayName}</p>
        <p className="text-xs text-halcyon-text-muted">Branch: {session.branch}</p>
      </div>
      <label className="sr-only">
        Switch demo session
        <select
          className="ml-1 min-h-[44px] rounded-sentinel border border-halcyon-border bg-white px-2 py-1 text-xs text-halcyon-text"
          value={session.userId}
          onChange={(e) => {
            const next = DEMO_SESSIONS.find((s) => s.userId === e.target.value);
            if (next) void setSession(next);
          }}
        >
          {DEMO_SESSIONS.map((s) => (
            <option key={s.userId} value={s.userId}>
              {s.displayName} — {s.branch}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
