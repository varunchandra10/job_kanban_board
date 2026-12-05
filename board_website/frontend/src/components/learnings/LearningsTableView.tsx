import React, { useMemo, useState } from 'react';
import { Learning } from '../../types';
import { useApp } from '../../context/AppContext';
import { LEARNING_TRACKS } from '../../utils/constants';
import { formatDate } from '../../utils/dateUtils';
import { sanitizeUrl } from '../../utils/security';
import {
  ArrowUpDown,
  Clock,
  ExternalLink,
  BookOpen,
  Code,
  BrainCircuit,
  Terminal,
  Lightbulb,
  Sparkles,
  Briefcase,
} from 'lucide-react';
import { EmptyStateCard } from '../common/EmptyStateCard';

interface LearningsTableViewProps {
  learnings: Learning[];
}

type SortField = 'title' | 'category' | 'date_logged' | 'duration_minutes';

export const LearningsTableView: React.FC<LearningsTableViewProps> = ({ learnings }) => {
  const { openEditLearningModal } = useApp();
  const [sortField, setSortField] = useState<SortField>('date_logged');
  const [sortAsc, setSortAsc] = useState(false);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === 'title' || field === 'category');
    }
  };

  const getTrackIcon = (name: string) => {
    const n = (name || '').toLowerCase();
    if (n.includes('aptitude') || n.includes('logic') || n.includes('reason')) return <Lightbulb size={12} />;
    if (n.includes('code') || n.includes('dsa') || n.includes('algo') || n.includes('program')) return <Code size={12} />;
    if (n.includes('ai') || n.includes('ml') || n.includes('data') || n.includes('brain')) return <BrainCircuit size={12} />;
    if (n.includes('cs') || n.includes('system') || n.includes('terminal') || n.includes('dev')) return <Terminal size={12} />;
    if (n.includes('design') || n.includes('ui') || n.includes('ux') || n.includes('art')) return <Sparkles size={12} />;
    if (n.includes('finance') || n.includes('business') || n.includes('econ') || n.includes('market')) return <Briefcase size={12} />;
    return <BookOpen size={12} />;
  };

  const sortedLearnings = useMemo(() => {
    const list = [...learnings];
    list.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'title') {
        cmp = (a.title || '').localeCompare(b.title || '');
      } else if (sortField === 'category') {
        cmp = (a.category || '').localeCompare(b.category || '');
      } else if (sortField === 'duration_minutes') {
        cmp = (a.duration_minutes || 0) - (b.duration_minutes || 0);
      } else {
        const da = a.date_logged ? new Date(a.date_logged).getTime() : 0;
        const db = b.date_logged ? new Date(b.date_logged).getTime() : 0;
        cmp = da - db;
        if (cmp === 0) cmp = (a.id ?? 0) - (b.id ?? 0);
      }
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [learnings, sortField, sortAsc]);

  if (sortedLearnings.length === 0) {
    return (
      <EmptyStateCard
        className="flex-1"
        title="No matching learning notes"
        description="Try clearing your search or track filter above."
      />
    );
  }

  return (
    <div className="flex-1 min-h-0 rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white dark:bg-[#141416] overflow-hidden flex flex-col">
      {/* Mobile Stacked Card-List (< sm) */}
      <div className="sm:hidden divide-y divide-slate-100 dark:divide-white/[0.06] overflow-y-auto">
        {sortedLearnings.map((l) => {
          const trackObj = LEARNING_TRACKS.find(t => t.id === l.category) || LEARNING_TRACKS[0];
          const safeUrl = sanitizeUrl(l.resource_url || '');

          return (
            <div
              key={l.id}
              onClick={() => openEditLearningModal(l)}
              className="p-3.5 hover:bg-slate-50/90 dark:hover:bg-white/[0.03] transition-colors cursor-pointer space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                    {l.title}
                  </div>
                  {l.topic && (
                    <div className="text-xs text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                      {l.topic}
                    </div>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-orange-500/10 text-orange-600 dark:text-orange-400 shrink-0">
                  <Clock size={10} />
                  <span>{l.duration_minutes || 0}m</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
                <span className="inline-flex items-center gap-1 font-medium" style={{ color: trackObj.color }}>
                  {getTrackIcon(l.category)}
                  <span>{l.category}</span>
                </span>
                <span>&bull;</span>
                <span>{formatDate(l.date_logged) || '—'}</span>
                {safeUrl && (
                  <>
                    <span>&bull;</span>
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-orange-600 dark:text-orange-400 hover:underline no-underline"
                    >
                      <span>Link</span>
                      <ExternalLink size={9} />
                    </a>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop/Tablet Sortable Table (>= sm) */}
      <div className="hidden sm:block flex-1 overflow-auto">
        <table className="w-full text-left border-collapse text-xs min-w-[700px]">
          <thead className="sticky top-0 z-10 bg-slate-50/95 dark:bg-[#18181b]/95 backdrop-blur-md border-b border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-zinc-400">
            <tr>
              <th className="py-2.5 px-4 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('title')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer bg-transparent border-0 p-0 font-inherit"
                >
                  <span>Title &amp; Topic</span>
                  <ArrowUpDown size={11} className={sortField === 'title' ? 'text-orange-500' : 'opacity-50'} />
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
                  onClick={() => toggleSort('date_logged')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer bg-transparent border-0 p-0 font-inherit"
                >
                  <span>Date</span>
                  <ArrowUpDown size={11} className={sortField === 'date_logged' ? 'text-orange-500' : 'opacity-50'} />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">
                <button
                  type="button"
                  onClick={() => toggleSort('duration_minutes')}
                  className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer bg-transparent border-0 p-0 font-inherit"
                >
                  <span>Duration</span>
                  <ArrowUpDown size={11} className={sortField === 'duration_minutes' ? 'text-orange-500' : 'opacity-50'} />
                </button>
              </th>
              <th className="py-2.5 px-3 font-semibold">Tags</th>
              <th className="py-2.5 px-4 font-semibold text-right">Resource</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {sortedLearnings.map((l) => {
              const trackObj = LEARNING_TRACKS.find(t => t.id === l.category) || LEARNING_TRACKS[0];
              const tags = (l.tags || '').split(',').map(t => t.trim()).filter(Boolean);
              const safeUrl = sanitizeUrl(l.resource_url || '');

              return (
                <tr
                  key={l.id}
                  onClick={() => openEditLearningModal(l)}
                  className="hover:bg-slate-50/90 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                >
                  <td className="py-2.5 px-4">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[260px]">
                        {l.title}
                      </div>
                      {l.topic && (
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate max-w-[260px]">
                          {l.topic}
                        </div>
                      )}
                    </div>
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium border"
                      style={{
                        backgroundColor: `${trackObj.color}12`,
                        borderColor: `${trackObj.color}30`,
                        color: trackObj.color,
                      }}
                    >
                      {getTrackIcon(l.category)}
                      <span>{l.category}</span>
                    </span>
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap text-slate-500 dark:text-zinc-400">
                    {formatDate(l.date_logged) || '—'}
                  </td>

                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 font-medium text-slate-700 dark:text-zinc-300 tabular-nums">
                      <Clock size={11} className="text-orange-500" />
                      <span>{l.duration_minutes || 0}m</span>
                    </span>
                  </td>

                  <td className="py-2.5 px-3">
                    {tags.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1">
                        {tags.slice(0, 2).map((tag, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-[10px] text-slate-600 dark:text-zinc-300"
                          >
                            #{tag}
                          </span>
                        ))}
                        {tags.length > 2 && (
                          <span className="text-[10px] text-slate-400">+{tags.length - 2}</span>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400 dark:text-zinc-600">—</span>
                    )}
                  </td>

                  <td className="py-2.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    {safeUrl ? (
                      <a
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20 hover:bg-orange-500/20 no-underline"
                      >
                        <span>Open</span>
                        <ExternalLink size={9} />
                      </a>
                    ) : (
                      <span className="text-slate-400 dark:text-zinc-600">—</span>
                    )}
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
