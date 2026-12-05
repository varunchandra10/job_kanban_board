import React, { useMemo, useState } from 'react';
import { DsaCategory, DsaProblem } from '../../types';
import { useApp } from '../../context/AppContext';
import {
  ArrowUpDown,
  Check,
  Clock,
  ExternalLink,
  FileText,
  Trophy,
} from 'lucide-react';
import { EmptyStateCard } from '../common/EmptyStateCard';

interface DsaTableViewProps {
  categories: DsaCategory[];
  todayStr: string;
  onToggleNotes: (problemId: string) => void;
}

type SortField = 'title' | 'category' | 'difficulty' | 'status';

const DIFF_ORDER: Record<DsaProblem['difficulty'], number> = {
  Easy: 0,
  Medium: 1,
  Hard: 2,
};

export const DsaTableView: React.FC<DsaTableViewProps> = ({
  categories,
  todayStr,
  onToggleNotes,
}) => {
  const { dsaProgress, toggleDsaProblem } = useApp();
  const [sortField, setSortField] = useState<SortField>('category');
  const [sortAsc, setSortAsc] = useState(true);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(prev => !prev);
    } else {
      setSortField(field);
      setSortAsc(field !== 'status');
    }
  };

  const rows = useMemo(() => {
    const flat = categories.flatMap(cat =>
      cat.problems.map(prob => ({
        ...prob,
        categoryName: cat.name,
      }))
    );

    flat.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else if (sortField === 'category') {
        cmp = a.categoryName.localeCompare(b.categoryName);
      } else if (sortField === 'difficulty') {
        cmp = DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty];
      } else {
        const sa = dsaProgress[a.id]?.status === 'solved' ? 1 : 0;
        const sb = dsaProgress[b.id]?.status === 'solved' ? 1 : 0;
        cmp = sa - sb;
      }
      return sortAsc ? cmp : -cmp;
    });

    return flat;
  }, [categories, dsaProgress, sortField, sortAsc]);

  const getDiffClass = (difficulty: DsaProblem['difficulty']) => {
    if (difficulty === 'Easy') {
      return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20';
    }
    if (difficulty === 'Medium') {
      return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20';
    }
    return 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20';
  };

  if (rows.length === 0) {
    return (
      <EmptyStateCard
        title="No matching problems"
        description="Try clearing your search or selecting All Patterns above."
      />
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#141416] overflow-hidden">
      {/* Mobile Stacked Card-List (< sm) */}
      <div className="sm:hidden divide-y divide-slate-100 dark:divide-white/[0.06]">
        {rows.map(problem => {
          const isSolved = dsaProgress[problem.id]?.status === 'solved';
          const hasNotes = Boolean(dsaProgress[problem.id]?.notes?.trim());
          return (
            <div key={problem.id} className="p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleDsaProblem(problem.id)}
                    className={`mt-0.5 h-5 w-5 rounded-md flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                      isSolved
                        ? 'bg-emerald-500 text-white shadow-xs'
                        : 'border border-slate-300 dark:border-white/20 hover:border-orange-500 text-transparent'
                    }`}
                    aria-label={isSolved ? 'Mark as unsolved' : 'Mark as solved'}
                  >
                    <Check size={13} strokeWidth={3} className={isSolved ? 'opacity-100' : 'opacity-0'} />
                  </button>
                  <div className="min-w-0">
                    <a
                      href={problem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`text-sm font-semibold inline-flex items-center gap-1 hover:text-orange-600 dark:hover:text-orange-400 no-underline ${
                        isSolved ? 'text-slate-500 dark:text-zinc-400 line-through' : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      <span className="truncate">{problem.title}</span>
                      <ExternalLink size={11} className="opacity-45 shrink-0" />
                    </a>
                    <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                      {problem.categoryName}
                    </div>
                  </div>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border shrink-0 ${getDiffClass(problem.difficulty)}`}>
                  {problem.difficulty}
                </span>
              </div>

              <div className="flex items-center justify-between pl-7">
                <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                  {isSolved ? 'Solved' : 'Unsolved'}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleNotes(problem.id)}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border cursor-pointer ${
                    hasNotes
                      ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'
                      : 'border-slate-200 dark:border-white/10 text-slate-500 dark:text-zinc-400'
                  }`}
                >
                  <FileText size={10} />
                  <span>{hasNotes ? 'Notes' : 'Add Note'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop/Tablet Sortable Table (>= sm) */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs min-w-[700px]">
          <thead className="sticky top-0 z-10 bg-slate-50/95 dark:bg-[#18181b]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-zinc-400">
            <tr>
              <th className="py-2.5 px-4 font-semibold w-12">
                <button
                  type="button"
                  onClick={() => toggleSort('status')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer bg-transparent border-0 p-0 font-inherit"
                >
                  <span>Done</span>
                  <ArrowUpDown size={11} className={sortField === 'status' ? 'text-orange-500' : 'opacity-50'} />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('title')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer bg-transparent border-0 p-0 font-inherit"
                >
                  <span>Problem</span>
                  <ArrowUpDown size={11} className={sortField === 'title' ? 'text-orange-500' : 'opacity-50'} />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('category')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer bg-transparent border-0 p-0 font-inherit"
                >
                  <span>Pattern</span>
                  <ArrowUpDown size={11} className={sortField === 'category' ? 'text-orange-500' : 'opacity-50'} />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('difficulty')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer bg-transparent border-0 p-0 font-inherit"
                >
                  <span>Difficulty</span>
                  <ArrowUpDown size={11} className={sortField === 'difficulty' ? 'text-orange-500' : 'opacity-50'} />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">Review</th>
              <th className="py-2.5 px-4 font-semibold text-right">Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {rows.map(problem => {
              const prog = dsaProgress[problem.id];
              const isSolved = prog?.status === 'solved';
              const hasNotes = Boolean(prog?.notes?.trim());
              const stage = Number(prog?.repetition_stage ?? 0);
              const nextDate = prog?.next_review_date;
              const isDue = isSolved && stage < 4 && Boolean(nextDate && nextDate <= todayStr);

              return (
                <tr key={problem.id} className="hover:bg-slate-50/90 dark:hover:bg-white/[0.03] transition-colors">
                  <td className="py-2.5 px-4">
                    <button
                      type="button"
                      onClick={() => toggleDsaProblem(problem.id)}
                      className={`h-5 w-5 rounded-md flex items-center justify-center transition-all cursor-pointer ${
                        isSolved
                          ? 'bg-emerald-500 text-white shadow-xs'
                          : 'border border-slate-300 dark:border-white/20 hover:border-orange-500 text-transparent'
                      }`}
                      title={isSolved ? 'Mark as Unsolved' : 'Mark as Solved'}
                    >
                      <Check size={13} strokeWidth={3} className={isSolved ? 'opacity-100' : 'opacity-0'} />
                    </button>
                  </td>

                  <td className="py-2.5 px-3">
                    <a
                      href={problem.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`font-semibold inline-flex items-center gap-1.5 hover:text-orange-600 dark:hover:text-orange-400 no-underline ${
                        isSolved ? 'text-slate-500 dark:text-zinc-400 line-through' : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      <span>{problem.title}</span>
                      <ExternalLink size={11} className="opacity-40 shrink-0" />
                    </a>
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap text-slate-600 dark:text-zinc-300">
                    {problem.categoryName}
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${getDiffClass(problem.difficulty)}`}>
                      {problem.difficulty}
                    </span>
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {!isSolved ? (
                      <span className="text-slate-400 dark:text-zinc-600">—</span>
                    ) : stage >= 4 ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        <Trophy size={10} />
                        <span>Mastered</span>
                      </span>
                    ) : isDue ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
                        <Clock size={10} />
                        <span>{stage === 0 ? 'Day 1 Due' : stage === 1 ? 'Day 4 Due' : 'Day 7 Due'}</span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                        {stage === 0 ? 'Day 1' : stage === 1 ? 'Day 4' : 'Day 7'} ({nextDate || 'Scheduled'})
                      </span>
                    )}
                  </td>

                  <td className="py-2.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onToggleNotes(problem.id)}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium border cursor-pointer transition-colors ${
                        hasNotes
                          ? 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20'
                          : 'border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5'
                      }`}
                    >
                      <FileText size={11} />
                      <span>{hasNotes ? 'Edit' : 'Note'}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
