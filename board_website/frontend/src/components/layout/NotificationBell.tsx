import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CalendarClock, Code2, Flame, Volume2, VolumeX } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { soundEffects } from '../../utils/soundEffects';
import { getLocalIsoDate } from '../../utils/dateUtils';

interface AlertItem {
  id: string;
  title: string;
  subtitle: string;
  route: string;
  tone: 'amber' | 'violet' | 'emerald';
  icon: React.ReactNode;
}

export const NotificationBell: React.FC<{ onNavigate?: () => void }> = ({ onNavigate }) => {
  const navigate = useNavigate();
  const { applications, learnings, dsaProgress, isDsaEnabled, isAuthenticated } = useApp();
  const [open, setOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(() => soundEffects.getIsMuted());
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => soundEffects.subscribe(() => setIsMuted(soundEffects.getIsMuted())), []);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [open]);

  const alerts = useMemo<AlertItem[]>(() => {
    if (!isAuthenticated) return [];
    const today = getLocalIsoDate();
    const list: AlertItem[] = [];

    const dueInterviews = applications.filter(
      a => a.interview_date && a.interview_date >= today && !['Rejected', 'Offer', 'Archived'].includes(a.stage)
    ).length;
    if (dueInterviews > 0) {
      list.push({
        id: 'interviews',
        title: `${dueInterviews} upcoming interview${dueInterviews > 1 ? 's' : ''}`,
        subtitle: 'Review your active interview pipeline',
        route: '/job-applications',
        tone: 'amber',
        icon: <CalendarClock size={14} />,
      });
    }

    if (isDsaEnabled) {
      const dueDsa = Object.values(dsaProgress || {}).filter(
        p => p.next_review_date && p.next_review_date <= today
      ).length;
      if (dueDsa > 0) {
        list.push({
          id: 'dsa-due',
          title: `${dueDsa} DSA review${dueDsa > 1 ? 's' : ''} due today`,
          subtitle: '1-4-7 spaced repetition queue ready',
          route: '/dsa',
          tone: 'violet',
          icon: <Code2 size={14} />,
        });
      }
    }

    const loggedToday =
      applications.some(a => a.date_applied === today) ||
      learnings.some(l => l.date_logged === today);
    if (!loggedToday) {
      list.push({
        id: 'streak-nudge',
        title: 'Keep today’s streak alive',
        subtitle: 'Log a job application or learning note',
        route: '/learnings',
        tone: 'emerald',
        icon: <Flame size={14} />,
      });
    }

    return list;
  }, [isAuthenticated, applications, learnings, dsaProgress, isDsaEnabled]);

  const toneStyles: Record<AlertItem['tone'], string> = {
    amber: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
    violet: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  };

  return (
    <div ref={containerRef} className="relative flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => soundEffects.toggleMute()}
        className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-all cursor-pointer"
        title={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
        aria-label={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
      >
        {isMuted ? <VolumeX size={15} className="text-slate-400" /> : <Volume2 size={15} />}
      </button>

      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-all cursor-pointer"
        title="Notifications & Reminders"
        aria-label="Notifications"
      >
        <Bell size={15} />
        {alerts.length > 0 && (
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-white dark:ring-[#0B0F19]" />
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-72 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#141416] shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-slate-100 dark:border-white/[0.06]">
            <span className="text-xs font-bold text-slate-900 dark:text-white">Notifications</span>
            <span className="text-[10px] font-semibold text-slate-400">
              {alerts.length ? `${alerts.length} active` : 'All caught up'}
            </span>
          </div>

          <div className="p-2 space-y-1 max-h-64 overflow-y-auto">
            {alerts.length === 0 ? (
              <p className="px-2 py-4 text-center text-xs text-slate-500 dark:text-slate-400 m-0">
                No pending reminders right now.
              </p>
            ) : (
              alerts.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onNavigate?.();
                    navigate(item.route);
                  }}
                  className="w-full flex items-start gap-2.5 p-2 rounded-xl text-left hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors cursor-pointer"
                >
                  <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${toneStyles[item.tone]}`}>
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">{item.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{item.subtitle}</div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
