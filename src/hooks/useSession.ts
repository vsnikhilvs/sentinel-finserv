import { useCallback, useEffect, useState } from 'react';
import { useRepositories } from '../context/RepositoryContext';
import type { UserSession } from '../types/api';

export function useSession() {
  const { session: sessionProvider } = useRepositories();
  const [session, setSessionState] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const s = await sessionProvider.getSession();
      setSessionState(s);
    } finally {
      setLoading(false);
    }
  }, [sessionProvider]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setSession = useCallback(
    async (s: UserSession) => {
      await sessionProvider.setSession(s);
      setSessionState(s);
    },
    [sessionProvider],
  );

  return { session, loading, setSession, refresh };
}
