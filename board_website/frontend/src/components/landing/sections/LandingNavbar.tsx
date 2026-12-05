import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Sun, Moon, Menu, X } from 'lucide-react';

interface LandingNavbarProps {
  isScrolled: boolean;
  theme: string;
  toggleTheme: () => void;
  isAuthenticated: boolean;
  openAuthModal: () => void;
  logout: () => void;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({
  isScrolled,
  theme,
  toggleTheme,
  isAuthenticated,
  openAuthModal,
  logout,
}) => {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none px-3 sm:px-6 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]">
      <header
        className={`pointer-events-auto mx-auto flex items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isScrolled
            ? 'max-w-[940px] mt-3 px-4 sm:px-5 py-2 rounded-2xl backdrop-blur-xl bg-white/90 dark:bg-[#0B0F19]/90 border border-slate-200/80 dark:border-white/10 shadow-lg shadow-slate-900/10 dark:shadow-black/40'
            : 'max-w-[1280px] mt-0 px-3 sm:px-4 py-4 rounded-none bg-transparent border border-transparent'
        }`}
      >
        <Link
          to={isAuthenticated ? '/job-applications' : '/'}
          onClick={e => {
            e.preventDefault();
            navigate(isAuthenticated ? '/job-applications' : '/');
          }}
          className={`flex items-center gap-2.5 font-extrabold tracking-tight no-underline cursor-pointer transition-all ${
            isScrolled
              ? 'text-slate-900 dark:text-slate-50 text-base sm:text-lg'
              : 'text-white text-xl'
          }`}
          title={isAuthenticated ? 'Go to Job Applications' : 'Tracksey'}
        >
          <img
            src="/logo.svg"
            alt="Tracksey Logo"
            className={`rounded-[10px] shadow-[0_3px_10px_rgba(56,189,248,0.3)] transition-all duration-300 ${
              isScrolled ? 'w-[28px] h-[28px]' : 'w-[34px] h-[34px]'
            }`}
          />
          <span>Tracksey</span>
        </Link>

