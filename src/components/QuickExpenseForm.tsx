import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { FolderPlus, Plus, X } from 'lucide-react';
import {
  CUSTOM_CATEGORY_COLORS,
  CUSTOM_CATEGORY_ICONS,
  QUICK_EXPENSE_AMOUNTS,
  type CategoryConfig,
} from '../constants/categories';
import type {
  CategoryId,
  CustomCategoryIconKey,
  Expense,
} from '../types/expense';
import {
  formatDigitsWithDots,
  getTodayIsoDate,
  validateCustomCategoryName,
  validateExpenseInput,
} from '../utils/finance';

interface QuickExpenseFormProps {
  categories: CategoryConfig[];
  categoryMap: Record<CategoryId, CategoryConfig>;
  onAddExpense: (expense: Omit<Expense, 'id' | 'createdAt'>) => void;
  onAddCustomCategory: (input: {
    label: string;
    color: string;
    iconKey: CustomCategoryIconKey;
  }) => CategoryId;
  onDeleteCustomCategory: (id: CategoryId) => void;
}

const ICON_KEYS = Object.keys(CUSTOM_CATEGORY_ICONS) as CustomCategoryIconKey[];

export function QuickExpenseForm({
  categories,
  categoryMap,
  onAddExpense,
  onAddCustomCategory,
  onDeleteCustomCategory,
}: QuickExpenseFormProps) {
  const [amountRaw, setAmountRaw] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<CategoryId>('food');
  const [date, setDate] = useState(() => getTodayIsoDate());
  const [errors, setErrors] = useState<{
    title?: string;
    amount?: string;
    date?: string;
  }>({});

  // Custom category inline creator state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryColor, setNewCategoryColor] = useState<string>(
    CUSTOM_CATEGORY_COLORS[0].hex,
  );
  const [newCategoryIcon, setNewCategoryIcon] =
    useState<CustomCategoryIconKey>('tag');
  const [showCustomOptions, setShowCustomOptions] = useState(false);
  const [customCategoryError, setCustomCategoryError] = useState<string | null>(
    null,
  );

  const safeSelectedCategory = categoryMap[category] ? category : 'food';
  const activeCategory = categoryMap[safeSelectedCategory] ?? categories[0];

  const handleAmountChange = (value: string) => {
    setAmountRaw(formatDigitsWithDots(value));
    if (errors.amount) {
      setErrors((prev) => ({ ...prev, amount: undefined }));
    }
  };

  const handleQuickAmount = (amount: number) => {
    setAmountRaw(formatDigitsWithDots(String(amount)));
    if (errors.amount) {
      setErrors((prev) => ({ ...prev, amount: undefined }));
    }
  };

  const handleCreateCustomCategory = () => {
    const existingLabels = categories.map((item) => item.label);
    const validation = validateCustomCategoryName(
      newCategoryName,
      existingLabels,
    );

    if (!validation.isValid) {
      setCustomCategoryError(validation.error ?? 'Tên danh mục không hợp lệ.');
      return;
    }

    const createdId = onAddCustomCategory({
      label: validation.trimmedName,
      color: newCategoryColor,
      iconKey: newCategoryIcon,
    });

    setCategory(createdId);
    setNewCategoryName('');
    setCustomCategoryError(null);
    setShowCustomOptions(false);

    // Cycle to the next distinct color automatically for the next custom folder
    const currentIndex = CUSTOM_CATEGORY_COLORS.findIndex(
      (c) => c.hex === newCategoryColor,
    );
    const nextColor =
      CUSTOM_CATEGORY_COLORS[(currentIndex + 1) % CUSTOM_CATEGORY_COLORS.length]
        .hex;
    setNewCategoryColor(nextColor);
  };

  const handleCustomCategoryKeyDown = (
    event: KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleCreateCustomCategory();
    }
  };

  const handleRemoveCustomCategory = (id: CategoryId) => {
    if (safeSelectedCategory === id) {
      setCategory('food');
    }
    onDeleteCustomCategory(id);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateExpenseInput({
      title,
      amountRaw,
      category: safeSelectedCategory,
      date,
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    onAddExpense({
      title: title.trim(),
      amount: validation.parsedAmount,
      category: safeSelectedCategory,
      date,
    });

    setAmountRaw('');
    setTitle('');
    setDate(getTodayIsoDate());
    setErrors({});
  };

  return (
    <section
      aria-labelledby="quick-expense-heading"
      className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.05),0_6px_20px_rgba(15,23,42,0.03)]"
    >
      <div className="mb-5">
        <h2
          id="quick-expense-heading"
          className="text-base font-bold text-slate-900"
        >
          Thêm khoản chi nhanh
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Ghi lại ngay sau khi chi để ví không bị thất thoát âm thầm.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Số tiền */}
        <div>
          <label
            htmlFor="expense-amount"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Số tiền (VNĐ)
          </label>
          <div className="relative">
            <input
              id="expense-amount"
              name="amount"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={amountRaw}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="50.000"
              aria-invalid={Boolean(errors.amount)}
              aria-describedby={
                errors.amount ? 'expense-amount-error' : undefined
              }
              className={`w-full h-12 pl-4 pr-12 rounded-xl border text-lg font-bold tabular-nums text-slate-900 placeholder:text-slate-300 bg-slate-50/70 focus:bg-white transition-colors focus:outline-none focus:ring-2 ${
                errors.amount
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                  : 'border-slate-200 focus:border-emerald-600 focus:ring-emerald-100'
              }`}
            />
            <span
              aria-hidden="true"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400"
            >
              đ
            </span>
          </div>

          <div
            className="mt-2 flex flex-wrap gap-1.5"
            aria-label="Chọn nhanh số tiền"
          >
            {QUICK_EXPENSE_AMOUNTS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleQuickAmount(preset)}
                className="min-h-[32px] px-2.5 py-1 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200/80 hover:text-slate-900 rounded-lg transition-colors tabular-nums whitespace-nowrap shrink-0"
              >
                {preset / 1000}k
              </button>
            ))}
          </div>

          {errors.amount && (
            <p
              id="expense-amount-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600"
            >
              {errors.amount}
            </p>
          )}
        </div>

        {/* Tên khoản chi */}
        <div>
          <label
            htmlFor="expense-title"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Tên khoản chi
          </label>
          <input
            id="expense-title"
            name="title"
            type="text"
            maxLength={80}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) {
                setErrors((prev) => ({ ...prev, title: undefined }));
              }
            }}
            placeholder={activeCategory.placeholder}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'expense-title-error' : undefined}
            className={`w-full h-11 px-3.5 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50/70 focus:bg-white transition-colors focus:outline-none focus:ring-2 ${
              errors.title
                ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                : 'border-slate-200 focus:border-emerald-600 focus:ring-emerald-100'
            }`}
          />
          {errors.title && (
            <p
              id="expense-title-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600"
            >
              {errors.title}
            </p>
          )}
        </div>

        {/* Danh mục + Ô tạo thư mục/danh mục tùy thích */}
        <fieldset>
          <legend className="block text-sm font-medium text-slate-700 mb-2">
            Danh mục
          </legend>

          <div className="grid grid-cols-2 gap-2">
            {categories.map((item) => {
              const Icon = item.icon;
              const isSelected = safeSelectedCategory === item.id;

              if (item.isCustom) {
                return (
                  <div
                    key={item.id}
                    className={`flex items-stretch rounded-xl border overflow-hidden transition-all ${
                      isSelected
                        ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setCategory(item.id)}
                      className="flex-1 min-w-0 flex items-center gap-2 min-h-[42px] pl-3 pr-1.5 py-2 text-left text-xs font-semibold focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-emerald-600"
                    >
                      <Icon
                        className="w-4 h-4 shrink-0"
                        style={{ color: isSelected ? '#FFFFFF' : item.color }}
                        aria-hidden="true"
                      />
                      <span className="whitespace-nowrap truncate">
                        {item.label}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomCategory(item.id)}
                      aria-label={`Xóa danh mục ${item.label}`}
                      title={`Xóa danh mục ${item.label}`}
                      className={`w-8 shrink-0 inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-rose-500 ${
                        isSelected
                          ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                          : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                      }`}
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setCategory(item.id)}
                  className={`flex items-center gap-2 min-h-[42px] px-3 py-2 rounded-xl border text-left text-xs font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
                    isSelected
                      ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon
                    className="w-4 h-4 shrink-0"
                    style={{ color: isSelected ? '#FFFFFF' : item.color }}
                    aria-hidden="true"
                  />
                  <span className="whitespace-nowrap truncate">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Ô tạo thêm thư mục/danh mục tùy thích */}
          <div className="mt-2.5 pt-2.5 border-t border-slate-100">
            <label htmlFor="custom-category-input" className="sr-only">
              Tạo danh mục mới
            </label>
            <div className="flex items-center gap-2">
              <input
                id="custom-category-input"
                type="text"
                maxLength={28}
                value={newCategoryName}
                onFocus={() => setShowCustomOptions(true)}
                onChange={(e) => {
                  setNewCategoryName(e.target.value);
                  if (customCategoryError) setCustomCategoryError(null);
                  if (!showCustomOptions) setShowCustomOptions(true);
                }}
                onKeyDown={handleCustomCategoryKeyDown}
                placeholder="Tạo danh mục mới (VD: Tiền trọ, Mua sắm)..."
                aria-invalid={Boolean(customCategoryError)}
                aria-describedby={
                  customCategoryError ? 'custom-category-error' : undefined
                }
                className={`flex-1 min-w-0 h-10 px-3 rounded-xl border text-xs text-slate-900 placeholder:text-slate-400 bg-slate-50/70 focus:bg-white transition-colors focus:outline-none focus:ring-2 ${
                  customCategoryError
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-200 focus:border-emerald-600 focus:ring-emerald-100'
                }`}
              />
              <button
                type="button"
                onClick={handleCreateCustomCategory}
                aria-label="Tạo danh mục mới"
                className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                <FolderPlus className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Tạo mục</span>
              </button>
            </div>

            {showCustomOptions && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <div
                  className="flex items-center gap-1.5"
                  role="group"
                  aria-label="Chọn màu danh mục mới"
                >
                  {CUSTOM_CATEGORY_COLORS.map((swatch) => {
                    const active = newCategoryColor === swatch.hex;
                    return (
                      <button
                        key={swatch.hex}
                        type="button"
                        onClick={() => setNewCategoryColor(swatch.hex)}
                        aria-label={`Chọn màu ${swatch.label}`}
                        aria-pressed={active}
                        className={`w-6 h-6 rounded-full transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                          active ? 'scale-110 ring-2 ring-offset-2 ring-slate-900' : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    );
                  })}
                </div>

                <div
                  className="flex items-center gap-1"
                  role="group"
                  aria-label="Chọn biểu tượng danh mục mới"
                >
                  {ICON_KEYS.map((key) => {
                    const entry = CUSTOM_CATEGORY_ICONS[key];
                    const IconComp = entry.icon;
                    const active = newCategoryIcon === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setNewCategoryIcon(key)}
                        aria-label={`Chọn biểu tượng ${entry.label}`}
                        aria-pressed={active}
                        className={`w-7 h-7 rounded-lg inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-600 ${
                          active
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800'
                        }`}
                      >
                        <IconComp className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {customCategoryError && (
              <p
                id="custom-category-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-red-600"
              >
                {customCategoryError}
              </p>
            )}
          </div>
        </fieldset>

        {/* Ngày chi */}
        <div>
          <label
            htmlFor="expense-date"
            className="block text-sm font-medium text-slate-700 mb-1.5"
          >
            Ngày chi
          </label>
          <input
            id="expense-date"
            name="date"
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              if (errors.date) {
                setErrors((prev) => ({ ...prev, date: undefined }));
              }
            }}
            aria-invalid={Boolean(errors.date)}
            aria-describedby={errors.date ? 'expense-date-error' : undefined}
            className={`w-full h-11 px-3.5 rounded-xl border text-sm text-slate-900 tabular-nums bg-slate-50/70 focus:bg-white transition-colors focus:outline-none focus:ring-2 ${
              errors.date
                ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                : 'border-slate-200 focus:border-emerald-600 focus:ring-emerald-100'
            }`}
          />
          {errors.date && (
            <p
              id="expense-date-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-red-600"
            >
              {errors.date}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="w-full min-h-[46px] px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white text-sm font-semibold rounded-xl transition-all inline-flex items-center justify-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Thêm khoản chi</span>
        </button>
      </form>
    </section>
  );
}
