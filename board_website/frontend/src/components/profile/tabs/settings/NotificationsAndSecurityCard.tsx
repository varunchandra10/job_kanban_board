import React, { useState, useEffect } from 'react';
import {
  Bell,
  Mail,
  Smartphone,
  Sliders,
  Code2,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { soundEffects, SoundCue, SoundTheme } from '../../../../utils/soundEffects';
import { RubberSegment } from '../../../animations/RubberSegment';

const SOUND_THEMES: { value: SoundTheme; label: string }[] = [
  { value: 'soft', label: 'Soft' },
  { value: 'crisp', label: 'Crisp' },
  { value: 'arcade', label: 'Arcade' },
];

const SOUND_CUES: { cue: SoundCue; label: string }[] = [
  { cue: 'swoosh', label: 'Swoosh' },
  { cue: 'chime', label: 'Chime' },
  { cue: 'streakSafe', label: 'Streak' },
  { cue: 'levelUp', label: 'Level Up' },
  { cue: 'alarm', label: 'Alarm' },
];

interface NotificationsAndSecurityCardProps {
  emailRemindersEnabled: boolean;
  onToggleEmailReminders: (enabled: boolean) => void;
  isSendingTestEmail: boolean;
  onSendTestEmail: () => void;
  hasPushActive: boolean;
  isPushLoading: boolean;
  onTogglePush: () => void;
  isDsaEnabled: boolean;
  onToggleDsa: (enabled: boolean) => void;
  isSoundMuted: boolean;
  onToggleSoundMute: () => void;
  soundVolume: number;
  onSoundVolumeChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onTestSound: (cue: SoundCue) => void;
  onLaunchClipper: () => void;
}

export const NotificationsAndSecurityCard: React.FC<NotificationsAndSecurityCardProps> = ({
  emailRemindersEnabled,
  onToggleEmailReminders,
  isSendingTestEmail,
  onSendTestEmail,
  hasPushActive,
  isPushLoading,
  onTogglePush,
  isDsaEnabled,
  onToggleDsa,
  isSoundMuted,
  onToggleSoundMute,
  soundVolume,
  onSoundVolumeChange,
  onTestSound,
  onLaunchClipper,
}) => {
  const [soundTheme, setSoundTheme] = useState<SoundTheme>(() => soundEffects.getTheme());
  const [playingCue, setPlayingCue] = useState<SoundCue | null>(null);

  useEffect(() => soundEffects.subscribe(() => setSoundTheme(soundEffects.getTheme())), []);

  const handlePreviewCue = (cue: SoundCue) => {
    setPlayingCue(cue);
    onTestSound(cue);
    window.setTimeout(() => setPlayingCue(prev => (prev === cue ? null : prev)), 450);
  };

  return (
    <>
      <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#141416] shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 flex items-center gap-3 border-b border-slate-100 dark:border-white/[0.06]">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
            <Bell size={18} />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white m-0">
              Notifications &amp; Habit Reminders
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 m-0">
              Configure gentle nudges to keep your daily momentum and protect active streaks.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
          <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3 max-w-xl">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 mt-0.5">
                <Mail size={16} />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                  Streak Safeguard Reminders
                </div>
                <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Automated reminders delivered if no job application or daily learning is logged before evening.
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onSendTestEmail}
                disabled={isSendingTestEmail}
                className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/10 transition-all cursor-pointer disabled:opacity-40"
                title="Send a test reminder email right now"
              >
                {isSendingTestEmail ? 'Sending...' : 'Test Email'}
              </button>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={emailRemindersEnabled}
                  onChange={e => onToggleEmailReminders(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-white/10 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500" />
              </label>
            </div>
          </div>

          <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3 max-w-xl">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 mt-0.5">
                <Smartphone size={16} />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                  Device Push Alerts
                </div>
                <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Direct browser push alerts on desktop or mobile for scheduled reminders and follow-ups.
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onTogglePush}
              disabled={isPushLoading}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer shrink-0 ${
                hasPushActive
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10'
              }`}
            >
              {isPushLoading ? 'Updating...' : hasPushActive ? 'Push Enabled' : 'Enable Push'}
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#141416] shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 flex items-center gap-3 border-b border-slate-100 dark:border-white/[0.06]">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
            <Sliders size={18} />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white m-0">
              Workspace &amp; Feature Preferences
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 m-0">
              Tailor your problem-solving roadmap, sound effects, and browser clipping tools.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
          <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3 max-w-xl">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 mt-0.5">
                <Code2 size={16} />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                  DSA Practice Roadmap
                </div>
                <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Display the 79-problem coding roadmap in navigation with 1-4-7 Spaced Repetition mastery tracking.
                </div>
              </div>
            </div>

            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={isDsaEnabled}
                onChange={() => onToggleDsa(!isDsaEnabled)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-white/10 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600" />
            </label>
          </div>

          <div className="p-5 sm:p-6 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3 max-w-xl">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-400 mt-0.5">
                  {isSoundMuted || soundVolume === 0 ? <VolumeX size={16} /> : <Volume2 size={16} />}
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                    Sound Effects &amp; Audio Feedback
                  </div>
                  <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Synthesized Web Audio cues for Kanban moves, sprints, streaks, and XP rewards.
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={onToggleSoundMute}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    !isSoundMuted
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {isSoundMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
                  <span>{isSoundMuted ? 'Muted' : 'Active'}</span>
                </button>

                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={soundVolume}
                  onChange={onSoundVolumeChange}
                  disabled={isSoundMuted}
                  aria-label="Sound effects volume"
                  className="w-20 h-1.5 bg-slate-200 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-violet-600 disabled:opacity-30"
                />
              </div>
            </div>

            <div className="pl-11 flex flex-wrap items-center justify-between gap-3">
              <RubberSegment
                size="sm"
                items={SOUND_THEMES}
                value={soundTheme}
                onChange={(val) => {
                  const next = val as SoundTheme;
                  soundEffects.setTheme(next);
                  setSoundTheme(next);
                  handlePreviewCue('chime');
                }}
              />
              <div className="flex flex-wrap items-center gap-1.5">
                {SOUND_CUES.map(({ cue, label }) => (
                  <button
                    key={cue}
                    type="button"
                    onClick={() => handlePreviewCue(cue)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                      playingCue === cue
                        ? 'border-violet-500/50 bg-violet-500/15 text-violet-600 dark:text-violet-300'
                        : 'border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3 max-w-xl">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20 mt-0.5">
                <Zap size={16} />
              </div>
              <div>
                <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                  Universal Job Clipper
                </div>
                <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Browser bookmarklet to clip roles from LinkedIn, Indeed, and careers pages into your pipeline in 1 click.
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onLaunchClipper}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-105 active:scale-95 text-white text-xs font-bold shadow-xs transition-all cursor-pointer shrink-0"
            >
              <Zap size={13} className="fill-current" />
              <span>Launch Clipper</span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
};
