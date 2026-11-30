import React from 'react';
import { Modal } from './Modal';
import { AlertCircle, FileText, ArrowRight, Sparkles, Loader2, ShieldAlert } from 'lucide-react';

interface CompressConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  file: File | null;
  onConfirmCompress: () => void;
  isCompressing: boolean;
}

export const CompressConfirmModal: React.FC<CompressConfirmModalProps> = ({
  isOpen,
  onClose,
  file,
  onConfirmCompress,
  isCompressing,
}) => {
  if (!file) return null;

  const sizeMB = +(file.size / (1024 * 1024)).toFixed(2);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="md"
      zIndex={70}
      title="Large Document Detected"
      subtitle="Exceeds the 4.5 MB cloud upload limit"
      icon={<AlertCircle className="text-amber-500" size={20} />}
      cancelLabel="Cancel"
      submitLabel={isCompressing ? 'Compressing...' : 'Compress & Upload'}
      submitVariant="warning"
      isSubmitting={isCompressing}
      onSubmit={onConfirmCompress}
    >
      <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
        {/* File Overview Card */}
        <div className="p-3.5 rounded-xl border border-amber-200/80 dark:border-amber-500/20 bg-amber-50/60 dark:bg-amber-500/5 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0 pr-2">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <FileText size={20} />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-slate-800 dark:text-slate-100 truncate text-xs sm:text-sm">
                {file.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Current Size: <span className="font-bold text-amber-600 dark:text-amber-400">{sizeMB} MB</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 bg-white/80 dark:bg-black/30 px-2.5 py-1 rounded-lg border border-amber-200/60 dark:border-white/5 text-[11px] font-bold text-slate-700 dark:text-slate-200">
            <span>{sizeMB} MB</span>
            <ArrowRight size={11} className="text-amber-500" />
            <span className="text-emerald-600 dark:text-emerald-400">&lt; 4.5 MB</span>
          </div>
        </div>

        {/* Notice Explanation */}
        <div className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          <p>
            Files larger than <strong>7 MB</strong> require moderate compression to fit within Vercel's <strong>4.5 MB</strong> cloud payload limit.
          </p>
          <div className="flex items-start gap-2 p-2.5 rounded-lg bg-slate-100/80 dark:bg-white/5 border border-slate-200/60 dark:border-white/5">
            <Sparkles size={14} className="text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[11px]">
              All text, fonts, links, and layout will remain <strong>100% sharp and readable</strong>. Only embedded high-resolution photos and graphics will be gently downscaled to screen resolution.
            </p>
          </div>
        </div>
      </div>
    </Modal>
  );
};
