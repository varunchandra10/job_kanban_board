import React from 'react';
import { LayoutGrid, ShieldCheck, Flame, Calendar, Database, Zap } from 'lucide-react';
import { RevealSection } from '../../animations/RevealSection';

export const FeaturesBentoSection: React.FC = () => {
  return (
    <section id="features" className="pt-20 sm:pt-28 pb-16">
      <RevealSection className="text-center max-w-[640px] mx-auto mb-14">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-orange-600 dark:text-orange-400 mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
          <span>Workspace Engine</span>
        </div>
        <h2 className="font-['Outfit',sans-serif] text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white mb-3 text-balance">
          Built for focus, not spreadsheet clutter
        </h2>
        <p className="text-slate-600 dark:text-zinc-400 text-base sm:text-lg leading-relaxed m-0 text-pretty">
          Everything you need to track applications, manage tailored resumes, and keep your daily interview prep moving.
        </p>
      </RevealSection>

      {/* Bento Row 1: 7 / 5 asymmetric split */}
      <RevealSection className="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#141416] p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-6 transition-colors hover:border-slate-300 dark:hover:border-white/20">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-zinc-400 mb-2">
                <LayoutGrid size={15} className="text-orange-500" />
                <span>5-Stage Pipeline</span>
              </div>
              <h3 className="font-['Outfit',sans-serif] text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white mb-2 mt-0">
                Visual Kanban Board
              </h3>
              <p className="text-slate-600 dark:text-zinc-400 text-sm sm:text-[15px] leading-relaxed m-0 max-w-[460px]">
                Move roles across Wishlist, Applied, Interviewing, Offer, and Rejected. Filter by Industry, Government, or Research and jump anywhere with{' '}
                <kbd className="text-[11px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-200">
                  /
                </kbd>
                .
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 pt-2">
            <div className="rounded-xl bg-slate-50 dark:bg-[#0c0c0e] border border-slate-200/80 dark:border-white/[0.06] p-3">
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-zinc-400 mb-2.5">
                <span>Applied</span>
                <span className="text-slate-400 dark:text-zinc-500">4</span>
              </div>
              <div className="space-y-2">
                <div className="rounded-lg bg-white dark:bg-[#18181b] border border-slate-200/80 dark:border-white/[0.06] p-2.5">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">Stripe</div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400">Backend Eng</div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#18181b] border border-slate-200/80 dark:border-white/[0.06] p-2.5">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">Linear</div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400">Product Eng</div>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#0c0c0e] border border-slate-200/80 dark:border-white/[0.06] p-3">
              <div className="flex items-center justify-between text-[11px] font-medium text-orange-600 dark:text-orange-400 mb-2.5">
                <span>Interviewing</span>
                <span>2</span>
              </div>
              <div className="space-y-2">
                <div className="rounded-lg bg-white dark:bg-[#18181b] border border-orange-500/30 p-2.5">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">Vercel</div>
                  <div className="text-[11px] text-orange-600 dark:text-orange-400">Round 2 · Sys</div>
                </div>
                <div className="rounded-lg bg-white dark:bg-[#18181b] border border-slate-200/80 dark:border-white/[0.06] p-2.5">
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">Cloudflare</div>
                  <div className="text-[11px] text-slate-500 dark:text-zinc-400">Tech Screen</div>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-[#0c0c0e] border border-slate-200/80 dark:border-white/[0.06] p-3">
              <div className="flex items-center justify-between text-[11px] font-medium text-emerald-600 dark:text-emerald-400 mb-2.5">
                <span>Offer</span>
                <span>1</span>
              </div>
              <div className="rounded-lg bg-white dark:bg-[#18181b] border border-emerald-500/30 p-2.5">
                <div className="text-xs font-semibold text-slate-900 dark:text-white">Datadog</div>
                <div className="text-[11px] text-emerald-600 dark:text-emerald-400">Offer received</div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#141416] p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-6 transition-colors hover:border-slate-300 dark:hover:border-white/20">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-zinc-400 mb-2">
              <ShieldCheck size={15} className="text-sky-500" />
              <span>Dual Storage Engine</span>
            </div>
            <h3 className="font-['Outfit',sans-serif] text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white mb-2 mt-0">
              Local PC &amp; Google Drive Sync
            </h3>
            <p className="text-slate-600 dark:text-zinc-400 text-sm sm:text-[15px] leading-relaxed m-0">
              Store tailored resumes on your local drive (<code className="text-xs font-mono text-slate-700 dark:text-zinc-300">D:\</code>, <code className="text-xs font-mono text-slate-700 dark:text-zinc-300">E:\</code>) or mirror them two-way with your personal Google Drive in one click.
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-[#0c0c0e] border border-slate-200/80 dark:border-white/[0.06] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-800 dark:text-zinc-200 truncate">Resume_Stripe_Backend.pdf</span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px] font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Synced
              </span>
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
              <div className="rounded-lg bg-white dark:bg-[#18181b] border border-slate-200/80 dark:border-white/[0.06] px-2.5 py-2 text-center font-medium text-slate-700 dark:text-zinc-300">
                Local Folder
              </div>
              <span className="text-slate-400 dark:text-zinc-500 font-mono">↔</span>
              <div className="rounded-lg bg-white dark:bg-[#18181b] border border-slate-200/80 dark:border-white/[0.06] px-2.5 py-2 text-center font-medium text-slate-700 dark:text-zinc-300">
                Google Drive
              </div>
            </div>
          </div>
        </div>
      </RevealSection>

      {/* Bento Row 2: 2x2 balanced grid */}
      <RevealSection className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#141416] p-7 flex flex-col justify-between gap-5 transition-colors hover:border-slate-300 dark:hover:border-white/20">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-zinc-400">
                <Zap size={15} className="text-orange-500" />
                <span>Browser &amp; Mobile</span>
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400">
                1-Click Capture
              </span>
            </div>
            <h3 className="font-['Outfit',sans-serif] text-lg font-semibold tracking-tight text-slate-900 dark:text-white mb-1.5 mt-0">
              Universal Job Clipper
            </h3>
            <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed m-0">
              Clip job listings from LinkedIn, Indeed, Naukri, or company career pages straight into your pipeline without manual copy-paste.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {['LinkedIn', 'Indeed', 'Naukri', 'Careers'].map(site => (
              <span
                key={site}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.06] font-medium text-slate-700 dark:text-zinc-300"
              >
                {site}
              </span>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#141416] p-7 flex flex-col justify-between gap-5 transition-colors hover:border-slate-300 dark:hover:border-white/20">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-zinc-400">
                <Flame size={15} className="text-orange-500" />
                <span>Daily Prep</span>
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400">
                14-day streak
              </span>
            </div>
            <h3 className="font-['Outfit',sans-serif] text-lg font-semibold tracking-tight text-slate-900 dark:text-white mb-1.5 mt-0">
              Learnings &amp; DSA Streaks
            </h3>
            <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed m-0">
              Log interview takeaways and daily DSA problems to build measurable momentum.
            </p>
          </div>
          <div className="grid grid-cols-7 gap-1.5 pt-1" aria-hidden="true">
            {[
              1, 2, 0, 3, 2, 1, 2,
              2, 3, 2, 1, 3, 2, 3,
              0, 2, 3, 3, 2, 3, 3,
            ].map((lvl, idx) => (
              <div
                key={idx}
                className={`h-3.5 rounded-[4px] ${
                  lvl === 0
                    ? 'bg-slate-100 dark:bg-white/[0.05]'
                    : lvl === 1
                      ? 'bg-orange-500/25'
                      : lvl === 2
                        ? 'bg-orange-500/55'
                        : 'bg-orange-500'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#141416] p-7 flex flex-col justify-between gap-5 transition-colors hover:border-slate-300 dark:hover:border-white/20">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-zinc-400 mb-3">
              <Calendar size={15} className="text-sky-500" />
              <span>Visual Matrix</span>
            </div>
            <h3 className="font-['Outfit',sans-serif] text-lg font-semibold tracking-tight text-slate-900 dark:text-white mb-1.5 mt-0">
              Career Hub &amp; Portfolio
            </h3>
            <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed m-0">
              Visualize monthly consistency on a heatmap and optionally share your public prep link.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 dark:bg-[#0c0c0e] border border-slate-200/80 dark:border-white/[0.06] px-3.5 py-2.5 flex items-center justify-between text-xs">
            <span className="font-mono text-slate-500 dark:text-zinc-400">tracksey/u/you</span>
            <span className="text-sky-600 dark:text-sky-400 font-medium">Public toggle</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#141416] p-7 flex flex-col justify-between gap-5 transition-colors hover:border-slate-300 dark:hover:border-white/20">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-zinc-400 mb-3">
              <Database size={15} className="text-emerald-500" />
              <span>Zero Lock-In</span>
            </div>
            <h3 className="font-['Outfit',sans-serif] text-lg font-semibold tracking-tight text-slate-900 dark:text-white mb-1.5 mt-0">
              1-Click CSV &amp; SQLite Backup
            </h3>
            <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed m-0">
              Export your entire application history to CSV or download your full SQLite database anytime.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.06] font-mono text-slate-700 dark:text-zinc-300">
              applications.csv
            </span>
            <span className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/[0.06] font-mono text-slate-700 dark:text-zinc-300">
              vault.sqlite.zip
            </span>
          </div>
        </div>
      </RevealSection>
    </section>
  );
};
