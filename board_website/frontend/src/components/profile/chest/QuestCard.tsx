import React from 'react';
import { Check } from 'lucide-react';

interface QuestCardProps {
  questNumber: number;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  accent: 'blue' | 'purple' | 'amber';
  progressLabel: string | number;
  targetLabel: string | number;
  percentage: number;
  completed: boolean;
}

const ACCENT_MAP = {
  blue: {
    iconBox: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    label: 'text-blue-600 dark:text-blue-400',
    progressText: 'text-blue-600 dark:text-blue-400',
    bar: 'bg-gradient-to-r from-blue-500 to-indigo-500',
  },
  purple: {
    iconBox: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    label: 'text-purple-600 dark:text-purple-400',
    progressText: 'text-purple-600 dark:text-purple-400',
    bar: 'bg-gradient-to-r from-purple-500 to-pink-500',
  },
  amber: {
    iconBox: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    label: 'text-amber-600 dark:text-amber-400',
    progressText: 'text-amber-600 dark:text-amber-400',
    bar: 'bg-gradient-to-r from-amber-500 to-emerald-500',
  },
};

export const QuestCard: React.FC<QuestCardProps> = ({
  questNumber,
  title,
  subtitle,
  icon,
  accent,
  progressLabel,
  targetLabel,
  percentage,
  completed,
}) => {
  const tone = ACCENT_MAP[accent];

  return (
    <div className="p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.02] flex items-center justify-between gap-4 transition-all hover:bg-slate-50 dark:hover:bg-white/[0.04]">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl border shrink-0 ${tone.iconBox}`}>
          {icon}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-bold uppercase tracking-wider ${tone.label}`}>
              Quest {questNumber}
            </span>
            {completed && (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                <Check size={10} strokeWidth={3} />
                Completed
              </span>
            )}
          </div>
          <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
            {title}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5 truncate">{subtitle}</div>
        </div>
      </div>

      <div className="flex flex-col items-end gap-1.5 shrink-0 w-28 sm:w-36">
        <div className="flex items-center gap-1 font-mono text-xs font-bold text-slate-800 dark:text-slate-100 tabular-nums">
          <span className={tone.progressText}>{progressLabel}</span>
          <span className="text-slate-400">/</span>
          <span>{targetLabel}</span>
        </div>
        <div className="w-full h-2 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${tone.bar}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
};
