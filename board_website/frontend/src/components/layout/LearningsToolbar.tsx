import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { LearningCategory } from '../../types';
import {
  LayoutGrid,
  Code,
  BrainCircuit,
  Terminal,
  Lightbulb,
  Table2,
  Plus,
  Sparkles,
  Briefcase,
  BookOpen,
  X,
  ChevronDown,
  Layers,
  Timer,
} from 'lucide-react';
import { RubberSegment } from '../animations/RubberSegment';

export const LearningsToolbar: React.FC = () => {
  const {
    learnings,
    gamification,
    theme,
    activeLearningCategory,
    setActiveLearningCategory,
    learningsLayout,
    setLearningsLayout,
    isFocusSprintOpen,
    setIsFocusSprintOpen,
    openAddLearningModal,
    learningTracks,
    deleteLearningTrack,
  } = useApp();

  const [isTrackOpen, setIsTrackOpen] = useState(false);
  const trackMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (trackMenuRef.current && !trackMenuRef.current.contains(e.target as Node)) {
        setIsTrackOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const getTrackIcon = (name: string) => {
    const n = (name || '').toLowerCase();
    if (n.includes('aptitude') || n.includes('logic') || n.includes('reason')) return <Lightbulb size={13} />;
    if (n.includes('code') || n.includes('dsa') || n.includes('algo') || n.includes('program')) return <Code size={13} />;
    if (n.includes('ai') || n.includes('ml') || n.includes('data') || n.includes('brain')) return <BrainCircuit size={13} />;
    if (n.includes('cs') || n.includes('system') || n.includes('terminal') || n.includes('dev')) return <Terminal size={13} />;
    if (n.includes('design') || n.includes('ui') || n.includes('ux') || n.includes('art')) return <Sparkles size={13} />;
    if (n.includes('finance') || n.includes('business') || n.includes('econ') || n.includes('market')) return <Briefcase size={13} />;
    return <BookOpen size={13} />;
  };

  const trackOptions: Array<{
    id: LearningCategory;
    label: string;
    count: number;
    icon: React.ReactNode;
    canDelete: boolean;
  }> = useMemo(() => {
    const mergedTracks = [...learningTracks];
    const existingCategories = Array.from(new Set(learnings.map(l => l.category).filter(Boolean)));
    existingCategories.forEach(catName => {
      if (
        !mergedTracks.some(
          t => t.name.toLowerCase() === catName.toLowerCase() || t.id.toLowerCase() === catName.toLowerCase()
        )
      ) {
        mergedTracks.push({
          id: catName,
          name: catName,
          color: '#6366f1',
        });
      }
    });

    const mapped = mergedTracks.map(t => {
      const count = learnings.filter(
        l =>
          (l.category || '').toLowerCase() === t.id.toLowerCase() ||
          (l.category || '').toLowerCase() === t.name.toLowerCase()
      ).length;
      return {
        id: t.name,
        label: t.name,
        count,
        icon: getTrackIcon(t.name),
        canDelete: learningTracks.some(lt => lt.id === t.id || lt.name === t.name),
      };
    });

    mapped.sort((a, b) => {
      if ((a.count > 0) !== (b.count > 0)) return b.count > 0 ? 1 : -1;
      return 0;
    });

    return [
      {
        id: 'All',
        label: 'All Tracks',
        count: learnings.length,
        icon: <Layers size={13} />,
        canDelete: false,
      },
      ...mapped,
    ];
  }, [learnings, learningTracks]);

  const activeTrack =
    trackOptions.find(
      t =>
        t.id.toLowerCase() === activeLearningCategory.toLowerCase() ||
        t.label.toLowerCase() === activeLearningCategory.toLowerCase()
    ) || trackOptions[0];

  const totalHours = (gamification.totalMinutes / 60).toFixed(1);
  const currentStreak = gamification.currentStreak ?? gamification.streak ?? 0;

  return (
    <nav className="flex flex-wrap items-center justify-between gap-2 px-2.5 sm:px-6 py-1.5 sm:py-2 bg-white/95 dark:bg-[#09090b]/95 border-b border-slate-200 dark:border-white/[0.08] backdrop-blur-md transition-colors relative">
      {/* LEFT: Live Learning Metrics Pills */}
      <div className="w-full sm:w-auto flex items-center gap-1.5 text-xs overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-[#141416] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 font-medium whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
          <span className="tabular-nums">{learnings.length}</span>
          <span className="text-slate-500 dark:text-zinc-400">{learnings.length === 1 ? 'Note' : 'Notes'}</span>
        </span>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-[#141416] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 font-medium whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
          <span className="tabular-nums">{totalHours}h</span>
          <span className="text-slate-500 dark:text-zinc-400">Logged</span>
        </span>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-[#141416] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 font-medium whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="tabular-nums">{currentStreak}d</span>
          <span className="text-slate-500 dark:text-zinc-400">Streak</span>
        </span>
      </div>

      {/* RIGHT: Track Dropdown, + Add Note, Board | Calendar */}
      <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2 flex-wrap sm:ml-auto">
        {/* Track Dropdown */}
        <div className="relative" ref={trackMenuRef}>
          <button
            type="button"
            onClick={() => setIsTrackOpen(prev => !prev)}
            aria-haspopup="true"
            aria-expanded={isTrackOpen}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#141416] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer whitespace-nowrap transition-all"
            title="Filter by learning track"
          >
            <span className="text-orange-500">{activeTrack.icon}</span>
            <span className="max-w-[140px] truncate">{activeTrack.label}</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-zinc-400">
              {activeTrack.count}
            </span>
            <ChevronDown size={12} className="opacity-70 shrink-0" />
          </button>

          {isTrackOpen && (
            <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 w-60 max-h-72 overflow-y-auto bg-white dark:bg-[#141416] border border-slate-200 dark:border-white/10 rounded-xl shadow-xl z-50 py-1 text-slate-900 dark:text-slate-100">
              {trackOptions.map(opt => {
                const isSelected = activeTrack.id.toLowerCase() === opt.id.toLowerCase();
                return (
                  <div
                    key={opt.id}
                    className={`group flex items-center justify-between px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-white/5 transition-colors ${
                      isSelected ? 'text-orange-600 dark:text-orange-400 font-semibold bg-orange-50 dark:bg-orange-500/10' : 'font-medium'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setActiveLearningCategory(opt.id);
                        setIsTrackOpen(false);
                      }}
                      className="flex-1 min-w-0 flex items-center gap-2 text-left bg-transparent border-0 p-0 cursor-pointer text-inherit font-inherit"
                    >
                      <span className={isSelected ? 'text-orange-500 shrink-0' : 'text-slate-400 shrink-0'}>{opt.icon}</span>
                      <span className="truncate">{opt.label}</span>
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-zinc-400">
                        {opt.count}
                      </span>
                      {opt.canDelete && (
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            deleteLearningTrack(opt.id);
                          }}
                          className="p-0.5 rounded text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer bg-transparent border-0"
                          title={`Delete track ${opt.label}`}
                          aria-label={`Delete track ${opt.label}`}
                        >
                          <X size={11} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Focus Sprint Bar Toggle Button */}
          <button
            type="button"
            onClick={() => setIsFocusSprintOpen(prev => !prev)}
            aria-expanded={isFocusSprintOpen}
            title={isFocusSprintOpen ? 'Hide Focus Sprint bar' : 'Open Focus Sprint timer'}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              isFocusSprintOpen
                ? 'bg-orange-500/15 border-orange-500/40 text-orange-600 dark:text-orange-400'
                : 'bg-white dark:bg-[#141416] border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5'
            }`}
          >
            <Timer size={13} className={isFocusSprintOpen ? 'text-orange-500' : 'text-slate-400'} />
            <span className="hidden md:inline">Focus</span>
          </button>

          {/* + Add Note Button */}
          <button
            type="button"
            className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-orange-500 hover:bg-orange-400 shadow-sm shadow-orange-500/25 transition-all cursor-pointer whitespace-nowrap shrink-0"
            onClick={() => openAddLearningModal()}
            title="Add Daily Learning Note"
            aria-label="Add Note"
          >
            <Plus size={14} strokeWidth={2.5} className="shrink-0" />
            <span className="hidden sm:inline">Add Note</span>
          </button>

          {/* Board | Table Switcher (RubberSegment) */}
          <RubberSegment
            aria-label="Learnings view"
            size="sm"
            radius={9}
            inset={3}
            equalSlots={false}
            trackColor={theme === 'dark' ? '#141416' : '#f1f5f9'}
            thumbColor={theme === 'dark' ? '#27272a' : '#ffffff'}
            textColor={theme === 'dark' ? '#a1a1aa' : '#64748b'}
            activeTextColor={theme === 'dark' ? '#fafafa' : '#0f172a'}
            className="border border-slate-200 dark:border-white/10"
            value={learningsLayout}
            onChange={(val) => {
              if (activeLearningCategory === 'Calendar') setActiveLearningCategory('All');
              setLearningsLayout(val as 'board' | 'table');
            }}
            items={[
              { value: 'board', label: <span className="hidden sm:inline">Board</span>, icon: <LayoutGrid size={13} /> },
              { value: 'table', label: <span className="hidden sm:inline">Table</span>, icon: <Table2 size={13} /> },
            ]}
          />
        </div>
      </div>
    </nav>
  );
};
