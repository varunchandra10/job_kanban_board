import React from 'react';
import {
  Globe,
  Copy,
  CheckCheck,
  ExternalLink,
  ShieldCheck,
  Check,
  AlertCircle,
  Loader2,
  ChevronDown,
} from 'lucide-react';

interface PortfolioSettingsCardProps {
  isPortfolioPublic: boolean;
  onTogglePublic: () => void;
  portfolioSlug: string;
  setPortfolioSlug: (val: string) => void;
  slugStatus: 'idle' | 'checking' | 'available' | 'taken' | 'invalid';
  slugMessage: string;
  isSavingPortfolio: boolean;
  onSaveSlug: () => void;
  isCopiedPortfolio: boolean;
  onCopyPortfolioLink: () => void;
  onOpenPortfolioPreview: () => void;
  isPortfolioEditorOpen: boolean;
  setIsPortfolioEditorOpen: (open: boolean) => void;
  portfolioHeadline: string;
  setPortfolioHeadline: (val: string) => void;
  portfolioBio: string;
  setPortfolioBio: (val: string) => void;
  onSavePortfolioDetails: (e: React.FormEvent) => void;
}

export const PortfolioSettingsCard: React.FC<PortfolioSettingsCardProps> = ({
  isPortfolioPublic,
  onTogglePublic,
  portfolioSlug,
  setPortfolioSlug,
  slugStatus,
  slugMessage,
  isSavingPortfolio,
  onSaveSlug,
  isCopiedPortfolio,
  onCopyPortfolioLink,
  onOpenPortfolioPreview,
  isPortfolioEditorOpen,
  setIsPortfolioEditorOpen,
  portfolioHeadline,
  setPortfolioHeadline,
  portfolioBio,
  setPortfolioBio,
  onSavePortfolioDetails,
}) => {
  return (
    <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#141416] shadow-xs overflow-hidden">
      <div className="p-5 sm:p-6 flex items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Globe size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white m-0">
                Public Recruiter Showcase
              </h2>
              {isPortfolioPublic ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  LIVE
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-white/5 text-slate-500 border border-slate-200 dark:border-white/10">
                  OFFLINE
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 m-0">
              Verified public URL showcasing your daily streak, DSA mastery, and resume to hiring teams.
            </p>
          </div>
        </div>

        <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1 sm:mt-0">
          <input type="checkbox" checked={isPortfolioPublic} onChange={onTogglePublic} className="sr-only peer" />
          <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-white/10 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500" />
        </label>
      </div>

      <div className="p-5 sm:p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Personalized Showcase URL
          </label>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <div className="flex items-center flex-1 min-w-0 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-white/[0.03] px-3.5 h-10 shadow-2xs focus-within:border-indigo-500 focus-within:bg-white dark:focus-within:bg-[#18181b] focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
              <span className="text-xs text-slate-400 font-mono select-none shrink-0 hidden md:inline pr-0.5">
                kanban-board-job.vercel.app/u/
              </span>
              <span className="text-xs text-slate-400 font-mono select-none shrink-0 md:hidden pr-0.5">/u/</span>
              <input
                type="text"
                placeholder="username"
                value={portfolioSlug}
                onChange={e => setPortfolioSlug(e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ''))}
                maxLength={30}
                className="flex-1 min-w-0 bg-transparent text-xs font-mono font-bold text-slate-900 dark:text-white outline-none px-1"
              />
              <div className="shrink-0 text-xs pl-2">
                {slugStatus === 'checking' && <Loader2 size={13} className="animate-spin text-slate-400" />}
                {slugStatus === 'available' && (
                  <span className="text-emerald-500 font-bold flex items-center gap-1 text-[11px] bg-emerald-500/10 px-2 py-0.5 rounded-md">
                    <Check size={12} />
                    <span>Available</span>
                  </span>
                )}
                {slugStatus === 'taken' && (
                  <span className="text-rose-500 font-bold flex items-center gap-1 text-[11px] bg-rose-500/10 px-2 py-0.5 rounded-md">
                    <AlertCircle size={12} />
                    <span>Taken</span>
                  </span>
                )}
                {slugStatus === 'invalid' && (
                  <span className="text-amber-500 font-bold flex items-center gap-1 text-[11px] bg-amber-500/10 px-2 py-0.5 rounded-md">
                    <span>Invalid</span>
                  </span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onSaveSlug}
              disabled={isSavingPortfolio || slugStatus === 'taken' || slugStatus === 'invalid'}
              className="px-4 h-10 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold transition-all disabled:opacity-40 cursor-pointer shadow-xs shrink-0"
            >
              {isSavingPortfolio ? 'Saving...' : 'Save Slug'}
            </button>
          </div>
          {slugMessage && <span className="text-[11px] text-slate-400 mt-1 block">{slugMessage}</span>}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2">
          <button
            type="button"
            onClick={onCopyPortfolioLink}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-xs cursor-pointer transition-all"
          >
            {isCopiedPortfolio ? <CheckCheck size={14} /> : <Copy size={14} />}
            <span>{isCopiedPortfolio ? 'Copied Link!' : 'Copy Public Link'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenPortfolioPreview}
            className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
          >
            <ExternalLink size={14} />
            <span>Preview Live Showcase</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPortfolioEditorOpen(!isPortfolioEditorOpen)}
            className="inline-flex items-center gap-1 px-3.5 h-9 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer ml-auto"
          >
            <span>{isPortfolioEditorOpen ? 'Hide Bio' : 'Edit Headline & Bio'}</span>
            <ChevronDown size={14} className={`transform transition-transform ${isPortfolioEditorOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {isPortfolioEditorOpen && (
          <form onSubmit={onSavePortfolioDetails} className="p-4 rounded-xl border border-indigo-500/25 bg-indigo-500/[0.02] space-y-3 animate-in fade-in duration-150">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Recruiter Showcase Headline
              </label>
              <input
                type="text"
                placeholder="e.g. Full-Stack Engineer • React, Node.js, Cloud Architectures"
                value={portfolioHeadline}
                onChange={e => setPortfolioHeadline(e.target.value)}
                maxLength={100}
                className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] px-3 py-2 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Personal Pitch &amp; Candidate Bio
              </label>
              <textarea
                rows={3}
                placeholder="Write a brief professional summary highlighting what you build, your engineering focus, and what roles you are actively targeting..."
                value={portfolioBio}
                onChange={e => setPortfolioBio(e.target.value)}
                maxLength={500}
                className="w-full rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] p-3 text-xs text-slate-900 dark:text-white outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setIsPortfolioEditorOpen(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingPortfolio}
                className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-xs transition-all disabled:opacity-40 cursor-pointer"
              >
                {isSavingPortfolio ? 'Saving...' : 'Save Details'}
              </button>
            </div>
          </form>
        )}

        <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
          <ShieldCheck size={14} className="text-emerald-500 shrink-0" />
          <span>Recruiter Privacy Shield: Confidential company notes, interview stages, and compensation are always private.</span>
        </div>
      </div>
    </section>
  );
};
