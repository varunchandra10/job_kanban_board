import React from 'react';
import { useApp } from '../../context/AppContext';

export const Toast: React.FC = () => {
  const { toast, isAddAppOpen } = useApp();

  if (!toast || isAddAppOpen) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-[999999] flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white text-slate-900 dark:bg-[#141416] dark:text-white shadow-2xl border border-slate-200 dark:border-white/[0.08] backdrop-blur-xl text-xs font-semibold animate-in slide-in-from-bottom-4 duration-150"
      role="status"
    >
      <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
      <span>{toast.message}</span>
      {toast.undoAction && (
        <button
          type="button"
          onClick={() => {
            if (toast.undoAction) toast.undoAction();
          }}
          className="px-2.5 py-1 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs cursor-pointer transition-colors shadow-sm"
        >
          Undo
        </button>
      )}
    </div>
  );
};
