import React, { useState } from 'react';
import {
  Zap,
  Copy,
  Check,
  Smartphone,
  Monitor,
  Globe,
  GripVertical,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import clipperMinRaw from '../../../public/clipper.min.js?raw';
import { Modal } from './Modal';
import { RubberSegment } from '../animations/RubberSegment';

interface JobClipperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ClipperPlatform = 'website' | 'desktop' | 'mobile';

const FALLBACK_WEB_ORIGIN = 'https://kanban-board-job.vercel.app';

export const JobClipperModal: React.FC<JobClipperModalProps> = ({ isOpen, onClose }) => {
  const { showToast, theme } = useApp();
  const [copied, setCopied] = useState(false);
  const [platform, setPlatform] = useState<ClipperPlatform>(() => {
    if (typeof window !== 'undefined' && Boolean((window as any).__TAURI__)) {
      return 'desktop';
    }
    return 'website';
  });

  if (!isOpen) return null;

  // Never embed tauri://localhost into the browser bookmarklet
  const rawOrigin = typeof window !== 'undefined' ? window.location.origin : FALLBACK_WEB_ORIGIN;
  const isTauriOrigin = rawOrigin.startsWith('tauri:') || rawOrigin.includes('tauri.localhost');
  const origin = isTauriOrigin ? FALLBACK_WEB_ORIGIN : rawOrigin;

  // 1-Click Fast Top-Right Popup Bookmarklet (Zero CSP Blockers, Instant Auto-Fill)
  const bookmarkletCode = `javascript:(function(){window._JT_ORIGIN='${origin}';${clipperMinRaw}})();`;

  const handleCopy = () => {
    navigator.clipboard.writeText(bookmarkletCode).then(() => {
      setCopied(true);
      showToast('Clipper code copied to clipboard!');
      setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Universal Job Clipper"
      badge={
        <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20">
          1-Click Bookmarklet
        </span>
      }
      subtitle="Save job postings from LinkedIn, Indeed, Naukri, or any careers page straight to your board."
      icon={
        <div className="w-9 h-9 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-500 flex items-center justify-center">
          <Zap size={17} />
        </div>
      }
      maxWidth="lg"
      hideFooter
    >
      <div className="space-y-4">
        {/* Platform Switcher: Website | Desktop | Mobile */}
        <div className="flex justify-center">
          <RubberSegment
            aria-label="Clipper platform"
            size="sm"
            radius={11}
            inset={3}
            equalSlots={false}
            trackColor={theme === 'dark' ? '#09090b' : '#f1f5f9'}
            thumbColor={theme === 'dark' ? '#fafafa' : '#0f172a'}
            textColor={theme === 'dark' ? '#a1a1aa' : '#64748b'}
            activeTextColor={theme === 'dark' ? '#09090b' : '#ffffff'}
            className="border border-slate-200/80 dark:border-white/[0.08]"
            value={platform}
            onChange={(val) => setPlatform(val as ClipperPlatform)}
            items={[
              { value: 'website', label: 'Website', icon: <Globe size={13} className="shrink-0" /> },
              { value: 'desktop', label: 'Desktop', icon: <Monitor size={13} className="shrink-0" /> },
              { value: 'mobile', label: 'Mobile', icon: <Smartphone size={13} className="shrink-0" /> },
            ]}
          />
        </div>

        {/* 1. WEBSITE TAB */}
        {platform === 'website' && (
          <div className="space-y-3.5">
            <div className="p-5 rounded-2xl border border-dashed border-orange-500/30 bg-orange-500/[0.04] dark:bg-[#09090b]/70 text-center space-y-3">
              <div className="text-xs font-medium text-slate-600 dark:text-zinc-300">
                Drag this button onto your browser&apos;s bookmarks bar
              </div>

              <div>
                <a
                  href={bookmarkletCode}
                  onClick={(e) => {
                    e.preventDefault();
                    showToast('Drag this button to your bookmarks bar, or click "Copy Code" below!');
                  }}
                  title="Drag this button to your browser bookmarks bar"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-orange-500 hover:bg-orange-600 shadow-md shadow-orange-500/20 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-grab active:cursor-grabbing select-none"
                >
                  <GripVertical size={14} className="opacity-70" />
                  <Zap size={14} className="fill-current" />
                  <span>Clip to Tracksey</span>
                </a>
              </div>

              <p className="text-[11px] text-slate-500 dark:text-zinc-400 m-0">
                Toggle bookmarks bar with{' '}
                <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#141416] font-mono text-[10px] text-slate-700 dark:text-zinc-300">
                  Ctrl+Shift+B
                </kbd>{' '}
                or{' '}
                <kbd className="px-1.5 py-0.5 rounded border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#141416] font-mono text-[10px] text-slate-700 dark:text-zinc-300">
                  Cmd+Shift+B
                </kbd>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {[
                { num: 1, title: 'Pin to bar', desc: 'Drag the orange button to your bookmarks bar once.' },
                { num: 2, title: 'Open a job', desc: 'Visit any listing on LinkedIn, Indeed, Naukri, or company site.' },
                { num: 3, title: '1-click save', desc: 'Click the bookmark to auto-fill and add to your board.' },
              ].map(step => (
                <div
                  key={step.num}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-[#09090b]/60 border border-slate-200/80 dark:border-white/[0.06] space-y-1"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400 text-[10.5px] font-semibold flex items-center justify-center tabular-nums">
                      {step.num}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">{step.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 m-0 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. DESKTOP APP TAB */}
        {platform === 'desktop' && (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50 dark:bg-[#09090b]/70 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-white">
                <RefreshCw size={14} className="text-orange-500 shrink-0" />
                <span>How Clipping Works with Tracksey Desktop</span>
              </div>
              <p className="text-[11.5px] text-slate-600 dark:text-zinc-400 leading-relaxed m-0">
                Because job boards open in your regular browser (Chrome, Edge, Brave, Arc), the clipper runs as a browser bookmarklet and syncs straight into your Desktop app.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              {[
                { num: 1, title: 'Copy code below', desc: 'Copy the pre-configured browser bookmarklet code.' },
                { num: 2, title: 'Add in Chrome/Edge', desc: 'Create a bookmark, paste the code as the URL, and pin it.' },
                { num: 3, title: 'Auto-syncs here', desc: 'Sign in with the same Tracksey account to sync clipped jobs.' },
              ].map(step => (
                <div
                  key={step.num}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-[#09090b]/60 border border-slate-200/80 dark:border-white/[0.06] space-y-1"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-full bg-orange-500/15 text-orange-600 dark:text-orange-400 text-[10.5px] font-semibold flex items-center justify-center tabular-nums">
                      {step.num}
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white">{step.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 m-0 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. MOBILE TAB */}
        {platform === 'mobile' && (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#09090b]/70 border border-slate-200/80 dark:border-white/[0.08] text-xs text-slate-600 dark:text-zinc-400 leading-relaxed space-y-2.5">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
              <Smartphone size={14} className="text-orange-500 shrink-0" />
              <span>Chrome &amp; Safari Mobile Setup</span>
            </div>
            <div className="space-y-1.5 text-[11.5px]">
              <div>1. Tap <strong className="text-slate-800 dark:text-zinc-200">Copy Bookmarklet Code</strong> below.</div>
              <div>2. Bookmark any page on your phone and name it <strong className="text-slate-800 dark:text-zinc-200">Clip to Tracksey</strong>.</div>
              <div>3. Edit that bookmark, replace its URL with the copied code, and save.</div>
              <div>4. On any job page, type <strong className="text-slate-800 dark:text-zinc-200">Clip</strong> in the address bar and tap your bookmark.</div>
            </div>
          </div>
        )}

        {/* Shared Copy Action */}
        <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06]">
          <button
            type="button"
            onClick={handleCopy}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#09090b] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-800 dark:text-zinc-200 text-xs font-semibold transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={14} className="text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">Bookmarklet Code Copied</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>Copy Bookmarklet Code</span>
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};
