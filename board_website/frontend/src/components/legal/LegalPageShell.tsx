import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Github } from 'lucide-react';

interface LegalPageShellProps {
  badgeIcon: React.ReactNode;
  badgeText: string;
  title: string;
  subtitle: string;
  activePage: 'privacy' | 'terms';
  children: React.ReactNode;
}

export const LegalPageShell: React.FC<LegalPageShellProps> = ({
  badgeIcon,
  badgeText,
  title,
  subtitle,
  activePage,
  children,
}) => {
  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col font-sans selection:bg-orange-500 selection:text-white">
      <header className="border-b border-white/[0.08] bg-[#09090b]/85 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 text-white font-black text-lg no-underline tracking-tight">
            <img src="/logo.svg" alt="Tracksey Logo" className="w-8 h-8 rounded-xl" />
            <span>Tracksey</span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to={activePage === 'privacy' ? '/terms' : '/privacy'}
              className="hidden sm:inline-flex items-center text-xs font-semibold text-zinc-400 hover:text-white px-3 py-1.5 rounded-xl hover:bg-white/[0.05] transition no-underline"
            >
              {activePage === 'privacy' ? 'Terms of Service' : 'Privacy Policy'}
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-200 hover:text-white bg-white/[0.05] hover:bg-white/[0.09] px-3.5 py-1.5 rounded-xl border border-white/[0.08] transition no-underline"
            >
              <ArrowLeft size={14} />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-6 py-12 w-full">
        <div className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-xs font-semibold mb-4">
            {badgeIcon}
            <span>{badgeText}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight m-0">{title}</h1>
          <p className="text-zinc-400 text-sm mt-2">{subtitle}</p>
        </div>

        <div className="space-y-5 text-zinc-300 text-sm leading-relaxed">
          {children}

          <section className="bg-[#141416] border border-white/[0.08] rounded-2xl p-6 md:p-8">
            <h2 className="text-lg font-bold text-white flex items-center gap-2.5 m-0 mb-3">
              <Github size={18} className="text-orange-400" />
              6. Developer &amp; Contact
            </h2>
            <p className="m-0 text-zinc-300">
              For questions, data requests, or feedback regarding Tracksey, please reach out via GitHub:
            </p>
            <div className="mt-4 p-4 rounded-xl bg-[#09090b] border border-white/[0.06] flex flex-col gap-1.5 text-xs font-mono">
              <span className="text-zinc-300">Developer: Kola Varun Chandra</span>
              <span className="text-zinc-400">
                GitHub:{' '}
                <a
                  href="https://github.com/varunchandra10"
                  target="_blank"
                  rel="noreferrer"
                  className="text-orange-400 hover:text-orange-300 underline"
                >
                  https://github.com/varunchandra10
                </a>
              </span>
              <span className="text-zinc-400">
                Website:{' '}
                <a href="https://kanban-board-job.vercel.app" className="text-sky-400 hover:text-sky-300 underline">
                  https://kanban-board-job.vercel.app
                </a>
              </span>
            </div>
          </section>
        </div>
      </main>

      <footer className="border-t border-white/[0.08] py-6 px-6 text-center text-xs text-zinc-500 bg-[#09090b]">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="m-0">&copy; {new Date().getFullYear()} Tracksey · Built by Kola Varun Chandra</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy" className="text-zinc-400 hover:text-white no-underline">Privacy</Link>
            <Link to="/terms" className="text-zinc-400 hover:text-white no-underline">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};
