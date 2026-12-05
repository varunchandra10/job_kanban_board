import React, { useState, useEffect } from 'react';
import { useApp } from '../../../context/AppContext';
import { api } from '../../../services/api';
import { soundEffects, SoundCue } from '../../../utils/soundEffects';
import {
  subscribeToPush,
  unsubscribeFromPush,
  checkServerPushStatus,
} from '../../../utils/pushNotifications';
import { PortfolioSettingsCard } from './settings/PortfolioSettingsCard';
import { NotificationsAndSecurityCard } from './settings/NotificationsAndSecurityCard';
import { StorageAndBackupCard } from './settings/StorageAndBackupCard';

export const ProfileSettingsTab: React.FC = () => {
  const {
    profile,
    updateProfile,
    storageMode,
    requestStorageModeChange,
    openDriveModal,
    gdriveStatus,
    isDsaEnabled,
    toggleDsaTrack,
    applications,
    currentUser,
    isAuthenticated,
    openAuthModal,
    logout,
    showToast,
    setIsClipperModalOpen,
  } = useApp();

  // -------------------------------------------------------------
  // 1. Storage & Sync State
  // -------------------------------------------------------------
  const [isSyncing, setIsSyncing] = useState(false);

  const handleManualSync = async () => {
    setIsSyncing(true);
    showToast('Checking and syncing storage files...');
    try {
      const res = await api.syncDocuments(applications);
      if (res.errors && res.errors.length > 0) {
        showToast(`Sync completed with notes: ${res.errors[0]}`);
      } else {
        showToast(`Sync successful! ${res.uploadedToDrive || 0} to Drive, ${res.downloadedToLocal || 0} local.`);
      }
    } catch {
      showToast('Storage is up to date.');
    } finally {
      setTimeout(() => setIsSyncing(false), 800);
    }
  };

  // -------------------------------------------------------------
  // 2. Sound FX & Audio State
  // -------------------------------------------------------------
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(() => soundEffects.getIsMuted());
  const [soundVolume, setSoundVolume] = useState<number>(() => soundEffects.getVolume());

  useEffect(() => {
    return soundEffects.subscribe(() => {
      setIsSoundMuted(soundEffects.getIsMuted());
      setSoundVolume(soundEffects.getVolume());
    });
  }, []);

  const handleToggleSoundMute = () => {
    soundEffects.toggleMute();
  };

  const handleSoundVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    soundEffects.setVolume(val);
  };

  const handleTestSound = (cue: SoundCue = 'chime') => {
    if (isSoundMuted) {
      soundEffects.setMuted(false);
    }
    soundEffects.play(cue);
  };

  // -------------------------------------------------------------
  // 3. Notifications & Reminders State
  // -------------------------------------------------------------
  const [hasPushActive, setHasPushActive] = useState<boolean>(() => {
    return typeof window !== 'undefined' && localStorage.getItem('job_tracker_push_active') === '1';
  });
  const [isPushLoading, setIsPushLoading] = useState(false);
  const [emailRemindersEnabled, setEmailRemindersEnabled] = useState<boolean>(() => {
    return currentUser?.streak_reminders_enabled !== undefined
      ? Boolean(currentUser.streak_reminders_enabled)
      : true;
  });
  const [isSendingTestEmail, setIsSendingTestEmail] = useState(false);

  useEffect(() => {
    if (currentUser?.streak_reminders_enabled !== undefined) {
      setEmailRemindersEnabled(Boolean(currentUser.streak_reminders_enabled));
    }
  }, [currentUser?.streak_reminders_enabled]);

  const handleToggleEmailReminders = async (nextVal: boolean) => {
    setEmailRemindersEnabled(nextVal);
    try {
      await updateProfile({ streak_reminders_enabled: nextVal ? 1 : 0 });
      showToast(nextVal ? 'Streak safeguard reminders enabled' : 'Streak safeguard reminders paused');
    } catch {
      showToast('Failed to update reminder settings');
      setEmailRemindersEnabled(!nextVal);
    }
  };

  const handleSendTestEmail = async () => {
    if (!isAuthenticated) {
      showToast('Please sign in first to test email reminders');
      openAuthModal();
      return;
    }
    setIsSendingTestEmail(true);
    showToast('Sending test streak reminder email...');
    try {
      const res = await api.testStreakReminder();
      if (res.sent > 0) {
        showToast(`Streak reminder sent to ${currentUser?.email || 'your email'}!`);
      } else {
        showToast('Reminder check triggered! Check your inbox.');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to send test email');
    } finally {
      setIsSendingTestEmail(false);
    }
  };

  useEffect(() => {
    if (currentUser?.id) {
      checkServerPushStatus(currentUser.id).then(status => {
        setHasPushActive(status.hasPush);
        if (status.hasPush) {
          localStorage.setItem('job_tracker_push_active', '1');
        } else {
          localStorage.removeItem('job_tracker_push_active');
        }
      });
    }
  }, [currentUser?.id]);

  const handleTogglePush = async () => {
    if (isPushLoading) return;
    if (!currentUser?.id) {
      showToast('Please sign in to enable device push alerts');
      openAuthModal();
      return;
    }

    setIsPushLoading(true);
    try {
      if (hasPushActive) {
        const ok = await unsubscribeFromPush(currentUser.id);
        if (ok) {
          setHasPushActive(false);
          localStorage.removeItem('job_tracker_push_active');
          showToast('Turned off browser push notifications');
        } else {
          showToast('Could not unsubscribe from notifications');
        }
      } else {
        const ok = await subscribeToPush(currentUser.id);
        if (ok) {
          setHasPushActive(true);
          localStorage.setItem('job_tracker_push_active', '1');
          showToast('Push notifications enabled on this browser');
        } else {
          showToast('Could not enable push (check browser permissions)');
        }
      }
    } catch (err: any) {
      showToast(err.message || 'Push notification configuration failed');
    } finally {
      setIsPushLoading(false);
    }
  };

  // -------------------------------------------------------------
  // 4. Public Portfolio Showcase State
  // -------------------------------------------------------------
  const [portfolioSlug, setPortfolioSlug] = useState('');
  const [isPortfolioPublic, setIsPortfolioPublic] = useState(false);
  const [portfolioHeadline, setPortfolioHeadline] = useState('');
  const [portfolioBio, setPortfolioBio] = useState('');
  const [slugStatus, setSlugStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle');
  const [slugMessage, setSlugMessage] = useState('');
  const [isCopiedPortfolio, setIsCopiedPortfolio] = useState(false);
  const [isSavingPortfolio, setIsSavingPortfolio] = useState(false);
  const [isPortfolioEditorOpen, setIsPortfolioEditorOpen] = useState(false);

  useEffect(() => {
    if (profile) {
      const defaultSlug = (profile.full_name || currentUser?.name || currentUser?.email?.split('@')[0] || '')
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '')
        .slice(0, 30);
      setPortfolioSlug(profile.portfolio_slug || defaultSlug);
      setIsPortfolioPublic(Boolean(profile.is_portfolio_public));
      setPortfolioHeadline(profile.portfolio_headline || '');
      setPortfolioBio(profile.portfolio_bio || '');
    }
  }, [profile?.portfolio_slug, profile?.is_portfolio_public, profile?.portfolio_headline, profile?.portfolio_bio, currentUser]);

  useEffect(() => {
    if (!portfolioSlug) {
      setSlugStatus('idle');
      setSlugMessage('');
      return;
    }
    const clean = portfolioSlug.trim().toLowerCase();
    if (!/^[a-z0-9_-]{3,30}$/.test(clean)) {
      setSlugStatus('invalid');
      setSlugMessage('Must be 3-30 letters, numbers, hyphens or underscores');
      return;
    }
    if (clean === (profile?.portfolio_slug || '').toLowerCase()) {
      setSlugStatus('available');
      setSlugMessage('Current username');
      return;
    }
    setSlugStatus('checking');
    setSlugMessage('Checking availability...');
    const timer = setTimeout(async () => {
      try {
        const res = await api.checkPortfolioSlug(clean);
        if (res.available) {
          setSlugStatus('available');
          setSlugMessage('Username is available');
        } else {
          setSlugStatus('taken');
          setSlugMessage('Username is already taken');
        }
      } catch {
        setSlugStatus('idle');
        setSlugMessage('');
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [portfolioSlug, profile?.portfolio_slug]);

  const handleTogglePublic = async () => {
    if (!isAuthenticated) {
      showToast('Please sign in to enable public portfolio');
      openAuthModal();
      return;
    }
    const nextVal = !isPortfolioPublic;
    setIsPortfolioPublic(nextVal);
    try {
      await updateProfile({ is_portfolio_public: nextVal ? 1 : 0 });
      showToast(nextVal ? 'Public portfolio enabled!' : 'Portfolio set to private');
    } catch {
      setIsPortfolioPublic(!nextVal);
      showToast('Failed to update portfolio privacy setting');
    }
  };

  const handleSaveSlug = async () => {
    if (!isAuthenticated) {
      showToast('Please sign in first');
      openAuthModal();
      return;
    }
    const clean = portfolioSlug.trim().toLowerCase();
    if (slugStatus === 'taken' || slugStatus === 'invalid' || !clean) {
      showToast('Please pick a valid, available username');
      return;
    }
    setIsSavingPortfolio(true);
    try {
      await updateProfile({ portfolio_slug: clean });
      showToast('Portfolio username saved!');
      setSlugStatus('available');
      setSlugMessage('Current username');
    } catch (err: any) {
      showToast(err.message || 'Failed to save username');
    } finally {
      setIsSavingPortfolio(false);
    }
  };

  const handleSavePortfolioDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in first');
      openAuthModal();
      return;
    }
    setIsSavingPortfolio(true);
    try {
      await updateProfile({
        portfolio_headline: portfolioHeadline.trim(),
        portfolio_bio: portfolioBio.trim(),
      });
      showToast('Showcase headline & bio saved');
      setIsPortfolioEditorOpen(false);
    } catch (err: any) {
      showToast(err.message || 'Failed to save details');
    } finally {
      setIsSavingPortfolio(false);
    }
  };

  const handleCopyPortfolioLink = () => {
    const slug = profile?.portfolio_slug || portfolioSlug;
    if (!slug) {
      showToast('Please choose a username first');
      return;
    }
    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://kanban-board-job.vercel.app';
    const url = `${origin}/u/${encodeURIComponent(slug)}`;
    navigator.clipboard.writeText(url);
    setIsCopiedPortfolio(true);
    setTimeout(() => setIsCopiedPortfolio(false), 2000);
    showToast('Copied public portfolio link to clipboard');
  };

  const handleOpenPortfolioPreview = () => {
    const slug = profile?.portfolio_slug || portfolioSlug;
    if (!slug) {
      showToast('Please configure your username first');
      return;
    }
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    window.open(`${origin}/u/${encodeURIComponent(slug)}`, '_blank');
  };

  // -------------------------------------------------------------
  // 5. Account & Data Export Handlers
  // -------------------------------------------------------------
  const exportToCSV = () => {
    const headers = ['Company', 'Role', 'Stage', 'Category', 'Country', 'City', 'Date Applied', 'Deadline', 'Salary'];
    const rows = applications.map(a => [
      `"${a.company || ''}"`,
      `"${a.role || ''}"`,
      `"${a.stage || ''}"`,
      `"${a.category || ''}"`,
      `"${a.country || ''}"`,
      `"${a.city || ''}"`,
      `"${a.date_applied || ''}"`,
      `"${a.deadline || ''}"`,
      `"${a.salary || ''}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `job_applications_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Exported applications to CSV');
  };

  const handleClearCacheAndLogout = async () => {
    if (!confirm('Are you sure you want to sign out and clear active session cache?')) return;
    try {
      await logout();
      showToast('Signed out successfully');
    } catch {
      showToast('Signed out');
    }
  };

  return (
    <div className="w-full space-y-5 animate-in fade-in duration-200">
      <PortfolioSettingsCard
        isPortfolioPublic={isPortfolioPublic}
        onTogglePublic={handleTogglePublic}
        portfolioSlug={portfolioSlug}
        setPortfolioSlug={setPortfolioSlug}
        slugStatus={slugStatus}
        slugMessage={slugMessage}
        isSavingPortfolio={isSavingPortfolio}
        onSaveSlug={handleSaveSlug}
        isCopiedPortfolio={isCopiedPortfolio}
        onCopyPortfolioLink={handleCopyPortfolioLink}
        onOpenPortfolioPreview={handleOpenPortfolioPreview}
        isPortfolioEditorOpen={isPortfolioEditorOpen}
        setIsPortfolioEditorOpen={setIsPortfolioEditorOpen}
        portfolioHeadline={portfolioHeadline}
        setPortfolioHeadline={setPortfolioHeadline}
        portfolioBio={portfolioBio}
        setPortfolioBio={setPortfolioBio}
        onSavePortfolioDetails={handleSavePortfolioDetails}
      />

      <NotificationsAndSecurityCard
        emailRemindersEnabled={emailRemindersEnabled}
        onToggleEmailReminders={handleToggleEmailReminders}
        isSendingTestEmail={isSendingTestEmail}
        onSendTestEmail={handleSendTestEmail}
        hasPushActive={hasPushActive}
        isPushLoading={isPushLoading}
        onTogglePush={handleTogglePush}
        isDsaEnabled={isDsaEnabled}
        onToggleDsa={toggleDsaTrack}
        isSoundMuted={isSoundMuted}
        onToggleSoundMute={handleToggleSoundMute}
        soundVolume={soundVolume}
        onSoundVolumeChange={handleSoundVolumeChange}
        onTestSound={handleTestSound}
        onLaunchClipper={() => setIsClipperModalOpen(true)}
      />

      <StorageAndBackupCard
        storageMode={storageMode}
        onRequestStorageModeChange={requestStorageModeChange}
        isSyncing={isSyncing}
        onManualSync={handleManualSync}
        onOpenDriveModal={openDriveModal}
        onExportCsv={exportToCSV}
        userEmail={currentUser?.email}
        onClearCacheAndLogout={handleClearCacheAndLogout}
      />
    </div>
  );
};
