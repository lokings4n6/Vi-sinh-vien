import { Wallet } from 'lucide-react';

interface HeaderProps {
  monthLabel: string;
}

export function Header({ monthLabel }: HeaderProps) {
  return (
    <header className="bg-white border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Wallet className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
          </div>
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            Ví Sinh Viên
          </span>
        </div>

        <span className="text-xs sm:text-sm font-medium text-slate-500 whitespace-nowrap shrink-0 tabular-nums">
          {monthLabel}
        </span>
      </div>
    </header>
  );
}
