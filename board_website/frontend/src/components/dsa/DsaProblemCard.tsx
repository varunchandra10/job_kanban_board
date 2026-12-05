import React from 'react';
import {
  Check,
  ExternalLink,
  Trophy,
  Clock,
  FileText,
} from 'lucide-react';
import { DsaProblem, DsaProblemProgress } from '../../types';
import { getDifficultyBadgeClass } from './dsaStyles';

interface DsaProblemCardProps {
  problem: DsaProblem;
  progress?: DsaProblemProgress;
  todayStr: string;
  isNotesOpen: boolean;
  onToggleProblem: (problemId: string) => void;
  onToggleNotes: (problemId: string) => void;
  onSaveNotes: (problemId: string, notes: string) => void;
}

/**
 * Single DSA problem row with completion toggle, 1-4-7 review status, difficulty badge, and inline notes drawer.
 */
export const DsaProblemCard: React.FC<DsaProblemCardProps> = ({
  problem,
  progress,
  todayStr,
  isNotesOpen,
  onToggleProblem,
  onToggleNotes,
  onSaveNotes,
}) => {
  const isSolved = progress?.status === 'solved';
  const hasNotes = Boolean(progress?.notes?.trim());
  const diffColor = getDifficultyBadgeClass(problem.difficulty);

  const renderReviewBadge = () => {
    if (!isSolved) return null;
    const stage = Number(progress?.repetition_stage ?? 0);
    const nextDate = progress?.next_review_date;
    const isDue = stage < 4 && nextDate && nextDate <= todayStr;

    if (stage >= 4) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
          <Trophy size={10} className="shrink-0" />
          <span className="hidden sm:inline">Mastered</span>
        </span>
      );
    }

    const stageLabel = stage === 0 ? 'Day 1' : stage === 1 ? 'Day 4' : 'Day 7';

    if (isDue) {
      return (
        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
          <Clock size={10} className="shrink-0" />
          <span>{stageLabel} Due</span>
        </span>
      );
    }

    return (
      <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-zinc-400 border border-slate-200 dark:border-white/10 hidden sm:inline-flex">
        {stageLabel} ({nextDate || 'Scheduled'})
      </span>
    );
  };

  return (
    <div
      className={`p-2.5 sm:px-5 sm:py-3 transition-colors ${
        isSolved
          ? 'bg-slate-50/40 dark:bg-white/[0.015]'
          : 'hover:bg-slate-50/70 dark:hover:bg-white/[0.02]'
      }`}
    >
      <div className="flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onToggleProblem(problem.id)}
            className={`h-5 w-5 rounded-md flex items-center justify-center transition-all cursor-pointer shrink-0 ${
              isSolved
                ? 'bg-emerald-500 text-white shadow-xs'
                : 'border border-slate-300 dark:border-white/20 hover:border-orange-500 text-transparent'
            }`}
            title={isSolved ? 'Mark as Unsolved' : 'Mark as Solved'}
          >
            <Check size={13} strokeWidth={3} className={isSolved ? 'opacity-100' : 'opacity-0'} />
          </button>

          <a
            href={problem.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`text-xs sm:text-sm font-medium truncate transition-colors hover:text-orange-600 dark:hover:text-orange-400 inline-flex items-center gap-1.5 min-w-0 flex-1 no-underline ${
              isSolved
                ? 'text-slate-500 dark:text-zinc-500 line-through'
                : 'text-slate-800 dark:text-slate-200'
            }`}
          >
            <span className="truncate">{problem.title}</span>
            <ExternalLink size={11} className="opacity-40 shrink-0" />
          </a>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {renderReviewBadge()}

          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${diffColor}`}>
            {problem.difficulty}
          </span>

          <button
            type="button"
            onClick={() => onToggleNotes(problem.id)}
            className={`h-7 w-7 rounded-lg flex items-center justify-center text-xs transition-colors cursor-pointer border ${
              hasNotes
                ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'
                : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 border-transparent hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
            title={hasNotes ? 'Edit Problem Notes' : 'Add Problem Notes'}
          >
            <FileText size={12} />
          </button>
        </div>
      </div>

      {isNotesOpen && (
        <div className="mt-3 pl-8 pr-2 pt-2 pb-1 animate-in fade-in slide-in-from-top-1 duration-150">
          <label className="block text-[11px] font-semibold text-slate-500 dark:text-zinc-400 mb-1">
            Personal Notes &amp; Approach (Time / Space Complexity, Edge Cases):
          </label>
          <textarea
            rows={2}
            defaultValue={progress?.notes || ''}
            onBlur={e => onSaveNotes(problem.id, e.target.value)}
            placeholder="e.g. Use hashmap to store complement (target - num). Time: O(N), Space: O(N)..."
            className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/40 no-scrollbar resize-y"
          />
          <p className="text-[10px] text-slate-400 mt-1">
            Notes automatically save to your database when you click outside.
          </p>
        </div>
      )}
    </div>
  );
};
