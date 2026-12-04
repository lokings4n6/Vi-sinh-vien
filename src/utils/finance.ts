import type {
  BudgetAlertLevel,
  BudgetMetrics,
  CategoryBreakdownItem,
  CategoryId,
  Expense,
  ExpenseFormInput,
  ExpenseValidationResult,
} from '../types/expense';

export const CATEGORY_IDS: CategoryId[] = [
  'food',
  'transport',
  'drinks',
  'study',
  'other',
];

/**
 * Formats a number in Vietnamese Dong format, e.g. 50000 -> "50.000 đ".
 */
export function formatVnd(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const sign = safe < 0 ? '-' : '';
  const digits = Math.abs(safe)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${digits} đ`;
}

/**
 * Formats raw numeric digits with dot thousands separators for input display, e.g. "50000" -> "50.000".
 */
export function formatDigitsWithDots(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  const normalized = digits.replace(/^0+(?=\d)/, '');
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/**
 * Parses a formatted VNĐ string or raw numeric string into a positive integer (or 0 if empty/invalid).
 */
export function parseVndInput(raw: string): number {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return 0;
  const parsed = Number.parseInt(digits, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Returns local ISO date string "YYYY-MM-DD".
 */
export function getTodayIsoDate(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Formats "YYYY-MM-DD" to Vietnamese "DD/MM/YYYY" without timezone drift.
 */
export function formatDateVi(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const [year, month, day] = parts;
  return `${day}/${month}/${year}`;
}

/**
 * Formats the current month label in Vietnamese, e.g. "Tháng 12/2026".
 */
export function getCurrentMonthLabel(referenceDate: Date = new Date()): string {
  return `Tháng ${referenceDate.getMonth() + 1}/${referenceDate.getFullYear()}`;
}

/**
 * Calculates how many days remain in the current month, inclusive of today (minimum 1).
 */
export function getDaysRemainingInMonth(
  referenceDate: Date = new Date(),
): number {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const currentDay = referenceDate.getDate();
  return Math.max(1, daysInMonth - currentDay + 1);
}

/**
 * Evaluates the "Viêm màng túi" alert status based on percentage of budget used.
 * - < 60%: safe (green)
 * - 60% to 85% (inclusive): warning (amber/orange)
 * - > 85%: danger (red)
 */
export function evaluateBudgetAlert(percentUsed: number): {
  status: BudgetAlertLevel;
  statusLabel: string;
  statusMessage: string;
} {
  if (percentUsed < 60) {
    return {
      status: 'safe',
      statusLabel: 'Ổn áp',
      statusMessage: 'Tình hình ổn áp, ví vẫn còn dày!',
    };
  }
  if (percentUsed <= 85) {
    return {
      status: 'warning',
      statusLabel: 'Cảnh báo nhẹ',
      statusMessage: 'Chậm lại chút nhé, bớt trà sữa kẻo cuối tháng hối hận!',
    };
  }
  return {
    status: 'danger',
    statusLabel: 'Báo động đỏ',
    statusMessage: 'Báo động đỏ! Chuẩn bị tinh thần ăn mì tôm cuối tháng!',
  };
}

/**
 * Computes all dashboard metrics from budget, expenses, and reference date.
 */
export function calculateBudgetMetrics(
  budget: number,
  expenses: Expense[],
  referenceDate: Date = new Date(),
): BudgetMetrics {
  const safeBudget = Math.max(0, Math.round(budget));
  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const remaining = safeBudget - totalSpent;
  const isOverBudget = remaining < 0;
  const overBudgetAmount = isOverBudget ? Math.abs(remaining) : 0;
  const percentUsed =
    safeBudget > 0 ? (totalSpent / safeBudget) * 100 : totalSpent > 0 ? 100 : 0;
  const clampedPercent = Math.min(100, Math.max(0, percentUsed));
  const daysRemaining = getDaysRemainingInMonth(referenceDate);
  const dailyLimit =
    remaining > 0 ? Math.floor(remaining / daysRemaining) : 0;
  const alert = evaluateBudgetAlert(percentUsed);

  return {
    budget: safeBudget,
    totalSpent,
    remaining,
    isOverBudget,
    overBudgetAmount,
    percentUsed,
    clampedPercent,
    daysRemaining,
    dailyLimit,
    ...alert,
  };
}

/**
 * Calculates total and percentage per category, sorted descending by spend.
 */
export function calculateCategoryBreakdown(
  expenses: Expense[],
  categoryIds: CategoryId[] = CATEGORY_IDS,
): CategoryBreakdownItem[] {
  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const totals = new Map<CategoryId, { amount: number; count: number }>();

  for (const id of categoryIds) {
    totals.set(id, { amount: 0, count: 0 });
  }

  for (const expense of expenses) {
    const entry = totals.get(expense.category);
    if (entry) {
      entry.amount += expense.amount;
      entry.count += 1;
    } else {
      totals.set(expense.category, { amount: expense.amount, count: 1 });
    }
  }

  return Array.from(totals.entries())
    .map(([category, entry]) => {
      const percentage = totalSpent > 0 ? (entry.amount / totalSpent) * 100 : 0;
      return {
        category,
        amount: entry.amount,
        percentage,
        count: entry.count,
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

/**
 * Validates a custom category name against existing category labels (case-insensitive).
 */
export function validateCustomCategoryName(
  rawName: string,
  existingLabels: string[],
): { isValid: boolean; trimmedName: string; error?: string } {
  const trimmedName = rawName.trim().replace(/\s+/g, ' ');
  if (!trimmedName) {
    return {
      isValid: false,
      trimmedName,
      error: 'Vui lòng nhập tên danh mục muốn tạo.',
    };
  }
  if (trimmedName.length > 28) {
    return {
      isValid: false,
      trimmedName,
      error: 'Tên danh mục tối đa 28 ký tự.',
    };
  }
  const normalized = trimmedName.toLocaleLowerCase('vi-VN');
  const isDuplicate = existingLabels.some(
    (label) => label.trim().toLocaleLowerCase('vi-VN') === normalized,
  );
  if (isDuplicate) {
    return {
      isValid: false,
      trimmedName,
      error: 'Danh mục này đã tồn tại.',
    };
  }
  return { isValid: true, trimmedName };
}

/**
 * Sorts expenses newest first (by expense date descending, then createdAt descending).
 */
export function sortExpensesNewestFirst(expenses: Expense[]): Expense[] {
  return [...expenses].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt - a.createdAt;
  });
}

/**
 * Filters expenses by category ('all' returns all items).
 */
export function filterExpensesByCategory(
  expenses: Expense[],
  category: CategoryId | 'all',
): Expense[] {
  if (category === 'all') return expenses;
  return expenses.filter((item) => item.category === category);
}

/**
 * Validates quick expense form input with Vietnamese error messages.
 */
export function validateExpenseInput(
  input: ExpenseFormInput,
): ExpenseValidationResult {
  const errors: ExpenseValidationResult['errors'] = {};
  const trimmedTitle = input.title.trim();
  const parsedAmount = parseVndInput(input.amountRaw);

  if (!trimmedTitle) {
    errors.title = 'Vui lòng nhập tên khoản chi (VD: Cơm tấm, Đổ xăng).';
  } else if (trimmedTitle.length > 80) {
    errors.title = 'Tên khoản chi tối đa 80 ký tự.';
  }

  if (parsedAmount <= 0) {
    errors.amount = 'Vui lòng nhập số tiền lớn hơn 0 đ.';
  } else if (parsedAmount > 1_000_000_000) {
    errors.amount = 'Số tiền quá lớn, vui lòng kiểm tra lại.';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    errors.date = 'Vui lòng chọn ngày chi hợp lệ.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    parsedAmount,
    errors,
  };
}

/**
 * Generates 6 familiar Vietnamese student expenses anchored to the current month.
 */
export function createSampleExpenses(
  referenceDate: Date = new Date(),
): Expense[] {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const todayDay = referenceDate.getDate();

  const makeDateInMonth = (daysAgo: number): string => {
    const day = Math.max(1, todayDay - daysAgo);
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  };

  const baseTime = referenceDate.getTime();

  return [
    {
      id: 'sample-1',
      title: 'Cơm tấm sườn bì chả',
      amount: 45_000,
      category: 'food',
      date: makeDateInMonth(0),
      createdAt: baseTime - 1_000,
    },
    {
      id: 'sample-2',
      title: 'Trà sữa trân châu đường đen',
      amount: 55_000,
      category: 'drinks',
      date: makeDateInMonth(0),
      createdAt: baseTime - 2_000,
    },
    {
      id: 'sample-3',
      title: 'Đổ xăng đầy bình xe máy',
      amount: 75_000,
      category: 'transport',
      date: makeDateInMonth(1),
      createdAt: baseTime - 3_000,
    },
    {
      id: 'sample-4',
      title: 'Photo giáo trình & mua vở',
      amount: 165_000,
      category: 'study',
      date: makeDateInMonth(2),
      createdAt: baseTime - 4_000,
    },
    {
      id: 'sample-5',
      title: 'Đi chợ nấu ăn phòng trọ',
      amount: 420_000,
      category: 'food',
      date: makeDateInMonth(3),
      createdAt: baseTime - 5_000,
    },
    {
      id: 'sample-6',
      title: 'Cắt tóc & đồ dùng cá nhân',
      amount: 140_000,
      category: 'other',
      date: makeDateInMonth(4),
      createdAt: baseTime - 6_000,
    },
  ];
}
