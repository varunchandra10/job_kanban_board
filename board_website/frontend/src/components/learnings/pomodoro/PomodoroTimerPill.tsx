import React from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  Flame,
  ChevronUp,
  ChevronDown,
} from 'lucide-react';
import { PomodoroState } from '../../../utils/pomodoroEngine';
import { AlarmClockCheckIcon } from '../../animations/AlarmClockCheckIcon';

interface PomodoroTimerPillProps {
  state: PomodoroState;
  timeDisplay: string;
  isExpanded: boolean;
  smallRadius: number;
  smallCircumference: number;
  smallOffset: number;
  onToggleExpand: () => void;
  onStartOrPause: () => void;
  onReset: () => void;
}

/**
 * Horizontal timer pill displayed while a Pomodoro sprint is running, paused, or completed.
 */
export const PomodoroTimerPill: React.FC<PomodoroTimerPillProps> = ({
  state,
  timeDisplay,
  isExpanded,
  smallRadius,
  smallCircumference,
  smallOffset,
  onToggleExpand,
  onStartOrPause,
  onReset,
}) => {
  return (
    <motion.div
      key="pomodoro-horizontal-clip"
      initial={{ opacity: 0, scale: 0.92, x: 12 }}
      animate={{ opacity: 1, scale: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.92, x: 12 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={`group flex items-center gap-2 px-2.5 py-1.5 rounded-2xl border backdrop-blur-xl shadow-lg ${
        state.isRunning
          ? 'bg-white/95 dark:bg-[#141416]/95 border-orange-500/40 ring-2 ring-orange-500/20'
          : state.isFinished
          ? 'bg-emerald-50/95 dark:bg-emerald-950/60 border-emerald-500/40'
          : 'bg-white/95 dark:bg-[#141416]/95 border-slate-200/90 dark:border-white/[0.08]'
      }`}
    >
      <button
        type="button"
        onClick={onToggleExpand}
        className="flex items-center gap-2 cursor-pointer text-left"
        title={isExpanded ? 'Hide Pomodoro Sprint' : 'Open Pomodoro Sprint'}
      >
        {state.isFinished ? (
          <div className="w-7 h-7 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <AlarmClockCheckIcon size={15} className="text-emerald-500 shrink-0" />
          </div>
        ) : (
          <div className="relative flex items-center justify-center w-7 h-7 shrink-0">
            <svg className="w-7 h-7 -rotate-90 transform" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r={smallRadius}
                className="stroke-slate-200 dark:stroke-white/[0.08]"
                strokeWidth="2.5"
                fill="transparent"
              />
              <circle
                cx="18"
                cy="18"
                r={smallRadius}
                className="stroke-orange-500"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="transparent"
                style={{
                  strokeDasharray: smallCircumference,
                  strokeDashoffset: smallOffset,
                  transition: 'stroke-dashoffset 0.4s ease',
                }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <Flame size={12} className={`text-orange-500 ${state.isRunning ? 'animate-pulse' : ''}`} />
            </div>
          </div>
        )}

        <div className="flex flex-col pr-0.5">
          <span className="text-xs font-semibold font-mono tracking-tight text-slate-900 dark:text-white tabular-nums leading-none">
            {timeDisplay}
          </span>
          <span className="text-[9.5px] font-medium text-slate-500 dark:text-zinc-400 leading-tight mt-0.5">
            {state.isFinished ? 'Done' : state.isRunning ? 'Focus' : 'Paused'}
          </span>
        </div>
      </button>

      {state.isFinished ? (
        <button
          type="button"
          onClick={onReset}
          className="p-1.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors cursor-pointer"
          title="Reset Timer"
          aria-label="Reset Timer"
        >
          <RotateCcw size={11} />
        </button>
      ) : (
        <button
          type="button"
          onClick={onStartOrPause}
          className="p-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.07] text-slate-700 dark:text-zinc-200 hover:bg-orange-500 hover:text-white transition-colors cursor-pointer"
          title={state.isRunning ? 'Pause' : 'Resume'}
          aria-label={state.isRunning ? 'Pause Timer' : 'Resume Timer'}
        >
          {state.isRunning ? <Pause size={11} className="fill-current" /> : <Play size={11} className="fill-current" />}
        </button>
      )}

      <button
        type="button"
        onClick={onToggleExpand}
        className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
        title={isExpanded ? 'Minimize Sprint Modal' : 'Expand Sprint Modal'}
        aria-label={isExpanded ? 'Minimize Sprint Modal' : 'Expand Sprint Modal'}
      >
        {isExpanded ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
      </button>
    </motion.div>
  );
};
