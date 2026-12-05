import React, { useMemo, useState } from 'react';
import { Application, ApplicationStage } from '../../types';
import { useApp, isApplicationBookmarked } from '../../context/AppContext';
import { STAGE_CONFIG } from '../../utils/constants';
import { formatDate } from '../../utils/dateUtils';
import { api } from '../../services/api';
import { CompanyLogo } from '../common/CompanyLogo';
import {
  ArrowUpDown,
  Bookmark,
  ExternalLink,
  FileText,
  Landmark,
  Beaker,
  Building2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { EmptyStateCard } from '../common/EmptyStateCard';

interface ApplicationsTableViewProps {
  applications: Application[];
}

type SortField = 'company' | 'category' | 'stage' | 'date_applied' | 'deadline';

const STAGE_ORDER: Record<ApplicationStage, number> = {
  Offer: 0,
  Interviewing: 1,
  Applied: 2,
  Bookmarked: 3,
  Rejected: 4,
};

export const ApplicationsTableView: React.FC<ApplicationsTableViewProps> = ({ applications }) => {
  const { openEditAppModal, toggleBookmark, showToast } = useApp();
  const [sortField, setSortField] = useState<SortField>('date_applied');
  const [sortAsc, setSortAsc] = useState(false);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === 'company' || field === 'category' || field === 'deadline');
    }
  };

  const sortedApps = useMemo(() => {
    const list = [...applications];
    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'company') {
        cmp = (a.company || '').localeCompare(b.company || '');
      } else if (sortField === 'category') {
        cmp = (a.category || 'Industry').localeCompare(b.category || 'Industry');
      } else if (sortField === 'stage') {
        cmp = (STAGE_ORDER[a.stage] ?? 9) - (STAGE_ORDER[b.stage] ?? 9);
      } else if (sortField === 'deadline') {
        const da = a.deadline ? new Date(a.deadline).getTime() : Number.MAX_SAFE_INTEGER;
        const db = b.deadline ? new Date(b.deadline).getTime() : Number.MAX_SAFE_INTEGER;
        cmp = da - db;
      } else {
        const da = a.date_applied ? new Date(a.date_applied).getTime() : 0;
        const db = b.date_applied ? new Date(b.date_applied).getTime() : 0;
        cmp = da - db;
      }
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [applications, sortField, sortAsc]);

  const getDeadlineBadge = (deadline?: string) => {
    if (!deadline) return null;
    const target = new Date(`${deadline}T23:59:59`);
    const diffDays = Math.ceil((target.getTime() - Date.now()) / 86400000);
    if (diffDays < 0) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 dark:text-red-400">
          <AlertCircle size={11} />
          <span>Overdue ({Math.abs(diffDays)}d)</span>
        </span>
      );
    }
    if (diffDays <= 7) {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
          <Clock size={11} />
          <span>{diffDays === 0 ? 'Due today' : `${diffDays}d left`}</span>
        </span>
      );
    }
    return <span className="text-xs text-slate-500 dark:text-zinc-400">{formatDate(deadline)}</span>;
  };

  if (sortedApps.length === 0) {
    return (
      <EmptyStateCard
        className="flex-1"
        title="No matching applications"
        description="Try clearing your search or filter pills above."
      />
    );
  }

  return (
    <div className="flex-1 min-h-0 rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#141416] overflow-hidden flex flex-col">
      {/* Mobile Stacked Card-List (< sm) */}
      <div className="sm:hidden divide-y divide-slate-100 dark:divide-white/[0.06] overflow-y-auto">
        {sortedApps.map((app) => {
          const bookmarked = isApplicationBookmarked(app);
          const cat = app.category || 'Industry';
          const hasResume = Boolean(app.resume_path && app.resume_path.trim().toUpperCase() !== 'NA');
          const hasCover = Boolean(app.cover_letter_path && app.cover_letter_path.trim().toUpperCase() !== 'NA');

          return (
            <div
              key={app.id}
              onClick={() => openEditAppModal(app)}
              className="p-3.5 hover:bg-slate-50/90 dark:hover:bg-white/[0.03] transition-colors cursor-pointer space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <CompanyLogo company={app.company} size={30} />
                  <div className="min-w-0">
                    <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                      {app.company}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400 truncate">
                      {app.role || 'Software Engineer'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleBookmark(app.id);
                  }}
                  aria-label="Toggle bookmark"
                  className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                    bookmarked
                      ? 'border-purple-300 dark:border-purple-500/30 bg-purple-50 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400'
                      : 'border-transparent hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 hover:text-purple-600'
                  }`}
                >
                  <Bookmark size={13} className={bookmarked ? 'fill-current' : ''} />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-zinc-200">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: STAGE_CONFIG[app.stage]?.color || '#64748b' }}
                  />
                  <span>{app.stage}</span>
                </span>
                <span className="text-slate-300 dark:text-zinc-700">&bull;</span>
                <span className="text-slate-500 dark:text-zinc-400">{cat}</span>
                <span className="text-slate-300 dark:text-zinc-700">&bull;</span>
                <span className="text-slate-500 dark:text-zinc-400">{formatDate(app.date_applied) || '—'}</span>
                {app.deadline && (
                  <>
                    <span className="text-slate-300 dark:text-zinc-700">&bull;</span>
                    {getDeadlineBadge(app.deadline)}
                  </>
                )}
              </div>

              {(hasResume || hasCover) && (
                <div className="flex items-center gap-1.5 pt-0.5" onClick={(e) => e.stopPropagation()}>
                  {hasResume && (
                    <button
                      type="button"
                      onClick={() => {
                        api.openDocument(app.resume_path!);
                        showToast('Opening resume');
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 cursor-pointer"
                    >
                      <FileText size={10} />
                      <span>Resume</span>
                      <ExternalLink size={9} />
                    </button>
                  )}
                  {hasCover && (
                    <button
                      type="button"
                      onClick={() => {
                        api.openDocument(app.cover_letter_path!);
                        showToast('Opening cover letter');
                      }}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-500/20 cursor-pointer"
                    >
                      <FileText size={10} />
                      <span>Cover</span>
                      <ExternalLink size={9} />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop/Tablet Sortable Table (>= sm) */}
      <div className="hidden sm:block flex-1 overflow-auto">
        <table className="w-full text-left border-collapse text-xs min-w-[740px]">
          <thead className="sticky top-0 z-10 bg-slate-50/95 dark:bg-[#18181b]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-zinc-400">
            <tr>
              <th className="py-2.5 px-4 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('company')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer bg-transparent border-0 p-0 font-inherit"
                >
                  <span>Company &amp; Role</span>
                  <ArrowUpDown size={11} className={sortField === 'company' ? 'text-orange-500' : 'opacity-50'} />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('category')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer bg-transparent border-0 p-0 font-inherit"
                >
                  <span>Track</span>
                  <ArrowUpDown size={11} className={sortField === 'category' ? 'text-orange-500' : 'opacity-50'} />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('stage')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer bg-transparent border-0 p-0 font-inherit"
                >
                  <span>Stage</span>
                  <ArrowUpDown size={11} className={sortField === 'stage' ? 'text-orange-500' : 'opacity-50'} />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('date_applied')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer bg-transparent border-0 p-0 font-inherit"
                >
                  <span>Applied</span>
                  <ArrowUpDown size={11} className={sortField === 'date_applied' ? 'text-orange-500' : 'opacity-50'} />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('deadline')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer bg-transparent border-0 p-0 font-inherit"
                >
                  <span>Deadline</span>
                  <ArrowUpDown size={11} className={sortField === 'deadline' ? 'text-orange-500' : 'opacity-50'} />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">Documents</th>
              <th className="py-2.5 px-4 font-semibold text-right">Pin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {sortedApps.map((app) => {
              const bookmarked = isApplicationBookmarked(app);
              const cat = app.category || 'Industry';
              const hasResume = Boolean(app.resume_path && app.resume_path.trim().toUpperCase() !== 'NA');
              const hasCover = Boolean(app.cover_letter_path && app.cover_letter_path.trim().toUpperCase() !== 'NA');

              return (
                <tr
                  key={app.id}
                  onClick={() => openEditAppModal(app)}
                  className="hover:bg-slate-50/90 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                >
                  <td className="py-2.5 px-4">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <CompanyLogo company={app.company} size={28} />
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[200px]">
                          {app.company}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate max-w-[220px]">
                          {app.role || 'Software Engineer'}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {cat === 'Government' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        <Landmark size={11} />
                        <span>Government</span>
                      </span>
                    ) : cat === 'Research' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                        <Beaker size={11} />
                        <span>Research</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-white/[0.08]">
                        <Building2 size={11} />
                        <span>Industry</span>
                      </span>
                    )}
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-zinc-200">
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: STAGE_CONFIG[app.stage]?.color || '#64748b' }}
                      />
                      <span>{app.stage}</span>
                    </span>
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap text-slate-500 dark:text-zinc-400">
                    {formatDate(app.date_applied) || '—'}
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {getDeadlineBadge(app.deadline) || <span className="text-slate-400 dark:text-zinc-600">—</span>}
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-1.5">
                      {hasResume && (
                        <button
                          type="button"
                          onClick={() => {
                            api.openDocument(app.resume_path!);
                            showToast('Opening resume');
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-500/20 hover:bg-blue-100 dark:hover:bg-blue-500/20 cursor-pointer"
                        >
                          <FileText size={10} />
                          <span>Resume</span>
                          <ExternalLink size={9} />
                        </button>
                      )}
                      {hasCover && (
                        <button
                          type="button"
                          onClick={() => {
                            api.openDocument(app.cover_letter_path!);
                            showToast('Opening cover letter');
                          }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-500/20 hover:bg-purple-100 dark:hover:bg-purple-500/20 cursor-pointer"
                        >
                          <FileText size={10} />
                          <span>Cover</span>
                          <ExternalLink size={9} />
                        </button>
                      )}
                      {!hasResume && !hasCover && (
                        <span className="text-slate-400 dark:text-zinc-600">—</span>
                      )}
                    </div>
                  </td>

                  <td className="py-2.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(app.id)}
                      aria-label="Toggle bookmark"
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                        bookmarked
                          ? 'border-purple-300 dark:border-purple-500/30 bg-purple-50 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400'
                          : 'border-transparent hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 hover:text-purple-600'
                      }`}
                    >
                      <Bookmark size={12} className={bookmarked ? 'fill-current' : ''} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
