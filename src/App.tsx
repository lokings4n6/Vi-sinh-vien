import { useEffect, useMemo, useState } from 'react';
import { Database, RotateCcw } from 'lucide-react';
import { BudgetModal } from './components/BudgetModal';
import { BudgetProgress } from './components/BudgetProgress';
import { CategoryDonutChart } from './components/CategoryDonutChart';
import { ConfirmResetModal } from './components/ConfirmResetModal';
import { ExpenseHistory } from './components/ExpenseHistory';
import { Header } from './components/Header';
import { QuickExpenseForm } from './components/QuickExpenseForm';
import { SummaryCards } from './components/SummaryCards';
import {
  buildAllCategories,
  buildCategoryMap,
} from './constants/categories';
import type {
  CategoryId,
  CustomCategory,
  CustomCategoryIconKey,
  Expense,
} from './types/expense';
import {
  calculateBudgetMetrics,
  calculateCategoryBreakdown,
  createSampleExpenses,
  filterExpensesByCategory,
  getCurrentMonthLabel,
  sortExpensesNewestFirst,
} from './utils/finance';
import {
  loadBudgetFromStorage,
  loadCustomCategoriesFromStorage,
  loadExpensesFromStorage,
  saveBudgetToStorage,
  saveCustomCategoriesToStorage,
  saveExpensesToStorage,
} from './utils/storage';

export default function App() {
  const [monthlyBudget, setMonthlyBudget] = useState<number>(() =>
    loadBudgetFromStorage(),
  );
  const [expenses, setExpenses] = useState<Expense[]>(() =>
    loadExpensesFromStorage(),
  );
  const [customCategories, setCustomCategories] = useState<CustomCategory[]>(
    () => loadCustomCategoriesFromStorage(),
  );
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>(
    'all',
  );
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);

  useEffect(() => {
    saveBudgetToStorage(monthlyBudget);
  }, [monthlyBudget]);

  useEffect(() => {
    saveExpensesToStorage(expenses);
  }, [expenses]);

  useEffect(() => {
    saveCustomCategoriesToStorage(customCategories);
  }, [customCategories]);

  const monthLabel = useMemo(() => getCurrentMonthLabel(), []);

  const allCategories = useMemo(
    () => buildAllCategories(customCategories),
    [customCategories],
  );

  const categoryMap = useMemo(
    () => buildCategoryMap(allCategories),
    [allCategories],
  );

  const sortedExpenses = useMemo(
    () => sortExpensesNewestFirst(expenses),
    [expenses],
  );

  const filteredExpenses = useMemo(
    () => filterExpensesByCategory(sortedExpenses, selectedCategory),
    [sortedExpenses, selectedCategory],
  );

  const metrics = useMemo(
    () => calculateBudgetMetrics(monthlyBudget, expenses),
    [monthlyBudget, expenses],
  );

  const breakdown = useMemo(
    () =>
      calculateCategoryBreakdown(
        expenses,
        allCategories.map((c) => c.id),
      ),
    [expenses, allCategories],
  );

  const handleAddCustomCategory = (input: {
    label: string;
    color: string;
    iconKey: CustomCategoryIconKey;
  }): CategoryId => {
    const newId =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? `custom-${crypto.randomUUID()}`
        : `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const created: CustomCategory = {
      id: newId,
      label: input.label,
      color: input.color,
      iconKey: input.iconKey,
    };

    setCustomCategories((prev) => [...prev, created]);
    return newId;
  };

  const handleDeleteCustomCategory = (id: CategoryId) => {
    setCustomCategories((prev) => prev.filter((item) => item.id !== id));
    setExpenses((prev) =>
      prev.map((exp) =>
        exp.category === id ? { ...exp, category: 'other' } : exp,
      ),
    );
    if (selectedCategory === id) {
      setSelectedCategory('all');
    }
  };

  const handleAddExpense = (input: Omit<Expense, 'id' | 'createdAt'>) => {
    const newExpense: Expense = {
      ...input,
      id:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `exp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: Date.now(),
    };
    setExpenses((prev) => [newExpense, ...prev]);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLoadSampleData = () => {
    const sample = createSampleExpenses();
    setExpenses(sample);
    setSelectedCategory('all');
  };

  const handleConfirmReset = () => {
    setExpenses([]);
    setSelectedCategory('all');
    setIsResetModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
      <Header monthLabel={monthLabel} />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 sm:space-y-6">
        {/* Page Heading & Quick Demo Utilities */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 text-balance">
              Ví Sinh Viên - Chống Viêm Màng Túi
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Theo dõi chi tiêu gọn gàng, chủ động hạn mức mỗi ngày cho{' '}
              {monthLabel.toLowerCase()}.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleLoadSampleData}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200/90 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              <Database className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>Nạp dữ liệu mẫu</span>
            </button>

            <button
              type="button"
              onClick={() => setIsResetModalOpen(true)}
              disabled={expenses.length === 0}
              className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-medium text-rose-700 bg-white hover:bg-rose-50 border border-rose-200/80 disabled:opacity-45 disabled:hover:bg-white disabled:cursor-not-allowed rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Làm mới tháng</span>
            </button>
          </div>
        </div>

        {/* Dashboard Summary Cards */}
        <SummaryCards
          metrics={metrics}
          expenseCount={expenses.length}
          onEditBudget={() => setIsBudgetModalOpen(true)}
        />

        {/* Progress Bar & "Viêm màng túi" Alert */}
        <BudgetProgress metrics={metrics} />

        {/* Main Workspace: Left (Quick Add + Donut Chart) & Right (Expense History) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
          <div className="lg:col-span-5 space-y-5 sm:space-y-6">
            <QuickExpenseForm
              categories={allCategories}
              categoryMap={categoryMap}
              onAddExpense={handleAddExpense}
              onAddCustomCategory={handleAddCustomCategory}
              onDeleteCustomCategory={handleDeleteCustomCategory}
            />
            <CategoryDonutChart
              breakdown={breakdown}
              categoryMap={categoryMap}
              totalSpent={metrics.totalSpent}
              selectedFilter={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />
          </div>

          <div className="lg:col-span-7">
            <ExpenseHistory
              expenses={filteredExpenses}
              allExpenseCount={expenses.length}
              categories={allCategories}
              categoryMap={categoryMap}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onDeleteExpense={handleDeleteExpense}
              onLoadSample={handleLoadSampleData}
            />
          </div>
        </div>
      </main>

      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 text-center text-xs text-slate-400">
        Ví Sinh Viên - Chống Viêm Màng Túi · Dữ liệu lưu trực tiếp trên trình
        duyệt của bạn
      </footer>

      <BudgetModal
        isOpen={isBudgetModalOpen}
        currentBudget={monthlyBudget}
        onClose={() => setIsBudgetModalOpen(false)}
        onSave={setMonthlyBudget}
      />

      <ConfirmResetModal
        isOpen={isResetModalOpen}
        expenseCount={expenses.length}
        onCancel={() => setIsResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
