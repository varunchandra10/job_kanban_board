import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { DSA_CATEGORIES } from '../../data/dsaTopics';
import {
  Layers,
  ChevronDown,
  LayoutGrid,
  Brain,
  Table2,
} from 'lucide-react';
import { RubberSegment } from '../animations/RubberSegment';

export const DsaToolbar: React.FC = () => {
  const {
    dsaProgress,
    theme,
    dsaCategory,
    setDsaCategory,
    dsaViewMode,
    setDsaViewMode,
  } = useApp();

  const [isCatOpen, setIsCatOpen] = useState(false);
  const catMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (catMenuRef.current && !catMenuRef.current.contains(e.target as Node)) {
        setIsCatOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const todayStr = useMemo(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: tz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date());
    } catch {
      return new Date().toISOString().slice(0, 10);
    }
  }, []);

  const stats = useMemo(() => {
    const allProblems = DSA_CATEGORIES.flatMap(c => c.problems);
    const total = allProblems.length;
    let solved = 0;
    let mastered = 0;
    let due = 0;
    const diff = {
      Easy: { solved: 0, total: 0 },
      Medium: { solved: 0, total: 0 },
      Hard: { solved: 0, total: 0 },
    };

    allProblems.forEach(p => {
      diff[p.difficulty].total += 1;
      const prog = dsaProgress?.[p.id];
      if (prog?.status === 'solved') {
        solved += 1;
        diff[p.difficulty].solved += 1;
        const stage = Number(prog.repetition_stage ?? 0);
        if (stage >= 4) {
          mastered += 1;
        } else if (prog.next_review_date && prog.next_review_date <= todayStr) {
          due += 1;
        }
      }
    });

    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    return { total, solved, mastered, due, pct, diff };
  }, [dsaProgress, todayStr]);

  const activeCategoryObj = DSA_CATEGORIES.find(c => c.id === dsaCategory);

  return (
    <nav className="flex flex-wrap items-center justify-between gap-2 px-2.5 sm:px-6 py-1.5 sm:py-2 bg-white/95 dark:bg-[#09090b]/95 border-b border-slate-200 dark:border-white/[0.08] backdrop-blur-md transition-colors relative">
      {/* LEFT: Live DSA Mastery & Spaced Repetition Pills */}
      <div className="w-full sm:w-auto flex items-center gap-1.5 text-xs overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-[#141416] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 font-medium whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
          <span className="tabular-nums">{stats.solved}/{stats.total}</span>
          <span className="text-slate-500 dark:text-zinc-400">({stats.pct}%)</span>
        </span>

        <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-[#141416] border border-slate-200/80 dark:border-white/[0.08] text-emerald-600 dark:text-emerald-400 font-medium whitespace-nowrap">
          <span className="text-slate-500 dark:text-zinc-400">Easy</span>
          <span className="tabular-nums">{stats.diff.Easy.solved}/{stats.diff.Easy.total}</span>
        </span>

        <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-[#141416] border border-slate-200/80 dark:border-white/[0.08] text-amber-600 dark:text-amber-400 font-medium whitespace-nowrap">
          <span className="text-slate-500 dark:text-zinc-400">Med</span>
          <span className="tabular-nums">{stats.diff.Medium.solved}/{stats.diff.Medium.total}</span>
        </span>

        <span className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-[#141416] border border-slate-200/80 dark:border-white/[0.08] text-rose-600 dark:text-rose-400 font-medium whitespace-nowrap">
          <span className="text-slate-500 dark:text-zinc-400">Hard</span>
          <span className="tabular-nums">{stats.diff.Hard.solved}/{stats.diff.Hard.total}</span>
        </span>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-[#141416] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 font-medium whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="tabular-nums">{stats.mastered}</span>
          <span className="text-slate-500 dark:text-zinc-400">Mastered</span>
        </span>

        {stats.due > 0 && (
          <button
            type="button"
            onClick={() => setDsaViewMode(dsaViewMode === 'due' ? 'patterns' : 'due')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
              dsaViewMode === 'due'
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400'
                : 'bg-slate-50 dark:bg-[#141416] border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-zinc-300 hover:border-amber-500/30'
            }`}
            title="View spaced repetition reviews due today"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span className="tabular-nums">{stats.due}</span>
            <span>Due</span>
          </button>
        )}
      </div>

      {/* RIGHT: Category Dropdown, Expand/Collapse, Patterns | Due | Table */}
      <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2 flex-wrap sm:ml-auto">
        {/* Category Dropdown */}
        {dsaViewMode !== 'due' && (
          <div className="relative" ref={catMenuRef}>
            <button
              type="button"
              onClick={() => setIsCatOpen(prev => !prev)}
              aria-haspopup="true"
              aria-expanded={isCatOpen}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#141416] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer whitespace-nowrap transition-all"
              title="Filter by DSA pattern"
            >
              <Layers size={13} className="text-orange-500 shrink-0" />
              <span className="max-w-[135px] truncate">
                {activeCategoryObj ? activeCategoryObj.name : 'All Patterns'}
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-zinc-400">
                {activeCategoryObj ? activeCategoryObj.problems.length : DSA_CATEGORIES.length}
              </span>
              <ChevronDown size={12} className="opacity-70 shrink-0" />
            </button>

            {isCatOpen && (
              <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 w-64 max-h-80 overflow-y-auto bg-white dark:bg-[#141416] border border-slate-200 dark:border-white/10 rounded-xl shadow-xl z-50 py-1 text-slate-900 dark:text-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setDsaCategory('All');
                    setIsCatOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-white/5 transition-colors flex items-center justify-between cursor-pointer ${
                    dsaCategory === 'All'
                      ? 'text-orange-600 dark:text-orange-400 font-semibold bg-orange-50 dark:bg-orange-500/10'
                      : 'font-medium'
                  }`}
                >
                  <span>All Patterns</span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-zinc-400">
                    {DSA_CATEGORIES.length}
                  </span>
                </button>
                <div className="h-px bg-slate-200 dark:bg-white/10 my-1" />
                {DSA_CATEGORIES.map(c => {
                  const isSelected = dsaCategory === c.id;
                  const solvedInCat = c.problems.filter(p => dsaProgress?.[p.id]?.status === 'solved').length;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setDsaCategory(c.id);
                        setIsCatOpen(false);
                      }}
                      className={`w-full text-left px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-white/5 transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isSelected
                          ? 'text-orange-600 dark:text-orange-400 font-semibold bg-orange-50 dark:bg-orange-500/10'
                          : 'font-medium'
                      }`}
                    >
                      <span className="truncate">{c.name}</span>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-zinc-400 shrink-0">
                        {solvedInCat}/{c.problems.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center gap-1.5">
          {/* Patterns | Due | Table Switcher (RubberSegment) */}
          <RubberSegment
            aria-label="DSA view mode"
            size="sm"
            radius={9}
            inset={3}
            equalSlots={false}
            trackColor={theme === 'dark' ? '#141416' : '#f1f5f9'}
            thumbColor={theme === 'dark' ? '#27272a' : '#ffffff'}
            textColor={theme === 'dark' ? '#a1a1aa' : '#64748b'}
            activeTextColor={theme === 'dark' ? '#fafafa' : '#0f172a'}
            className="border border-slate-200 dark:border-white/10"
            value={dsaViewMode}
            onChange={(val) => setDsaViewMode(val as 'patterns' | 'due' | 'table')}
            items={[
              { value: 'patterns', label: <span className="hidden sm:inline">Patterns</span>, icon: <LayoutGrid size={13} /> },
              {
                value: 'due',
                label: (
                  <span className="hidden sm:inline-flex items-center gap-1">
                    <span>Due</span>
                    {stats.due > 0 && (
                      <span className="text-[10px] font-semibold px-1 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400">
                        {stats.due}
                      </span>
                    )}
                  </span>
                ),
                icon: <Brain size={13} />,
              },
              { value: 'table', label: <span className="hidden sm:inline">Table</span>, icon: <Table2 size={13} /> },
            ]}
          />
        </div>
      </div>
    </nav>
  );
};
