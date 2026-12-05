import React from 'react';
import { Briefcase, Code2 } from 'lucide-react';

interface PatternMasteryItem {
  id: string;
  name: string;
  total: number;
  solved: number;
  pct: number;
}

interface PipelineAndDsaCardsProps {
  totalApps: number;
  appliedApps: number;
  interviewingApps: number;
  offerApps: number;
  rejectedApps: number;
  responseRate: number;
  solvedDsaCount: number;
  masteredDsaCount: number;
  totalCatalog: number;
  dsaMasteryPct: number;
  categoryMasteryList: PatternMasteryItem[];
}

/**
 * Side-by-side Job Search Pipeline funnel and DSA Mastery & 1-4-7 Retention cards.
 */
export const PipelineAndDsaCards: React.FC<PipelineAndDsaCardsProps> = ({
  totalApps,
  appliedApps,
  interviewingApps,
  offerApps,
  rejectedApps,
  responseRate,
  solvedDsaCount,
  masteredDsaCount,
  totalCatalog,
  dsaMasteryPct,
  categoryMasteryList,
}) => {
  const pct = (count: number) => (totalApps > 0 ? Math.round((count / totalApps) * 100) : 0);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
      {/* Job Search Funnel */}
      <section className="rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#141416] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
            <div className="flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-white">
              <Briefcase size={15} className="text-orange-500" />
              <span>Job Search Pipeline</span>
            </div>
            <span className="text-[11px] font-semibold text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-white/[0.06] px-2 py-0.5 rounded-full border border-slate-200/80 dark:border-white/[0.08] tabular-nums">
              {totalApps} Total
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl border border-slate-200/70 dark:border-white/[0.06] bg-slate-50/70 dark:bg-[#09090b]/60 p-2.5 text-center">
              <div className="text-base font-bold text-blue-600 dark:text-blue-400 tabular-nums">{appliedApps}</div>
              <div className="text-[10px] font-medium text-slate-500 dark:text-zinc-400 uppercase mt-0.5">Applied</div>
            </div>
            <div className="rounded-xl border border-slate-200/70 dark:border-white/[0.06] bg-slate-50/70 dark:bg-[#09090b]/60 p-2.5 text-center">
              <div className="text-base font-bold text-amber-600 dark:text-amber-400 tabular-nums">{interviewingApps}</div>
              <div className="text-[10px] font-medium text-slate-500 dark:text-zinc-400 uppercase mt-0.5">Interviews</div>
            </div>
            <div className="rounded-xl border border-slate-200/70 dark:border-white/[0.06] bg-slate-50/70 dark:bg-[#09090b]/60 p-2.5 text-center">
              <div className="text-base font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">{offerApps}</div>
              <div className="text-[10px] font-medium text-slate-500 dark:text-zinc-400 uppercase mt-0.5">Offers</div>
            </div>
            <div className="rounded-xl border border-slate-200/70 dark:border-white/[0.06] bg-slate-50/70 dark:bg-[#09090b]/60 p-2.5 text-center">
              <div className="text-base font-bold text-orange-600 dark:text-orange-400 tabular-nums">{responseRate}%</div>
              <div className="text-[10px] font-medium text-slate-500 dark:text-zinc-400 uppercase mt-0.5">Response</div>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            {[
              { label: 'Applied', count: appliedApps, color: 'bg-blue-500' },
              { label: 'Interviewing', count: interviewingApps, color: 'bg-amber-500' },
              { label: 'Offers', count: offerApps, color: 'bg-emerald-500' },
              { label: 'Rejected', count: rejectedApps, color: 'bg-rose-500' },
            ].map(stage => (
              <div key={stage.label} className="flex items-center gap-3 text-xs">
                <span className="w-24 text-slate-600 dark:text-zinc-300 font-medium truncate">{stage.label}</span>
                <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-white/[0.07] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${stage.color} transition-all duration-300`}
                    style={{ width: `${pct(stage.count)}%` }}
                  />
                </div>
                <span className="w-10 text-right font-mono font-semibold text-slate-700 dark:text-zinc-200 text-[11px]">
                  {pct(stage.count)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-slate-500 dark:text-zinc-400">
          <span>Active Pipeline: <strong className="text-slate-800 dark:text-zinc-200">{interviewingApps + appliedApps} Roles</strong></span>
          <span>Outcomes: <strong className="text-slate-800 dark:text-zinc-200">{offerApps} won / {rejectedApps} archived</strong></span>
        </div>
      </section>

      {/* DSA Mastery */}
      <section className="rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#141416] p-5 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
            <div className="flex items-center gap-2 font-semibold text-sm text-slate-900 dark:text-white">
              <Code2 size={15} className="text-orange-500" />
              <span>DSA Mastery &amp; 1-4-7 Retention</span>
            </div>
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 tabular-nums">
              {masteredDsaCount} Mastered
            </span>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-xl bg-slate-50/70 dark:bg-[#09090b]/60 border border-slate-200/70 dark:border-white/[0.06]">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 border border-orange-500/25 text-orange-600 dark:text-orange-400 font-bold text-sm tabular-nums">
              {dsaMasteryPct}%
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-900 dark:text-white">
                Roadmap: {solvedDsaCount} of {totalCatalog} Solved
              </div>
              <p className="text-[11px] text-slate-500 dark:text-zinc-400 m-0 mt-0.5">
                Problems advance through Day 1, 4 &amp; 7 spaced repetition.
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
              Top Pattern Coverage
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {categoryMasteryList.map(cat => (
                <div key={cat.id} className="p-2.5 rounded-xl bg-slate-50/70 dark:bg-[#09090b]/60 border border-slate-200/70 dark:border-white/[0.06]">
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-700 dark:text-zinc-300 mb-1.5">
                    <span className="truncate">{cat.name}</span>
                    <span className="font-mono text-slate-500 dark:text-zinc-400 tabular-nums">{cat.solved}/{cat.total}</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-200/80 dark:bg-white/[0.07] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${cat.pct >= 100 ? 'bg-emerald-500' : 'bg-orange-500'}`}
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-slate-500 dark:text-zinc-400">
          <span>Retention Rule: <strong className="text-slate-800 dark:text-zinc-200">1-4-7 Day System</strong></span>
          <span>Permanent Mastered: <strong className="text-slate-800 dark:text-zinc-200">{masteredDsaCount} Problems</strong></span>
        </div>
      </section>
    </div>
  );
};
