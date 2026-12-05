import React from 'react';
import {
  Copy,
  Check,
  ShieldCheck,
  Flame,
  ExternalLink,
} from 'lucide-react';
import { Tier3DIcon } from './Tier3DIcon';
import { TrophyTierConfig } from './trophyConfig';

interface ProfileLeftRailProps {
  displayName: string;
  subtitle: string;
  oauthAvatarUrl: string | null;
  avatarInitials: string;
  userLevel: number;
  currentTierConfig: TrophyTierConfig;
  nextTierConfig: TrophyTierConfig;
  userXP: number;
  progressPercent: number;
  xpRemaining: number;
  streak: number;
  hasResume: boolean;
  portfolioSlug: string;
  copiedPortfolio: boolean;
  onCopyPortfolioLink: () => void;
  onConfigurePortfolio: () => void;
  onEditCareerData: () => void;
}

/**
 * Sticky left identity rail displaying user avatar, rank/XP progress, streak, and quick portfolio/career actions.
 */
export const ProfileLeftRail: React.FC<ProfileLeftRailProps> = ({
  displayName,
  subtitle,
  oauthAvatarUrl,
  avatarInitials,
  userLevel,
  currentTierConfig,
  nextTierConfig,
  userXP,
  progressPercent,
  xpRemaining,
  streak,
  hasResume,
  portfolioSlug,
  copiedPortfolio,
  onCopyPortfolioLink,
  onConfigurePortfolio,
  onEditCareerData,
}) => {
  return (
    <aside className="rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#141416] p-4 sm:p-5 space-y-4 lg:sticky lg:top-20 min-w-0">
      {/* Identity + Rank/XP (2-col on tablet, 1-col on mobile & desktop rail) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 items-center lg:items-stretch">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative shrink-0">
            {oauthAvatarUrl ? (
              <img
                src={oauthAvatarUrl}
                alt={displayName}
                className="h-12 w-12 rounded-2xl object-cover border border-slate-200/80 dark:border-white/10"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 text-white font-bold text-base shadow-xs">
                {avatarInitials}
              </div>
            )}
            <div
              className={`absolute -bottom-1 -right-1 p-0.5 rounded-lg bg-white dark:bg-[#141416] border ${currentTierConfig.border} flex items-center justify-center`}
              title={`Level ${userLevel}: ${currentTierConfig.title}`}
            >
              <Tier3DIcon tier={userLevel} size={15} />
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-bold text-slate-900 dark:text-white m-0 truncate">
                {displayName}
              </h1>
              <span title="Verified Tracksey Profile" className="inline-flex shrink-0">
                <ShieldCheck size={14} className="text-emerald-500" />
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 m-0 truncate">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-[#09090b]/70 border border-slate-200/70 dark:border-white/[0.06] p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs gap-2">
            <span className="font-semibold text-slate-800 dark:text-zinc-200 truncate">
              {currentTierConfig.title} &middot; Lv. {userLevel}
            </span>
            <span className="tabular-nums text-orange-500 font-semibold shrink-0">
              {userXP.toLocaleString()} XP
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
            <div
              className="h-full rounded-full bg-orange-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400 tabular-nums gap-2">
            <span className="truncate">
              {userLevel >= 7
                ? 'Max Tier Reached'
                : `${xpRemaining.toLocaleString()} XP to ${nextTierConfig.title}`}
            </span>
            <span className="shrink-0">{progressPercent}%</span>
          </div>
        </div>
      </div>

      {/* Compact Status Rows */}
      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-x-4 text-xs">
        <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-white/[0.06]">
          <span className="text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
            <Flame size={13} className="text-orange-500" />
            <span>Streak</span>
          </span>
          <span className="font-semibold text-orange-500 tabular-nums">
            {streak} day{streak === 1 ? '' : 's'}
          </span>
        </div>
        <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-white/[0.06]">
          <span className="text-slate-500 dark:text-zinc-400">Resume</span>
          <span
            className={`font-semibold ${
              hasResume ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-zinc-500'
            }`}
          >
            {hasResume ? 'Ready' : 'Not set'}
          </span>
        </div>
        <div className="flex items-center justify-between py-2 border-b sm:border-b lg:border-b-0 border-slate-100 dark:border-white/[0.06]">
          <span className="text-slate-500 dark:text-zinc-400">Portfolio</span>
          {portfolioSlug ? (
            <a
              href={`/u/${portfolioSlug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-slate-700 dark:text-zinc-200 hover:text-orange-500 truncate max-w-[130px]"
            >
              <span className="truncate">/u/{portfolioSlug}</span>
              <ExternalLink size={11} className="shrink-0" />
            </a>
          ) : (
            <button
              type="button"
              onClick={onConfigurePortfolio}
              className="font-semibold text-orange-600 dark:text-orange-400 hover:underline cursor-pointer"
            >
              Configure
            </button>
          )}
        </div>
      </div>

      {/* Rail Actions */}
      <div className="flex flex-col sm:flex-row lg:flex-col gap-2 pt-1">
        <button
          type="button"
          onClick={onCopyPortfolioLink}
          className="w-full py-2 px-3 rounded-xl bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer inline-flex items-center justify-center gap-1.5"
        >
          {copiedPortfolio ? <Check size={13} /> : <Copy size={13} />}
          <span>
            {copiedPortfolio
              ? 'Copied Portfolio Link'
              : portfolioSlug
              ? 'Copy Portfolio Link'
              : 'Set Up Public Portfolio'}
          </span>
        </button>
        <button
          type="button"
          onClick={onEditCareerData}
          className="w-full py-2 px-3 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-transparent text-slate-700 dark:text-zinc-300 text-xs font-medium hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
        >
          Edit Career Data &amp; Resumes
        </button>
      </div>
    </aside>
  );
};
