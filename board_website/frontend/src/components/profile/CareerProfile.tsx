import React, { useState } from 'react';
import { BarChart2, Calendar, User, Settings } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SkeletonProfilePage } from '../common/SkeletonLoader';
import { ProfileOverviewTab } from './tabs/ProfileOverviewTab';
import { ProfileCareerDataTab } from './tabs/ProfileCareerDataTab';
import { ProfileSettingsTab } from './tabs/ProfileSettingsTab';
import { CalendarView } from '../calendar/CalendarView';
import { RubberSegment } from '../animations/RubberSegment';
import { TROPHY_TIER_CONFIG } from './trophyConfig';
import { ProfileLeftRail } from './ProfileLeftRail';

type ProfileTabId = 'overview' | 'calendar' | 'career_data' | 'settings';

export const CareerProfile: React.FC = () => {
  const {
    isDataLoading,
    theme,
    profile,
    gamification,
    currentUser,
    showToast,
  } = useApp();

  const [profileActiveTab, setProfileActiveTab] = useState<ProfileTabId>('overview');
  const [copiedPortfolio, setCopiedPortfolio] = useState(false);

  if (isDataLoading) {
    return <SkeletonProfilePage />;
  }

  const userEmail = currentUser?.email || profile?.email || '';
  const isOAuth = Boolean(
    currentUser?.is_google ||
      currentUser?.auth_provider === 'google' ||
      Boolean(currentUser?.picture) ||
      Boolean(currentUser?.avatar_url)
  );
  const emailPrefix = userEmail.includes('@') ? userEmail.split('@')[0] : userEmail || 'User';
  const displayName = isOAuth
    ? currentUser?.name?.trim() || profile.full_name?.trim() || emailPrefix
    : profile.full_name?.trim() || emailPrefix;

  const oauthAvatarUrl = isOAuth
    ? currentUser?.picture || currentUser?.avatar_url || (currentUser as any)?.photo_url || null
    : null;

  const avatarInitials =
    (displayName || emailPrefix)
      .split(/[\s._-]+/)
      .filter(Boolean)
      .map((s: string) => s[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || 'U';

  const userLevel = gamification.level || 1;
  const currentTierConfig = TROPHY_TIER_CONFIG[userLevel] || TROPHY_TIER_CONFIG[1];
  const nextTierConfig = TROPHY_TIER_CONFIG[userLevel + 1] || currentTierConfig;
  const userXP = gamification.totalXP || 0;
  const levelMinXP = currentTierConfig.min;
  const levelMaxXP = currentTierConfig.max;
  const progressPercent =
    levelMaxXP > levelMinXP
      ? Math.min(100, Math.max(0, Math.round(((userXP - levelMinXP) / (levelMaxXP - levelMinXP)) * 100)))
      : 100;
  const xpRemaining = Math.max(0, levelMaxXP - userXP);

  const portfolioSlug = profile?.portfolio_slug?.trim() || '';
  const hasResume = Boolean(profile?.portfolio_resume_id);

  const handleCopyPortfolioLink = async () => {
    if (!portfolioSlug) {
      setProfileActiveTab('settings');
      showToast('Set your public portfolio slug in Settings first');
      return;
    }
    const url = `${window.location.origin}/u/${portfolioSlug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedPortfolio(true);
      showToast('Copied public portfolio link');
      setTimeout(() => setCopiedPortfolio(false), 2000);
    } catch {
      showToast(url);
    }
  };

  return (
    <div className="w-full pb-16 animate-in fade-in duration-150">
      <div className="grid grid-cols-1 lg:grid-cols-[268px_minmax(0,1fr)] xl:grid-cols-[290px_minmax(0,1fr)] gap-4 items-start">
        <ProfileLeftRail
          displayName={displayName}
          subtitle={profile?.portfolio_headline?.trim() || userEmail || 'Tracksey Member'}
          oauthAvatarUrl={oauthAvatarUrl}
          avatarInitials={avatarInitials}
          userLevel={userLevel}
          currentTierConfig={currentTierConfig}
          nextTierConfig={nextTierConfig}
          userXP={userXP}
          progressPercent={progressPercent}
          xpRemaining={xpRemaining}
          streak={gamification.streak || 0}
          hasResume={hasResume}
          portfolioSlug={portfolioSlug}
          copiedPortfolio={copiedPortfolio}
          onCopyPortfolioLink={handleCopyPortfolioLink}
          onConfigurePortfolio={() => setProfileActiveTab('settings')}
          onEditCareerData={() => setProfileActiveTab('career_data')}
        />

        <div className="min-w-0 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden max-w-full">
              <RubberSegment
                aria-label="Profile sections"
                size="md"
                radius={12}
                inset={4}
                equalSlots={false}
                trackColor={theme === 'dark' ? '#141416' : '#f1f5f9'}
                thumbColor={theme === 'dark' ? '#fafafa' : '#0f172a'}
                textColor={theme === 'dark' ? '#a1a1aa' : '#64748b'}
                activeTextColor={theme === 'dark' ? '#09090b' : '#ffffff'}
                className="border border-slate-200/80 dark:border-white/[0.08]"
                value={profileActiveTab}
                onChange={val => setProfileActiveTab(val as ProfileTabId)}
                items={[
                  { value: 'overview', label: 'Overview', icon: <BarChart2 size={14} className="shrink-0" /> },
                  { value: 'calendar', label: 'Calendar', icon: <Calendar size={14} className="shrink-0" /> },
                  {
                    value: 'career_data',
                    label: (
                      <>
                        <span className="hidden sm:inline">Career Data</span>
                        <span className="sm:hidden">Career</span>
                      </>
                    ),
                    icon: <User size={14} className="shrink-0" />,
                  },
                  { value: 'settings', label: 'Settings', icon: <Settings size={14} className="shrink-0" /> },
                ]}
              />
            </div>

            <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-zinc-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Active Discipline Engine</span>
            </div>
          </div>

          {profileActiveTab === 'overview' && <ProfileOverviewTab />}
          {profileActiveTab === 'calendar' && <CalendarView />}
          {profileActiveTab === 'career_data' && <ProfileCareerDataTab />}
          {profileActiveTab === 'settings' && <ProfileSettingsTab />}
        </div>
      </div>
    </div>
  );
};

export default CareerProfile;
