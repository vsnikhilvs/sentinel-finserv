import type { AuditRepository } from '../../ports/AuditRepository';

export function createHttpAuditRepository(_baseUrl: string): AuditRepository {
  const notImplemented = () => {
    throw new Error('HTTP API adapter not implemented. Set VITE_DATA_SOURCE=local.');
  };
  return {
    record: notImplemented,
    listByClient: notImplemented,
    listGlobal: notImplemented,
    export: notImplemented,
  };
}
