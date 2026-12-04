import { AlertTriangle, Flame, ShieldCheck } from 'lucide-react';
import type { BudgetMetrics } from '../types/expense';
import { formatVnd } from '../utils/finance';

interface BudgetProgressProps {
  metrics: BudgetMetrics;
}

const STATUS_STYLES = {
  safe: {
    bar: 'bg-emerald-600',
    banner: 'bg-emerald-50/80 text-emerald-900',
    iconColor: 'text-emerald-600',
    labelColor: 'text-emerald-700',
    Icon: ShieldCheck,
  },
  warning: {
    bar: 'bg-amber-500',
    banner: 'bg-amber-50/90 text-amber-950',
    iconColor: 'text-amber-600',
    labelColor: 'text-amber-700',
    Icon: AlertTriangle,
  },
  danger: {
    bar: 'bg-red-600',
    banner: 'bg-red-50/90 text-red-950',
    iconColor: 'text-red-600',
    labelColor: 'text-red-700',
    Icon: Flame,
  },
} as const;

export function BudgetProgress({ metrics }: BudgetProgressProps) {
  const style = STATUS_STYLES[metrics.status];
  const StatusIcon = style.Icon;
  const percentDisplay = metrics.percentUsed.toFixed(1).replace('.', ',');

  return (
    <section
      aria-label="Thanh tiến trình và cảnh báo viêm màng túi"
      data-testid="budget-progress"
      data-status={metrics.status}
      className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_20px_rgba(15,23,42,0.03)]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2 text-sm">
          <h2 className="font-semibold text-slate-900">
            Cảnh báo Viêm màng túi
          </h2>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className={`font-semibold ${style.labelColor}`}>
            {metrics.statusLabel}
          </span>
        </div>

        <p className="text-sm font-bold text-slate-900 tabular-nums">
          {percentDisplay}%{' '}
          <span className="font-normal text-slate-500">
            ({formatVnd(metrics.totalSpent)} / {formatVnd(metrics.budget)})
          </span>
        </p>
      </div>

      {/* Progress Track */}
      <div className="mt-3.5 relative">
        <div
          role="progressbar"
          aria-label="Tỷ lệ chi tiêu so với ngân sách tháng"
          aria-valuenow={Math.round(metrics.percentUsed)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="relative h-3 w-full rounded-full bg-slate-100 overflow-hidden"
        >
          <div
            className={`h-full rounded-full transition-all duration-300 ease-out ${style.bar}`}
            style={{ width: `${metrics.clampedPercent}%` }}
          />
          <span
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-[60%] w-[2px] bg-white/80"
          />
          <span
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-[85%] w-[2px] bg-white/80"
          />
        </div>

        {/* Threshold reference ticks at 60% and 85% */}
        <div
          aria-hidden="true"
          className="mt-1.5 relative h-4 text-[10px] sm:text-[11px] text-slate-400 tabular-nums select-none"
        >
          <span className="absolute left-0">0%</span>
          <span className="absolute left-[60%] -translate-x-1/2">60%</span>
          <span className="absolute left-[85%] -translate-x-2/3 sm:-translate-x-1/2">
            85%
          </span>
          <span className="absolute right-0">100%</span>
        </div>
      </div>

      {/* Alert message */}
      <div
        className={`mt-3 rounded-xl px-4 py-3 flex items-start sm:items-center gap-3 ${style.banner}`}
      >
        <StatusIcon
          className={`w-5 h-5 shrink-0 mt-0.5 sm:mt-0 ${style.iconColor}`}
          aria-hidden="true"
        />
        <p
          data-testid="budget-alert-message"
          className="text-sm font-medium leading-snug"
        >
          {metrics.statusMessage}
          {metrics.isOverBudget && (
            <span className="font-semibold">
              {' '}
              (Bạn đã vượt ngân sách {formatVnd(metrics.overBudgetAmount)}.)
            </span>
          )}
        </p>
      </div>
    </section>
  );
}
