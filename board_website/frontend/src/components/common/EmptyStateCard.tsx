import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateCardProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  variant?: 'dashed' | 'solid';
  className?: string;
}

/**
 * Unified empty state card across board, table, learnings, and DSA views.
 */
export const EmptyStateCard: React.FC<EmptyStateCardProps> = ({
  icon,
  title,
  description,
  variant = 'dashed',
  className = '',
}) => {
  const baseClass =
    variant === 'solid'
      ? 'rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#141416] py-14 px-6'
      : 'rounded-2xl border border-dashed border-slate-300/80 dark:border-white/10 bg-white/50 dark:bg-[#141416]/60 p-10';

  return (
    <div className={`flex flex-col items-center justify-center text-center ${baseClass} ${className}`}>
      {icon ?? <Inbox size={26} className="text-slate-400 dark:text-zinc-500 mb-2 opacity-60" />}
      <div className="text-sm font-semibold text-slate-700 dark:text-zinc-200">{title}</div>
      {description && (
        <div className="text-xs text-slate-500 dark:text-zinc-400 mt-1 max-w-sm">{description}</div>
      )}
    </div>
  );
};
