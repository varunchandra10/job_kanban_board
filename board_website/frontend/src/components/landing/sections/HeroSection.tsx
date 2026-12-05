import React, { Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Monitor } from 'lucide-react';

const MicroSlats = lazy(() => import('../../animations/MicroSlats'));

interface HeroSectionProps {
  isAuthenticated: boolean;
  openAuthModal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  isAuthenticated,
  openAuthModal,
}) => {
  const navigate = useNavigate();

  return (
    <section className="relative w-full min-h-[100svh] flex items-center justify-center overflow-hidden bg-[#000000] text-white border-b border-white/10">
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <Suspense fallback={null}>
          <MicroSlats
            preset="swell"
            color="#EA580C"
            glintColor="#FDBA74"
            backgroundColor="#000000"
            slatWidth={10}
            slatHeight={25}
            gap={3}
            roundness={0.75}
            interactive
            cursorStrength={1}
            cursorSize={40}
            swirl={0.4}
            trail={1.4}
            lean={0.35}
            intro
            scale={1.5}
            speed={0.6}
            direction={250}
            chop={0.55}
            stretch={0}
            glint={0.7}
            contrast={1.25}
            perspective={0.55}
            fog={0.55}
            introDuration={1.5}
            paused={false}
          />
        </Suspense>
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.84)_0%,rgba(0,0,0,0.45)_54%,rgba(0,0,0,0.92)_100%)]" />
      </div>

      <div className="relative z-10 max-w-[1120px] w-full mx-auto px-5 sm:px-6 pt-28 pb-16 sm:py-24 text-center flex flex-col items-center justify-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.08] border border-white/15 text-white/90 text-xs font-medium tracking-wide mb-6 backdrop-blur-md">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
          <span>Track + Consistency</span>
        </div>

        <h1 className="font-['Outfit',sans-serif] text-[2.25rem] sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.1] max-w-[680px] mb-5 text-balance bg-gradient-to-b from-white via-white to-white/70 bg-clip-text text-transparent">
          Track every role. <br />
          Stay consistent.
        </h1>

        <p className="text-sm sm:text-lg text-white/80 max-w-[600px] leading-relaxed mb-8 text-pretty">
          Kanban job tracking, Google Drive and local resume sync, and daily DSA streaks in one private workspace.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              if (!isAuthenticated) openAuthModal();
              else navigate('/job-applications');
            }}
            className="w-full sm:w-auto justify-center inline-flex items-center gap-2 bg-white hover:bg-slate-200 active:scale-[0.98] text-[#0B0F19] font-semibold text-sm sm:text-base px-6 py-3 rounded-xl shadow-[0_8px_24px_rgba(255,255,255,0.12)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
            title={isAuthenticated ? 'Open job board' : 'Start tracking free'}
          >
            <span>{isAuthenticated ? 'Open job board' : 'Start tracking free'}</span>
            <ArrowRight size={17} strokeWidth={2.2} />
          </button>
          <a
            href="#desktop"
            className="inline-flex items-center gap-2 text-slate-300 hover:text-white font-medium text-sm px-2 py-2 transition-colors duration-300 no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-lg"
          >
            <Monitor size={15} className="text-sky-400" />
            <span>Download Desktop App</span>
          </a>
        </div>
      </div>
    </section>
  );
};
