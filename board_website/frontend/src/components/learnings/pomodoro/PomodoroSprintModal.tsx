import React from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Flame,
  X,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PomodoroState } from '../../../utils/pomodoroEngine';
import { LearningTrack } from '../../../types';
import { AlarmClockCheckIcon } from '../../animations/AlarmClockCheckIcon';

interface PomodoroSprintModalProps {
  state: PomodoroState;
  timeDisplay: string;
  isMuted: boolean;
  availableTracks: LearningTrack[];
  largeRadius: number;
  largeCircumference: number;
  largeOffset: number;
  onClose: () => void;
  onToggleMute: () => void;
  onSelectPreset: (minutes: number) => void;
  onTopicChange: (topic: string) => void;
  onCategoryChange: (category: string) => void;
  onStartOrPause: () => void;
  onReset: () => void;
  onManualEarlyLog: () => void;
}

/**
 * Compact Pomodoro Sprint popover modal with preset selector, circular timer gauge,
 * sprint goal/track inputs, and start/pause/reset/log actions.
 */
export const PomodoroSprintModal: React.FC<PomodoroSprintModalProps> = ({
  state,
  timeDisplay,
  isMuted,
  availableTracks,
  largeRadius,
  largeCircumference,
  largeOffset,
  onClose,
  onToggleMute,
  onSelectPreset,
  onTopicChange,
  onCategoryChange,
  onStartOrPause,
  onReset,
  onManualEarlyLog,
}) => {
  return (
    <motion.div
      key="pomodoro-modal"
      initial={{ opacity: 0, y: 10, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.96 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className="mb-2.5 w-[264px] sm:w-[276px] rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white/95 dark:bg-[#141416]/95 backdrop-blur-2xl p-3.5 shadow-2xl"
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-white/[0.06]">
        <div className="flex items-center gap-2">
          <div
            className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
              state.isFinished
                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                : 'bg-orange-500/10 text-orange-500 border-orange-500/20'
            }`}
          >
            {state.isFinished ? (
              <AlarmClockCheckIcon size={15} className="text-emerald-500" />
            ) : (
              <Flame size={14} className={state.isRunning ? 'animate-pulse' : ''} />
            )}
          </div>
          <div>
            <h3 className="text-xs font-semibold text-slate-900 dark:text-white m-0 leading-tight">
              Pomodoro Sprint
            </h3>
            <span className="text-[10.5px] text-slate-500 dark:text-zinc-400">
              {state.isFinished
                ? 'Sprint complete'
                : state.isRunning
                ? 'Focusing'
                : state.isPaused
                ? 'Paused'
                : 'Ready to focus'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onToggleMute}
            className={`p-1 rounded-lg border transition-colors cursor-pointer ${
              isMuted
                ? 'border-slate-200 dark:border-white/[0.08] text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200'
                : 'border-orange-500/25 text-orange-500 bg-orange-500/10 hover:bg-orange-500/15'
            }`}
            title={isMuted ? 'Chime muted' : 'Chime enabled'}
            aria-label="Toggle Sound"
          >
            {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.05] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Preset Selector */}
      <div className="mt-2.5 flex items-center gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-[#09090b] border border-slate-200/80 dark:border-white/[0.08]">
        {[15, 25, 45].map(preset => {
          const isActive = state.selectedMinutes === preset;
          return (
            <button
              key={preset}
              type="button"
              disabled={state.isRunning}
              onClick={() => onSelectPreset(preset)}
              className={`flex-1 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer disabled:opacity-50 ${
                isActive
                  ? 'bg-white dark:bg-zinc-100 text-slate-900 shadow-xs'
                  : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {preset}m
            </button>
          );
        })}
      </div>

      {/* Compact Circular Gauge */}
      <div className="relative my-3 flex flex-col items-center justify-center">
        <svg className="w-24 h-24 -rotate-90 transform" viewBox="0 0 96 96">
          <circle
            cx="48"
            cy="48"
            r={largeRadius}
            className="stroke-slate-100 dark:stroke-white/[0.06]"
            strokeWidth="5"
            fill="transparent"
          />
          <circle
            cx="48"
            cy="48"
            r={largeRadius}
            stroke={state.isFinished ? '#10b981' : 'url(#pomodoroGradient)'}
            strokeWidth="5"
            strokeLinecap="round"
            fill="transparent"
            style={{
              strokeDasharray: largeCircumference,
              strokeDashoffset: largeOffset,
              transition: 'stroke-dashoffset 0.5s ease',
            }}
          />
          <defs>
            <linearGradient id="pomodoroGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>
          </defs>
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          {state.isFinished && <AlarmClockCheckIcon size={18} className="text-emerald-500 mb-0.5" />}
          <span className="text-lg font-bold font-mono tracking-tight text-slate-900 dark:text-white tabular-nums leading-none">
            {timeDisplay}
          </span>
          <span className="text-[10px] font-medium text-slate-500 dark:text-zinc-400 mt-0.5">
            {state.isFinished ? 'Complete' : state.isRunning ? 'Focusing' : `${state.selectedMinutes}m`}
          </span>
        </div>
      </div>

      {/* Compact Session Topic & Track */}
      <div className="space-y-2 mb-3">
        <input
          type="text"
          placeholder="Sprint goal (optional)"
          value={state.topic}
          onChange={e => onTopicChange(e.target.value)}
          maxLength={60}
          className="w-full h-7 px-2.5 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#09090b] text-xs text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-orange-500/60"
        />
        <select
          value={state.category}
          onChange={e => onCategoryChange(e.target.value)}
          className="w-full h-7 px-2 rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#09090b] text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-orange-500/60"
        >
          {availableTracks.map(t => (
            <option key={t.id} value={t.name}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Cockpit Actions */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onStartOrPause}
          className="flex-1 h-8 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-[0.98] text-white font-semibold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          {state.isRunning ? (
            <>
              <Pause size={12} className="fill-current" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play size={12} className="fill-current" />
              <span>{state.isPaused ? 'Resume' : 'Start Sprint'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onReset}
          className="h-8 w-8 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#09090b] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-500 hover:text-slate-900 dark:hover:text-white transition-all flex items-center justify-center cursor-pointer shrink-0"
          title="Reset Timer"
          aria-label="Reset Timer"
        >
          <RotateCcw size={12} />
        </button>

        {(state.isRunning || state.isPaused) && (
          <button
            type="button"
            onClick={onManualEarlyLog}
            className="h-8 px-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 font-semibold text-xs transition-all flex items-center gap-1 cursor-pointer shrink-0"
            title="Log completed time to study notes now"
          >
            <CheckCircle2 size={12} />
            <span>Log</span>
          </button>
        )}
      </div>
    </motion.div>
  );
};
