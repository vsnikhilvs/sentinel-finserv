import { useCallback, useEffect, useState } from 'react';
import { useRepositories } from '../context/RepositoryContext';
import type { AuditEvent, AuditListFilters } from '../types/audit';

export function useAuditLog(filters?: AuditListFilters) {
  const { audit } = useRepositories();
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const list = await audit.listGlobal(filters);
      setEvents(list);
    } finally {
      setLoading(false);
    }
  }, [audit, filters]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const exportLog = useCallback(
    async (format: 'csv' | 'pdf') => {
      const blob = await audit.export(format, filters);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sentinel-audit-log-${new Date().toISOString().slice(0, 10)}.${format === 'csv' ? 'csv' : 'pdf'}`;
      a.click();
      URL.revokeObjectURL(url);
    },
    [audit, filters],
  );

  return { events, loading, refresh, exportLog };
}
