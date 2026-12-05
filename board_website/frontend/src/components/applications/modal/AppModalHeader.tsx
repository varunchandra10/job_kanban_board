import React from 'react';
import { Mail, X } from 'lucide-react';
import { Application } from '../../../types';
import { CompanyLogo } from '../../common/CompanyLogo';
import { useApp } from '../../../context/AppContext';

interface AppModalHeaderProps {
  editingApp: Application | null;
  company: string;
  role: string;
  onClose: () => void;
  onFollowUp: (app: Application) => void;
}

/**
 * Slide-out panel header with live CompanyLogo, application title, and Follow-Up / Close actions.
 */
export const AppModalHeader: React.FC<AppModalHeaderProps> = ({
  editingApp,
  company,
  role,
  onClose,
  onFollowUp,
}) => {
  const { toast } = useApp();

  return (
    <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-slate-200 dark:border-white/[0.08] bg-white/95 dark:bg-[#09090b]/95 backdrop-blur-md shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <CompanyLogo company={company || 'Tracksey'} size={34} />
        <div className="min-w-0">
          <h3 className="font-semibold text-sm sm:text-base text-slate-900 dark:text-white m-0 truncate">
            {editingApp ? `Edit ${editingApp.company}` : 'Add Application'}
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400 m-0 truncate">
            {editingApp ? role || 'Update pipeline details' : 'Log a role, resume & timeline'}
          </p>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white dark:bg-[#141416] border border-slate-800 dark:border-white/[0.08] text-[11px] font-semibold truncate max-w-[180px] sm:max-w-xs"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
          <span className="truncate">{toast.message}</span>
        </div>
      )}

      <div className="flex items-center gap-2 shrink-0">
        {editingApp && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onFollowUp(editingApp);
            }}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl border border-orange-200 dark:border-orange-500/25 bg-orange-50 dark:bg-orange-500/10 text-orange-700 dark:text-orange-300 text-xs font-semibold hover:bg-orange-100 dark:hover:bg-orange-500/20 transition-all cursor-pointer shadow-xs"
            title="Draft a follow-up email for this application"
          >
            <Mail size={13} />
            <span className="hidden sm:inline">Follow-Up Email</span>
          </button>
        )}
        <button
          type="button"
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Close"
          onClick={onClose}
        >
          <X size={18} />
        </button>
      </div>
    </div>
  );
};
