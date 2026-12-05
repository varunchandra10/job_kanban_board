import React, { useState, useEffect, useMemo, useDeferredValue } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { APTITUDE_TOPICS } from '../../utils/constants';
import { LearningCard } from './LearningCard';
import { LearningsTableView } from './LearningsTableView';
import { SkeletonLearningCard, SkeletonLearningsBoard } from '../common/SkeletonLoader';
import { FocusSprintBar } from './FocusSprintBar';
import {
  Inbox,
  Code,
  BrainCircuit,
  Terminal,
  Lightbulb,
  BookOpen,
  X,
  Sparkles,
  ChevronDown,
  Briefcase,
  Plus,
} from 'lucide-react';

export const LearningsBoard: React.FC = () => {
  const {
    learnings,
    activeLearningCategory,
    learningsLayout,
    isFocusSprintOpen,
    searchQuery,
    openAddLearningModal,
    learningTracks,
    isDataLoading,
  } = useApp();

  // Collapsed tracks state (open by default, closed only when user clicks button)
  const [collapsedTracks, setCollapsedTracks] = useState<Record<string, boolean>>({});

  const toggleTrack = (trackId: string) => {
    setCollapsedTracks(prev => ({
      ...prev,
      [trackId]: !prev[trackId],
    }));
  };

  // Aptitude specific filters
  const [aptitudeStream, setAptitudeStream] = useState<'All' | 'English' | 'Quants' | 'Reasoning'>('All');
  const [aptitudeTopic, setAptitudeTopic] = useState<string>('All');

  // Defer search query so typing stays smooth on accounts with many notes
  const deferredSearch = useDeferredValue(searchQuery);

  // Filter learnings with useDeferredValue and useMemo
  const filteredLearnings = useMemo(() => {
    const q = (deferredSearch || '').trim().toLowerCase();

    return learnings.filter(l => {
      // 1. Category Filter from Toolbar
      if (activeLearningCategory !== 'All' && activeLearningCategory !== 'Calendar') {
        if ((l.category || '').toLowerCase() !== activeLearningCategory.toLowerCase()) return false;
      }

      // 2. Aptitude Stream Filter
      if ((l.category || '').toUpperCase().includes('APTITUDE')) {
        if (aptitudeStream !== 'All') {
          const streamLower = aptitudeStream.toLowerCase();
          const text = [l.title, l.topic, l.notes, l.tags].join(' ').toLowerCase();
          if (!text.includes(streamLower)) return false;
        }

        if (aptitudeTopic !== 'All') {
          const topicLower = aptitudeTopic.toLowerCase();
          const text = [l.title, l.topic, l.notes, l.tags].join(' ').toLowerCase();
          if (!text.includes(topicLower)) return false;
        }
      }

      // 3. Search Query Filter
      if (q) {
        const matchTitle = (l.title || '').toLowerCase().includes(q);
        const matchTopic = (l.topic || '').toLowerCase().includes(q);
        const matchNotes = (l.notes || '').toLowerCase().includes(q);
        const matchTags = (l.tags || '').toLowerCase().includes(q);
        if (!matchTitle && !matchTopic && !matchNotes && !matchTags) return false;
      }

      return true;
    });
  }, [learnings, activeLearningCategory, aptitudeStream, aptitudeTopic, deferredSearch]);

  // Combine user tracks with any orphan categories present in existing learnings
  const tracksToDisplay = useMemo(() => {
    const existingCategories = Array.from(new Set(learnings.map(l => l.category).filter(Boolean)));
    const allTracks = [...learningTracks];
    existingCategories.forEach(catName => {
      if (!allTracks.some(t => t.name.toLowerCase() === catName.toLowerCase() || t.id.toLowerCase() === catName.toLowerCase())) {
        allTracks.push({
          id: catName,
          name: catName,
          color: '#6366f1',
        });
      }
    });

    const filtered = activeLearningCategory === 'All' || activeLearningCategory === 'Calendar'
      ? allTracks
      : allTracks.filter(
          t =>
            t.id.toLowerCase() === activeLearningCategory.toLowerCase() ||
            t.name.toLowerCase() === activeLearningCategory.toLowerCase()
        );

    // Place tracks that have notes ahead of empty tracks
    return [...filtered].sort((a, b) => {
      const countA = filteredLearnings.filter(
        l => (l.category || '').toLowerCase() === a.id.toLowerCase() || (l.category || '').toLowerCase() === a.name.toLowerCase()
      ).length;
      const countB = filteredLearnings.filter(
        l => (l.category || '').toLowerCase() === b.id.toLowerCase() || (l.category || '').toLowerCase() === b.name.toLowerCase()
      ).length;
      if ((countA > 0) !== (countB > 0)) return countB > 0 ? 1 : -1;
      return 0;
    });
  }, [learnings, filteredLearnings, learningTracks, activeLearningCategory]);

  // Auto-expand tracks on search
  useEffect(() => {
    if (deferredSearch && deferredSearch.trim()) {
      setCollapsedTracks({});
    }
  }, [deferredSearch]);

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

  if (isDataLoading) {
    return <SkeletonLearningsBoard />;
  }

  const gridColsClass =
    tracksToDisplay.length <= 1
      ? 'grid-cols-1 max-w-2xl mx-auto'
      : tracksToDisplay.length === 2
        ? 'grid-cols-1 md:grid-cols-2'
        : tracksToDisplay.length === 3
          ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
          : tracksToDisplay.length === 4
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
            : tracksToDisplay.length === 5
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5'
              : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6';

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      {/* 1. Collapsible Focus Sprint Bar (toggled from LearningsToolbar) */}
      <AnimatePresence initial={false}>
        {isFocusSprintOpen && (
          <motion.div
            key="focus-sprint-bar"
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 10 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            transition={{
              height: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
              marginBottom: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.2, ease: 'easeOut' },
            }}
            className="overflow-hidden shrink-0 will-change-[height,opacity]"
          >
            <FocusSprintBar />
          </motion.div>
        )}
      </AnimatePresence>

      {learningsLayout === 'table' ? (
        <LearningsTableView learnings={filteredLearnings} />
      ) : (
        <main
          id="learningsView"
          className={`w-full flex-1 min-h-0 grid ${gridColsClass} gap-3 items-stretch overflow-y-auto xl:overflow-hidden pb-1`}
        >
        {tracksToDisplay.map(track => {
          const isAptitude =
            track.id.toUpperCase().includes('APTITUDE') ||
            track.name.toUpperCase().includes('APTITUDE');
          const trackLearnings = filteredLearnings
            .filter(
              l =>
                (l.category || '').toLowerCase() === track.id.toLowerCase() ||
                (l.category || '').toLowerCase() === track.name.toLowerCase()
            )
            .sort((a, b) => {
              const da = a.date_logged ? Date.parse(a.date_logged) : 0;
              const db = b.date_logged ? Date.parse(b.date_logged) : 0;
              if (!Number.isNaN(da) && !Number.isNaN(db) && db !== da) return db - da;
              return (b.id ?? 0) - (a.id ?? 0);
            });
          const isOpen = !collapsedTracks[track.id];

          return (
            <section
              key={track.id}
              className={`flex flex-col min-w-0 bg-slate-100/70 dark:bg-[#141416] border border-slate-200/90 dark:border-white/[0.08] rounded-2xl p-2.5 transition-all duration-200 ${
                isOpen ? 'h-full min-h-0' : 'h-fit self-start'
              }`}
              data-cat={track.id}
            >
              {/* Column Header */}
              <div
                onClick={() => toggleTrack(track.id)}
                className="shrink-0 flex items-center justify-between px-2.5 py-2 rounded-xl bg-white/85 dark:bg-white/[0.035] border border-slate-200/70 dark:border-white/[0.08] backdrop-blur-md shadow-2xs cursor-pointer select-none hover:bg-white dark:hover:bg-white/[0.06] transition-colors"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-1.5 h-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: track.color }}
                    aria-hidden="true"
                  />
                  <h2 className="flex items-center gap-1.5 font-semibold text-xs uppercase tracking-wider text-slate-700 dark:text-zinc-200 m-0 truncate">
                    <span style={{ color: track.color }}>{getTrackIcon(track.name || track.id)}</span>
                    <span className="truncate">{track.name}</span>
                  </h2>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <span className="inline-flex items-center justify-center min-w-5 px-1.5 py-0.5 rounded-full text-[11px] font-semibold tabular-nums bg-slate-100 dark:bg-white/[0.07] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300">
                    {trackLearnings.length}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openAddLearningModal(undefined, track.name);
                    }}
                    className="p-1 rounded-lg text-slate-400 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-orange-500/10 transition-colors cursor-pointer flex items-center justify-center"
                    title={`Add note to ${track.name}`}
                    aria-label={`Add note to ${track.name}`}
                  >
                    <Plus size={13} strokeWidth={2.4} />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleTrack(track.id);
                    }}
                    className={`p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-transform duration-200 cursor-pointer flex items-center justify-center ${
                      isOpen ? 'rotate-180 text-orange-600 dark:text-orange-400' : ''
                    }`}
                    title={isOpen ? `Close ${track.name} section` : `Open ${track.name} section`}
                    aria-expanded={isOpen}
                    aria-label={isOpen ? `Close ${track.name} section` : `Open ${track.name} section`}
                  >
                    <ChevronDown size={14} className="stroke-[2.5]" />
                  </button>
                </div>
              </div>

              {/* Collapsible Content */}
              {isOpen && (
                <div className="flex-1 min-h-0 flex flex-col pt-2.5 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                  {/* General Aptitude Granular Filters */}
                  {isAptitude && (
                    <div className="shrink-0 mb-3 space-y-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-2.5">
                      {/* Stream Selector Buttons */}
                      <div className="flex items-center gap-1 flex-wrap">
                        {(['All', 'English', 'Quants', 'Reasoning'] as const).map(stream => (
                          <button
                            key={stream}
                            type="button"
                            onClick={() => {
                              setAptitudeStream(stream);
                              setAptitudeTopic('All');
                            }}
                            className={`px-2 py-1 rounded-lg text-[10.5px] font-bold cursor-pointer transition-all border ${
                              aptitudeStream === stream
                                ? 'bg-amber-600 text-white border-amber-600 shadow-2xs'
                                : 'bg-white dark:bg-[#18181b] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:bg-amber-50 dark:hover:bg-amber-500/10'
                            }`}
                          >
                            {stream}
                          </button>
                        ))}
                      </div>

                      {/* Topic Select Dropdown */}
                      <div className="relative">
                        <select
                          value={aptitudeTopic}
                          onChange={(e) => setAptitudeTopic(e.target.value)}
                          className="w-full h-7 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-800 dark:text-slate-200 text-[11px] px-2 outline-none focus:ring-1 focus:ring-amber-500"
                        >
                          <option value="All">All {aptitudeStream !== 'All' ? aptitudeStream : 'Aptitude'} Topics</option>
                          {aptitudeStream !== 'All' ? (
                            APTITUDE_TOPICS[aptitudeStream]?.map(t => (
                              <option key={t} value={t}>{t}</option>
                            ))
                          ) : (
                            Object.entries(APTITUDE_TOPICS).map(([group, topics]) => (
                              <optgroup key={group} label={group}>
                                {topics.map(t => (
                                  <option key={t} value={t}>{t}</option>
                                ))}
                              </optgroup>
                            ))
                          )}
                        </select>
                      </div>

                      {aptitudeTopic !== 'All' && (
                        <div className="flex items-center justify-between text-[10.5px] text-amber-700 dark:text-amber-300 font-medium">
                          <span className="truncate">Topic: <strong>{aptitudeTopic}</strong></span>
                          <button
                            type="button"
                            onClick={() => setAptitudeTopic('All')}
                            className="text-amber-500 hover:text-amber-700 ml-1 cursor-pointer"
                            title="Clear topic filter"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Column Cards Container - Scrollable Vertically Inside Each Lane */}
                  <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col gap-2.5">
                    {isDataLoading && trackLearnings.length === 0 ? (
                      <div className="flex flex-col gap-2.5">
                        <SkeletonLearningCard />
                        <SkeletonLearningCard />
                      </div>
                    ) : trackLearnings.length === 0 ? (
                      <div className="flex-1 flex flex-col items-center justify-center p-6 text-center rounded-xl border border-dashed border-slate-300/80 dark:border-white/10 bg-white/40 dark:bg-white/[0.02] text-slate-400 dark:text-slate-500 my-1">
                        <Inbox size={26} className="opacity-40 mb-2" />
                        <div className="font-semibold text-xs text-slate-600 dark:text-slate-400">
                          No learnings in {track.name}
                        </div>
                        <div className="text-[11px] opacity-75 mt-0.5">
                          Click + Add to record today's notes
                        </div>
                        <button
                          type="button"
                          onClick={() => openAddLearningModal()}
                          className="mt-3 inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-lg border border-orange-500/30 bg-orange-500/10 text-orange-600 dark:text-orange-400 hover:bg-orange-500/20 transition-colors cursor-pointer"
                        >
                          <Plus size={12} strokeWidth={2.5} />
                          <span>Log Note</span>
                        </button>
                      </div>
                    ) : (
                      trackLearnings.map(learning => (
                        <LearningCard key={learning.id} learning={learning} trackColor={track.color} />
                      ))
                    )}
                  </div>
                </div>
              )}
            </section>
          );
        })}
        </main>
      )}
    </div>
  );
};
