import { useEffect, useState } from 'react';
import { evaluateRisk } from '../domain/rulesEngine';
import { useRepositories } from '../context/RepositoryContext';
import type { OnboardingAssessment } from '../types/assessment';
import type { AuditEvent } from '../types/audit';
import { useAssessments } from '../hooks/useAssessments';
import { AuditTimeline } from './AuditTimeline';
import { RiskBadge } from './RiskBadge';

interface RecordDetailProps {
  id: string;
  onBack: () => void;
  onEdit: (id: string) => void;
}

export function RecordDetail({ id, onBack, onEdit }: RecordDetailProps) {
  const { getById } = useAssessments();
  const { audit } = useRepositories();
  const [record, setRecord] = useState<OnboardingAssessment | null>(null);
  const [events, setEvents] = useState<AuditEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      const a = await getById(id);
      setRecord(a);
      if (a) {
        const ev = await audit.listByClient(a.client_id);
        setEvents(ev);
      }
      setLoading(false);
    })();
  }, [id, getById, audit]);

  const exportClientAudit = async (format: 'csv' | 'pdf') => {
    if (!record) return;
    const blob = await audit.export(format, { clientId: record.client_id });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sentinel-audit-${record.client_id}.${format === 'csv' ? 'csv' : 'pdf'}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <p>Loading…</p>;
  if (!record) return <p>Record not found.</p>;

  const tier = record.computed_risk ?? record.risk_classification;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" className="btn-secondary" onClick={onBack}>
          ← Back
        </button>
        {record.editable !== false && (
          <button type="button" className="btn-primary" onClick={() => onEdit(record.id)}>
            Edit
          </button>
        )}
      </div>

      <header className="rounded-lg bg-halcyon-card p-6 shadow-sm">
        <p className="text-sm text-halcyon-neutral">{record.client_id}</p>
        <h2 className="text-2xl font-bold">{record.client_name}</h2>
        <p className="text-halcyon-neutral">
          {record.branch} · {record.relationship_manager || '—'}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <RiskBadge tier={tier} size="lg" />
          <span className="rounded-full bg-gray-100 px-3 py-1 text-sm">{record.status}</span>
          <span className="text-sm text-halcyon-neutral">{record.source === 'csv' ? 'Historical' : 'New'}</span>
        </div>
        {record.classification_mismatch && (
          <p className="mt-3 rounded-lg bg-risk-high-bg p-3 text-sm text-risk-high-text">
            Classification mismatch: stored {record.risk_classification}, computed {tier}
          </p>
        )}
      </header>

      <section className="rounded-lg bg-halcyon-card p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">Risk rules fired</h3>
        {record.computed_risk && (
          <p className="mb-2 text-sm">
            Computed: <RiskBadge tier={record.computed_risk} />
          </p>
        )}
        <RuleTable record={record} />
      </section>

      <section className="rounded-lg bg-halcyon-card p-6 shadow-sm">
        <h3 className="mb-4 text-lg font-semibold">All fields</h3>
        <dl className="grid gap-2 sm:grid-cols-2">
          <Dt label="Onboarding date" value={record.onboarding_date} />
          <Dt label="Client type" value={record.client_type} />
          <Dt label="Country" value={record.country_of_tax_residence} />
          <Dt label="Annual income" value={`£${record.annual_income.toLocaleString()}`} />
          <Dt label="Source of funds" value={record.source_of_funds} />
          <Dt label="PEP" value={String(record.pep_status)} />
          <Dt label="Sanctions" value={String(record.sanctions_screening_match)} />
          <Dt label="Adverse media" value={String(record.adverse_media_flag)} />
          <Dt label="KYC status" value={record.kyc_status} />
          <Dt label="ID verified" value={record.id_verification_date ?? '—'} />
          <Dt label="Documentation" value={String(record.documentation_complete)} />
        </dl>
      </section>

      {(record.validation_issues?.length ?? 0) > 0 && (
        <section className="rounded-lg bg-halcyon-card p-6 shadow-sm">
          <h3 className="mb-4 text-lg font-semibold">Validation issues</h3>
          <ul className="space-y-2">
            {record.validation_issues!.map((issue, i) => (
              <li
                key={i}
                className={`text-sm ${issue.severity === 'error' ? 'text-halcyon-error' : 'text-halcyon-warning'}`}
              >
                {issue.message}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-lg bg-halcyon-card p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">Audit timeline</h3>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary" onClick={() => void exportClientAudit('csv')}>
              Export CSV
            </button>
            <button type="button" className="btn-secondary" onClick={() => void exportClientAudit('pdf')}>
              Export PDF
            </button>
          </div>
        </div>
        <AuditTimeline events={events} />
      </section>
    </div>
  );
}

function Dt({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-halcyon-neutral">{label}</dt>
      <dd className="text-sm text-halcyon-text">{value}</dd>
    </div>
  );
}

function RuleTable({ record }: { record: OnboardingAssessment }) {
  const evaluation = evaluateRisk(record);
  if (evaluation.triggers.length === 0) {
    return <p className="text-sm text-halcyon-neutral">No rules triggered — LOW risk.</p>;
  }
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b text-left text-halcyon-neutral">
          <th className="p-2">Rule</th>
          <th className="p-2">Description</th>
          <th className="p-2">Field</th>
        </tr>
      </thead>
      <tbody>
        {evaluation.triggers.map((t) => (
          <tr key={t.ruleId} className="border-b">
            <td className="p-2 font-mono text-xs">{t.ruleId}</td>
            <td className="p-2">{t.description}</td>
            <td className="p-2">{t.field}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
