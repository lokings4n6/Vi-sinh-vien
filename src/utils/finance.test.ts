import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBudgetMetrics,
  calculateCategoryBreakdown,
  createSampleExpenses,
  evaluateBudgetAlert,
  filterExpensesByCategory,
  formatDateVi,
  formatDigitsWithDots,
  formatVnd,
  getDaysRemainingInMonth,
  parseVndInput,
  sortExpensesNewestFirst,
  validateCustomCategoryName,
  validateExpenseInput,
} from './finance';
import type { Expense } from '../types/expense';

test('formatVnd formats positive, zero, and negative VNĐ values accurately', () => {
  assert.equal(formatVnd(50000), '50.000 đ');
  assert.equal(formatVnd(3000000), '3.000.000 đ');
  assert.equal(formatVnd(0), '0 đ');
  assert.equal(formatVnd(-125000), '-125.000 đ');
  assert.equal(formatVnd(45000.6), '45.001 đ');
});

test('parseVndInput and formatDigitsWithDots handle user formatting', () => {
  assert.equal(parseVndInput('50.000 đ'), 50000);
  assert.equal(parseVndInput('3,000,000'), 3000000);
  assert.equal(parseVndInput(''), 0);
  assert.equal(formatDigitsWithDots('0050000'), '50.000');
  assert.equal(formatDigitsWithDots('abc'), '');
});

test('formatDateVi formats ISO date strings cleanly', () => {
  assert.equal(formatDateVi('2026-12-03'), '03/12/2026');
});

test('getDaysRemainingInMonth includes today and handles month ends and leap years', () => {
  // Dec has 31 days: on Dec 3 -> 31 - 3 + 1 = 29 days
  assert.equal(getDaysRemainingInMonth(new Date(2026, 11, 3)), 29);
  // Last day of month -> 1 day remaining (never divide by 0)
  assert.equal(getDaysRemainingInMonth(new Date(2026, 11, 31)), 1);
  // Leap year Feb 2024 has 29 days: on Feb 28 -> 2 days remaining
  assert.equal(getDaysRemainingInMonth(new Date(2024, 1, 28)), 2);
});

test('evaluateBudgetAlert switches cleanly at 60% and 85% thresholds', () => {
  assert.equal(evaluateBudgetAlert(0).status, 'safe');
  assert.equal(evaluateBudgetAlert(59.99).status, 'safe');
  assert.equal(evaluateBudgetAlert(60).status, 'warning');
  assert.equal(evaluateBudgetAlert(85).status, 'warning');
  assert.equal(evaluateBudgetAlert(85.01).status, 'danger');
  assert.equal(evaluateBudgetAlert(120).status, 'danger');
});

test('calculateBudgetMetrics computes remaining, daily limit, and overspend accurately', () => {
  const refDate = new Date(2026, 11, 22); // Dec 22 -> 10 days remaining (22..31)
  const expenses: Expense[] = [
    {
      id: '1',
      title: 'Cơm tấm',
      amount: 500_000,
      category: 'food',
      date: '2026-12-22',
      createdAt: 100,
    },
    {
      id: '2',
      title: 'Đổ xăng',
      amount: 500_000,
      category: 'transport',
      date: '2026-12-21',
      createdAt: 90,
    },
  ];

  const metrics = calculateBudgetMetrics(3_000_000, expenses, refDate);
  assert.equal(metrics.totalSpent, 1_000_000);
  assert.equal(metrics.remaining, 2_000_000);
  assert.equal(metrics.daysRemaining, 10);
  assert.equal(metrics.dailyLimit, 200_000);
  assert.equal(metrics.isOverBudget, false);
  assert.equal(metrics.status, 'safe');

  // Overspent scenario clamps daily limit to 0 and triggers danger
  const overMetrics = calculateBudgetMetrics(800_000, expenses, refDate);
  assert.equal(overMetrics.remaining, -200_000);
  assert.equal(overMetrics.isOverBudget, true);
  assert.equal(overMetrics.overBudgetAmount, 200_000);
  assert.equal(overMetrics.dailyLimit, 0);
  assert.equal(overMetrics.clampedPercent, 100);
  assert.equal(overMetrics.status, 'danger');
});

