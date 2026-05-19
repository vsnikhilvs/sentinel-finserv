import type { RiskTier } from '../types/assessment';
import { AlertTriangleIcon, CheckIcon, ShieldIcon } from './icons';

const styles: Record<RiskTier, string> = {
  LOW: 'border-risk-low-border/40 bg-risk-low-bg text-risk-low-text',
  MEDIUM: 'border-risk-medium-border/40 bg-risk-medium-bg text-risk-medium-text',
  HIGH: 'border-risk-high-border/40 bg-risk-high-bg text-risk-high-text',
};

const icons: Record<RiskTier, typeof CheckIcon> = {
  LOW: CheckIcon,
  MEDIUM: AlertTriangleIcon,
  HIGH: ShieldIcon,
};

export function RiskBadge({ tier, size = 'md' }: { tier: RiskTier; size?: 'sm' | 'md' | 'lg' }) {
  const Icon = icons[tier];
  const sizeClass =
    size === 'lg'
      ? 'gap-2 px-4 py-2 text-sm font-semibold'
      : size === 'sm'
        ? 'gap-1 px-2.5 py-0.5 text-xs font-semibold'
        : 'gap-1.5 px-3 py-1 text-sm font-semibold';

  return (
    <span
      className={`inline-flex items-center rounded-sentinel border ${styles[tier]} ${sizeClass}`}
      role="status"
      aria-label={`Risk tier: ${tier}`}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      {tier}
    </span>
  );
}
