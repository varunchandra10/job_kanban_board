import React from 'react';
import {
  Paperclip,
  Upload,
  HardDrive,
  ExternalLink,
  Trash2,
  Loader2,
  Database,
  FolderOpen,
  RotateCcw,
} from 'lucide-react';
import { api } from '../../../services/api';
import { ResumeVersion } from '../../../types';

export const getDisplayFileName = (pathStr: string, fallback: string = 'Document.pdf') => {
  if (!pathStr) return fallback;
  try {
    const urlMatch = pathStr.match(/[?&#]name=([^&#]+)/);
    if (urlMatch) {
      return decodeURIComponent(urlMatch[1]);
    }
  } catch (_) {}
  const clean = pathStr.split('?')[0].split('#')[0];
  const parts = clean.split(/[/\\]/);
  const last = parts.pop();
  if (
    last &&
    last !== 'document-content' &&
    last !== 'file-content' &&
    last !== 'view' &&
    !last.startsWith('d-') &&
    !last.startsWith('1')
  ) {
    if (last.includes('.')) {
      return last;
    }
  }
  return fallback;
};

const GoogleDriveGlyph: React.FC<{ size?: number }> = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 87.3 78" aria-hidden="true" className="shrink-0">
    <path d="M6.6 66.85l3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8H0c0 1.55.4 3.1 1.2 4.5l5.4 9.35z" fill="#0066DA" />
    <path d="M43.65 25L29.9 1.2c-1.35.8-2.5 1.9-3.3 3.3L1.2 48.5A9.06 9.06 0 0 0 0 53h27.5l16.15-28z" fill="#00AC47" />
    <path d="M73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5H59.8l5.85 11.45 7.9 12.35z" fill="#EA4335" />
    <path d="M43.65 25L57.4 1.2C56.05.4 54.5 0 52.9 0H34.4c-1.6 0-3.15.45-4.5 1.2L43.65 25z" fill="#00832D" />
    <path d="M59.8 53H27.5L13.75 76.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2L59.8 53z" fill="#2684FC" />
    <path d="M73.4 26.5l-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3L43.65 25 59.8 53h27.45c0-1.55-.4-3.1-1.2-4.5L73.4 26.5z" fill="#FFBA00" />
  </svg>
);

interface DocumentAttachmentCardProps {
  path: string;
  fileName: string;
  fallbackName: string;
  uploadError: string | null;
  storageMode: 'g_drive' | 'local_storage';
  gdriveConnected: boolean;
  accent: 'blue' | 'purple';
  onOpen: () => void;
  onOpenLocalFolder?: () => void;
  onRemove: () => void;
}

const DocumentAttachmentCard: React.FC<DocumentAttachmentCardProps> = ({
  path,
  fileName,
  fallbackName,
  uploadError,
  storageMode,
  gdriveConnected,
  accent,
  onOpen,
  onOpenLocalFolder,
  onRemove,
}) => {
  const isDrive =
    storageMode === 'g_drive' ||
    path.includes('drive.google.com') ||
    path.includes('docs.google.com');
  const isFailure = Boolean(uploadError) || (isDrive && !gdriveConnected && !path);
  const displayName = fileName || getDisplayFileName(path, fallbackName);

  const containerTone = isFailure
    ? 'bg-red-50/70 dark:bg-red-500/10 border-red-200/80 dark:border-red-500/30'
    : accent === 'blue'
      ? 'bg-blue-50/70 dark:bg-blue-500/10 border-blue-200/80 dark:border-blue-500/25'
      : 'bg-purple-50/70 dark:bg-purple-500/10 border-purple-200/80 dark:border-purple-500/25';

  const linkBtnTone =
    accent === 'blue'
      ? 'text-blue-600 dark:text-blue-400 hover:bg-blue-100/80 dark:hover:bg-blue-900/40'
      : 'text-purple-600 dark:text-purple-400 hover:bg-purple-100/80 dark:hover:bg-purple-900/40';

  return (
    <div className={`p-2.5 rounded-lg border ${containerTone}`}>
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            className="relative w-8 h-8 rounded-lg bg-white dark:bg-[#1f1f23] border border-slate-200/80 dark:border-white/10 flex items-center justify-center shrink-0 shadow-2xs"
            title={
              isFailure
                ? uploadError || 'Google Drive sync failed'
                : isDrive
                  ? 'Synced with Google Drive'
                  : 'Saved to Local Storage'
            }
          >
            {isDrive ? (
              <GoogleDriveGlyph size={16} />
            ) : (
              <Database size={15} className="text-indigo-600 dark:text-indigo-400" />
            )}
            <span
              className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full ring-2 ring-white dark:ring-[#18181b] ${
                isFailure ? 'bg-red-500' : 'bg-emerald-500'
              }`}
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate" title={displayName}>
              {displayName}
            </p>
            <p
              className={`text-[10px] font-medium truncate mt-0.5 ${
                isFailure ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400'
              }`}
              title={uploadError || undefined}
            >
              {isFailure ? uploadError || 'Upload failed' : isDrive ? 'Google Drive' : 'Local Storage'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          {storageMode === 'local_storage' && !isDrive && path && onOpenLocalFolder && (
            <button
              type="button"
              onClick={onOpenLocalFolder}
              className="w-7 h-7 flex items-center justify-center rounded-md text-slate-500 hover:text-indigo-600 hover:bg-indigo-100/60 dark:text-slate-400 dark:hover:text-indigo-400 transition-colors cursor-pointer"
              title="Open local storage folder in File Explorer"
            >
              <FolderOpen size={14} />
            </button>
          )}
          {path && (
            <button
              type="button"
              onClick={onOpen}
              className={`w-7 h-7 flex items-center justify-center rounded-md transition-colors cursor-pointer ${linkBtnTone}`}
              title="Open document link"
            >
              <ExternalLink size={14} />
            </button>
          )}
          <button
            type="button"
            onClick={onRemove}
            className="w-7 h-7 flex items-center justify-center rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer"
            title="Remove attached document"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

interface AppDocumentsSectionProps {
  storageMode: 'g_drive' | 'local_storage';
  gdriveConnected: boolean;
  localDocumentsDir: string | null;
  setIsDriveModalOpen: (open: boolean) => void;
  openDriveModal: (tab?: 'local_storage' | 'g_drive' | 'sync') => void;
  handlePickFolder: () => void;
  versions: ResumeVersion[];
  resumeInputRef: React.RefObject<HTMLInputElement>;
  coverInputRef: React.RefObject<HTMLInputElement>;
  handleResumeUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleCoverUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  resumeVersionId: number | null;
  setResumeVersionId: (id: number | null) => void;
  resumePath: string;
  setResumePath: (path: string) => void;
  resumeFileName: string;
  setResumeFileName: (name: string) => void;
  resumeUploadError: string | null;
  setResumeUploadError: (err: string | null) => void;
  isUploadingResume: boolean;
  coverLetterPath: string;
  coverFileName: string;
  coverUploadError: string | null;
  isUploadingCover: boolean;
  handleRemoveDocument: (type: 'resume' | 'cover_letter') => void;
}

/**
 * Resume & Cover Letter attachment manager with Local Storage / Google Drive status and saved resume versions.
 */
export const AppDocumentsSection: React.FC<AppDocumentsSectionProps> = ({
  storageMode,
  gdriveConnected,
  localDocumentsDir,
  setIsDriveModalOpen,
  openDriveModal,
  handlePickFolder,
  versions,
  resumeInputRef,
  coverInputRef,
  handleResumeUpload,
  handleCoverUpload,
  resumeVersionId,
  setResumeVersionId,
  resumePath,
  setResumePath,
  resumeFileName,
  setResumeFileName,
  resumeUploadError,
  setResumeUploadError,
  isUploadingResume,
  coverLetterPath,
  coverFileName,
  coverUploadError,
  isUploadingCover,
  handleRemoveDocument,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-slate-50/60 dark:bg-[#141416] p-3.5 sm:p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400">
          <Paperclip size={13} className="text-orange-500" />
          Documents (Resume &amp; Cover Letter)
        </span>
        {storageMode === 'local_storage' ? (
          <button
            type="button"
            onClick={() => setIsDriveModalOpen(true)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 px-2.5 py-0.5 rounded-full hover:bg-indigo-100 transition-colors cursor-pointer"
            title="Local System Storage active. Click to view or change destination folder."
          >
            <Database size={11} />
            <span>Local Storage Active</span>
          </button>
        ) : gdriveConnected ? (
          <button
            type="button"
            onClick={() => setIsDriveModalOpen(true)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 px-2 py-0.5 rounded-full hover:bg-emerald-100 transition-colors cursor-pointer"
            title="Google Drive is connected. Uploaded files stream directly to your Google Drive folder."
          >
            <HardDrive size={11} />
            <span>Google Drive Active</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsDriveModalOpen(true)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 px-2 py-0.5 rounded-full hover:bg-amber-100 transition-colors cursor-pointer"
            title="Click to connect your Google Drive folder so resumes and cover letters sync automatically."
          >
            <HardDrive size={11} />
            <span>Connect Drive</span>
          </button>
        )}
      </div>

      {storageMode === 'local_storage' && (
        <div className="mb-3 px-3 py-2 rounded-xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-200/60 dark:border-indigo-500/20 text-[11px] text-indigo-700 dark:text-indigo-300 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 truncate">
            <Database size={13} className="shrink-0 text-indigo-600 dark:text-indigo-400" />
            {localDocumentsDir ? (
              <span className="truncate">
                Storage folder: <strong className="font-mono text-indigo-950 dark:text-indigo-200">{localDocumentsDir}</strong>
              </span>
            ) : (
              <span className="text-amber-700 dark:text-amber-300 font-medium">
                No custom folder selected yet. Choose where to save your documents:
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handlePickFolder}
              className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] transition cursor-pointer shadow-xs"
              title="Choose folder on your PC (e.g. D:\ drive)"
            >
              {localDocumentsDir ? 'Change Folder' : 'Select Folder...'}
            </button>
            <button
              type="button"
              onClick={() => openDriveModal('sync')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-bold text-[10px] hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition cursor-pointer shadow-xs"
              title="Sync & Mirror documents with Google Drive"
            >
              <RotateCcw size={11} />
              <span>Sync</span>
            </button>
            {localDocumentsDir && (
              <button
                type="button"
                onClick={() => api.openLocalFolder(localDocumentsDir)}
                className="p-1 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-300 transition cursor-pointer"
                title="Open folder in File Explorer"
              >
                <FolderOpen size={14} />
              </button>
            )}
          </div>
        </div>
      )}

      <input
        ref={resumeInputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        className="hidden"
        onChange={handleResumeUpload}
      />
      <input
        ref={coverInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt"
        className="hidden"
        onChange={handleCoverUpload}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Resume Card */}
        <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#18181b] p-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Resume
              </label>
              {resumeUploadError ? (
                <span className="text-[10px] font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 px-1.5 py-0.5 rounded">
                  Failed
                </span>
              ) : resumePath ? (
                <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded">
                  Attached
                </span>
              ) : null}
            </div>

            {versions.length > 0 && (
              <div className="mb-2">
                <select
                  value={resumeVersionId || ''}
                  onChange={e => {
                    const id = e.target.value ? Number(e.target.value) : null;
                    setResumeVersionId(id);
                    const found = versions.find(v => v.id === id);
                    if (found?.pdf_name) {
                      setResumePath(found.pdf_name);
                      setResumeFileName(found.label || found.pdf_name);
                      setResumeUploadError(null);
                    }
                  }}
                  className="w-full px-2 py-1 text-[11px] rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-slate-700 dark:text-slate-300"
                >
                  <option value="">Choose Saved Version...</option>
                  {versions.map(v => (
                    <option key={v.id} value={v.id}>
                      {v.label || v.pdf_name || `Version #${v.id}`}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {resumePath || resumeUploadError ? (
              <DocumentAttachmentCard
                path={resumePath}
                fileName={resumeFileName}
                fallbackName="Resume.pdf"
                uploadError={resumeUploadError}
                storageMode={storageMode}
                gdriveConnected={gdriveConnected}
                accent="blue"
                onOpen={() => api.openDocument(resumePath)}
                onOpenLocalFolder={() => api.openLocalFolder()}
                onRemove={() => handleRemoveDocument('resume')}
              />
            ) : (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                No resume attached. Upload PDF or Word document to save to{' '}
                {storageMode === 'local_storage' ? 'Local Storage' : 'Google Drive'}.
              </p>
            )}
          </div>

          <div className="mt-3">
            <button
              type="button"
              disabled={isUploadingResume}
              onClick={() => resumeInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-blue-300 dark:border-blue-500/30 hover:border-blue-500 bg-blue-50/40 dark:bg-blue-500/5 hover:bg-blue-50 dark:hover:bg-blue-500/10 text-blue-700 dark:text-blue-400 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              {isUploadingResume ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload size={13} />
                  <span>{resumePath ? 'Replace Resume' : 'Upload Resume'}</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Cover Letter Card */}
        <div className="rounded-lg border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#18181b] p-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Cover Letter
              </label>
              {coverUploadError ? (
                <span className="text-[10px] font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 px-1.5 py-0.5 rounded">
                  Failed
                </span>
              ) : coverLetterPath ? (
                <span className="text-[10px] font-medium text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-500/10 px-1.5 py-0.5 rounded">
                  Attached
                </span>
              ) : null}
            </div>

            {coverLetterPath || coverUploadError ? (
              <DocumentAttachmentCard
                path={coverLetterPath}
                fileName={coverFileName}
                fallbackName="Cover_Letter.pdf"
                uploadError={coverUploadError}
                storageMode={storageMode}
                gdriveConnected={gdriveConnected}
                accent="purple"
                onOpen={() => api.openDocument(coverLetterPath)}
                onOpenLocalFolder={() => api.openLocalFolder()}
                onRemove={() => handleRemoveDocument('cover_letter')}
              />
            ) : (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-2">
                No cover letter attached. Upload PDF, Word, or text file to save to{' '}
                {storageMode === 'local_storage' ? 'Local Storage' : 'Google Drive'}.
              </p>
            )}
          </div>

          <div className="mt-3">
            <button
              type="button"
              disabled={isUploadingCover}
              onClick={() => coverInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-purple-300 dark:border-purple-500/30 hover:border-purple-500 bg-purple-50/40 dark:bg-purple-500/5 hover:bg-purple-50 dark:hover:bg-purple-500/10 text-purple-700 dark:text-purple-400 text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              {isUploadingCover ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <Upload size={13} />
                  <span>{coverLetterPath ? 'Replace Cover Letter' : 'Upload Cover Letter'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
