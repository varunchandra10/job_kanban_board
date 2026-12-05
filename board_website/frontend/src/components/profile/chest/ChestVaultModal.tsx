import React from 'react';
import { Award, X, Trophy, Check, Lock } from 'lucide-react';
import { WeeklyChestVaultData } from '../../../services/api';
import { formatDate } from '../../../utils/dateUtils';

interface ChestVaultModalProps {
  isOpen: boolean;
  onClose: () => void;
  vaultData: WeeklyChestVaultData | null;
}

export const ChestVaultModal: React.FC<ChestVaultModalProps> = ({
  isOpen,
  onClose,
  vaultData,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-lg rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#141416] p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/[0.06]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500 border border-amber-500/20">
              <Award size={18} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white m-0">
                Trophy Vault &amp; Past Chests
              </h3>
              <span className="text-[11px] text-slate-400">
                Permanent chronicle of your completed weekly milestones
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
            aria-label="Close Trophy Vault"
          >
            <X size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Total Gold Chests
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {vaultData?.totalClaimed || 0} <span className="text-xs font-semibold text-amber-500">Unlocked</span>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200/80 dark:border-white/[0.06]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Bonus Vault XP
            </div>
            <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
              +{vaultData?.totalBonusXp || 0} <span className="text-xs font-semibold text-indigo-500">XP</span>
            </div>
          </div>
        </div>

        <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
          {vaultData && vaultData.badges.length > 0 ? (
            vaultData.badges.map(b => (
              <div
                key={b.id}
                className="p-3 rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.02] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-white shadow-xs shrink-0">
                    <Trophy size={18} />
                  </div>
                  <div>
                    <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{b.weekId}</span>
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded-md">
                        +{b.bonusXp} XP
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5">
                      Claimed {b.claimedAt ? formatDate(b.claimedAt) : 'Achieved'} &bull; {b.achieved.apps} apps, {b.achieved.dsa} DSA, {Math.round(b.achieved.studyMinutes / 60)}h study
                    </div>
                  </div>
                </div>

                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <Check size={12} strokeWidth={3} />
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-slate-400 text-xs">
              <Lock size={24} className="mx-auto mb-2 opacity-40" />
              No completed weekly chests yet. Reach 100% on your weekly quests to earn your first vault badge!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
