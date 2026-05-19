import { useMemo } from 'react';
import { format, isValid, parseISO } from 'date-fns';
import { Table } from 'ka-table';
import { DataType, SortingMode } from 'ka-table/enums';
import type { Column } from 'ka-table/models';
import type { ICellTextProps } from 'ka-table/props';
import type { OnboardingAssessment, RiskTier } from '../types/assessment';
import { AlertCircleIcon } from './icons';
import { RiskBadge } from './RiskBadge';

type AssessmentTableRow = OnboardingAssessment & {
  computed_risk_display: RiskTier;
  activitySort: string;
};

interface AssessmentTableProps {
  data: OnboardingAssessment[];
  total: number;
  onOpen: (id: string) => void;
  onEdit: (id: string) => void;
}

const COLUMNS: Column[] = [
  { key: 'onboarding_date', title: 'Onboarding date', dataType: DataType.Date, isSortable: true },
  { key: 'client_id', title: 'Client ID', dataType: DataType.String, isSortable: true },
  { key: 'client_name', title: 'Client name', dataType: DataType.String, isSortable: true },
  { key: 'client_type', title: 'Client type', dataType: DataType.String, isSortable: true },
  { key: 'country_of_tax_residence', title: 'Tax country', dataType: DataType.String, isSortable: true },
  { key: 'status', title: 'Status', dataType: DataType.String, isSortable: true },
  { key: 'computed_risk_display', title: 'Risk Tier', dataType: DataType.String, isSortable: true },
  { key: 'activitySort', title: 'Activity', dataType: DataType.String, isSortable: true },
  { key: 'actions', title: 'Actions', isSortable: false },
];

function buildActivitySort(row: OnboardingAssessment): string {
  const hasIssues = (row.validation_issues ?? []).some((i) => i.severity === 'error');
  if (hasIssues) return 'Issues Historical';
  return row.source === 'csv' ? 'Historical' : 'New';
}

function rowClassName(tier: RiskTier): string {
  if (tier === 'HIGH') return 'border-l-4 border-l-risk-high-text';
  if (tier === 'MEDIUM') return 'border-l-4 border-l-risk-medium-text';
  return '';
}

function StatusChip({ status }: { status: string }) {
  const isDraft = status === 'DRAFT';
  return (
    <span
      className={`inline-flex rounded-sentinel px-2.5 py-0.5 text-xs font-semibold tracking-wide ${
        isDraft
          ? 'bg-amber-50 text-amber-800 ring-1 ring-amber-200/80'
          : 'bg-halcyon-secondary-container text-halcyon-secondary ring-1 ring-halcyon-secondary/20'
      }`}
    >
      {status}
    </span>
  );
}

function ActivityCell({ row }: { row: OnboardingAssessment }) {
  const hasIssues = (row.validation_issues ?? []).some((i) => i.severity === 'error');
  const label = hasIssues ? 'Issues Historical' : row.source === 'csv' ? 'Historical' : 'New';

  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-halcyon-text-muted">
      {hasIssues && <AlertCircleIcon className="h-4 w-4 shrink-0 text-risk-high-text" />}
      {label}
    </span>
  );
}

function AssessmentCellText({
  column,
  rowData,
  onOpen,
  onEdit,
}: ICellTextProps<AssessmentTableRow> & {
  onOpen: (id: string) => void;
  onEdit: (id: string) => void;
}) {
  const row = rowData;
  const tier = row.computed_risk_display;

  switch (column.key) {
    case 'onboarding_date': {
      if (!row.onboarding_date) return <span className="text-halcyon-text-muted">—</span>;
      const parsed = parseISO(row.onboarding_date);
      return (
        <span className="text-halcyon-text">
          {isValid(parsed) ? format(parsed, 'dd MMM yyyy') : row.onboarding_date}
        </span>
      );
    }
    case 'client_id':
      return (
        <button
          type="button"
          className="font-semibold text-halcyon-secondary hover:underline"
          onClick={() => onOpen(row.id)}
        >
          {row.client_id}
        </button>
      );
    case 'client_name':
      return <span className="text-halcyon-text">{row.client_name}</span>;
    case 'client_type':
      return <span className="text-halcyon-text">{row.client_type}</span>;
    case 'country_of_tax_residence':
      return <span className="text-halcyon-text">{row.country_of_tax_residence || '—'}</span>;
    case 'status':
      return <StatusChip status={row.status} />;
    case 'computed_risk_display':
      return <RiskBadge tier={tier} size="sm" />;
    case 'activitySort':
      return <ActivityCell row={row} />;
    case 'actions':
      return (
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="min-h-[44px] text-sm font-medium text-halcyon-secondary hover:underline"
            onClick={() => onOpen(row.id)}
          >
            View
          </button>
          {row.editable !== false && (
            <button
              type="button"
              className="min-h-[44px] text-sm text-halcyon-text-muted hover:text-halcyon-secondary hover:underline"
              onClick={() => onEdit(row.id)}
            >
              Edit
            </button>
          )}
        </div>
      );
    default:
      return <>{String(row[column.key as keyof AssessmentTableRow] ?? '')}</>;
  }
}

export function AssessmentTable({ data, total, onOpen, onEdit }: AssessmentTableProps) {
  const tableData = useMemo<AssessmentTableRow[]>(
    () =>
      data.map((row) => ({
        ...row,
        computed_risk_display: row.computed_risk ?? row.risk_classification,
        activitySort: buildActivitySort(row),
      })),
    [data],
  );

  const childComponents = useMemo(
    () => ({
      rootDiv: {
        elementAttributes: () => ({
          className:
            'sentinel-assessment-table overflow-x-auto rounded-sentinel-lg border border-halcyon-border/50 bg-halcyon-card shadow-sentinel-sm',
        }),
      },
      cellText: {
        content: (props: ICellTextProps<AssessmentTableRow>) => (
          <AssessmentCellText {...props} onOpen={onOpen} onEdit={onEdit} />
        ),
      },
      dataRow: {
        elementAttributes: ({ rowData }: { rowData: AssessmentTableRow }) => ({
          className: rowClassName(rowData.computed_risk_display),
        }),
      },
      paging: {
        elementAttributes: () => ({
          className: 'sentinel-paging-bar',
        }),
      },
    }),
    [onOpen, onEdit],
  );

  return (
    <div className="space-y-2">
      <Table
        columns={COLUMNS}
        data={tableData}
        rowKeyField="id"
        sortingMode={SortingMode.SingleTripleState}
        paging={{
          enabled: true,
          pageSize: 10,
          pageSizes: [10, 25, 50],
        }}
        childComponents={childComponents}
      />
      <p className="text-xs text-halcyon-text-muted">
        Showing {Math.min(data.length, 10)} of {total} entries
      </p>
    </div>
  );
}
