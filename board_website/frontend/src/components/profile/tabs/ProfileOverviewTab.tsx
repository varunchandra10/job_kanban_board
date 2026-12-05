import React from 'react';
import { useApp } from '../../../context/AppContext';
import { WeeklyGoalChest } from '../WeeklyGoalChest';
import { DSA_CATEGORIES } from '../../../data/dsaTopics';
import { ActivityHeatmapCard } from './ActivityHeatmapCard';
import { PipelineAndDsaCards } from './PipelineAndDsaCards';
import { KpiStatCard } from '../../common/KpiStatCard';

export const ProfileOverviewTab: React.FC = () => {
  const { applications, learnings, dsaProgress, theme } = useApp();

  const totalApps = applications.length;
  const interviewingApps = applications.filter(a => a.stage === 'Interviewing').length;
  const offerApps = applications.filter(a => a.stage === 'Offer').length;
  const rejectedApps = applications.filter(a => a.stage === 'Rejected').length;
  const appliedApps = applications.filter(a => a.stage === 'Applied' || a.stage === 'Bookmarked').length;
  const responseRate = totalApps > 0 ? Math.round(((interviewingApps + offerApps) / totalApps) * 100) : 0;

  const solvedProblems = Object.entries(dsaProgress || {}).filter(([_, p]) => p.status === 'solved');
  const solvedDsaCount = solvedProblems.length;
  const masteredDsaCount = solvedProblems.filter(([_, p]) => (p.repetition_stage ?? 0) >= 4).length;
  const totalCatalog = DSA_CATEGORIES.reduce((sum, cat) => sum + cat.problems.length, 0) || 78;
  const dsaMasteryPct = Math.round((solvedDsaCount / totalCatalog) * 100);

  const solvedSet = new Set(solvedProblems.map(([id]) => id));
  const categoryMasteryList = DSA_CATEGORIES.slice(0, 6).map(cat => {
    const total = cat.problems.length;
    const solved = cat.problems.filter(p => solvedSet.has(p.id)).length;
    return {
      id: cat.id,
      name: cat.name,
      total,
      solved,
      pct: total > 0 ? Math.round((solved / total) * 100) : 0,
    };
  });

  return (
    <div className="space-y-4 animate-in fade-in duration-150">
      {/* 1. 4 UNIFORM KPI CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        <KpiStatCard
          label="Applications"
          value={totalApps}
          sublabel={`${interviewingApps} interviewing · ${offerApps} offer${offerApps === 1 ? '' : 's'}`}
        />
        <KpiStatCard
          label="Response Rate"
          value={`${responseRate}%`}
          valueClassName="text-emerald-600 dark:text-emerald-400"
          sublabel="Interviews & offers vs applied"
        />
        <KpiStatCard
          label="DSA Solved"
          value={
            <>
              {solvedDsaCount}
              <span className="text-sm font-medium text-slate-400 dark:text-zinc-500">/{totalCatalog}</span>
            </>
          }
          sublabel={`${masteredDsaCount} mastered`}
        />
        <KpiStatCard
          label="Study Logs"
          value={learnings.length}
          valueClassName="text-orange-600 dark:text-orange-400"
          sublabel="Notes & learning entries"
        />
      </div>

      {/* 2. ACTIVITY & MOMENTUM HEATMAP */}
      <ActivityHeatmapCard
        applications={applications}
        learnings={learnings}
        dsaProgress={dsaProgress}
        theme={theme}
      />

      {/* 3. WEEKLY GOAL CHESTS */}
      <div id="weekly-goal-chest">
        <WeeklyGoalChest />
      </div>

      {/* 4. PIPELINE FUNNEL & DSA PATTERN COVERAGE */}
      <PipelineAndDsaCards
        totalApps={totalApps}
        appliedApps={appliedApps}
        interviewingApps={interviewingApps}
        offerApps={offerApps}
        rejectedApps={rejectedApps}
        responseRate={responseRate}
        solvedDsaCount={solvedDsaCount}
        masteredDsaCount={masteredDsaCount}
        totalCatalog={totalCatalog}
        dsaMasteryPct={dsaMasteryPct}
        categoryMasteryList={categoryMasteryList}
      />
    </div>
  );
};
