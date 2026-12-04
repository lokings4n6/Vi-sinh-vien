import { CalendarClock, Pencil } from 'lucide-react';
import type { BudgetMetrics } from '../types/expense';
import { formatVnd } from '../utils/finance';

interface SummaryCardsProps {
  metrics: BudgetMetrics;
  expenseCount: number;
  onEditBudget: () => void;
}

export function SummaryCards({
  metrics,
  expenseCount,
  onEditBudget,
}: SummaryCardsProps) {
  const formattedPercent = metrics.percentUsed.toFixed(1).replace('.', ',');

  return (
    <section aria-label="Tổng quan tài chính tháng">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {/* Card 1: Tổng ngân sách */}
        <article className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_20px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-slate-500">
              Tổng ngân sách
            </h2>
            <button
              type="button"
              onClick={onEditBudget}
              aria-label="Chỉnh sửa ngân sách tháng"
              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Chỉnh sửa</span>
            </button>
          </div>

          <p
            data-testid="metric-budget"
            className="mt-3 text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 tabular-nums"
          >
            {formatVnd(metrics.budget)}
          </p>

          <p className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
            Ngân sách mục tiêu cho cả tháng
          </p>
        </article>

        {/* Card 2: Đã tiêu */}
        <article className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_20px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-slate-500">Đã tiêu</h2>
            <span className="text-xs font-semibold tabular-nums text-slate-600">
              {formattedPercent}%
            </span>
          </div>

          <p
            data-testid="metric-spent"
            className="mt-3 text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 tabular-nums"
          >
            {formatVnd(metrics.totalSpent)}
          </p>

          <p className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
            {expenseCount === 0
              ? 'Chưa ghi nhận khoản chi nào'
              : `${expenseCount} khoản chi trong tháng`}
          </p>
        </article>

        {/* Card 3: Còn lại + Hạn mức mỗi ngày */}
        <article className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_20px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium text-slate-500">
              {metrics.isOverBudget ? 'Đã vượt ngân sách' : 'Còn lại'}
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              Còn {metrics.daysRemaining} ngày
            </span>
          </div>

          <p
            data-testid="metric-remaining"
            className={`mt-3 text-2xl sm:text-[28px] font-bold tracking-tight tabular-nums ${
              metrics.isOverBudget
                ? 'text-red-600'
                : metrics.status === 'warning'
                  ? 'text-amber-600'
                  : 'text-emerald-700'
            }`}
          >
            {formatVnd(metrics.remaining)}
          </p>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <CalendarClock
                className="w-3.5 h-3.5 text-slate-400 shrink-0"
                aria-hidden="true"
              />
              <span>Hạn mức mỗi ngày</span>
            </span>
            <span
              data-testid="metric-daily-limit"
              className="font-bold text-slate-900 tabular-nums whitespace-nowrap"
            >
              {formatVnd(metrics.dailyLimit)}/ngày
            </span>
          </div>
        </article>
      </div>
    </section>
  );
}