        <nav
          className={`hidden md:flex items-center font-semibold transition-all duration-300 ${
            isScrolled
              ? 'gap-5 text-[13px] text-slate-600 dark:text-slate-300'
              : 'gap-7 text-[15px] text-slate-200'
          }`}
          aria-label="Main Navigation"
        >
          <a
            href="#features"
            className={`transition-colors no-underline ${
              isScrolled
                ? 'hover:text-orange-600 dark:hover:text-orange-400'
                : 'hover:text-orange-400'
            }`}
          >
            Features
          </a>
          <a
            href="#benefits"
            className={`transition-colors no-underline ${
              isScrolled
                ? 'hover:text-orange-600 dark:hover:text-orange-400'
                : 'hover:text-orange-400'
            }`}
          >
            How It Helps
          </a>
          <div className="flex items-center gap-1">
            {[
              {
                label: 'Windows App',
                title: 'Download for Windows',
                path: 'M2 3.5 10.5 2.3v8.9H2V3.5Zm9.6-1.4L22 .6v10.6H11.6V2.1ZM2 12.6h8.5v8.9L2 20.3v-7.7Zm9.6 0H22v10.6l-10.4-1.5v-9.1Z',
              },
              {
                label: 'macOS App',
                title: 'Download for macOS',
                path: 'M16.365 1.43c0 1.14-.493 2.27-1.177 3.08-.744.9-1.99 1.57-2.987 1.57-.12 0-.23-.02-.3-.03-.01-.06-.04-.22-.04-.39 0-1.15.572-2.27 1.206-2.98.804-.94 2.142-1.64 3.248-1.68.03.13.05.28.05.43Zm4.565 15.71c-.03.07-.463 1.58-1.518 3.12-.945 1.34-1.94 2.71-3.43 2.71-1.517 0-1.9-.88-3.63-.88-1.698 0-2.302.91-3.67.91-1.377 0-2.332-1.26-3.428-2.8-1.287-1.82-2.323-4.63-2.323-7.28 0-4.28 2.797-6.55 5.552-6.55 1.448 0 2.675.95 3.6.95.865 0 2.222-1.01 3.902-1.01.613 0 2.886.06 4.374 2.19-.13.09-2.383 1.37-2.383 4.19 0 3.26 2.854 4.42 2.955 4.45Z',
              },
              {
                label: 'Linux App',
                title: 'Download for Linux',
                path: 'M12 2c-2.6 0-4.2 1.9-4.2 4.8 0 1.1.3 2.1.7 2.9-.9 1.2-2.2 3.1-2.5 5.2-.1.8.2 1.5.7 2-.4.5-.7 1.1-.7 1.8 0 1.3 1.1 2.3 2.8 2.3.8 0 1.5-.3 2-.7.4.1.8.2 1.2.2s.8-.1 1.2-.2c.5.4 1.2.7 2 .7 1.7 0 2.8-1 2.8-2.3 0-.7-.3-1.3-.7-1.8.5-.5.8-1.2.7-2-.3-2.1-1.6-4-2.5-5.2.4-.8.7-1.8.7-2.9C16.2 3.9 14.6 2 12 2Zm-1.5 4.2a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5Zm3 0a.75.75 0 1 1 0 1.5.75.75 0 0 1 0-1.5ZM12 8.7c.9 0 1.6.4 1.6.9s-.7.9-1.6.9-1.6-.4-1.6-.9.7-.9 1.6-.9Zm0 3.3c1.9 0 3.4 2.2 3.4 4.7 0 1.5-1.4 2.5-3.4 2.5s-3.4-1-3.4-2.5c0-2.5 1.5-4.7 3.4-4.7Z',
              },
            ].map(os => (
              <a
                key={os.label}
                href="#desktop"
                aria-label={os.label}
                title={os.title}
                className={`inline-flex items-center justify-center p-1.5 rounded-lg transition-colors no-underline ${
                  isScrolled
                    ? 'text-slate-600 dark:text-slate-300 hover:text-orange-600 dark:hover:text-orange-400 hover:bg-slate-100 dark:hover:bg-white/5'
                    : 'text-slate-200 hover:text-orange-400 hover:bg-white/10'
                }`}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                  <path d={os.path} />
                </svg>
              </a>
            ))}
          </div>
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle Theme"
            title="Toggle Theme"
            className={`rounded-[9px] border transition-colors cursor-pointer ${
              isScrolled
                ? 'p-1.5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5'
                : 'p-2 border-white/15 text-slate-200 hover:bg-white/10'
            }`}
          >
            {theme === 'dark' ? <Sun size={isScrolled ? 15 : 17} /> : <Moon size={isScrolled ? 15 : 17} />}
          </button>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={logout}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-[9px] border text-xs font-semibold transition-all cursor-pointer ${
                isScrolled
                  ? 'px-2.5 py-1.5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400'
                  : 'px-3 py-2 border-white/15 text-slate-200 hover:bg-white/10 hover:text-red-300'
              }`}
              title="Log out of session"
            >
              Logout
            </button>
          ) : (
            <button
              type="button"
              onClick={openAuthModal}
              className={`hidden sm:inline-flex items-center gap-1.5 rounded-[9px] border text-xs font-semibold transition-all cursor-pointer ${
                isScrolled
                  ? 'px-2.5 py-1.5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5'
                  : 'px-3 py-2 border-white/15 text-slate-100 hover:bg-white/10'
              }`}
              title="Sign In"
            >
              Sign In
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              if (!isAuthenticated) openAuthModal();
              else navigate('/job-applications');
            }}
            className={`inline-flex items-center gap-1.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white font-semibold rounded-[9px] shadow-[0_4px_14px_rgba(249,115,22,0.35)] hover:shadow-[0_6px_20px_rgba(249,115,22,0.45)] transition-all cursor-pointer border-0 whitespace-nowrap ${
              isScrolled ? 'text-xs px-2.5 sm:px-3 py-1.5' : 'text-xs sm:text-sm px-3 sm:px-4 py-2'
            }`}
            title={isAuthenticated ? 'Open Job Board' : 'Get Started'}
          >
            <span>{isAuthenticated ? 'Open Board' : 'Get Started'}</span>
            <ArrowRight size={isScrolled ? 13 : 15} strokeWidth={2.5} />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(prev => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className={`md:hidden inline-flex items-center justify-center rounded-[9px] border transition-colors cursor-pointer ${
              isScrolled
                ? 'p-1.5 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/5'
                : 'p-2 border-white/15 text-slate-200 hover:bg-white/10'
            }`}
          >
            {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="pointer-events-auto md:hidden mx-auto max-w-[940px] mt-2 rounded-2xl backdrop-blur-xl bg-white/95 dark:bg-[#141416]/95 border border-slate-200/80 dark:border-white/10 shadow-xl p-4 flex flex-col gap-2">
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/5 no-underline"
          >
            Features
          </a>
          <a
            href="#benefits"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/5 no-underline"
          >
            How It Helps
          </a>
          <a
            href="#desktop"
            onClick={() => setMobileMenuOpen(false)}
            className="px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/5 no-underline flex items-center justify-between"
          >
            <span>Desktop App (Win · Mac · Linux)</span>
            <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">Available</span>
          </a>
          <div className="border-t border-slate-200 dark:border-white/10 pt-2 mt-1 flex items-center gap-2">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-transparent cursor-pointer"
              >
                Logout
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal();
                }}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-transparent cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
