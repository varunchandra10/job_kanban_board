import React, { Suspense, lazy, useState } from 'react';
import { Monitor, Download, ExternalLink } from 'lucide-react';
import { RevealSection } from '../../animations/RevealSection';
import { RubberSegment } from '../../animations/RubberSegment';

const FolderFloat = lazy(() => import('../../animations/FolderFloat'));

type DesktopPlatform = 'windows' | 'macos' | 'linux';

const detectPlatform = (): DesktopPlatform => {
  if (typeof navigator === 'undefined') return 'windows';
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes('mac')) return 'macos';
  if (ua.includes('linux') && !ua.includes('android')) return 'linux';
  return 'windows';
};

const PLATFORM_TABS = [
  { value: 'windows', label: 'Windows' },
  { value: 'macos', label: 'macOS' },
  { value: 'linux', label: 'Linux' },
];

const RELEASES_URL = 'https://github.com/varunchandra10/job_kanban_board/releases/latest';

export const DesktopShowcaseSection: React.FC = () => {
  const [platform, setPlatform] = useState<DesktopPlatform>(detectPlatform);

  return (
    <section id="desktop" className="pb-20 sm:pb-24">
      <RevealSection className="bg-white dark:bg-[#141416] border border-slate-200 dark:border-white/[0.08] rounded-3xl p-6 sm:p-10 lg:p-12">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-10">
          <div className="max-w-[560px] w-full">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-300 text-xs font-medium uppercase tracking-wider mb-4">
              <Monitor size={14} className="text-sky-500" />
              <span>Windows · macOS · Linux</span>
            </div>
            <h2 className="font-['Outfit',sans-serif] text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-white mb-3">
              Prefer a Dedicated Desktop App?
            </h2>
            <p className="text-slate-600 dark:text-zinc-400 text-sm sm:text-base leading-relaxed mb-6">
              Tracksey runs as a lightweight native app across Windows, macOS, and Linux—powered by Tauri v2 with embedded local SQLite. Choose any local folder for offline safety, and mirror documents to Google Drive in one click.
            </p>

            <div className="mb-5">
              <RubberSegment
                size="sm"
                items={PLATFORM_TABS}
                value={platform}
                onChange={(val) => setPlatform(val as DesktopPlatform)}
              />
            </div>

            {platform === 'windows' && (
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
                <a
                  href="https://github.com/varunchandra10/job_kanban_board/raw/refs/heads/main/install_apps/Job-Tracker-Setup.exe"
                  className="inline-flex items-center justify-center gap-2 bg-[#0B0F19] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-[#09090b] font-semibold text-sm px-5 py-3 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] no-underline"
                >
                  <Download size={16} />
                  <span>Download Installer (.exe)</span>
                </a>
                <a
                  href="https://github.com/varunchandra10/job_kanban_board/raw/refs/heads/main/install_apps/JobTracker.exe"
                  className="inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.06] dark:hover:bg-white/10 text-slate-800 dark:text-zinc-200 font-medium text-sm px-5 py-3 rounded-xl border border-slate-200 dark:border-white/10 transition-all no-underline"
                >
                  <Download size={16} />
                  <span>Portable App</span>
                </a>
                <a
                  href="https://github.com/varunchandra10/job_kanban_board/raw/refs/heads/main/install_apps/Job-Tracker-Windows.zip"
                  className="text-xs font-medium text-center sm:text-left text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white transition-colors py-1"
                >
                  Full ZIP (.zip)
                </a>
              </div>
            )}

            {platform === 'macos' && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <a
                  href={RELEASES_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#0B0F19] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-[#09090b] font-semibold text-sm px-5 py-3 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] no-underline"
                >
                  <Download size={16} />
                  <span>Download for macOS (.dmg)</span>
                  <ExternalLink size={14} className="opacity-60" />
                </a>
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Intel (x64) &amp; Apple Silicon (arm64) via GitHub Releases
                </span>
              </div>
            )}

            {platform === 'linux' && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <a
                  href={RELEASES_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#0B0F19] hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-[#09090b] font-semibold text-sm px-5 py-3 rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] no-underline"
                >
                  <Download size={16} />
                  <span>Download for Linux (.deb / .AppImage)</span>
                  <ExternalLink size={14} className="opacity-60" />
                </a>
                <span className="text-xs text-slate-500 dark:text-zinc-400">
                  Ubuntu / Debian (.deb) &amp; AppImage via GitHub Releases
                </span>
              </div>
            )}
          </div>

          <div className="w-full lg:w-auto flex flex-col gap-3 lg:min-w-[300px]">
            <div className="flex justify-center pb-2">
              <Suspense fallback={null}>
                <FolderFloat
                  items={['Resumes (PDF)', 'Cover Letters', 'Drive Mirror', 'Local SQLite']}
                  label="Tracksey Vault"
                  sublabel="4 synced modules"
                  trigger="hover"
                  closeOnSelect={false}
                  physics
                  drift={0.5}
                  folderColor="#18181b"
                  frontColor="#27272a"
                  paperColor="#f8fafc"
                  itemColor="#f8fafc"
                  itemTextColor="#09090b"
                  labelColor="#f8fafc"
                  width={200}
                  height={132}
                  radius={14}
                  spread={180}
                  lift={24}
                  tilt={8}
                  flapAngle={34}
                  restAngle={16}
                  openDuration={520}
                  stagger={45}
                  bounce={0.3}
                />
              </Suspense>
            </div>
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0c0c0e] border border-slate-200/80 dark:border-white/[0.06]">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <div className="text-xs">
                <span className="font-semibold text-slate-900 dark:text-white block">Offline SQLite Engine</span>
                <span className="text-slate-500 dark:text-zinc-400">Zero cloud dependencies required</span>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0c0c0e] border border-slate-200/80 dark:border-white/[0.06]">
              <div className="w-2 h-2 rounded-full bg-orange-500" />
              <div className="text-xs">
                <span className="font-semibold text-slate-900 dark:text-white block">Custom Local Folders</span>
                <span className="text-slate-500 dark:text-zinc-400">Choose any local directory for backups</span>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0c0c0e] border border-slate-200/80 dark:border-white/[0.06]">
              <div className="w-2 h-2 rounded-full bg-sky-500" />
              <div className="text-xs">
                <span className="font-semibold text-slate-900 dark:text-white block">1-Click Drive Mirroring</span>
                <span className="text-slate-500 dark:text-zinc-400">Two-way sync anytime you choose</span>
              </div>
            </div>
          </div>
        </div>
      </RevealSection>
    </section>
  );
};
