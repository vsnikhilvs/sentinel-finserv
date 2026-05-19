import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatAuditCsv } from '../../domain/export/formatAuditCsv';
import type { AuditRepository } from '../../ports/AuditRepository';
import type { AuditEvent } from '../../types/audit';
import { STORAGE_KEYS } from './storageKeys';

function readEvents(): AuditEvent[] {
  const raw = localStorage.getItem(STORAGE_KEYS.auditLog);
  return raw ? (JSON.parse(raw) as AuditEvent[]) : [];
}

function writeEvents(events: AuditEvent[]) {
  localStorage.setItem(STORAGE_KEYS.auditLog, JSON.stringify(events));
}

export function createLocalAuditRepository(): AuditRepository {
  return {
    async record(event) {
      const events = readEvents();
      events.push(event);
      writeEvents(events);
      return event;
    },
    async listByClient(clientId) {
      return readEvents()
        .filter((e) => e.client_id === clientId)
        .sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    },
    async listGlobal(filters) {
      let events = readEvents();
      if (filters?.clientId) {
        events = events.filter((e) => e.client_id === filters.clientId);
      }
      if (filters?.action) {
        events = events.filter((e) => e.action === filters.action);
      }
      return events.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
    },
    async export(format, filters) {
      const events = await this.listGlobal(filters);
      if (format === 'csv') {
        const csv = formatAuditCsv(events);
        return new Blob([csv], { type: 'text/csv;charset=utf-8' });
      }
      const doc = new jsPDF();
      doc.setFontSize(14);
      doc.text('Halcyon Capital Partners — SENTINEL Audit Log', 14, 20);
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toISOString()}`, 14, 28);
      doc.text(`Records: ${events.length}`, 14, 34);
      autoTable(doc, {
        startY: 40,
        head: [['Timestamp', 'Client ID', 'Action', 'Actor', 'Risk', 'Summary']],
        body: events.map((e) => [
          e.timestamp,
          e.client_id,
          e.action,
          e.actor.displayName,
          e.metadata?.computed_risk ?? '',
          e.changes?.map((c) => c.field).join(', ') || '—',
        ]),
      });
      return doc.output('blob');
    },
  };
}