test('calculateCategoryBreakdown aggregates and sorts by spend descending', () => {
  const expenses: Expense[] = [
    { id: '1', title: 'Trà sữa', amount: 50_000, category: 'drinks', date: '2026-12-03', createdAt: 1 },
    { id: '2', title: 'Cơm tấm', amount: 100_000, category: 'food', date: '2026-12-03', createdAt: 2 },
    { id: '3', title: 'Bún bò', amount: 50_000, category: 'food', date: '2026-12-02', createdAt: 3 },
  ];

  const breakdown = calculateCategoryBreakdown(expenses);
  assert.equal(breakdown[0].category, 'food');
  assert.equal(breakdown[0].amount, 150_000);
  assert.equal(breakdown[0].percentage, 75);
  assert.equal(breakdown[0].count, 2);

  assert.equal(breakdown[1].category, 'drinks');
  assert.equal(breakdown[1].amount, 50_000);
  assert.equal(breakdown[1].percentage, 25);
});

test('sortExpensesNewestFirst and filterExpensesByCategory behave accurately', () => {
  const list: Expense[] = [
    { id: 'a', title: 'Old', amount: 10_000, category: 'food', date: '2026-12-01', createdAt: 500 },
    { id: 'b', title: 'SameDayOlder', amount: 20_000, category: 'drinks', date: '2026-12-03', createdAt: 100 },
    { id: 'c', title: 'SameDayNewer', amount: 30_000, category: 'food', date: '2026-12-03', createdAt: 200 },
  ];

  const sorted = sortExpensesNewestFirst(list);
  assert.deepEqual(
    sorted.map((item) => item.id),
    ['c', 'b', 'a'],
  );

  const foodOnly = filterExpensesByCategory(sorted, 'food');
  assert.deepEqual(
    foodOnly.map((item) => item.id),
    ['c', 'a'],
  );
});

test('validateExpenseInput rejects empty title or invalid amount and accepts valid data', () => {
  const invalid = validateExpenseInput({
    title: '   ',
    amountRaw: '0',
    category: 'food',
    date: '',
  });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.title);
  assert.ok(invalid.errors.amount);
  assert.ok(invalid.errors.date);

  const valid = validateExpenseInput({
    title: 'Cơm tấm sườn',
    amountRaw: '45.000',
    category: 'food',
    date: '2026-12-03',
  });
  assert.equal(valid.isValid, true);
  assert.equal(valid.parsedAmount, 45000);
});

test('createSampleExpenses generates 6 valid expenses in the current month', () => {
  const sample = createSampleExpenses(new Date(2026, 11, 3));
  assert.equal(sample.length, 6);
  for (const item of sample) {
    assert.ok(item.amount > 0);
    assert.ok(item.date.startsWith('2026-12-'));
  }
});

test('validateCustomCategoryName validates empty, duplicate, long, and valid names', () => {
  const existing = ['Ăn uống', 'Đi lại/Xăng xe', 'Tiền trọ'];

  assert.equal(validateCustomCategoryName('   ', existing).isValid, false);
  assert.equal(validateCustomCategoryName('tiền trọ', existing).isValid, false);
  assert.equal(
    validateCustomCategoryName('A'.repeat(29), existing).isValid,
    false,
  );

  const ok = validateCustomCategoryName('  Mua   sắm  ', existing);
  assert.equal(ok.isValid, true);
  assert.equal(ok.trimmedName, 'Mua sắm');
});

test('calculateCategoryBreakdown includes custom category IDs accurately', () => {
  const expenses: Expense[] = [
    { id: '1', title: 'Phòng trọ', amount: 1_500_000, category: 'custom-rent', date: '2026-12-03', createdAt: 1 },
    { id: '2', title: 'Cơm tấm', amount: 500_000, category: 'food', date: '2026-12-03', createdAt: 2 },
  ];

  const breakdown = calculateCategoryBreakdown(expenses, [
    'food',
    'transport',
    'drinks',
    'study',
    'other',
    'custom-rent',
  ]);
  assert.equal(breakdown[0].category, 'custom-rent');
  assert.equal(breakdown[0].amount, 1_500_000);
  assert.equal(breakdown[0].percentage, 75);
});

