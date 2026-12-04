import { useState } from 'react';
import {
  DEFAULT_CATEGORY_MAP,
  type CategoryConfig,
} from '../constants/categories';
import type { CategoryBreakdownItem, CategoryId } from '../types/expense';
import { formatVnd } from '../utils/finance';

interface CategoryDonutChartProps {
  breakdown: CategoryBreakdownItem[];
  categoryMap: Record<CategoryId, CategoryConfig>;
  totalSpent: number;
  selectedFilter: CategoryId | 'all';
  onSelectCategory: (category: CategoryId | 'all') => void;
}

export function CategoryDonutChart({
  breakdown,
  categoryMap,
  totalSpent,
  selectedFilter,
  onSelectCategory,
}: CategoryDonutChartProps) {
  const [hoveredCategory, setHoveredCategory] = useState<CategoryId | null>(
    null,
  );

  const getCategory = (id: CategoryId): CategoryConfig =>
    categoryMap[id] ?? DEFAULT_CATEGORY_MAP.other;

  const nonZeroItems = breakdown.filter((item) => item.amount > 0);
  const topItem = nonZeroItems[0] ?? null;

  const activeCategory =
    hoveredCategory ?? (selectedFilter !== 'all' ? selectedFilter : null);
  const activeItem = activeCategory
    ? nonZeroItems.find((item) => item.category === activeCategory) ?? null
    : null;

  const size = 172;
  const strokeWidth = 22;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  // Build SVG stroke offsets
  let cumulativeFraction = 0;
  const segments = nonZeroItems.map((item) => {
    const config = getCategory(item.category);
    const fraction = totalSpent > 0 ? item.amount / totalSpent : 0;
    const dashLength = fraction * circumference;
    const gap = nonZeroItems.length > 1 ? 2.5 : 0;
    const visibleLength = Math.max(0, dashLength - gap);
    const offset = -cumulativeFraction * circumference;
    cumulativeFraction += fraction;

    return {
      ...item,
      visibleLength,
      offset,
      color: config.color,
      label: config.label,
    };
  });

  const handleToggleCategory = (catId: CategoryId) => {
    onSelectCategory(selectedFilter === catId ? 'all' : catId);
  };

  return (
    <section
      aria-labelledby="donut-chart-heading"
      className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_20px_rgba(15,23,42,0.03)]"
    >
      <div className="mb-4">
        <h2
          id="donut-chart-heading"
          className="text-base font-bold text-slate-900"
        >
          Cơ cấu chi tiêu theo danh mục
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {topItem
            ? `Tốn tiền nhất: ${getCategory(topItem.category).label} (${topItem.percentage.toFixed(1).replace('.', ',')}%)`
            : 'Biểu đồ sẽ hiển thị khi bạn thêm khoản chi đầu tiên.'}
        </p>
      </div>

      {totalSpent === 0 ? (
        <div className="py-5 flex flex-col items-center justify-center text-center">
          <div className="relative w-[156px] h-[156px] flex items-center justify-center">
            <svg
              width={156}
              height={156}
              viewBox={`0 0 ${size} ${size}`}
              aria-hidden="true"
            >
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#E2E8F0"
                strokeWidth={strokeWidth}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs text-slate-400">Tổng chi</span>
              <span className="text-base font-bold text-slate-700 tabular-nums">
                0 đ
              </span>
            </div>
          </div>
          <p className="mt-3 text-xs text-slate-400">
            Chưa có khoản chi nào để thống kê
          </p>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row lg:flex-col items-center gap-5">
          {/* Donut SVG */}
          <div className="relative w-[172px] h-[172px] shrink-0 flex items-center justify-center">
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              role="img"
              aria-label="Biểu đồ tròn tỷ lệ chi tiêu theo từng danh mục"
              className="-rotate-90"
            >
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="#F1F5F9"
                strokeWidth={strokeWidth}
              />
              {segments.map((segment) => {
                const isActive =
                  activeCategory === null ||
                  activeCategory === segment.category;
                return (
                  <circle
                    key={segment.category}
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={segment.color}
                    strokeWidth={
                      activeCategory === segment.category
                        ? strokeWidth + 3
                        : strokeWidth
                    }
                    strokeDasharray={`${segment.visibleLength} ${circumference}`}
                    strokeDashoffset={segment.offset}
                    strokeLinecap="butt"
                    opacity={isActive ? 1 : 0.3}
                    className="transition-all duration-200 cursor-pointer"
                    onMouseEnter={() => setHoveredCategory(segment.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    onClick={() => handleToggleCategory(segment.category)}
                  />
                );
              })}
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
              <span className="text-[11px] font-medium text-slate-500 truncate max-w-full">
                {activeItem
                  ? getCategory(activeItem.category).shortLabel
                  : 'Tổng đã tiêu'}
              </span>
              <span className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
                {formatVnd(activeItem ? activeItem.amount : totalSpent)}
              </span>
              {activeItem && (
                <span className="mt-0.5 text-[11px] font-semibold text-slate-500 tabular-nums">
                  {activeItem.percentage.toFixed(1).replace('.', ',')}%
                </span>
              )}
            </div>
          </div>

          {/* Interactive Legend */}
          <ul
            className="w-full flex-1 space-y-1.5"
            aria-label="Chi tiết tỷ lệ danh mục"
          >
            {nonZeroItems.map((item) => {
              const config = getCategory(item.category);
              const isSelected = selectedFilter === item.category;
              return (
                <li key={item.category}>
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredCategory(item.category)}
                    onMouseLeave={() => setHoveredCategory(null)}
                    onClick={() => handleToggleCategory(item.category)}
                    aria-pressed={isSelected}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600 ${
                      isSelected
                        ? 'bg-slate-100 text-slate-950'
                        : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: config.color }}
                        aria-hidden="true"
                      />
                      <span className="text-xs font-medium truncate">
                        {config.label}
                      </span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0 tabular-nums">
                      <span className="text-xs font-semibold text-slate-900">
                        {formatVnd(item.amount)}
                      </span>
                      <span className="text-[11px] text-slate-500 w-10 text-right">
                        {item.percentage.toFixed(0)}%
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
