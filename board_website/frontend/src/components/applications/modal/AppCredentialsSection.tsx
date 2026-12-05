import React from 'react';
import {
  Key,
  ChevronDown,
  ShieldCheck,
  Copy,
  Check,
  Eye,
  EyeOff,
  UserCheck,
} from 'lucide-react';

interface AppCredentialsSectionProps {
  showAdvanced: boolean;
  setShowAdvanced: React.Dispatch<React.SetStateAction<boolean>>;
  portalUrl: string;
  setPortalUrl: (val: string) => void;
  portalUser: string;
  setPortalUser: (val: string) => void;
  portalPass: string;
  setPortalPass: (val: string) => void;
  showPortalPass: boolean;
  setShowPortalPass: React.Dispatch<React.SetStateAction<boolean>>;
  copiedPortalPass: boolean;
  setCopiedPortalPass: (val: boolean) => void;
  recruiterName: string;
  setRecruiterName: (val: string) => void;
  recruiterEmail: string;
  setRecruiterEmail: (val: string) => void;
  recruiterNotes: string;
  setRecruiterNotes: (val: string) => void;
}

/**
 * Collapsible optional Portal Credentials (AES-256) and Recruiter Info section.
 */
export const AppCredentialsSection: React.FC<AppCredentialsSectionProps> = ({
  showAdvanced,
  setShowAdvanced,
  portalUrl,
  setPortalUrl,
  portalUser,
  setPortalUser,
  portalPass,
  setPortalPass,
  showPortalPass,
  setShowPortalPass,
  copiedPortalPass,
  setCopiedPortalPass,
  recruiterName,
  setRecruiterName,
  recruiterEmail,
  setRecruiterEmail,
  recruiterNotes,
  setRecruiterNotes,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-slate-50/60 dark:bg-[#141416] overflow-hidden">
      <button
        type="button"
        onClick={() => setShowAdvanced(prev => !prev)}
        aria-expanded={showAdvanced}
        className="w-full flex items-center justify-between px-3.5 sm:px-4 py-3 text-left bg-transparent border-0 cursor-pointer hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors"
      >
        <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400">
          <Key size={13} className="text-orange-500" />
          <span>Portal Credentials &amp; Recruiter Info</span>
          <span className="normal-case font-normal text-slate-400 dark:text-zinc-500">(optional)</span>
        </span>
        <ChevronDown
          size={15}
          className={`text-slate-400 transition-transform duration-200 ${
            showAdvanced ? 'rotate-180 text-orange-500' : ''
          }`}
        />
      </button>

      {showAdvanced && (
        <div className="px-3.5 sm:px-4 pb-4 pt-1 space-y-4 border-t border-slate-200/70 dark:border-white/[0.06]">
          <div className="pt-2">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2.5">
              <Key size={12} className="text-orange-500" />
              Portal Login &amp; Credentials
            </span>
            <div className="space-y-2.5">
              <div className="min-w-0">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Portal URL</label>
                <input
                  type="url"
                  placeholder="https://company.wd1.myworkdayjobs.com/..."
                  value={portalUrl}
                  onChange={e => setPortalUrl(e.target.value)}
                  className="w-full min-w-0 max-w-full box-border px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="min-w-0">
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Username / Email</label>
                  <input
                    type="text"
                    placeholder="Username"
                    value={portalUser}
                    onChange={e => setPortalUser(e.target.value)}
                    className="w-full min-w-0 max-w-full box-border px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">Password</label>
                    <div
                      className="flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-medium"
                      title="Client-side AES-256-GCM encrypted in storage"
                    >
                      <ShieldCheck size={12} />
                      <span>AES-256</span>
                    </div>
                  </div>
                  <div className="relative">
                    <input
                      type={showPortalPass ? 'text' : 'password'}
                      placeholder="Saved password"
                      value={portalPass}
                      onChange={e => setPortalPass(e.target.value)}
                      className="w-full min-w-0 max-w-full box-border pl-3 pr-16 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                    <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                      {portalPass && (
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(portalPass);
                            setCopiedPortalPass(true);
                            setTimeout(() => setCopiedPortalPass(false), 2000);
                          }}
                          title={copiedPortalPass ? 'Copied to clipboard' : 'Copy password'}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                        >
                          {copiedPortalPass ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowPortalPass(prev => !prev)}
                        title={showPortalPass ? 'Hide password' : 'Show password'}
                        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                      >
                        {showPortalPass ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200/70 dark:border-white/[0.06]">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2.5">
              <UserCheck size={12} className="text-orange-500" />
              Recruiter Info
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-2">
              <div className="min-w-0">
                <input
                  type="text"
                  placeholder="Recruiter Name"
                  value={recruiterName}
                  onChange={e => setRecruiterName(e.target.value)}
                  className="w-full min-w-0 max-w-full box-border px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
              <div className="min-w-0">
                <input
                  type="email"
                  placeholder="Recruiter Email"
                  value={recruiterEmail}
                  onChange={e => setRecruiterEmail(e.target.value)}
                  className="w-full min-w-0 max-w-full box-border px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
              </div>
            </div>
            <textarea
              placeholder="Interview notes, dates, or recruiter comments..."
              rows={2}
              value={recruiterNotes}
              onChange={e => setRecruiterNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/40 resize-y"
            />
          </div>
        </div>
      )}
    </div>
  );
};
