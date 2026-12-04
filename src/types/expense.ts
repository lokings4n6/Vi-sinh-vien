export type DefaultCategoryId =
  | 'food'
  | 'transport'
  | 'drinks'
  | 'study'
  | 'other';

export type CategoryId = string;

export type CustomCategoryIconKey =
  | 'tag'
  | 'home'
  | 'shopping'
  | 'entertainment'
  | 'health'
  | 'clothing';

export interface CustomCategory {
  id: string;
  label: string;
  color: string;
  iconKey: CustomCategoryIconKey;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: CategoryId;
  date: string; // YYYY-MM-DD
  createdAt: number;
}

export type BudgetAlertLevel = 'safe' | 'warning' | 'danger';

export interface BudgetMetrics {
  budget: number;
  totalSpent: number;
  remaining: number;
  isOverBudget: boolean;
  overBudgetAmount: number;
  percentUsed: number;
  clampedPercent: number;
  daysRemaining: number;
  dailyLimit: number;
  status: BudgetAlertLevel;
  statusLabel: string;
  statusMessage: string;
}

export interface CategoryBreakdownItem {
  category: CategoryId;
  amount: number;
  percentage: number;
  count: number;
}

export interface ExpenseFormInput {
  title: string;
  amountRaw: string;
  category: CategoryId;
  date: string;
}

export interface ExpenseValidationResult {
  isValid: boolean;
  parsedAmount: number;
  errors: {
    title?: string;
    amount?: string;
    date?: string;
  };
}
