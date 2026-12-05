import React from 'react';
import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';

interface PomodoroCompactButtonProps {
  smallRadius: number;
  onClick: () => void;
}

/**
 * Compact 44x44 floating trigger button shown when no Pomodoro sprint is active.
 */
export const PomodoroCompactButton: React.FC<PomodoroCompactButtonProps> = ({
  smallRadius,
  onClick,
}) => {
  return (
    <motion.button
      key="pomodoro-compact-btn"
      type="button"
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
      onClick={onClick}
      title="Open Pomodoro Sprint"
      aria-label="Open Pomodoro Sprint"
      className="relative w-11 h-11 rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white/95 dark:bg-[#141416]/95 hover:border-orange-500/40 backdrop-blur-xl shadow-lg flex items-center justify-center transition-colors cursor-pointer"
    >
      <svg className="w-8 h-8 -rotate-90 transform" viewBox="0 0 36 36">
        <circle
          cx="18"
          cy="18"
          r={smallRadius}
          className="stroke-slate-200 dark:stroke-white/[0.08]"
          strokeWidth="2.5"
          fill="transparent"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <Flame size={15} className="text-orange-500" />
      </span>
    </motion.button>
  );
};
