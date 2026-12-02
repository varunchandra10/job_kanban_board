import React, { useState, useEffect } from 'react';
import { sanitizeUrl } from '../../utils/security';
import {
  CheckCircle2,
  Sparkles,
  HardDrive,
  ExternalLink,
  Edit3,
  Link2,
} from 'lucide-react';
import { Modal } from './Modal';

export function computeRenamedResume(originalName: string, company: string, role: string): string {
  const dotIndex = originalName.lastIndexOf('.');
  const baseName = dotIndex !== -1 ? originalName.slice(0, dotIndex) : originalName;
  const ext = dotIndex !== -1 ? originalName.slice(dotIndex) : '.pdf';

  const cleanCompany = (company || '')
    .trim()
    .replace(/[/\\?%*:|"<>]/g, '')
    .replace(/\s+/g, '_');

  const cleanRole = (role || '')
    .trim()
    .replace(/[/\\?%*:|"<>]/g, '')
    .replace(/\s+/g, '_');

  const suffixParts = [cleanCompany, cleanRole].filter(Boolean);
  if (suffixParts.length === 0) {
    return `${baseName}_tailored${ext}`;
  }
  return `${baseName}_${suffixParts.join('_')}${ext}`;
}

interface DuplicateResumeModalProps {
  isOpen: boolean;
  fileName: string;
  existingLink: string;
  company: string;
  role: string;
  onSelectSame: () => void;
  onSelectDifferent: (newFileName: string) => void;
  onCancel: () => void;
}

export const DuplicateResumeModal: React.FC<DuplicateResumeModalProps> = ({
  isOpen,
  fileName,
  existingLink,
  company,
  role,
  onSelectSame,
  onSelectDifferent,
  onCancel,
}) => {
  const [customName, setCustomName] = useState('');

  useEffect(() => {
    if (isOpen) {
      setCustomName(computeRenamedResume(fileName, company, role));
    }
  }, [isOpen, fileName, company, role]);

  if (!isOpen) return null;

  const trimmedName = customName.trim();

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title="Resume Already Exists"
      badge={
        <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
          Google Drive
        </span>
      }
      subtitle={
        <span className="block truncate" title={fileName}>
          <span className="font-semibold text-slate-800 dark:text-slate-200">"{fileName}"</span> is already in your Drive folder.
        </span>
      }
      icon={
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 shadow-xs">
          <HardDrive size={20} />
        </div>
      }
      maxWidth="lg"
      zIndex={100}
      footer={
        <div className="shrink-0 flex items-center justify-between px-5 sm:px-6 py-3 border-t border-slate-100 dark:border-white/5 bg-slate-50/70 dark:bg-white/[0.02]">
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            Choose an option above or cancel upload
          </span>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 font-semibold text-xs transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        {/* Option 1: Link Existing */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181c] hover:border-emerald-400 dark:hover:border-emerald-500/50 transition-all shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <CheckCircle2 size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-[13px] font-bold text-slate-900 dark:text-white m-0">
                  Use existing resume
                </h4>
                {existingLink && (
                  <a
                    href={sanitizeUrl(existingLink)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
                  >
                    <span>Preview</span>
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-3 leading-relaxed">
                Attach the existing Google Drive link to this application without uploading a duplicate copy.
              </p>
              <button
                type="button"
                onClick={onSelectSame}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
              >
                <Link2 size={14} />
                <span>Link Existing Resume</span>
              </button>
            </div>
          </div>
        </div>

        {/* Option 2: Rename & Upload New Version */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181c] hover:border-blue-400/80 dark:hover:border-blue-500/40 transition-all shadow-2xs">
          <div className="flex items-start gap-3 mb-3">
            <div className="w-9 h-9 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Sparkles size={18} />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-[13px] font-bold text-slate-900 dark:text-white m-0">
                Upload as a tailored version
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 m-0 leading-relaxed">
                Keep customized resumes organized by saving this file under a new name.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300 mb-1">
                New document filename
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full pl-3 pr-8 py-2 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] focus:bg-white dark:focus:bg-[#1f1f25] focus:border-blue-500 dark:focus:border-blue-500/60 focus:ring-2 focus:ring-blue-500/15 text-xs font-mono font-semibold text-slate-800 dark:text-slate-100 focus:outline-none transition-all"
                  placeholder="Enter new filename..."
                />
                <Edit3
                  size={13}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={!trimmedName}
              onClick={() => onSelectDifferent(trimmedName || computeRenamedResume(fileName, company, role))}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-xs shadow-sm shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Sparkles size={13} />
              <span>Rename & Upload to Drive</span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
