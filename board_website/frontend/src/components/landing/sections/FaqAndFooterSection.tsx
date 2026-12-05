import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ChevronUp, Download, Monitor } from 'lucide-react';
import { RevealSection } from '../../animations/RevealSection';
import { getApiEndpoint } from '../../../services/api';

const FAQS = [
  {
    q: 'Where are my resumes and cover letters stored?',
    a: 'You choose: save files directly inside your own Google Drive folder or to a local folder on your PC, with optional two way mirroring.',
  },
  {
    q: 'Is Tracksey free to use?',
    a: 'Yes. The web app and desktop apps (Windows, macOS, and Linux) are all free, with no credit card or subscription required.',
  },
  {
    q: 'How does the daily consistency streak work?',
    a: 'Log a job application, solve a DSA problem, or write a daily engineering learning note to keep your streak alive and visualize progress on your heatmap.',
  },
  {
    q: 'Can I use Tracksey offline?',
    a: 'Yes. The desktop app (Windows, macOS, and Linux) runs on an embedded local SQLite database so your applications and documents stay accessible offline.',
  },
  {
    q: 'Can I export my application data anytime?',
    a: 'Yes. You can export your applications and career records whenever you want, with zero lock in.',
  },
  {
    q: 'Can I share my coding streak with recruiters?',
    a: 'Yes. Enable your public Tracksey portfolio link to showcase verified DSA progress and daily learning streaks while keeping private applications hidden.',
  },
];

interface FaqAndFooterSectionProps {
  isAuthenticated: boolean;
  openAuthModal: () => void;
}

export const FaqAndReadySection: React.FC<FaqAndFooterSectionProps> = ({
  isAuthenticated,
}) => {
  return (
    <>
      <RevealSection className="pb-20">
        <div className="text-center max-w-[680px] mx-auto mb-12">
          <div className="text-xs font-semibold uppercase tracking-widest text-orange-600 dark:text-orange-400 mb-2">
            Frequently asked questions
          </div>
          <h2 className="font-['Outfit',sans-serif] text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white mb-3 text-balance">
            Everything you need to know
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {FAQS.map(item => (
            <div
              key={item.q}
              className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#141416] p-6 transition-colors hover:border-slate-300 dark:hover:border-white/20"
            >
              <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2 mt-0">
                {item.q}
              </h3>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed m-0 text-pretty">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </RevealSection>

      <RevealSection>
        <section className="relative overflow-hidden bg-[#09090b] text-white border border-slate-800/80 dark:border-white/[0.08] rounded-3xl px-6 py-14 sm:px-14 sm:py-20 text-center mb-24 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.45)]">
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_55%_at_50%_0%,rgba(249,115,22,0.18)_0%,rgba(56,189,248,0.06)_45%,transparent_75%)]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgba(255,255,255,0.10)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_70%_70%_at_50%_45%,black_20%,transparent_80%)] [-webkit-mask-image:radial-gradient(ellipse_70%_70%_at_50%_45%,black_20%,transparent_80%)]"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-[640px] mx-auto flex flex-col items-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-zinc-300 text-xs font-medium tracking-wide mb-5 backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
              <span>Free on Web &amp; Desktop</span>
            </div>

            <h2 className="font-['Outfit',sans-serif] text-3xl sm:text-4xl lg:text-5xl font-semibold mb-4 tracking-tight text-balance bg-gradient-to-b from-white via-white to-white/70 bg-clip-text text-transparent">
              Ready to stay consistent?
            </h2>
            <p className="text-base sm:text-lg text-zinc-400 max-w-[540px] mx-auto mb-8 leading-relaxed text-pretty">
              Launch your Kanban board and keep applications, tailored resumes, and daily DSA prep moving in one private workspace.
            </p>

            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 sm:gap-4 w-full sm:w-auto mb-8">
              <Link
                to="/job-applications"
                className="inline-flex items-center justify-center gap-2 bg-orange-500 hover:bg-orange-400 active:scale-[0.98] text-white font-semibold text-sm sm:text-base px-6 py-3 rounded-xl shadow-[0_8px_24px_rgba(249,115,22,0.30)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] no-underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400"
                title="Go to job applications board"
              >
                <span>{isAuthenticated ? 'Launch job board' : 'Start tracking free'}</span>
                <ArrowRight size={17} strokeWidth={2.2} />
              </Link>
              <a
                href="#desktop"
                className="inline-flex items-center justify-center gap-2 bg-white/[0.06] hover:bg-white/[0.11] text-zinc-200 hover:text-white font-medium text-sm px-5 py-3 rounded-xl border border-white/10 transition-colors no-underline"
              >
                <Monitor size={15} className="text-sky-400" />
                <span>Desktop App</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-emerald-400" />
                <span>No credit card</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-emerald-400" />
                <span>Google Drive or Local PC</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={13} className="text-emerald-400" />
                <span>1-click CSV &amp; SQLite export</span>
              </span>
            </div>
          </div>
        </section>
      </RevealSection>
    </>
  );
};

