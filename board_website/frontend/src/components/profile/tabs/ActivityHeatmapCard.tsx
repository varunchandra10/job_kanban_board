import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Flame,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { Application, DsaProblemProgress, Learning } from '../../../types';
import { getLocalIsoDate, formatFullDateLabel } from '../../../utils/dateUtils';
import { RubberSegment } from '../../animations/RubberSegment';

interface DayCellData {
  dayNum: number | null;
  dateStr: string | null;
  count: number;
  month: number;
  year: number;
  isToday: boolean;
  isFuture: boolean;
}

interface ActivityHeatmapCardProps {
  applications: Application[];
  learnings: Learning[];
  dsaProgress: Record<string, DsaProblemProgress>;
  theme: string;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Full-year GitHub-style Activity & Momentum Heatmap with Jobs/Learnings toggle,
 * year stepper, hover details, and mobile auto-scroll to the current week.
 */
export const ActivityHeatmapCard: React.FC<ActivityHeatmapCardProps> = ({
  applications,
  learnings,
  dsaProgress,
  theme,
}) => {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(() => new Date().getFullYear());
  const [activeHeatmapTab, setActiveHeatmapTab] = useState<'applications' | 'learnings'>('applications');
  const [hoveredMatrixDay, setHoveredMatrixDay] = useState<{
    dateStr: string;
    dayNum: number;
    count: number;
    type: 'applications' | 'learnings';
    isToday: boolean;
  } | null>(null);

  const canGoForward = selectedYear < currentYear;
  const todayYMD = getLocalIsoDate();
  const heatmapScrollRef = useRef<HTMLDivElement | null>(null);

  const appsByDate: Record<string, number> = useMemo(() => {
    const map: Record<string, number> = {};
    applications.forEach(a => {
      const d = (a.date_applied || (a as any).created_at || '').slice(0, 10);
      if (d) map[d] = (map[d] || 0) + 1;
    });
    return map;
  }, [applications]);

  const learningsByDate: Record<string, number> = useMemo(() => {
    const map: Record<string, number> = {};
    learnings.forEach(l => {
      const d = (l.date_logged || (l as any).date || '').slice(0, 10);
      if (d) map[d] = (map[d] || 0) + 1;
    });
    Object.values(dsaProgress || {}).forEach(prog => {
      if (prog.status === 'solved' && prog.updated_at) {
        const d = prog.updated_at.slice(0, 10);
        map[d] = (map[d] || 0) + 1;
      }
    });
    return map;
  }, [learnings, dsaProgress]);

  const yearGridData = useMemo(() => {
    const startDate = new Date(selectedYear, 0, 1);

    const buildGrid = (countMap: Record<string, number>) => {
      const weeks: DayCellData[][] = [];
      let currentWeek: DayCellData[] = [];

      const firstDayIndex = (startDate.getDay() + 6) % 7;
      for (let p = 0; p < firstDayIndex; p++) {
        currentWeek.push({ dayNum: null, dateStr: null, count: 0, month: -1, year: -1, isToday: false, isFuture: false });
      }

      const iter = new Date(selectedYear, 0, 1);
      while (iter.getFullYear() === selectedYear) {
        const d = iter.getDate();
        const m = iter.getMonth();
        const y = iter.getFullYear();
        const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        currentWeek.push({
          dayNum: d,
          dateStr,
          count: countMap[dateStr] || 0,
          month: m,
          year: y,
          isToday: dateStr === todayYMD,
          isFuture: dateStr > todayYMD,
        });

        if (currentWeek.length === 7) {
          weeks.push(currentWeek);
          currentWeek = [];
        }
        iter.setDate(iter.getDate() + 1);
      }

      if (currentWeek.length > 0) {
        while (currentWeek.length < 7) {
          currentWeek.push({ dayNum: null, dateStr: null, count: 0, month: -1, year: -1, isToday: false, isFuture: false });
        }
        weeks.push(currentWeek);
      }
      return weeks;
    };

    const appWeeks = buildGrid(appsByDate);
    const learnWeeks = buildGrid(learningsByDate);

    const monthHeaders: Array<{ weekIdx: number; label: string }> = [];
    appWeeks.forEach((week, wIdx) => {
      const firstOfMonth = week.find(d => d.dayNum === 1 && d.month !== -1);
      if (firstOfMonth) {
        monthHeaders.push({ weekIdx: wIdx, label: SHORT_MONTHS[firstOfMonth.month] });
      }
    });

    let yearAppsTotal = 0;
    let yearLearningsTotal = 0;
    let yearActiveAppDays = 0;
    let yearActiveLearnDays = 0;
    let elapsedDaysInYear = 0;

    const countIter = new Date(selectedYear, 0, 1);
    while (countIter.getFullYear() === selectedYear) {
      const y = countIter.getFullYear();
      const m = countIter.getMonth();
      const d = countIter.getDate();
      const dateStr = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const appCnt = appsByDate[dateStr] || 0;
      const learnCnt = learningsByDate[dateStr] || 0;

      yearAppsTotal += appCnt;
      yearLearningsTotal += learnCnt;
      if (appCnt > 0) yearActiveAppDays++;
      if (learnCnt > 0) yearActiveLearnDays++;
      if (dateStr <= todayYMD) elapsedDaysInYear++;

      countIter.setDate(countIter.getDate() + 1);
    }

    const yearActiveDays = activeHeatmapTab === 'applications' ? yearActiveAppDays : yearActiveLearnDays;
    const consistencyPercent = Math.min(100, Math.round((yearActiveDays / Math.max(1, elapsedDaysInYear)) * 100));

    return {
      appWeeks,
      learnWeeks,
      monthHeaders,
      yearAppsTotal,
      yearLearningsTotal,
      yearActiveDays,
      consistencyPercent,
    };
  }, [appsByDate, learningsByDate, selectedYear, activeHeatmapTab, todayYMD]);

  const {
    appWeeks,
    learnWeeks,
    monthHeaders,
    yearAppsTotal,
    yearLearningsTotal,
    yearActiveDays,
    consistencyPercent,
  } = yearGridData;

  const activeWeeks = activeHeatmapTab === 'applications' ? appWeeks : learnWeeks;

  useEffect(() => {
    const el = heatmapScrollRef.current;
    if (!el) return;
    const raf = requestAnimationFrame(() => {
      const todayWeekIdx = activeWeeks.findIndex(week => week.some(cell => cell.isToday));
      if (todayWeekIdx >= 0) {
        const targetLeft = Math.max(0, todayWeekIdx * 17 + 40 - el.clientWidth + 48);
        el.scrollLeft = targetLeft;
      } else {
        el.scrollLeft = 0;
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [activeWeeks, selectedYear, activeHeatmapTab]);

  const getCellClass = (cell: DayCellData, mode: 'applications' | 'learnings') => {
    if (!cell.dayNum) return 'opacity-0 pointer-events-none';
    if (cell.isFuture) return 'bg-slate-100/60 dark:bg-white/[0.02] border-slate-200/40 dark:border-white/[0.04] opacity-40 cursor-default';
    const c = cell.count;
    if (c === 0) return 'bg-slate-100 dark:bg-white/[0.05] border-slate-200/70 dark:border-white/[0.06] hover:border-slate-400 dark:hover:border-white/25';

    if (mode === 'applications') {
      if (c === 1) return 'bg-orange-200 dark:bg-orange-500/25 border-orange-300/80 dark:border-orange-500/35';
      if (c === 2) return 'bg-orange-300 dark:bg-orange-500/45 border-orange-400 dark:border-orange-500/55';
      if (c === 3) return 'bg-orange-400 dark:bg-orange-500/75 border-orange-500 dark:border-orange-400';
      return 'bg-orange-500 dark:bg-orange-500 border-orange-600 dark:border-orange-300 shadow-2xs shadow-orange-500/30';
    }

    if (c === 1) return 'bg-emerald-200 dark:bg-emerald-500/25 border-emerald-300/80 dark:border-emerald-500/35';
    if (c === 2) return 'bg-emerald-300 dark:bg-emerald-500/45 border-emerald-400 dark:border-emerald-500/55';
    if (c === 3) return 'bg-emerald-400 dark:bg-emerald-500/75 border-emerald-500 dark:border-emerald-400';
    return 'bg-emerald-500 dark:bg-emerald-500 border-emerald-600 dark:border-emerald-300 shadow-2xs shadow-emerald-500/30';
  };

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#141416] p-4 sm:p-5 flex flex-col justify-between gap-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                activeHeatmapTab === 'applications' ? 'bg-orange-500' : 'bg-emerald-500'
              }`}
            />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white m-0">
              Activity &amp; Momentum Heatmap
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5 tabular-nums m-0">
            <strong className="text-slate-900 dark:text-white font-semibold">
              {activeHeatmapTab === 'applications' ? yearAppsTotal : yearLearningsTotal}
            </strong>{' '}
            {activeHeatmapTab === 'applications'
              ? `job application${yearAppsTotal === 1 ? '' : 's'}`
              : `learning${yearLearningsTotal === 1 ? '' : 's'} & DSA`}{' '}
            in {selectedYear}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <RubberSegment
            aria-label="Heatmap mode"
            size="sm"
            radius={10}
            inset={3}
            equalSlots={false}
            trackColor={theme === 'dark' ? '#09090b' : '#f1f5f9'}
            thumbColor={theme === 'dark' ? '#fafafa' : '#0f172a'}
            textColor={theme === 'dark' ? '#a1a1aa' : '#64748b'}
            activeTextColor={theme === 'dark' ? '#09090b' : '#ffffff'}
            className="border border-slate-200/80 dark:border-white/[0.08]"
            value={activeHeatmapTab}
            onChange={val => setActiveHeatmapTab(val as 'applications' | 'learnings')}
            items={[
              { value: 'applications', label: `Jobs (${yearAppsTotal})`, icon: <Briefcase size={12} className="shrink-0" /> },
              { value: 'learnings', label: `Learnings (${yearLearningsTotal})`, icon: <BookOpen size={12} className="shrink-0" /> },
            ]}
          />

          <div className="inline-flex items-center gap-0.5 bg-slate-50 dark:bg-[#09090b] p-0.5 rounded-xl border border-slate-200/80 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => setSelectedYear(prev => prev - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white dark:hover:bg-white/10 text-slate-600 dark:text-zinc-300 transition-colors cursor-pointer"
              title={`Previous Year (${selectedYear - 1})`}
              aria-label="Previous Year"
            >
              <ChevronLeft size={14} />
            </button>

            <span className="px-2 text-xs font-semibold text-slate-900 dark:text-white select-none tabular-nums">
              {selectedYear}
            </span>

            <button
              type="button"
              onClick={() => {
                if (canGoForward) setSelectedYear(prev => prev + 1);
              }}
              disabled={!canGoForward}
              className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                canGoForward
                  ? 'hover:bg-white dark:hover:bg-white/10 text-slate-600 dark:text-zinc-300 cursor-pointer'
                  : 'text-slate-300 dark:text-zinc-700 cursor-not-allowed opacity-40'
              }`}
              title={canGoForward ? `Next Year (${selectedYear + 1})` : 'Current Year'}
              aria-label="Next Year"
            >
              <ChevronRight size={14} />
            </button>

            {selectedYear !== currentYear && (
              <button
                type="button"
                onClick={() => setSelectedYear(currentYear)}
                className="ml-0.5 px-2 py-0.5 rounded-lg text-[10.5px] font-semibold text-orange-600 dark:text-orange-400 hover:bg-white dark:hover:bg-white/10 transition-colors cursor-pointer"
                title="Return to Current Year"
              >
                {currentYear}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Hover Info Strip */}
      <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-[#09090b]/70 border border-slate-200/70 dark:border-white/[0.06] text-xs min-h-[38px]">
        {hoveredMatrixDay ? (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Calendar
                size={13}
                className={hoveredMatrixDay.type === 'applications' ? 'text-orange-500' : 'text-emerald-500'}
              />
              <span>{formatFullDateLabel(hoveredMatrixDay.dateStr)}</span>
            </span>
            <span className="text-slate-400">&bull;</span>
            <span
              className={`font-semibold px-2 py-0.5 rounded-md text-[11px] ${
                hoveredMatrixDay.type === 'applications'
                  ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border border-orange-500/20'
                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
              }`}
            >
              {hoveredMatrixDay.count}{' '}
              {hoveredMatrixDay.type === 'applications'
                ? `Job Application${hoveredMatrixDay.count === 1 ? '' : 's'}`
                : `Learning Note${hoveredMatrixDay.count === 1 ? '' : 's'}`}
            </span>
            {hoveredMatrixDay.isToday && (
              <span className="text-[10px] font-semibold uppercase text-orange-600 dark:text-orange-400 bg-orange-500/10 border border-orange-500/20 px-1.5 py-0.5 rounded-md">
                Today
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between w-full text-xs text-slate-500 dark:text-zinc-400">
            <div className="flex items-center gap-2">
              <Sparkles
                size={13}
                className={activeHeatmapTab === 'applications' ? 'text-orange-500' : 'text-emerald-500'}
              />
              <span>
                <strong className="text-slate-900 dark:text-white font-semibold">
                  {yearActiveDays} active days
                </strong>{' '}
                ({consistencyPercent}% consistency) in {selectedYear}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 dark:text-zinc-500 sm:hidden">
              Swipe left for earlier
            </span>
            <span className="text-[11px] text-slate-400 dark:text-zinc-500 hidden sm:inline">
              Hover any square for details
            </span>
          </div>
        )}
      </div>

      {/* Full-Visibility 53-Week Heatmap Matrix */}
      <div
        ref={heatmapScrollRef}
        onMouseLeave={() => setHoveredMatrixDay(null)}
        className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pb-1"
      >
        <div className="min-w-[820px] space-y-1.5">
          <div className="relative h-4 text-[10.5px] font-medium text-slate-400 dark:text-zinc-500 select-none pointer-events-none">
            {monthHeaders.map((hdr, i) => (
              <span key={i} style={{ left: `${hdr.weekIdx * 17 + 32}px` }} className="absolute">
                {hdr.label}
              </span>
            ))}
          </div>

          <div className="flex gap-1.5 items-start">
            <div className="grid grid-rows-7 gap-[3px] text-[10px] font-medium text-slate-400 dark:text-zinc-500 select-none w-7 shrink-0">
              <div className="h-[14px] flex items-center leading-none">Mon</div>
              <div className="h-[14px]" />
              <div className="h-[14px] flex items-center leading-none">Wed</div>
              <div className="h-[14px]" />
              <div className="h-[14px] flex items-center leading-none">Fri</div>
              <div className="h-[14px]" />
              <div className="h-[14px]" />
            </div>

            <div className="flex gap-[3px] flex-1 justify-between">
              {activeWeeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-[3px] w-[14px] shrink-0">
                  {week.map((cell, cIdx) => (
                    <div
                      key={cIdx}
                      onMouseEnter={() => {
                        if (cell.dayNum && cell.dateStr && !cell.isFuture) {
                          setHoveredMatrixDay({
                            dateStr: cell.dateStr,
                            dayNum: cell.dayNum,
                            count: cell.count,
                            type: activeHeatmapTab,
                            isToday: cell.isToday,
                          });
                        }
                      }}
                      className={`w-[14px] h-[14px] rounded-[3px] border transition-all duration-150 ${
                        cell.isFuture ? 'cursor-default' : 'cursor-pointer'
                      } ${getCellClass(cell, activeHeatmapTab)} ${
                        cell.isToday
                          ? activeHeatmapTab === 'applications'
                            ? 'ring-2 ring-orange-500 ring-offset-1 dark:ring-offset-[#141416]'
                            : 'ring-2 ring-emerald-500 ring-offset-1 dark:ring-offset-[#141416]'
                          : ''
                      } ${
                        !cell.isFuture && cell.dayNum
                          ? `hover:ring-2 hover:scale-125 hover:z-20 ${
                              activeHeatmapTab === 'applications'
                                ? 'hover:ring-orange-500/80'
                                : 'hover:ring-emerald-500/80'
                            }`
                          : ''
                      }`}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 text-[11px] text-slate-500 dark:text-zinc-400 border-t border-slate-100 dark:border-white/[0.06]">
        <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-zinc-300">
          <Flame size={13} className="text-orange-500" />
          <span>Active Days in {selectedYear}:</span>
          <strong
            className={`font-semibold tabular-nums ${
              activeHeatmapTab === 'applications'
                ? 'text-orange-600 dark:text-orange-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {yearActiveDays} days
          </strong>
        </div>

        <div className="flex items-center gap-1.5 text-[10.5px] text-slate-400 dark:text-zinc-500">
          <span>Less</span>
          <span className="w-3 h-3 rounded-[3px] bg-slate-100 dark:bg-white/[0.05] border border-slate-200/70 dark:border-white/[0.06]" />
          {activeHeatmapTab === 'applications' ? (
            <>
              <span className="w-3 h-3 rounded-[3px] bg-orange-200 dark:bg-orange-500/25" />
              <span className="w-3 h-3 rounded-[3px] bg-orange-300 dark:bg-orange-500/45" />
              <span className="w-3 h-3 rounded-[3px] bg-orange-400 dark:bg-orange-500/75" />
              <span className="w-3 h-3 rounded-[3px] bg-orange-500 dark:bg-orange-500" />
            </>
          ) : (
            <>
              <span className="w-3 h-3 rounded-[3px] bg-emerald-200 dark:bg-emerald-500/25" />
              <span className="w-3 h-3 rounded-[3px] bg-emerald-300 dark:bg-emerald-500/45" />
              <span className="w-3 h-3 rounded-[3px] bg-emerald-400 dark:bg-emerald-500/75" />
              <span className="w-3 h-3 rounded-[3px] bg-emerald-500 dark:bg-emerald-500" />
            </>
          )}
          <span>More</span>
        </div>
      </div>
    </section>
  );
};
