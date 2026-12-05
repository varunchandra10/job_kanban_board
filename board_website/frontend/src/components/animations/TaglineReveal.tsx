import React, { useEffect, useRef, useState } from 'react';

interface TaglineRevealProps {
  text: string;
  className?: string;
}

export const TaglineReveal: React.FC<TaglineRevealProps> = ({ text, className = '' }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const words = text.split(/\s+/).filter(Boolean);
  const [activeCount, setActiveCount] = useState<number>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return words.length;
    }
    return 0;
  });

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setActiveCount(words.length);
      return;
    }

    let rafId = 0;
    const updateProgress = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const start = vh * 0.85;
      const end = vh * 0.3;
      const raw = (start - rect.top) / Math.max(1, start - end);
      const progress = Math.max(0, Math.min(1, raw));
      const nextCount = Math.round(progress * words.length);
      setActiveCount((prev) => (prev === nextCount ? prev : nextCount));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [words.length]);

  return (
    <div ref={containerRef} className={className}>
      <p className="font-['Outfit',sans-serif] text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-tight max-w-[680px] mx-auto text-center text-balance m-0">
        {words.map((word, idx) => {
          const isLit = idx < activeCount;
          return (
            <span
              key={`${word}-${idx}`}
              className={`inline-block mr-[0.28em] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isLit
                  ? 'opacity-100 text-slate-900 dark:text-white'
                  : 'opacity-25 text-slate-900 dark:text-white'
              }`}
            >
              {word}
            </span>
          );
        })}
      </p>
    </div>
  );
};

export default TaglineReveal;
