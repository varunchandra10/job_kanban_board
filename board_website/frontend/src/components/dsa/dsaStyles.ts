import {
  ListOrdered,
  Type,
  GitCommitHorizontal,
  Network,
  Layers,
  Share2,
  Boxes,
  Cpu,
  Hash,
  Binary,
  ArrowDownUp,
  Search,
  LucideIcon,
} from 'lucide-react';

export const DSA_CATEGORY_ICONS: Record<string, LucideIcon> = {
  ListOrdered,
  Type,
  GitCommitHorizontal,
  Network,
  Layers,
  Share2,
  Boxes,
  Cpu,
  Hash,
  Binary,
  ArrowDownUp,
  Search,
};

export function getDifficultyBadgeClass(difficulty: 'Easy' | 'Medium' | 'Hard' | string): string {
  if (difficulty === 'Easy') {
    return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20';
  }
  if (difficulty === 'Medium') {
    return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20';
  }
  return 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20';
}

export function getLocalDsaToday(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}
