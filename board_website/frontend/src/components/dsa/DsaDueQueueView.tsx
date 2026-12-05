import React from 'react';
import {
  Brain,
  ArrowLeft,
  Sparkles,
  ExternalLink,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { DsaProblem, DsaProblemProgress } from '../../types';
import { getDifficultyBadgeClass } from './dsaStyles';
import { EmptyStateCard } from '../common/EmptyStateCard';

export interface DueDsaProblem extends DsaProblem {
  categoryName: string;
  prog?: DsaProblemProgress;
}

interface DsaDueQueueViewProps {
  dueProblems: DueDsaProblem[];
  activeRecallProblemId: string | null;
  onToggleRecall: (problemId: string | null) => void;
  onAdvanceReview: (problemId: string, action: 'advance' | 'reset') => void;
  onBackToPatterns: () => void;
}

/**
 * 1-4-7 Spaced Repetition Review Queue for due DSA problems.
 */
export const DsaDueQueueView: React.FC<DsaDueQueueViewProps> = ({
  dueProblems,
  activeRecallProblemId,
  onToggleRecall,
  onAdvanceReview,
  onBackToPatterns,
}) => {
  return (
    <div className="w-full pb-20 space-y-4">
      <div className="flex items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center">
            <Brain size={16} />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white m-0">
              Spaced Repetition Queue
            </h1>
            <p className="text-xs text-slate-500 dark:text-zinc-400 m-0">
              Active recall on Day 1, 4 &amp; 7
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBackToPatterns}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141416] text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
        >
          <ArrowLeft size={13} />
          <span>All Patterns</span>
        </button>
      </div>

      {dueProblems.length === 0 ? (
        <EmptyStateCard
          variant="solid"
          icon={
            <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-3">
              <Sparkles size={18} />
            </div>
          }
          title="All caught up! No reviews due today."
          description="Solve problems from the Patterns tab to add them to your 1-4-7 spaced repetition queue."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {dueProblems.map(problem => {
            const currentStage = Number(problem.prog?.repetition_stage ?? 0);
            const isRecallOpen = activeRecallProblemId === problem.id;
            const notes = problem.prog?.notes?.trim();

            const stageBadge =
              currentStage === 0
                ? {
                    label: 'Review 1 · Day 1',
                    desc: 'Recall pattern & invariants',
                    color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
                  }
                : currentStage === 1
                ? {
                    label: 'Review 2 · Day 4',
                    desc: 'Re-check core edge cases',
                    color: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30',
                  }
                : {
                    label: 'Review 3 · Day 7',
                    desc: 'Final check → Mastered',
                    color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
                  };

            const diffColor = getDifficultyBadgeClass(problem.difficulty);

            return (
              <div
                key={problem.id}
                className="p-4 rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#141416] space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <a
                      href={problem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-orange-600 dark:hover:text-orange-400 inline-flex items-center gap-1.5 no-underline"
                    >
                      <span className="truncate">{problem.title}</span>
                      <ExternalLink size={11} className="opacity-45 shrink-0" />
                    </a>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${diffColor}`}>
                        {problem.difficulty}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                        {problem.categoryName}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${stageBadge.color}`}
                  >
                    <Clock size={10} />
                    <span>{stageBadge.label}</span>
                  </span>
                </div>

                {isRecallOpen && (
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#0c0c0e] border border-slate-200/80 dark:border-white/[0.06] text-xs space-y-1.5">
                    <div className="font-semibold text-orange-600 dark:text-orange-400 text-[11px]">
                      Recall Check: {stageBadge.desc}
                    </div>
                    {notes ? (
                      <p className="text-[11px] text-slate-600 dark:text-zinc-300 whitespace-pre-wrap font-mono max-h-24 overflow-y-auto m-0">
                        {notes}
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-400 italic m-0">No notes saved yet.</p>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                  <button
                    type="button"
                    onClick={() => onToggleRecall(isRecallOpen ? null : problem.id)}
                    className="text-xs font-medium px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                  >
                    {isRecallOpen ? 'Hide Notes' : 'Quick Recall'}
                  </button>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onAdvanceReview(problem.id, 'reset')}
                      className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 px-2 py-1 rounded cursor-pointer"
                      title="Reset to Day 1"
                    >
                      <RotateCcw size={10} className="inline mr-1" />
                      Reset
                    </button>

                    <button
                      type="button"
                      onClick={() => onAdvanceReview(problem.id, 'advance')}
                      className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer transition-colors"
                    >
                      <Sparkles size={11} />
                      <span>Mastered (+15 XP)</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
