import React from 'react';
import { Code2, ArrowRight } from 'lucide-react';
import { DsaCategory, DsaProblemProgress } from '../../types';
import { DSA_CATEGORY_ICONS } from './dsaStyles';

interface DsaPatternGridProps {
  categories: DsaCategory[];
  dsaProgress: Record<string, DsaProblemProgress>;
  onSelectCategory: (categoryId: string) => void;
}

/**
 * 4-column responsive grid of DSA pattern cards with solved progress and subtopic previews.
 */
export const DsaPatternGrid: React.FC<DsaPatternGridProps> = ({
  categories,
  dsaProgress,
  onSelectCategory,
}) => {
  return (
    <div className="w-full pb-20">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {categories.map(category => {
          const categorySolved = category.problems.filter(
            p => dsaProgress[p.id]?.status === 'solved'
          ).length;
          const categoryTotal = category.problems.length;
          const categoryPercent =
            categoryTotal > 0 ? Math.round((categorySolved / categoryTotal) * 100) : 0;
          const isAllSolved = categoryTotal > 0 && categorySolved === categoryTotal;
          const IconComponent = DSA_CATEGORY_ICONS[category.iconName] || Code2;

          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(category.id)}
              className={`group text-left rounded-2xl border p-4 transition-all duration-200 bg-white dark:bg-[#141416] hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between gap-4 ${
                isAllSolved
                  ? 'border-emerald-200 dark:border-emerald-500/25 hover:border-emerald-400/60'
                  : 'border-slate-200/90 dark:border-white/[0.08] hover:border-orange-400/60 dark:hover:border-orange-500/40'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-transform group-hover:scale-105 ${
                      isAllSolved
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20'
                        : 'bg-orange-50 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-500/20'
                    }`}
                  >
                    <IconComponent size={17} />
                  </div>

                  <span
                    className={`text-[11px] font-semibold tabular-nums px-2 py-0.5 rounded-full border ${
                      isAllSolved
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                        : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 border-slate-200/80 dark:border-white/[0.08]'
                    }`}
                  >
                    {categorySolved}/{categoryTotal}
                  </span>
                </div>

                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white m-0 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                    {category.name}
                  </h2>
                  <div className="flex flex-wrap items-center gap-1 mt-2">
                    {category.subtopics.slice(0, 3).map((sub, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-zinc-400"
                      >
                        {sub}
                      </span>
                    ))}
                    {category.subtopics.length > 3 && (
                      <span className="text-[10px] text-slate-400 dark:text-zinc-500 px-0.5">
                        +{category.subtopics.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="w-full h-1.5 bg-slate-100 dark:bg-white/[0.08] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isAllSolved ? 'bg-emerald-500' : 'bg-orange-500'
                    }`}
                    style={{ width: `${categoryPercent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-zinc-400">
                  <span className="tabular-nums">{categoryPercent}% complete</span>
                  <span className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity font-medium">
                    <span>Open</span>
                    <ArrowRight size={11} />
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
