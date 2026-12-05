import React, { useState, useMemo, useDeferredValue } from 'react';
import { Code2, Search, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SkeletonDsaPage } from '../common/SkeletonLoader';
import { DSA_CATEGORIES } from '../../data/dsaTopics';
import { DsaCategory } from '../../types';
import { DsaTableView } from './DsaTableView';
import { DsaPatternGrid } from './DsaPatternGrid';
import { DsaDueQueueView } from './DsaDueQueueView';
import { DsaProblemCard } from './DsaProblemCard';
import { DSA_CATEGORY_ICONS, getLocalDsaToday } from './dsaStyles';
import { EmptyStateCard } from '../common/EmptyStateCard';

export const DsaPracticePage: React.FC = () => {
  const {
    dsaProgress,
    toggleDsaProblem,
    updateDsaNotes,
    advanceDsaReview,
    isDataLoading,
    searchQuery = '',
    dsaCategory,
    setDsaCategory,
    dsaViewMode,
    setDsaViewMode,
  } = useApp();

  const [activeNotesProblemId, setActiveNotesProblemId] = useState<string | null>(null);
  const [activeRecallProblemId, setActiveRecallProblemId] = useState<string | null>(null);

  const todayStr = useMemo(() => getLocalDsaToday(), []);
  const allProblems = useMemo(() => DSA_CATEGORIES.flatMap(c => c.problems), []);

  const solvedProblems = useMemo(
    () => allProblems.filter(p => dsaProgress[p.id]?.status === 'solved'),
    [allProblems, dsaProgress]
  );

  const dueProblems = useMemo(() => {
    return solvedProblems
      .map(p => {
        const prog = dsaProgress[p.id];
        const category = DSA_CATEGORIES.find(c => c.problems.some(cp => cp.id === p.id));
        return {
          ...p,
          categoryName: category?.name || 'DSA',
          prog,
        };
      })
      .filter(item => {
        const prog = item.prog;
        if (!prog || prog.status !== 'solved') return false;
        const stage = Number(prog.repetition_stage ?? 0);
        if (stage >= 4 || !prog.next_review_date) return false;
        return prog.next_review_date <= todayStr;
      });
  }, [solvedProblems, dsaProgress, todayStr]);

  const deferredSearch = useDeferredValue(searchQuery);

  const filteredCategories = useMemo(() => {
    const q = (deferredSearch || '').toLowerCase().trim();

    return DSA_CATEGORIES.map(category => {
      if (dsaCategory !== 'All' && category.id !== dsaCategory) {
        return null;
      }

      const matchingProblems = category.problems.filter(prob => {
        if (!q) return true;
        return (
          prob.title.toLowerCase().includes(q) ||
          prob.difficulty.toLowerCase().includes(q) ||
          category.subtopics.some(s => s.toLowerCase().includes(q))
        );
      });

      if (q && matchingProblems.length === 0 && !category.name.toLowerCase().includes(q)) {
        return null;
      }

      return {
        ...category,
        problems: q ? matchingProblems : category.problems,
      };
    }).filter(Boolean) as DsaCategory[];
  }, [deferredSearch, dsaCategory]);

  if (isDataLoading) {
    return <SkeletonDsaPage />;
  }

  // 1. Due Today View (1-4-7 Spaced Repetition)
  if (dsaViewMode === 'due') {
    return (
      <DsaDueQueueView
        dueProblems={dueProblems}
        activeRecallProblemId={activeRecallProblemId}
        onToggleRecall={setActiveRecallProblemId}
        onAdvanceReview={advanceDsaReview}
        onBackToPatterns={() => setDsaViewMode('patterns')}
      />
    );
  }

  // 2. Table View
  if (dsaViewMode === 'table') {
    const activeNoteProb = activeNotesProblemId
      ? allProblems.find(p => p.id === activeNotesProblemId)
      : null;

    return (
      <div className="w-full pb-20 space-y-3">
        {activeNoteProb && (
          <div className="rounded-2xl border border-orange-500/30 bg-white dark:bg-[#141416] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Notes for {activeNoteProb.title}
              </span>
              <button
                type="button"
                onClick={() => setActiveNotesProblemId(null)}
                className="text-xs text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                Close
              </button>
            </div>
            <textarea
              rows={2}
              defaultValue={dsaProgress[activeNoteProb.id]?.notes || ''}
              onBlur={e => updateDsaNotes(activeNoteProb.id, e.target.value)}
              placeholder="Time/Space complexity, pattern invariants, edge cases..."
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#18181b] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-orange-500/40 resize-y"
            />
          </div>
        )}
        <DsaTableView
          categories={filteredCategories}
          todayStr={todayStr}
          onToggleNotes={probId => setActiveNotesProblemId(probId === activeNotesProblemId ? null : probId)}
        />
      </div>
    );
  }

  // 3. Patterns Grid (when All & no active search)
  if (dsaCategory === 'All' && !deferredSearch.trim()) {
    return (
      <DsaPatternGrid
        categories={DSA_CATEGORIES}
        dsaProgress={dsaProgress}
        onSelectCategory={setDsaCategory}
      />
    );
  }

  // 4. Focused Pattern Problem List (or Search Results)
  return (
    <div className="w-full pb-20 space-y-3">
      {dsaCategory !== 'All' && (
        <div className="flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={() => setDsaCategory('All')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#141416] text-slate-700 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer transition-colors"
          >
            <ArrowLeft size={13} />
            <span>All Patterns</span>
          </button>
        </div>
      )}

      {filteredCategories.length === 0 ? (
        <EmptyStateCard
          icon={<Search size={26} className="text-slate-400 dark:text-zinc-500 opacity-45 mb-2" />}
          title="No matching problems found"
          description="Try searching for a different keyword or pattern"
        />
      ) : (
        filteredCategories.map(category => {
          const categorySolved = category.problems.filter(
            p => dsaProgress[p.id]?.status === 'solved'
          ).length;
          const categoryTotal = category.problems.length;
          const categoryPercent =
            categoryTotal > 0 ? Math.round((categorySolved / categoryTotal) * 100) : 0;
          const isAllSolved = categoryTotal > 0 && categorySolved === categoryTotal;
          const IconComponent = DSA_CATEGORY_ICONS[category.iconName] || Code2;

          return (
            <div
              key={category.id}
              className={`rounded-2xl border bg-white dark:bg-[#141416] overflow-hidden ${
                isAllSolved
                  ? 'border-emerald-200 dark:border-emerald-500/25'
                  : 'border-slate-200/90 dark:border-white/[0.08]'
              }`}
            >
              <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3 bg-slate-50/50 dark:bg-white/[0.02] border-b border-slate-100 dark:border-white/[0.06]">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                      isAllSolved
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                        : 'bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-500/20'
                    }`}
                  >
                    <IconComponent size={17} />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white truncate m-0">
                      {category.name}
                    </h2>
                    <div className="hidden sm:flex flex-wrap items-center gap-1.5 mt-1">
                      {category.subtopics.map((sub, idx) => (
                        <span
                          key={idx}
                          className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-zinc-400"
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-xs font-semibold tabular-nums text-slate-700 dark:text-zinc-300">
                    {categorySolved}/{categoryTotal} Solved
                  </span>
                  <div className="w-20 sm:w-28 h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isAllSolved ? 'bg-emerald-500' : 'bg-orange-500'
                      }`}
                      style={{ width: `${categoryPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {category.problems.map(problem => (
                  <DsaProblemCard
                    key={problem.id}
                    problem={problem}
                    progress={dsaProgress[problem.id]}
                    todayStr={todayStr}
                    isNotesOpen={activeNotesProblemId === problem.id}
                    onToggleProblem={toggleDsaProblem}
                    onToggleNotes={id =>
                      setActiveNotesProblemId(id === activeNotesProblemId ? null : id)
                    }
                    onSaveNotes={updateDsaNotes}
                  />
                ))}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
};

export default DsaPracticePage;
