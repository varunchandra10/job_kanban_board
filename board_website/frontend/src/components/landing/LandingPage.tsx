import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { LandingNavbar } from './sections/LandingNavbar';
import { HeroSection } from './sections/HeroSection';
import { FeaturesBentoSection } from './sections/FeaturesBentoSection';
import { BenefitsAndTaglineSection } from './sections/BenefitsAndTaglineSection';
import { DesktopShowcaseSection } from './sections/DesktopShowcaseSection';
import { FaqAndReadySection, LandingFooter } from './sections/FaqAndFooterSection';

export const LandingPage: React.FC = () => {
  const { theme, toggleTheme, isAuthenticated, openAuthModal, logout } = useApp();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setIsScrolled(window.scrollY > 36);
      });
    };
    setIsScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#fafafa] dark:bg-[#09090b] text-[#0f172a] dark:text-[#f8fafc] font-sans antialiased relative selection:bg-orange-500/20 flex flex-col">
      {/* Ambient background glow & pattern */}
      <div
        className="absolute top-0 left-0 right-0 h-[900px] pointer-events-none z-0 bg-[radial-gradient(circle_at_50%_12%,rgba(56,189,248,0.10)_0%,rgba(249,115,22,0.05)_35%,transparent_65%)] dark:bg-[radial-gradient(circle_at_50%_12%,rgba(56,189,248,0.16)_0%,rgba(249,115,22,0.08)_40%,transparent_70%)]"
        aria-hidden="true"
      />
      <div
        className="absolute top-0 left-0 right-0 h-[750px] pointer-events-none z-0 [background-image:radial-gradient(rgba(148,163,184,0.18)_1px,transparent_1px)] dark:[background-image:radial-gradient(rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:32px_32px] [mask-image:linear-gradient(to_bottom,black_20%,transparent_80%)] [-webkit-mask-image:linear-gradient(to_bottom,black_20%,transparent_80%)]"
        aria-hidden="true"
      />

      <LandingNavbar
        isScrolled={isScrolled}
        theme={theme}
        toggleTheme={toggleTheme}
        isAuthenticated={isAuthenticated}
        openAuthModal={openAuthModal}
        logout={logout}
      />

      <HeroSection isAuthenticated={isAuthenticated} openAuthModal={openAuthModal} />

      <main className="relative z-10 max-w-[1120px] w-full mx-auto px-6 flex-1">
        <FeaturesBentoSection />
        <BenefitsAndTaglineSection />
        <DesktopShowcaseSection />
        <FaqAndReadySection isAuthenticated={isAuthenticated} openAuthModal={openAuthModal} />
      </main>

      <LandingFooter isAuthenticated={isAuthenticated} openAuthModal={openAuthModal} />
    </div>
  );
};

export default LandingPage;
