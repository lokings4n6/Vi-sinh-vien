import { Database, Receipt, Trash2 } from 'lucide-react';
import {
  DEFAULT_CATEGORY_MAP,
  type CategoryConfig,
} from '../constants/categories';
import type { CategoryId, Expense } from '../types/expense';
import { formatDateVi, formatVnd } from '../utils/finance';

interface ExpenseHistoryProps {
  expenses: Expense[];
  allExpenseCount: number;
  categories: CategoryConfig[];
  categoryMap: Record<CategoryId, CategoryConfig>;
  selectedCategory: CategoryId | 'all';
  onSelectCategory: (category: CategoryId | 'all') => void;
  onDeleteExpense: (id: string) => void;
  onLoadSample: () => void;
}

export function ExpenseHistory({
  expenses,
  allExpenseCount,
  categories,
  categoryMap,
  selectedCategory,
  onSelectCategory,
  onDeleteExpense,
  onLoadSample,
}: ExpenseHistoryProps) {
  const filteredTotal = expenses.reduce((sum, item) => sum + item.amount, 0);
  const getCategory = (id: CategoryId): CategoryConfig =>
    categoryMap[id] ?? DEFAULT_CATEGORY_MAP.other;

  return (
    <section
      aria-labelledby="expense-history-heading"
      className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_20px_rgba(15,23,42,0.03)] flex flex-col h-full"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id="expense-history-heading"
          className="text-base font-bold text-slate-900"
        >
          Lịch sử chi tiêu
        </h2>
        <p
          data-testid="history-summary"
          className="text-xs text-slate-500 tabular-nums"
        >
          {expenses.length} khoản{' '}
          <span aria-hidden="true" className="mx-1 text-slate-300">
            ·
          </span>{' '}
          <span className="font-semibold text-slate-700">
            {formatVnd(filteredTotal)}
          </span>
        </p>
      </div>

      {/* Category Filter Tabs */}
      <div
        role="group"
        aria-label="Lọc lịch sử theo danh mục"
        className="mt-4 flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          aria-pressed={selectedCategory === 'all'}
          onClick={() => onSelectCategory('all')}
          className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
          }`}
        >
          Tất cả ({allExpenseCount})
        </button>

        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => onSelectCategory(cat.id)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Expense List or Empty State */}
      {allExpenseCount === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3.5">
            <Receipt className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900">
            Chưa có khoản chi nào trong tháng này
          </h3>
          <p className="mt-1 text-xs text-slate-500 max-w-xs leading-relaxed">
            Nhập khoản chi đầu tiên ở biểu mẫu bên cạnh hoặc dùng dữ liệu mẫu để
            xem thử nhanh các thống kê.
          </p>
          <button
            type="button"
            onClick={onLoadSample}
            className="mt-4 inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition-colors"
          >
            <Database className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            <span>Nạp dữ liệu mẫu</span>
          </button>
        </div>
      ) : expenses.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
          <p className="text-sm font-semibold text-slate-900">
            Không có khoản chi nào thuộc mục{' '}
            {selectedCategory !== 'all'
              ? getCategory(selectedCategory).label
              : ''}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Bạn đang giữ ví rất tốt ở danh mục này!
          </p>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="mt-4 min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 transition-colors"
          >
            Xem tất cả khoản chi
          </button>
        </div>
      ) : (
        <ul
          data-testid="expense-list"
          className="mt-4 divide-y divide-slate-100"
        >
          {expenses.map((expense) => {
            const cat = getCategory(expense.category);
            const Icon = cat.icon;

            return (
              <li
                key={expense.id}
                className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-2.5 sm:gap-3 group"
              >
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 ${cat.softBg}`}
                    style={
                      cat.isCustom
                        ? { backgroundColor: `${cat.color}18` }
                        : undefined
                    }
                  >
                    <Icon
                      className="w-4 h-4 sm:w-5 sm:h-5"
                      style={{ color: cat.color }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {expense.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 flex items-center gap-1.5 truncate">
                      <span className="truncate">{cat.label}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="tabular-nums shrink-0">
                        {formatDateVi(expense.date)}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                  <span className="text-sm font-bold text-slate-900 tabular-nums whitespace-nowrap">
                    -{formatVnd(expense.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteExpense(expense.id)}
                    aria-label={`Xóa khoản chi ${expense.title}`}
                    title="Xóa khoản chi này"
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl inline-flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
