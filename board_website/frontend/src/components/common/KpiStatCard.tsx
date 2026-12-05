import React from 'react';

interface KpiStatCardProps {
  label: string;
  value: React.ReactNode;
  sublabel?: string;
  valueClassName?: string;
  className?: string;
}

/**
 * Compact obsidian/ivory KPI stat card used in overview dashboards.
 */
export const KpiStatCard: React.FC<KpiStatCardProps> = ({
  label,
  value,
  sublabel,
  valueClassName = 'text-slate-900 dark:text-white',
  className = '',
}) => {
  return (
    <div
      className={`min-w-0 rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#141416] p-3.5 sm:p-4 ${className}`}
    >
      <div className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">{label}</div>
      <div className={`text-2xl font-bold tabular-nums mt-1 ${valueClassName}`}>{value}</div>
      {sublabel && (
        <div className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5 truncate">
          {sublabel}
        </div>
      )}
    </div>
  );
};
