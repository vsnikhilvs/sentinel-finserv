import { useMemo, useState } from 'react';
import { BRANCHES, type AssessmentStatus, type ListFilters, type RiskTier } from '../types/assessment';
import { useAssessments } from '../hooks/useAssessments';
import { AssessmentTable } from './AssessmentTable';
import { PlusIcon, SearchIcon } from './icons';

interface DashboardProps {
  onNew: () => void;
  onOpen: (id: string) => void;
  onEdit: (id: string) => void;
}

export function Dashboard({ onNew, onOpen, onEdit }: DashboardProps) {
  const [branch, setBranch] = useState<string>('ALL');
  const [risk, setRisk] = useState<RiskTier | 'ALL'>('ALL');
  const [status, setStatus] = useState<AssessmentStatus | 'ALL'>('ALL');
  const [issuesOnly, setIssuesOnly] = useState(false);
  const [search, setSearch] = useState('');

  const filters: ListFilters = useMemo(
    () => ({
      branch: branch === 'ALL' ? undefined : branch,
      risk,
      status,
      issuesOnly,
      search,
    }),
    [branch, risk, status, issuesOnly, search],
  );

  const { data, loading, error, total } = useAssessments(filters);

  const kpis = useMemo(() => {
    const high = data.filter((a) => (a.computed_risk ?? a.risk_classification) === 'HIGH').length;
    const drafts = data.filter((a) => a.status === 'DRAFT').length;
    const mismatches = data.filter((a) => a.classification_mismatch).length;
    const issues = data.filter((a) =>
      (a.validation_issues ?? []).some((i) => i.severity === 'error'),
    ).length;
    return { total, high, drafts, mismatches, issues };
  }, [data, total]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <KpiCard label="TOTAL" value={kpis.total} />
        <KpiCard label="HIGH RISK" value={kpis.high} accent="high" />
        <KpiCard label="DRAFTS" value={kpis.drafts} />
        <KpiCard label="MISMATCHES" value={kpis.mismatches} accent="warn" />
        <KpiCard label="WITH ISSUES" value={kpis.issues} accent="issues" />
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-sentinel-lg border border-halcyon-border/50 bg-halcyon-card p-4 shadow-sentinel-sm">
        <FilterSelect
          label="Filter by branch"
          value={branch}
          onChange={setBranch}
          options={[{ value: 'ALL', label: 'All branches' }, ...BRANCHES.map((b) => ({ value: b, label: b }))]}
        />
        <FilterSelect
          label="Filter by risk"
          value={risk}
          onChange={(v) => setRisk(v as RiskTier | 'ALL')}
          options={[
            { value: 'ALL', label: 'All risk tiers' },
            { value: 'LOW', label: 'LOW' },
            { value: 'MEDIUM', label: 'MEDIUM' },
            { value: 'HIGH', label: 'HIGH' },
          ]}
        />
        <FilterSelect
          label="Filter by status"
          value={status}
          onChange={(v) => setStatus(v as AssessmentStatus | 'ALL')}
          options={[
            { value: 'ALL', label: 'All statuses' },
            { value: 'DRAFT', label: 'Draft' },
            { value: 'SUBMITTED', label: 'Submitted' },
          ]}
        />
        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 px-2 text-sm text-halcyon-text">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-halcyon-border accent-halcyon-primary"
            checked={issuesOnly}
            onChange={(e) => setIssuesOnly(e.target.checked)}
          />
          Issues only
        </label>
        <div className="relative min-h-[44px] min-w-[200px] flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-halcyon-text-muted" />
          <input
            type="search"
            placeholder="Search client or ID"
            className="input min-h-[44px] w-full pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button type="button" onClick={onNew} className="btn-primary inline-flex items-center gap-2 whitespace-nowrap">
          <PlusIcon className="h-4 w-4" />
          New Assessment
        </button>
      </div>

      {error && <p className="text-halcyon-error">{error}</p>}
      {loading ? (
        <p className="text-halcyon-text-muted">Loading assessments…</p>
      ) : data.length === 0 ? (
        <p className="text-halcyon-text-muted">No assessments match filters.</p>
      ) : (
        <AssessmentTable data={data} total={total} onOpen={onOpen} onEdit={onEdit} />
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-sentinel-lg bg-halcyon-primary-container p-6 text-white shadow-sentinel-sm">
          <h3 className="text-base font-semibold">Priority Reviews</h3>
          <p className="mt-2 text-sm leading-relaxed text-white/85">
            There are {kpis.high} high-risk assessments pending final signatory approval. Review these
            records before end of business today.
          </p>
          <button
            type="button"
            onClick={() => setRisk('HIGH')}
            className="mt-4 min-h-[44px] rounded-sentinel border border-white/60 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            View Priority Queue
          </button>
        </div>
        <div className="rounded-sentinel-lg border border-halcyon-secondary-container bg-halcyon-surface-container-low p-6 shadow-sentinel-sm">
          <h3 className="text-base font-semibold text-halcyon-text">System Health</h3>
          <p className="mt-2 text-sm text-halcyon-text-muted">
            SENTINEL v4.2.1 · Data refreshed {new Date().toLocaleDateString('en-GB')}
          </p>
          <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-halcyon-success">
            <span className="h-2.5 w-2.5 rounded-full bg-halcyon-success" aria-hidden />
            OPERATIONAL
          </p>
        </div>
      </div>
    </div>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      className="input min-h-[44px] w-auto min-w-[140px] bg-white"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function KpiCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: 'high' | 'warn' | 'issues';
}) {
  const valueClass =
    accent === 'high'
      ? 'text-risk-high-text'
      : accent === 'warn' || accent === 'issues'
        ? 'text-halcyon-warning'
        : 'text-halcyon-text';
  return (
    <div className="rounded-sentinel-lg border border-halcyon-border/40 bg-halcyon-card p-5 shadow-sentinel-sm">
      <p className="text-xs font-semibold tracking-wide text-halcyon-text-muted">{label}</p>
      <p className={`mt-1 text-[32px] font-bold leading-none tracking-tight ${valueClass}`}>{value}</p>
    </div>
  );
}
