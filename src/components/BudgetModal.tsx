import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { BUDGET_PRESETS } from '../constants/categories';
import {
  formatDigitsWithDots,
  formatVnd,
  parseVndInput,
} from '../utils/finance';

interface BudgetModalProps {
  isOpen: boolean;
  currentBudget: number;
  onClose: () => void;
  onSave: (nextBudget: number) => void;
}

export function BudgetModal({
  isOpen,
  currentBudget,
  onClose,
  onSave,
}: BudgetModalProps) {
  const [rawInput, setRawInput] = useState(() =>
    formatDigitsWithDots(String(currentBudget)),
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setRawInput(formatDigitsWithDots(String(currentBudget)));
      setError(null);
    }
  }, [isOpen, currentBudget]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = parseVndInput(rawInput);
    if (parsed < 10_000) {
      setError('Ngân sách tháng cần ít nhất 10.000 đ.');
      return;
    }
    if (parsed > 1_000_000_000) {
      setError('Ngân sách quá lớn, vui lòng nhập lại.');
      return;
    }
    onSave(parsed);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="budget-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4">
          <h2
            id="budget-modal-title"
            className="text-lg font-bold text-slate-900"
          >
            Thiết lập ngân sách tháng
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại ngân sách"
            className="w-9 h-9 rounded-xl inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-1.5 text-sm text-slate-500">
          Nhập tổng số tiền bạn dự định chi tiêu trong tháng này để ứng dụng tự
          tính hạn mức mỗi ngày.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="monthly-budget-input"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Tổng ngân sách tháng (VNĐ)
            </label>
            <div className="relative">
              <input
                id="monthly-budget-input"
                type="text"
                inputMode="numeric"
                autoFocus
                value={rawInput}
                onChange={(e) => {
                  setRawInput(formatDigitsWithDots(e.target.value));
                  setError(null);
                }}
                placeholder="3.000.000"
                className={`w-full h-12 pl-4 pr-12 rounded-xl border text-lg font-bold tabular-nums text-slate-900 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 ${
                  error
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
            {error && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                {error}
              </p>
            )}
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">
              Gợi ý mức ngân sách sinh viên
            </p>
            <div className="grid grid-cols-2 gap-2">
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setRawInput(formatDigitsWithDots(String(preset)));
                    setError(null);
                  }}
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 hover:border-emerald-600 hover:bg-emerald-50/60 text-xs font-semibold text-slate-700 tabular-nums transition-colors"
                >
                  {formatVnd(preset)}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors"
            >
              Lưu ngân sách
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
