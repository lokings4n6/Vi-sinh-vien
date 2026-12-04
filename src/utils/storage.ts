import {
  CUSTOM_CATEGORY_ICONS,
  DEFAULT_MONTHLY_BUDGET,
} from '../constants/categories';
import type {
  CustomCategory,
  CustomCategoryIconKey,
  Expense,
} from '../types/expense';

const STORAGE_KEY_BUDGET = 'vi_sinh_vien_budget_v1';
const STORAGE_KEY_EXPENSES = 'vi_sinh_vien_expenses_v1';
const STORAGE_KEY_CUSTOM_CATEGORIES = 'vi_sinh_vien_custom_categories_v1';

const VALID_ICON_KEYS = new Set<string>(Object.keys(CUSTOM_CATEGORY_ICONS));

function isValidExpense(value: unknown): value is Expense {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.title === 'string' &&
    typeof item.amount === 'number' &&
    Number.isFinite(item.amount) &&
    item.amount > 0 &&
    typeof item.category === 'string' &&
    item.category.length > 0 &&
    typeof item.date === 'string' &&
    typeof item.createdAt === 'number'
  );
}

function isValidCustomCategory(value: unknown): value is CustomCategory {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.label === 'string' &&
    item.label.trim().length > 0 &&
    typeof item.color === 'string' &&
    /^#[0-9A-Fa-f]{6}$/.test(item.color) &&
    typeof item.iconKey === 'string' &&
    VALID_ICON_KEYS.has(item.iconKey as CustomCategoryIconKey)
  );
}

export function loadBudgetFromStorage(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_BUDGET);
    if (!raw) return DEFAULT_MONTHLY_BUDGET;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      return DEFAULT_MONTHLY_BUDGET;
    }
    return Math.round(parsed);
  } catch {
    return DEFAULT_MONTHLY_BUDGET;
  }
}

export function saveBudgetToStorage(budget: number): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_BUDGET, String(Math.round(budget)));
  } catch {
    // Ignore storage quota or private mode errors cleanly
  }
}

export function loadExpensesFromStorage(): Expense[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_EXPENSES);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidExpense);
  } catch {
    return [];
  }
}

export function saveExpensesToStorage(expenses: Expense[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY_EXPENSES, JSON.stringify(expenses));
  } catch {
    // Ignore storage quota or private mode errors cleanly
  }
}

export function loadCustomCategoriesFromStorage(): CustomCategory[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_CUSTOM_CATEGORIES);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isValidCustomCategory);
  } catch {
    return [];
  }
}

export function saveCustomCategoriesToStorage(
  categories: CustomCategory[],
): void {
  try {
    window.localStorage.setItem(
      STORAGE_KEY_CUSTOM_CATEGORIES,
      JSON.stringify(categories),
    );
  } catch {
    // Ignore storage quota or private mode errors cleanly
  }
}
