import React, { useState, useEffect, useRef, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { pomodoroEngine, PomodoroState } from '../../utils/pomodoroEngine';
import { soundEffects } from '../../utils/soundEffects';
import { PomodoroCompactButton } from './pomodoro/PomodoroCompactButton';
import { PomodoroTimerPill } from './pomodoro/PomodoroTimerPill';
import { PomodoroSprintModal } from './pomodoro/PomodoroSprintModal';

export const PomodoroFocusTimer: React.FC = () => {
  const {
    addLearning,
    learnings,
    learningTracks,
    showToast,
    isAddAppOpen,
    isAddLearningOpen,
    isFollowUpOpen,
    isClipperModalOpen,
    isDeleteAppModalOpen,
    isQuickListOpen,
    isShutdownOpen,
    isDriveModalOpen,
    isStorageConfirmModalOpen,
    isAuthModalOpen,
  } = useApp();

  const isModalOpen = Boolean(
    isAddAppOpen ||
      isAddLearningOpen ||
      isFollowUpOpen ||
      isClipperModalOpen ||
      isDeleteAppModalOpen ||
      isQuickListOpen ||
      isShutdownOpen ||
      isDriveModalOpen ||
      isStorageConfirmModalOpen ||
      isAuthModalOpen
  );

  const [state, setState] = useState<PomodoroState>(() => pomodoroEngine.getState());
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEffects.getIsMuted());
  const hasActiveTimer = state.isRunning || state.isPaused || state.isFinished;

  const availableTracks = useMemo(() => {
    const merged = [...learningTracks];
    const existingCategories = Array.from(new Set(learnings.map(l => l.category).filter(Boolean)));
    existingCategories.forEach(catName => {
      if (
        !merged.some(
          t => t.name.toLowerCase() === catName.toLowerCase() || t.id.toLowerCase() === catName.toLowerCase()
        )
      ) {
        merged.push({ id: catName, name: catName, color: '#6366f1' });
      }
    });
    return merged;
  }, [learningTracks, learnings]);

  useEffect(() => {
    if (isModalOpen && isExpanded) {
      setIsExpanded(false);
    }
  }, [isModalOpen, isExpanded]);

  useEffect(() => pomodoroEngine.subscribe(setState), []);
  useEffect(() => soundEffects.subscribe(() => setIsMuted(soundEffects.getIsMuted())), []);

  useEffect(() => {
    const handleOpen = () => setIsExpanded(true);
    window.addEventListener('open_pomodoro_modal', handleOpen);
    return () => window.removeEventListener('open_pomodoro_modal', handleOpen);
  }, []);

  const completionHandledRef = useRef<number | null>(null);

  useEffect(() => {
    if (state.isFinished && state.remainingSeconds === 0) {
      const now = Date.now();
      if (completionHandledRef.current && now - completionHandledRef.current < 5000) return;
      completionHandledRef.current = now;

      soundEffects.play('alarm', { bypassMute: true });

      if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification('Focus Sprint Complete! 🎉', {
            body: `Great job! You logged ${state.selectedMinutes} minutes of deep study.`,
            icon: '/favicon.ico',
          });
        } catch {}
      }

      addLearning({
        title: state.topic.trim() || `${state.selectedMinutes}m Pomodoro Sprint`,
        topic: state.topic.trim() || 'Focus Sprint',
        category: state.category || learningTracks[0]?.name || 'Deep Study',
        duration_minutes: state.selectedMinutes,
        date_logged: new Date().toISOString().slice(0, 10),
        notes: `Completed full ${state.selectedMinutes}-minute Pomodoro focus sprint.`,
        tags: 'pomodoro,deep-study',
      });

      pomodoroEngine.markLogged();
      showToast(`🎉 ${state.selectedMinutes}m Pomodoro Complete! +${state.selectedMinutes * 10} XP logged to Deep Study`);
    }
  }, [state.isFinished, state.remainingSeconds, state.selectedMinutes, state.topic, state.category, addLearning, learningTracks, showToast]);

  if (isModalOpen) return null;

  const mins = Math.floor(state.remainingSeconds / 60);
  const secs = state.remainingSeconds % 60;
  const timeDisplay = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const totalSeconds = (state.selectedMinutes || 25) * 60;
  const clampedProgress = Math.max(0, Math.min(1, totalSeconds > 0 ? (totalSeconds - state.remainingSeconds) / totalSeconds : 0));

  const smallRadius = 14;
  const smallCircumference = 2 * Math.PI * smallRadius;
  const smallOffset = smallCircumference * (1 - clampedProgress);

  const largeRadius = 40;
  const largeCircumference = 2 * Math.PI * largeRadius;
  const largeOffset = largeCircumference * (1 - clampedProgress);

  const handleStartOrPause = () => {
    if (state.isRunning) pomodoroEngine.pause();
    else if (state.isPaused) pomodoroEngine.resume();
    else pomodoroEngine.start();
  };

  const requestNotificationPermission = () => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission().catch(() => {});
    }
  };

  const handleManualEarlyLog = async () => {
    const elapsedSeconds = totalSeconds - state.remainingSeconds;
    const elapsedMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
    soundEffects.play('chime');

    await addLearning({
      title: state.topic.trim() || `${elapsedMinutes}m Focus Session`,
      topic: state.topic.trim() || 'Focus Session',
      category: state.category || learningTracks[0]?.name || 'Deep Study',
      duration_minutes: elapsedMinutes,
      date_logged: new Date().toISOString().slice(0, 10),
      notes: `Logged early: completed ${elapsedMinutes} minutes of focus study.`,
      tags: 'pomodoro,deep-study',
    });

    pomodoroEngine.reset();
    showToast(`Logged ${elapsedMinutes}m study session to Learnings!`);
  };

  return (
    <aside
      aria-label="Pomodoro Focus Timer"
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end select-none font-sans"
    >
      <AnimatePresence>
        {isExpanded && (
          <PomodoroSprintModal
            state={state}
            timeDisplay={timeDisplay}
            isMuted={isMuted}
            availableTracks={availableTracks}
            largeRadius={largeRadius}
            largeCircumference={largeCircumference}
            largeOffset={largeOffset}
            onClose={() => setIsExpanded(false)}
            onToggleMute={() => soundEffects.toggleMute()}
            onSelectPreset={minutes => pomodoroEngine.setPreset(minutes)}
            onTopicChange={topic => pomodoroEngine.setTopic(topic)}
            onCategoryChange={cat => pomodoroEngine.setCategory(cat)}
            onStartOrPause={() => {
              requestNotificationPermission();
              const starting = !state.isRunning;
              handleStartOrPause();
              if (starting) setIsExpanded(false);
            }}
            onReset={() => pomodoroEngine.reset()}
            onManualEarlyLog={handleManualEarlyLog}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait" initial={false}>
        {!hasActiveTimer ? (
          <PomodoroCompactButton
            smallRadius={smallRadius}
            onClick={() => setIsExpanded(prev => !prev)}
          />
        ) : (
          <PomodoroTimerPill
            state={state}
            timeDisplay={timeDisplay}
            isExpanded={isExpanded}
            smallRadius={smallRadius}
            smallCircumference={smallCircumference}
            smallOffset={smallOffset}
            onToggleExpand={() => setIsExpanded(prev => !prev)}
            onStartOrPause={() => {
              requestNotificationPermission();
              handleStartOrPause();
            }}
            onReset={() => {
              setIsExpanded(false);
              pomodoroEngine.reset();
            }}
          />
        )}
      </AnimatePresence>
    </aside>
  );
};
