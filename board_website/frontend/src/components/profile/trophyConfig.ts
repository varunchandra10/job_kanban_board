import {
  LucideIcon,
  Sprout,
  Zap,
  GraduationCap,
  Code2,
  Gem,
  Crown,
  Trophy,
} from 'lucide-react';

export interface TrophyTierConfig {
  icon: LucideIcon;
  gradient: string;
  border: string;
  text: string;
  bg: string;
  glow: string;
  title: string;
  min: number;
  max: number;
  description: string;
}

export const TROPHY_TIER_CONFIG: Record<number, TrophyTierConfig> = {
  1: {
    icon: Sprout,
    gradient: 'from-emerald-500 to-teal-600',
    border: 'border-emerald-500/30',
    text: 'text-emerald-600 dark:text-emerald-400',
    bg: 'bg-emerald-500/10',
    glow: 'shadow-emerald-500/20',
    title: 'Novice Scout',
    min: 0,
    max: 200,
    description: 'First steps into the job market. Laying daily foundation habits.',
  },
  2: {
    icon: Zap,
    gradient: 'from-blue-500 to-cyan-600',
    border: 'border-blue-500/30',
    text: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-500/10',
    glow: 'shadow-blue-500/20',
    title: 'Apprentice',
    min: 200,
    max: 600,
    description: 'Building momentum. Consistent daily job outreach and problem solving.',
  },
  3: {
    icon: GraduationCap,
    gradient: 'from-indigo-500 to-violet-600',
    border: 'border-indigo-500/30',
    text: 'text-indigo-600 dark:text-indigo-400',
    bg: 'bg-indigo-500/10',
    glow: 'shadow-indigo-500/20',
    title: 'Scholar',
    min: 600,
    max: 1200,
    description: 'Mastering core DSA algorithms and role-specific technical concepts.',
  },
  4: {
    icon: Code2,
    gradient: 'from-fuchsia-500 to-purple-600',
    border: 'border-fuchsia-500/30',
    text: 'text-fuchsia-600 dark:text-fuchsia-400',
    bg: 'bg-fuchsia-500/10',
    glow: 'shadow-fuchsia-500/20',
    title: 'Practitioner',
    min: 1200,
    max: 2000,
    description: 'Interview velocity. Converting job leads and tackling tough coding rounds.',
  },
  5: {
    icon: Gem,
    gradient: 'from-amber-500 to-orange-600',
    border: 'border-amber-500/30',
    text: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-500/10',
    glow: 'shadow-amber-500/20',
    title: 'Expert',
    min: 2000,
    max: 3200,
    description: 'High-yield precision. Seasoned problem-solving speed & polished brand.',
  },
  6: {
    icon: Crown,
    gradient: 'from-rose-500 to-pink-600',
    border: 'border-rose-500/30',
    text: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-500/10',
    glow: 'shadow-rose-500/20',
    title: 'Master',
    min: 3200,
    max: 5000,
    description: 'Elite dedication. System design command and multiple offer candidate.',
  },
  7: {
    icon: Trophy,
    gradient: 'from-amber-400 via-yellow-500 to-orange-500',
    border: 'border-amber-400/50',
    text: 'text-amber-500 dark:text-amber-300',
    bg: 'bg-amber-500/15',
    glow: 'shadow-amber-500/30',
    title: 'Grandmaster',
    min: 5000,
    max: 999999,
    description: 'Pinnacle candidate. Legendary discipline and industry-leading performance.',
  },
};