export const LandingFooter: React.FC<FaqAndFooterSectionProps> = ({
  isAuthenticated,
  openAuthModal,
}) => {
  const navigate = useNavigate();

  const handleAuthedNav = (path: string) => {
    if (!isAuthenticated) openAuthModal();
    else navigate(path);
  };

  return (
    <footer className="relative overflow-hidden bg-[#09090b] text-zinc-400 border-t border-white/[0.08] pt-20 pb-10 px-6 sm:px-10 text-sm">
      <div
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[780px] h-[220px] bg-[radial-gradient(ellipse_at_top,rgba(249,115,22,0.10)_0%,rgba(56,189,248,0.04)_45%,transparent_75%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-[1120px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2.2fr_1fr_1fr_1fr] gap-10 lg:gap-12 mb-16">
          <div className="flex flex-col gap-4">
            <Link
              to={isAuthenticated ? '/job-applications' : '/'}
              onClick={e => {
                e.preventDefault();
                navigate(isAuthenticated ? '/job-applications' : '/');
              }}
              className="inline-flex items-center gap-2.5 text-white font-semibold text-xl tracking-tight no-underline cursor-pointer w-fit"
              title={isAuthenticated ? 'Go to Job Applications' : 'Tracksey'}
            >
              <img src="/logo.svg" alt="Tracksey Logo" className="w-[30px] h-[30px] rounded-lg" />
              <span>Tracksey</span>
            </Link>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-[330px] m-0">
              Track every role, sync tailored resumes with Google Drive or local disk, and turn daily DSA &amp; interview prep into offers.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs text-zinc-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Windows · macOS · Linux</span>
              </span>
              <a
                href="#desktop"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-xs text-orange-300 hover:bg-orange-500/20 transition-colors no-underline"
              >
                <Download size={12} />
                <span>Download</span>
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-3.5">
            <h4 className="text-zinc-500 text-[11px] font-semibold uppercase tracking-widest m-0">Workspace</h4>
            <ul className="list-none p-0 m-0 flex flex-col gap-2.5">
              <li>
                <button type="button" onClick={() => handleAuthedNav('/job-applications')} className="text-zinc-400 hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer font-inherit text-sm text-left">
                  Job Board
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleAuthedNav('/learnings')} className="text-zinc-400 hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer font-inherit text-sm text-left">
                  Daily Learnings Diary
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleAuthedNav('/profile')} className="text-zinc-400 hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer font-inherit text-sm text-left">
                  Career Hub &amp; Heatmap
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleAuthedNav('/profile')} className="text-zinc-400 hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer font-inherit text-sm text-left">
                  Google Drive Storage
                </button>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-3.5">
            <h4 className="text-zinc-500 text-[11px] font-semibold uppercase tracking-widest m-0">Capabilities</h4>
            <ul className="list-none p-0 m-0 flex flex-col gap-2.5">
              <li><a href="#features" className="text-zinc-400 hover:text-white transition-colors no-underline">5-Stage Kanban Pipeline</a></li>
              <li><a href="#features" className="text-zinc-400 hover:text-white transition-colors no-underline">Dual Storage &amp; 1-Click Sync</a></li>
              <li><a href="#desktop" className="text-zinc-400 hover:text-white transition-colors no-underline">Windows Desktop Edition</a></li>
              <li><a href="#features" className="text-zinc-400 hover:text-white transition-colors no-underline">Daily Learnings &amp; Streak</a></li>
            </ul>
          </div>

          <div className="flex flex-col gap-3.5">
            <h4 className="text-zinc-500 text-[11px] font-semibold uppercase tracking-widest m-0">Data &amp; Legal</h4>
            <ul className="list-none p-0 m-0 flex flex-col gap-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (!isAuthenticated) openAuthModal();
                    else window.location.href = getApiEndpoint('/api/backup/csv');
                  }}
                  className="text-zinc-400 hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer text-left font-inherit text-sm"
                >
                  Export as CSV
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    if (!isAuthenticated) openAuthModal();
                    else window.location.href = getApiEndpoint('/api/backup/export');
                  }}
                  className="text-zinc-400 hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer text-left font-inherit text-sm"
                >
                  Export SQLite (.zip)
                </button>
              </li>
              <li><Link to="/privacy" className="text-zinc-400 hover:text-white transition-colors no-underline">Privacy Policy</Link></li>
              <li><Link to="/terms" className="text-zinc-400 hover:text-white transition-colors no-underline">Terms of Service</Link></li>
            </ul>
          </div>
        </div>

        <div
          className="font-['Outfit',sans-serif] text-[clamp(3.25rem,13vw,9rem)] font-semibold tracking-tighter leading-[0.85] text-center select-none bg-gradient-to-b from-white/[0.09] via-white/[0.04] to-transparent bg-clip-text text-transparent py-2 mb-8"
          aria-hidden="true"
        >
          TRACKSEY
        </div>

        <div className="border-t border-white/[0.08] pt-6 flex items-center justify-between flex-wrap gap-4 text-xs text-zinc-500">
          <div>&copy; 2026 Tracksey &bull; 100% User-Owned Storage &bull; Zero Lock-In.</div>
          <div className="flex items-center gap-5">
            <Link to="/privacy" className="text-zinc-400 hover:text-white transition-colors no-underline">Privacy</Link>
            <Link to="/terms" className="text-zinc-400 hover:text-white transition-colors no-underline">Terms</Link>
            <a
              href="https://github.com/varunchandra10/job_kanban_board"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-400 hover:text-white transition-colors no-underline"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.09] text-zinc-300 hover:text-white transition-colors cursor-pointer text-xs"
            >
              <span>Top</span>
              <ChevronUp size={13} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
