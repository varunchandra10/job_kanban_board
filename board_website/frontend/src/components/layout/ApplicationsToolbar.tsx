import React, { useState, useRef, useEffect, useMemo, useDeferredValue } from 'react';
import { useApp } from '../../context/AppContext';
import { ApplicationCategory } from '../../types';
import { COUNTRIES } from '../../utils/constants';
import {
  LayoutGrid,
  Building2,
  Landmark,
  Beaker,
  Plus,
  Globe,
  ChevronDown,
  Table2,
  Layers,
} from 'lucide-react';
import { RubberSegment } from '../animations/RubberSegment';

const isDueSoon = (deadline?: string): boolean => {
  if (!deadline) return false;
  const target = new Date(`${deadline}T23:59:59`);
  const diffDays = Math.ceil((target.getTime() - Date.now()) / 86400000);
  return diffDays <= 7;
};

const isFollowUpDue = (stage: string, dateApplied?: string): boolean => {
  if (!dateApplied || (stage !== 'Applied' && stage !== 'Interviewing')) return false;
  const applied = new Date(dateApplied);
  const diff = Math.floor((Date.now() - applied.getTime()) / 86400000);
  return !isNaN(diff) && diff >= 5;
};

export const ApplicationsToolbar: React.FC = () => {
  const {
    applications,
    theme,
    activeAppCategory,
    setActiveAppCategory,
    boardLayout,
    setBoardLayout,
    boardQuickFilter,
    setBoardQuickFilter,
    activeCountry,
    setActiveCountry,
    searchQuery,
    openAddAppModal,
  } = useApp();

  const [isTrackOpen, setIsTrackOpen] = useState(false);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const trackMenuRef = useRef<HTMLDivElement>(null);
  const countryMenuRef = useRef<HTMLDivElement>(null);
  const deferredSearch = useDeferredValue(searchQuery);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (trackMenuRef.current && !trackMenuRef.current.contains(e.target as Node)) {
        setIsTrackOpen(false);
      }
      if (countryMenuRef.current && !countryMenuRef.current.contains(e.target as Node)) {
        setIsCountryOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Track counts
  const countAll = applications.length;
  const countIndustry = applications.filter(a => (a.category || 'Industry') === 'Industry').length;
  const countGov = applications.filter(a => a.category === 'Government').length;
  const countRes = applications.filter(a => a.category === 'Research').length;

  const trackOptions: Array<{ id: ApplicationCategory; label: string; count: number; icon: React.ReactNode }> = [
    { id: 'All', label: 'All Tracks', count: countAll, icon: <Layers size={13} /> },
    { id: 'Industry', label: 'Tech', count: countIndustry, icon: <Building2 size={13} /> },
    { id: 'Government', label: 'Government', count: countGov, icon: <Landmark size={13} /> },
    { id: 'Research', label: 'Research', count: countRes, icon: <Beaker size={13} /> },
  ];

  const activeTrack = trackOptions.find(t => t.id === activeAppCategory) || trackOptions[0];
  const selectedCountryObj = COUNTRIES.find(c => c.code === activeCountry);

  // Live metrics matching current Track + Country + Search
  const metrics = useMemo(() => {
    const q = (deferredSearch || '').trim().toLowerCase();
    const filtered = applications.filter(app => {
      if (activeAppCategory !== 'All' && activeAppCategory !== 'Calendar') {
        if ((app.category || 'Industry') !== activeAppCategory) return false;
      }
      if (activeCountry && (app.country || '').toUpperCase() !== activeCountry.toUpperCase()) {
        return false;
      }
      if (q) {
        const matchCo = (app.company || '').toLowerCase().includes(q);
        const matchRole = (app.role || '').toLowerCase().includes(q);
        const matchNotes = (app.recruiter_notes || '').toLowerCase().includes(q);
        const matchTags = (app.custom_tags || '').toLowerCase().includes(q);
        const matchCity = (app.city || '').toLowerCase().includes(q);
        if (!matchCo && !matchRole && !matchNotes && !matchTags && !matchCity) return false;
      }
      return true;
    });

    const total = filtered.length;
    const active = filtered.filter(a => a.stage === 'Applied' || a.stage === 'Interviewing').length;
    const interviewingOrOffer = filtered.filter(a => a.stage === 'Interviewing' || a.stage === 'Offer').length;
    const offers = filtered.filter(a => a.stage === 'Offer').length;
    const dueSoon = filtered.filter(a => a.stage !== 'Rejected' && a.stage !== 'Offer' && isDueSoon(a.deadline)).length;
    const followUps = filtered.filter(a => isFollowUpDue(a.stage, a.date_applied)).length;
    const interviewRate = total > 0 ? Math.round((interviewingOrOffer / total) * 100) : 0;

    return { active, offers, dueSoon, followUps, interviewRate };
  }, [applications, activeAppCategory, activeCountry, deferredSearch]);

  return (
    <nav className="flex flex-wrap items-center justify-between gap-2 px-2.5 sm:px-6 py-1.5 sm:py-2 bg-white/95 dark:bg-[#09090b]/95 border-b border-slate-200 dark:border-white/[0.08] backdrop-blur-md transition-colors relative">
      {/* LEFT: Live Pipeline Metrics & Quick Filters */}
      <div className="w-full sm:w-auto flex items-center gap-1.5 text-xs overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-[#141416] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 font-medium whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500" />
              <span className="tabular-nums">{metrics.active}</span>
              <span className="text-slate-500 dark:text-zinc-400">Active</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-[#141416] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 font-medium whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
              <span className="tabular-nums">{metrics.interviewRate}%</span>
              <span className="text-slate-500 dark:text-zinc-400">Interview</span>
            </span>

            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 dark:bg-[#141416] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 font-medium whitespace-nowrap">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="tabular-nums">{metrics.offers}</span>
              <span className="text-slate-500 dark:text-zinc-400">{metrics.offers === 1 ? 'Offer' : 'Offers'}</span>
            </span>

            {metrics.dueSoon > 0 && (
              <button
                type="button"
                onClick={() => setBoardQuickFilter(prev => (prev === 'dueSoon' ? 'all' : 'dueSoon'))}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  boardQuickFilter === 'dueSoon'
                    ? 'bg-red-500/15 border-red-500/40 text-red-600 dark:text-red-400'
                    : 'bg-slate-50 dark:bg-[#141416] border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-zinc-300 hover:border-red-500/30'
                }`}
                title="Filter roles with deadlines due soon or overdue"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                <span className="tabular-nums">{metrics.dueSoon}</span>
                <span>Due</span>
              </button>
            )}

            {metrics.followUps > 0 && (
              <button
                type="button"
                onClick={() => setBoardQuickFilter(prev => (prev === 'followUp' ? 'all' : 'followUp'))}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  boardQuickFilter === 'followUp'
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400'
                    : 'bg-slate-50 dark:bg-[#141416] border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-zinc-300 hover:border-amber-500/30'
                }`}
                title="Filter roles waiting 5+ days for follow-up"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span className="tabular-nums">{metrics.followUps}</span>
                <span>Follow-ups</span>
              </button>
            )}
        </>
      </div>

      {/* RIGHT: Track Dropdown, Countries Dropdown, + Add, Board | Table */}
      <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2 flex-wrap sm:ml-auto">
        {/* Track Dropdown (All, Tech, Government, Research) */}
        <div className="relative" ref={trackMenuRef}>
          <button
            type="button"
            onClick={() => {
              setIsTrackOpen(prev => !prev);
              setIsCountryOpen(false);
            }}
            aria-haspopup="true"
            aria-expanded={isTrackOpen}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#141416] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer whitespace-nowrap transition-all"
            title="Filter by track"
          >
            <span className="text-orange-500">{activeTrack.icon}</span>
            <span>{activeTrack.label}</span>
            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-zinc-400">
              {activeTrack.count}
            </span>
            <ChevronDown size={12} className="opacity-70 shrink-0" />
          </button>

          {isTrackOpen && (
            <div className="absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 w-48 bg-white dark:bg-[#141416] border border-slate-200 dark:border-white/10 rounded-xl shadow-xl z-50 py-1 text-slate-900 dark:text-slate-100">
              {trackOptions.map(opt => {
                const isSelected = activeAppCategory === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setActiveAppCategory(opt.id);
                      setIsTrackOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-white/5 transition-colors flex items-center justify-between cursor-pointer ${
                      isSelected ? 'text-orange-600 dark:text-orange-400 font-semibold bg-orange-50 dark:bg-orange-500/10' : 'font-medium'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <span className={isSelected ? 'text-orange-500' : 'text-slate-400'}>{opt.icon}</span>
                      <span>{opt.label}</span>
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-zinc-400">
                      {opt.count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Country Filter Dropdown */}
        <div className="relative" ref={countryMenuRef}>
          <button
            type="button"
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#141416] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer whitespace-nowrap transition-all"
            onClick={() => {
              setIsCountryOpen(prev => !prev);
              setIsTrackOpen(false);
            }}
            aria-haspopup="true"
            aria-expanded={isCountryOpen}
            title={selectedCountryObj ? selectedCountryObj.name : 'Filter by country'}
          >
            <Globe size={13} className="text-slate-400 shrink-0" />
            <span className="hidden sm:inline">{selectedCountryObj ? selectedCountryObj.name : 'All countries'}</span>
            <span className="sm:hidden font-medium">{selectedCountryObj ? selectedCountryObj.code : 'All'}</span>
            <ChevronDown size={12} className="opacity-70 shrink-0" />
          </button>

          {isCountryOpen && (
            <div className="absolute right-0 top-full mt-1.5 w-56 max-h-72 overflow-y-auto bg-white dark:bg-[#141416] border border-slate-200 dark:border-white/10 rounded-xl shadow-xl z-50 py-1 text-slate-900 dark:text-slate-100">
              <button
                type="button"
                className={`w-full text-left px-3 py-1.5 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-white/5 transition-colors flex items-center justify-between cursor-pointer ${
                  !activeCountry ? 'text-orange-600 dark:text-orange-400 font-bold bg-orange-50 dark:bg-orange-500/10' : ''
                }`}
                onClick={() => {
                  setActiveCountry('');
                  setIsCountryOpen(false);
                }}
              >
                <span>All countries</span>
                {!activeCountry && <span className="text-[10px]">&#10003;</span>}
              </button>
              <div className="h-px bg-slate-200 dark:bg-white/10 my-1" />
              {COUNTRIES.map(c => (
                <button
                  key={c.code}
                  type="button"
                  className={`w-full text-left px-3 py-1.5 text-xs hover:bg-slate-100 dark:hover:bg-white/5 transition-colors flex items-center justify-between cursor-pointer ${
                    activeCountry === c.code ? 'text-orange-600 dark:text-orange-400 font-bold bg-orange-50 dark:bg-orange-500/10' : ''
                  }`}
                  onClick={() => {
                    setActiveCountry(c.code);
                    setIsCountryOpen(false);
                  }}
                >
                  <span>{c.name}</span>
                  <span className="text-[10px] uppercase font-mono px-1 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400">
                    {c.code}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* + Add Job Application Button */}
        <button
          type="button"
          className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-orange-500 hover:bg-orange-400 shadow-sm shadow-orange-500/25 transition-all cursor-pointer whitespace-nowrap shrink-0"
          onClick={() => openAddAppModal()}
          title="Add Application"
          aria-label="Add Application"
        >
          <Plus size={14} strokeWidth={2.5} className="shrink-0" />
          <span className="hidden sm:inline">Add</span>
        </button>

        {/* Board | Table Switcher (RubberSegment) */}
        <RubberSegment
          aria-label="View layout"
          size="sm"
          radius={9}
          inset={3}
          equalSlots={false}
          trackColor={theme === 'dark' ? '#141416' : '#f1f5f9'}
          thumbColor={theme === 'dark' ? '#27272a' : '#ffffff'}
          textColor={theme === 'dark' ? '#a1a1aa' : '#64748b'}
          activeTextColor={theme === 'dark' ? '#fafafa' : '#0f172a'}
          className="border border-slate-200 dark:border-white/10"
          value={boardLayout}
          onChange={(val) => {
            if (activeAppCategory === 'Calendar') setActiveAppCategory('All');
            setBoardLayout(val as 'board' | 'table');
          }}
          items={[
            { value: 'board', label: <span className="hidden sm:inline">Board</span>, icon: <LayoutGrid size={13} /> },
            { value: 'table', label: <span className="hidden sm:inline">Table</span>, icon: <Table2 size={13} /> },
          ]}
        />
      </div>
    </nav>
  );
};
