import React from 'react';
import {
  HardDrive,
  Layers,
  Check,
  RefreshCw,
  Download,
  LogOut,
} from 'lucide-react';

interface StorageAndBackupCardProps {
  storageMode: 'g_drive' | 'local_storage';
  onRequestStorageModeChange: (mode: 'g_drive' | 'local_storage') => void;
  isSyncing: boolean;
  onManualSync: () => void;
  onOpenDriveModal: (tab?: 'local_storage' | 'g_drive' | 'sync') => void;
  onExportCsv: () => void;
  userEmail?: string;
  onClearCacheAndLogout: () => void;
}

export const StorageAndBackupCard: React.FC<StorageAndBackupCardProps> = ({
  storageMode,
  onRequestStorageModeChange,
  isSyncing,
  onManualSync,
  onOpenDriveModal,
  onExportCsv,
  userEmail,
  onClearCacheAndLogout,
}) => {
  return (
    <section className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white dark:bg-[#141416] shadow-xs overflow-hidden">
      <div className="p-5 sm:p-6 flex items-center justify-between gap-4 border-b border-slate-100 dark:border-white/[0.06]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <HardDrive size={18} />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white m-0">
              Storage &amp; Data Management
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 m-0">
              Manage resume storage targets, synchronization, and local database backups.
            </p>
          </div>
        </div>

        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-bold border flex items-center gap-1.5 shrink-0 ${
            storageMode === 'g_drive'
              ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25'
              : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${storageMode === 'g_drive' ? 'bg-blue-500' : 'bg-emerald-500'}`} />
          {storageMode === 'g_drive' ? 'Google Drive Active' : 'Local Storage Active'}
        </span>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-white/[0.06]">
        <div className="p-5 sm:p-6 space-y-3">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Document Storage Destination
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              onClick={() => onRequestStorageModeChange('local_storage')}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                storageMode === 'local_storage'
                  ? 'border-emerald-500 bg-emerald-500/[0.04] ring-1 ring-emerald-500/30'
                  : 'border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5">
                  <HardDrive size={14} />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white">Local Disk Storage</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Fastest access, private in your user folder, offline-ready.
                  </div>
                </div>
              </div>
              {storageMode === 'local_storage' && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white shrink-0">
                  <Check size={10} strokeWidth={3} />
                </span>
              )}
            </div>

            <div
              onClick={() => onRequestStorageModeChange('g_drive')}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                storageMode === 'g_drive'
                  ? 'border-blue-500 bg-blue-500/[0.04] ring-1 ring-blue-500/30'
                  : 'border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5">
                  <Layers size={14} />
                </div>
                <div>
                  <div className="font-bold text-xs text-slate-900 dark:text-white">Google Drive Cloud</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Synchronized across all your desktop and web devices.
                  </div>
                </div>
              </div>
              {storageMode === 'g_drive' && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-white shrink-0">
                  <Check size={10} strokeWidth={3} />
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={onManualSync}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer transition-all"
            >
              <RefreshCw size={13} className={isSyncing ? 'animate-spin text-indigo-500' : ''} />
              <span>{isSyncing ? 'Syncing...' : 'Sync Documents Now'}</span>
            </button>

            {storageMode === 'g_drive' && (
              <button
                type="button"
                onClick={() => onOpenDriveModal('g_drive')}
                className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Configure Drive Folder &rarr;
              </button>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-6 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3 max-w-xl">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 mt-0.5">
              <Download size={16} />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                Export Applications Dataset
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Download a spreadsheet-ready CSV with all tracked companies, roles, interview stages, and dates.
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white hover:bg-slate-50 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-semibold transition-all cursor-pointer shadow-xs shrink-0"
          >
            <Download size={13} />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="p-5 sm:p-6 flex items-center justify-between gap-4 bg-rose-500/[0.02] dark:bg-rose-500/[0.03]">
          <div className="flex items-start gap-3 max-w-xl">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 mt-0.5">
              <LogOut size={16} />
            </div>
            <div>
              <div className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
                Account Session &amp; Local Cache
              </div>
              <div className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {userEmail ? `Signed in as ${userEmail}. ` : ''}Safely sign out and flush local browser state cache.
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClearCacheAndLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-rose-500/30 bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition-all cursor-pointer shrink-0"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </section>
  );
};
