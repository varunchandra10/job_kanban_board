import React, { useDeferredValue, useMemo } from 'react';
import { useApp, isApplicationBookmarked } from '../../context/AppContext';
import { STAGES } from '../../utils/constants';
import { KanbanColumn } from './KanbanColumn';
import { ApplicationsTableView } from './ApplicationsTableView';
import { SkeletonBoard } from '../common/SkeletonLoader';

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

export const KanbanBoard: React.FC = () => {
  const {
    applications,
    activeAppCategory,
    boardLayout,
    boardQuickFilter,
    activeCountry,
    activeMobileStage,
    searchQuery,
    isDataLoading,
  } = useApp();

  // Defer search query so keystrokes remain fluid during concurrent updates
  const deferredSearch = useDeferredValue(searchQuery);

  // Filter application pipeline with useMemo
  const filteredApps = useMemo(() => {
    const q = (deferredSearch || '').trim().toLowerCase();

    return applications.filter(app => {
      // 1. Category Filter
      if (activeAppCategory !== 'All' && activeAppCategory !== 'Calendar') {
        const cat = app.category || 'Industry';
        if (cat !== activeAppCategory) return false;
      }

      // 2. Country Filter
      if (activeCountry) {
        if ((app.country || '').toUpperCase() !== activeCountry.toUpperCase()) return false;
      }

      // 3. Search Query
      if (q) {
        const matchCo = (app.company || '').toLowerCase().includes(q);
        const matchRole = (app.role || '').toLowerCase().includes(q);
        const matchNotes = (app.recruiter_notes || '').toLowerCase().includes(q);
        const matchTags = (app.custom_tags || '').toLowerCase().includes(q);
        const matchCity = (app.city || '').toLowerCase().includes(q);
        if (!matchCo && !matchRole && !matchNotes && !matchTags && !matchCity) {
          return false;
        }
      }

      return true;
    });
  }, [applications, activeAppCategory, activeCountry, deferredSearch]);

  // Apply quick strip filter (Due Soon / Follow-ups Due)
  const visibleApps = useMemo(() => {
    if (boardQuickFilter === 'dueSoon') {
      return filteredApps.filter(a => a.stage !== 'Rejected' && a.stage !== 'Offer' && isDueSoon(a.deadline));
    }
    if (boardQuickFilter === 'followUp') {
      return filteredApps.filter(a => isFollowUpDue(a.stage, a.date_applied));
    }
    return filteredApps;
  }, [filteredApps, boardQuickFilter]);

  // Pre-group and sort stage applications consistently across all stages:
  // (1) Date applied (newest first), (2) Time created on same date (newest first)
  const stageAppsMap = useMemo(() => {
    const toDateKey = (val?: string): number => {
      if (!val) return 0;
      const ms = Date.parse(val);
      return Number.isNaN(ms) ? 0 : ms;
    };

    const toTimeKey = (app: typeof applications[number]): number => {
      if (app.created_at) {
        const ms = Date.parse(app.created_at);
        if (!Number.isNaN(ms)) return ms;
      }
      return app.id ?? 0;
    };

    const map: Record<string, typeof applications> = {};
    for (const stage of STAGES) {
      map[stage] = visibleApps
        .filter(a => {
          if (stage === 'Bookmarked') {
            // Quick-access bookmarks dock: displays all bookmarked jobs without removing them from their primary workflow column!
            return isApplicationBookmarked(a);
          }
          // Primary workflow columns (Applied, Interviewing, Offer, Rejected): keep card intact even when bookmarked!
          return a.stage === stage;
        })
        .sort((a, b) => {
          const dateDiff = toDateKey(b.date_applied) - toDateKey(a.date_applied);
          if (dateDiff !== 0) return dateDiff;
          const timeDiff = toTimeKey(b) - toTimeKey(a);
          if (timeDiff !== 0) return timeDiff;
          return (b.id ?? 0) - (a.id ?? 0);
        });
    }
    return map;
  }, [visibleApps]);

  if (isDataLoading) {
    return <SkeletonBoard />;
  }

  if (boardLayout === 'table') {
    return <ApplicationsTableView applications={visibleApps} />;
  }

  return (
    <main
      id="board"
      className="flex-1 w-full h-full min-h-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[190px_1fr_1fr_1fr_1fr] xl:grid-cols-[210px_1fr_1fr_1fr_1fr] gap-3 items-stretch overflow-y-auto lg:overflow-hidden"
      data-active-stage={activeMobileStage}
    >
      {STAGES.map(stage => (
        <KanbanColumn
          key={stage}
          stage={stage}
          applications={stageAppsMap[stage] || []}
        />
      ))}
    </main>
  );
};
