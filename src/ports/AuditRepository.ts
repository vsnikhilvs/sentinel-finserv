import type { AuditEvent, AuditListFilters } from '../types/audit';

export interface AuditRepository {
  record(event: AuditEvent): Promise<AuditEvent>;
  listByClient(clientId: string): Promise<AuditEvent[]>;
  listGlobal(filters?: AuditListFilters): Promise<AuditEvent[]>;
  export(format: 'csv' | 'pdf', filters?: AuditListFilters): Promise<Blob>;
}
