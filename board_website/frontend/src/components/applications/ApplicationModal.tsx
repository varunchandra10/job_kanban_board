import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { ApplicationStage } from '../../types';
import { ensureGoogleDriveToken, getStoredGoogleDriveToken } from '../../utils/googleAuth';
import { useResumeDuplicateCheck } from '../../hooks/useResumeDuplicateCheck';
import { sanitizeUrl, decryptClientSecret } from '../../utils/security';
import { CompressConfirmModal } from '../common/CompressConfirmModal';
import { AppModalHeader } from './modal/AppModalHeader';
import { AppCoreFields } from './modal/AppCoreFields';
import { AppCredentialsSection } from './modal/AppCredentialsSection';
import { AppDocumentsSection, getDisplayFileName } from './modal/AppDocumentsSection';
import {
  Tag,
  Check,
  Trash2,
} from 'lucide-react';

export const ApplicationModal: React.FC = () => {
  const {
    isAddAppOpen,
    editingApp,
    appPrefill,
    selectedCalDate,
    closeAppModal,
    openFollowUpModal,
    addApplication,
    updateApplication,
    deleteApplication,
    versions,
    gdriveStatus,
    setIsDriveModalOpen,
    openDriveModal,
    showToast,
    storageMode,
  } = useApp();

  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [category, setCategory] = useState<'Industry' | 'Government' | 'Research'>('Industry');
  const [stage, setStage] = useState<ApplicationStage>('Applied');
  const [dateApplied, setDateApplied] = useState('');
  const [interviewDate, setInterviewDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [country, setCountry] = useState('US');
  const [city, setCity] = useState('');
  const [salary, setSalary] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [jd, setJd] = useState('');
  const [jdUrl, setJdUrl] = useState('');
  const [portalUrl, setPortalUrl] = useState('');
  const [portalUser, setPortalUser] = useState('');
  const [portalPass, setPortalPass] = useState('');
  const [showPortalPass, setShowPortalPass] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [copiedPortalPass, setCopiedPortalPass] = useState(false);
  const [portalNotes, setPortalNotes] = useState('');
  const [recruiterName, setRecruiterName] = useState('');
  const [recruiterEmail, setRecruiterEmail] = useState('');
  const [recruiterNotes, setRecruiterNotes] = useState('');
  const [customTags, setCustomTags] = useState('');
  const [resumeVersionId, setResumeVersionId] = useState<number | null>(null);
  const [resumePath, setResumePath] = useState('');
  const [coverLetterPath, setCoverLetterPath] = useState('');
  const [resumeFileName, setResumeFileName] = useState('');
  const [coverFileName, setCoverFileName] = useState('');
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [resumeUploadError, setResumeUploadError] = useState<string | null>(null);
  const [coverUploadError, setCoverUploadError] = useState<string | null>(null);
  const [localDocumentsDir, setLocalDocumentsDir] = useState<string>(() => {
    return typeof window !== 'undefined' ? (localStorage.getItem('job_tracker_custom_local_dir') || '') : '';
  });

  const [pendingOversizedDoc, setPendingOversizedDoc] = useState<{
    file: File;
    type: 'resume' | 'cover_letter';
  } | null>(null);
  const [isCompressingDoc, setIsCompressingDoc] = useState(false);

  const {
    checkForDuplicate,
    renderDuplicateModal,
  } = useResumeDuplicateCheck({
    storageMode,
    onSelectSame: (info) => {
      const link = info.existingLink;
      const safeLink = (link.startsWith('http') && !link.includes('name='))
        ? (link.includes('?') ? `${link}&name=${encodeURIComponent(info.fileName)}` : `${link}?name=${encodeURIComponent(info.fileName)}`)
        : link;
      setResumePath(safeLink);
      setResumeFileName(info.fileName);
      showToast(`Linked existing "${info.fileName}" from Google Drive!`);
    },
    onSelectDifferent: async (renamedFile, newFileName) => {
      setIsUploadingResume(true);
      setResumeFileName(newFileName);
      try {
        const res = await api.uploadDocument(renamedFile, 'resume', editingApp?.id, storageMode);
        const fullPath = res.fullPath || res.path || newFileName;
        const safeFullPath = (fullPath.startsWith('http') && !fullPath.includes('name='))
          ? (fullPath.includes('?') ? `${fullPath}&name=${encodeURIComponent(newFileName)}` : `${fullPath}?name=${encodeURIComponent(newFileName)}`)
          : fullPath;
        setResumePath(safeFullPath);
        setResumeFileName(res.name || newFileName);
        showToast(`Uploaded as "${newFileName}" to Google Drive!`);
      } catch (err: any) {
        showToast(err.message || 'Failed to upload renamed resume');
      } finally {
        setIsUploadingResume(false);
      }
    },
  });

  const resumeInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const prevOpenRef = useRef(false);
  const prevEditingAppIdRef = useRef<number | null | undefined>(undefined);

  useEffect(() => {
    if (isAddAppOpen) {
      api.getLocalStorageInfo().then((info) => {
        if (info.customDir) {
          setLocalDocumentsDir(info.customDir);
        } else if (info.activeDir && info.activeDir !== 'AppData\\Roaming\\JobTracker\\documents') {
          setLocalDocumentsDir(info.activeDir);
        }
      }).catch(() => {});
    }
  }, [isAddAppOpen]);

  const handlePickFolder = async () => {
    try {
      if ((window as any).__TAURI__?.core?.invoke) {
        const picked = await (window as any).__TAURI__.core.invoke('select_folder');
        if (picked) {
          await api.setLocalFolder(picked);
          setLocalDocumentsDir(picked);
          showToast('Storage folder set to: ' + picked);
        }
      } else {
        setIsDriveModalOpen(true);
      }
    } catch (err: any) {
      showToast('Could not select folder: ' + (err.message || 'Unknown error'));
    }
  };

  // Prefill or reset ONLY when modal transitions from closed to open, or when editingApp changes
  useEffect(() => {
    const justOpened = !prevOpenRef.current && isAddAppOpen;
    const editingAppChanged = editingApp?.id !== prevEditingAppIdRef.current;
    prevOpenRef.current = isAddAppOpen;
    prevEditingAppIdRef.current = editingApp?.id;

    if (!isAddAppOpen) return;
    if (!justOpened && !editingAppChanged) return;

    if (editingApp) {
      setCompany(editingApp.company || '');
      setRole(editingApp.role || '');
      setCategory((editingApp.category as any) || 'Industry');
      setStage(editingApp.stage || 'Applied');
      setDateApplied(editingApp.date_applied || '');
      setInterviewDate(editingApp.interview_date || '');
      setDeadline(editingApp.deadline || '');
      setCountry(editingApp.country || 'US');
      setCity(editingApp.city || '');
      setSalary(editingApp.salary || '');
      setCurrency(editingApp.currency || 'USD');
      setJd(editingApp.jd || '');
      setJdUrl(editingApp.jd_url || '');
      setPortalUrl(editingApp.portal_url || '');
      setPortalUser(editingApp.portal_user || '');
      if (editingApp.portal_pass?.startsWith('enc:v1:')) {
        decryptClientSecret(editingApp.portal_pass).then(dec => setPortalPass(dec));
      } else {
        setPortalPass(editingApp.portal_pass || '');
      }
      setShowPortalPass(false);
      setShowAdvanced(false);
      setCopiedPortalPass(false);
      setPortalNotes(editingApp.portal_notes || '');
      setRecruiterName(editingApp.recruiter_name || '');
      setRecruiterEmail(editingApp.recruiter_email || '');
      setRecruiterNotes(editingApp.recruiter_notes || '');
      setCustomTags(editingApp.custom_tags || '');
      setResumeVersionId(editingApp.resume_version_id || null);
      setResumePath(editingApp.resume_path || '');
      setCoverLetterPath(editingApp.cover_letter_path || '');
      setResumeFileName(getDisplayFileName(editingApp.resume_path || '', 'Resume.pdf'));
      setCoverFileName(getDisplayFileName(editingApp.cover_letter_path || '', 'Cover_Letter.pdf'));
      setResumeUploadError(null);
      setCoverUploadError(null);
      setShowAdvanced(
        Boolean(
          editingApp.portal_url ||
          editingApp.portal_user ||
          editingApp.portal_pass ||
          editingApp.recruiter_name ||
          editingApp.recruiter_email ||
          editingApp.recruiter_notes
        )
      );
    } else {
      setCompany(appPrefill?.company || '');
      setRole(appPrefill?.role || '');
      setCategory('Industry');
      setStage(appPrefill?.stage || 'Applied');
      setDateApplied(selectedCalDate || new Date().toISOString().slice(0, 10));
      setInterviewDate('');
      setDeadline('');
      setCountry(appPrefill?.country || 'US');
      setCity(appPrefill?.city || '');
      setSalary(appPrefill?.salary || '');
      setCurrency(appPrefill?.currency || 'USD');
      setJd('');
      setJdUrl(appPrefill?.jd_url || '');
      setPortalUrl('');
      setPortalUser('');
      setPortalPass('');
      setShowPortalPass(false);
      setShowAdvanced(false);
      setCopiedPortalPass(false);
      setPortalNotes(appPrefill?.portal_notes || '');
      setRecruiterName('');
      setRecruiterEmail('');
      setRecruiterNotes('');
      setCustomTags(appPrefill?.custom_tags || '');
      setResumeVersionId(versions[0]?.id || null);
      setResumePath(versions[0]?.pdf_name || '');
      setResumeFileName(versions[0]?.label || versions[0]?.pdf_name || '');
      setCoverLetterPath('');
      setCoverFileName('');
      setResumeUploadError(null);
      setCoverUploadError(null);
    }
  }, [isAddAppOpen, editingApp, selectedCalDate, appPrefill]);

  const executeResumeUpload = async (file: File) => {
    setIsUploadingResume(true);
    setResumeUploadError(null);
    setResumeFileName(file.name);
    try {
      if (storageMode === 'g_drive') {
        if (!getStoredGoogleDriveToken()) {
          try {
            await ensureGoogleDriveToken();
          } catch (tokenErr: any) {
            console.warn('[Google Drive Auth]:', tokenErr);
            showToast('Google Drive authorization required to upload cloud documents');
            setIsDriveModalOpen(true);
            setIsUploadingResume(false);
            return;
          }
        }

        // Check if file with same resume name already exists in Google Drive
        const hasCollision = await checkForDuplicate(file, storageMode);
        if (hasCollision) {
          setIsUploadingResume(false);
          return;
        }
      }

      if (storageMode === 'local_storage' && typeof window !== 'undefined' && (window as any).__TAURI__?.core?.invoke) {
        let currentCustom = localDocumentsDir || localStorage.getItem('job_tracker_custom_local_dir');
        if (!currentCustom) {
          try {
            const savedTauri = await (window as any).__TAURI__.core.invoke('get_custom_storage_dir');
            if (savedTauri) {
              currentCustom = savedTauri;
              localStorage.setItem('job_tracker_custom_local_dir', savedTauri);
              setLocalDocumentsDir(savedTauri);
            }
          } catch (_) {}
        }
        if (!currentCustom) {
          showToast('Please select a storage folder on your PC for your documents');
          const picked = await (window as any).__TAURI__.core.invoke('select_folder');
          if (!picked) {
            showToast('Upload cancelled: No storage folder selected.');
            setIsUploadingResume(false);
            return;
          }
          await api.setLocalFolder(picked);
          setLocalDocumentsDir(picked);
        }
      }

      const res = await api.uploadDocument(file, 'resume', editingApp?.id, storageMode);
      const fullPath = res.fullPath || res.path || file.name;
      const safeFullPath = (fullPath.startsWith('http') && !fullPath.includes('name='))
        ? (fullPath.includes('?') ? `${fullPath}&name=${encodeURIComponent(file.name)}` : `${fullPath}?name=${encodeURIComponent(file.name)}`)
        : fullPath;
      setResumePath(safeFullPath);
      setResumeFileName(res.name || file.name);
      showToast(
        res.isGoogleDrive
          ? 'Resume uploaded to Google Drive!'
          : 'Resume saved to local storage folder!'
      );
    } catch (err: any) {
      if (err.message && (err.message.includes('credentials') || err.message.includes('authorization'))) {
        setIsDriveModalOpen(true);
      }
      const errMsg = err.message || 'Failed to upload resume';
      setResumeUploadError(errMsg);
      showToast(errMsg);
    } finally {
      setIsUploadingResume(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeMB = file.size / (1024 * 1024);

    // If file > 7MB, prompt the user for compression before uploading
    if (sizeMB > 7.0 && storageMode !== 'local_storage') {
      setPendingOversizedDoc({ file, type: 'resume' });
      if (e.target) e.target.value = '';
      return;
    }

    let fileToUpload = file;
    // If between 4.5MB and 7MB, lightly auto-compress to < 4.5MB
    if (sizeMB > 4.5 && sizeMB <= 7.0 && storageMode !== 'local_storage') {
      showToast(`Optimizing ${file.name} (${sizeMB.toFixed(1)} MB) to < 4.5 MB...`);
      try {
        const { optimizeDocument } = await import('../../utils/pdfCompressor');
        const opt = await optimizeDocument(file, 'light');
        if (opt.wasCompressed) {
          fileToUpload = opt.file;
          showToast(`Optimized ${opt.originalSizeMB} MB → ${opt.compressedSizeMB} MB (-${opt.ratio}%)`);
        }
      } catch (optErr) {
        console.warn('[Auto-Compress]:', optErr);
      }
    }

    if (fileToUpload.size > 4.5 * 1024 * 1024 && storageMode !== 'local_storage') {
      const errMsg = `Exceeds 4.5 MB limit (${(fileToUpload.size / (1024 * 1024)).toFixed(1)} MB)`;
      setResumeFileName(file.name);
      setResumeUploadError(errMsg);
      showToast(`Document "${file.name}" (${(fileToUpload.size / (1024 * 1024)).toFixed(1)} MB) exceeds Vercel's 4.5 MB cloud limit. Please choose a smaller file.`);
      if (e.target) e.target.value = '';
      return;
    }

    await executeResumeUpload(fileToUpload);
    if (e.target) e.target.value = '';
  };

  const executeCoverUpload = async (file: File) => {
    setIsUploadingCover(true);
    setCoverUploadError(null);
    setCoverFileName(file.name);
    try {
      if (storageMode === 'g_drive') {
        if (!getStoredGoogleDriveToken()) {
          try {
            await ensureGoogleDriveToken();
          } catch (tokenErr: any) {
            console.warn('[Google Drive Auth]:', tokenErr);
            showToast('Google Drive authorization required to upload cloud documents');
            setIsDriveModalOpen(true);
            setIsUploadingCover(false);
            return;
          }
        }
      }

      if (storageMode === 'local_storage' && typeof window !== 'undefined' && (window as any).__TAURI__?.core?.invoke) {
        let currentCustom = localDocumentsDir || localStorage.getItem('job_tracker_custom_local_dir');
        if (!currentCustom) {
          try {
            const savedTauri = await (window as any).__TAURI__.core.invoke('get_custom_storage_dir');
            if (savedTauri) {
              currentCustom = savedTauri;
              localStorage.setItem('job_tracker_custom_local_dir', savedTauri);
              setLocalDocumentsDir(savedTauri);
            }
          } catch (_) {}
        }
        if (!currentCustom) {
          showToast('Please select a storage folder on your PC for your documents');
          const picked = await (window as any).__TAURI__.core.invoke('select_folder');
          if (!picked) {
            showToast('Upload cancelled: No storage folder selected.');
            setIsUploadingCover(false);
            return;
          }
          await api.setLocalFolder(picked);
          setLocalDocumentsDir(picked);
        }
      }

      const res = await api.uploadDocument(file, 'cover_letter', editingApp?.id, storageMode);
      const fullPath = res.fullPath || res.path || file.name;
      const safeFullPath = (fullPath.startsWith('http') && !fullPath.includes('name='))
        ? (fullPath.includes('?') ? `${fullPath}&name=${encodeURIComponent(file.name)}` : `${fullPath}?name=${encodeURIComponent(file.name)}`)
        : fullPath;
      setCoverLetterPath(safeFullPath);
      setCoverFileName(res.name || file.name);
      showToast(
        res.isGoogleDrive
          ? 'Cover letter uploaded to Google Drive!'
          : 'Cover letter saved to local storage folder!'
      );
    } catch (err: any) {
      if (err.message && (err.message.includes('credentials') || err.message.includes('authorization'))) {
        setIsDriveModalOpen(true);
      }
      const errMsg = err.message || 'Failed to upload cover letter';
      setCoverUploadError(errMsg);
      showToast(errMsg);
    } finally {
      setIsUploadingCover(false);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeMB = file.size / (1024 * 1024);

    // If file > 7MB, prompt the user for compression before uploading
    if (sizeMB > 7.0 && storageMode !== 'local_storage') {
      setPendingOversizedDoc({ file, type: 'cover_letter' });
      if (e.target) e.target.value = '';
      return;
    }

    let fileToUpload = file;
    // If between 4.5MB and 7MB, lightly auto-compress to < 4.5MB
    if (sizeMB > 4.5 && sizeMB <= 7.0 && storageMode !== 'local_storage') {
      showToast(`Optimizing ${file.name} (${sizeMB.toFixed(1)} MB) to < 4.5 MB...`);
      try {
        const { optimizeDocument } = await import('../../utils/pdfCompressor');
        const opt = await optimizeDocument(file, 'light');
        if (opt.wasCompressed) {
          fileToUpload = opt.file;
          showToast(`Optimized ${opt.originalSizeMB} MB → ${opt.compressedSizeMB} MB (-${opt.ratio}%)`);
        }
      } catch (optErr) {
        console.warn('[Auto-Compress]:', optErr);
      }
    }

    if (fileToUpload.size > 4.5 * 1024 * 1024 && storageMode !== 'local_storage') {
      const errMsg = `Exceeds 4.5 MB limit (${(fileToUpload.size / (1024 * 1024)).toFixed(1)} MB)`;
      setCoverFileName(file.name);
      setCoverUploadError(errMsg);
      showToast(`Document "${file.name}" (${(fileToUpload.size / (1024 * 1024)).toFixed(1)} MB) exceeds Vercel's 4.5 MB cloud limit. Please choose a smaller file.`);
      if (e.target) e.target.value = '';
      return;
    }

    await executeCoverUpload(fileToUpload);
    if (e.target) e.target.value = '';
  };

  const handleRemoveDocument = async (type: 'resume' | 'cover_letter') => {
    const targetPath = type === 'resume' ? resumePath : coverLetterPath;
    const isDriveUrl =
      Boolean(targetPath) &&
      (targetPath.includes('drive.google.com') || targetPath.includes('docs.google.com'));

    if (targetPath && targetPath.trim().toUpperCase() !== 'NA') {
      try {
        if (isDriveUrl && !getStoredGoogleDriveToken()) {
          await ensureGoogleDriveToken().catch(() => null);
        }
        let res = await api.deleteDocument(editingApp?.id || 0, type, targetPath);
        if (isDriveUrl && !res.deleted) {
          localStorage.removeItem('google_drive_access_token');
          const freshToken = await ensureGoogleDriveToken().catch(() => null);
          if (freshToken) {
            res = await api.deleteDocument(editingApp?.id || 0, type, targetPath);
            // Direct Google Drive REST fallback if backend is running an older bundle/session
            if (!res.deleted) {
              const idMatch = targetPath.match(/(?:\/d\/|id=|file\/d\/)([a-zA-Z0-9_-]{25,})/i);
              if (idMatch) {
                const driveRes = await fetch(
                  `https://www.googleapis.com/drive/v3/files/${idMatch[1]}?supportsAllDrives=true`,
                  {
                    method: 'DELETE',
                    headers: { Authorization: `Bearer ${freshToken}` },
                  }
                );
                if (driveRes.ok || driveRes.status === 404) {
                  res = { ...res, deleted: true };
                }
              }
            }
          }
        }
        if (isDriveUrl) {
          showToast(
            res.deleted
              ? `${type === 'resume' ? 'Resume' : 'Cover letter'} deleted from Google Drive`
              : `${type === 'resume' ? 'Resume' : 'Cover letter'} unlinked (could not delete from Google Drive)`
          );
        } else {
          showToast(`${type === 'resume' ? 'Resume' : 'Cover letter'} removed`);
        }
      } catch (err: any) {
        console.warn('[Delete Document]:', err);
        showToast(err.message || 'Could not delete document from storage');
      }
    }

    if (type === 'resume') {
      setResumePath('');
      setResumeFileName('');
      setResumeVersionId(null);
      setResumeUploadError(null);
    } else {
      setCoverLetterPath('');
      setCoverFileName('');
      setCoverUploadError(null);
    }
  };

  const handleConfirmCompress = async () => {
    if (!pendingOversizedDoc) return;
    setIsCompressingDoc(true);
    try {
      const { optimizeDocument } = await import('../../utils/pdfCompressor');
      let opt = await optimizeDocument(pendingOversizedDoc.file, 'moderate');
      if (opt.compressedSizeMB > 4.5) {
        opt = await optimizeDocument(pendingOversizedDoc.file, 'strong');
      }
      if (opt.compressedSizeMB > 4.5) {
        showToast(`Document is ${opt.compressedSizeMB} MB after compression (exceeds 4.5 MB limit). Please choose a smaller file.`);
        setPendingOversizedDoc(null);
        return;
      }
      showToast(`Compressed ${opt.originalSizeMB} MB → ${opt.compressedSizeMB} MB (-${opt.ratio}%)! Uploading...`);
      const targetType = pendingOversizedDoc.type;
      const targetFile = opt.file;
      setPendingOversizedDoc(null);
      if (targetType === 'resume') {
        await executeResumeUpload(targetFile);
      } else {
        await executeCoverUpload(targetFile);
      }
    } catch (err: any) {
      showToast(err.message || 'Compression failed');
    } finally {
      setIsCompressingDoc(false);
    }
  };

  if (!isAddAppOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) return;

    const appData = {
      company: company.trim(),
      role: role.trim() || 'Software Engineer',
      category,
      stage,
      date_applied: dateApplied || new Date().toISOString().slice(0, 10),
      interview_date: interviewDate || undefined,
      deadline: deadline || undefined,
      country,
      city: city.trim(),
      salary: salary.trim(),
      currency,
      jd: jd.trim(),
      jd_url: jdUrl.trim(),
      portal_url: portalUrl.trim(),
      portal_user: portalUser.trim(),
      portal_pass: portalPass.trim(),
      portal_notes: portalNotes.trim(),
      recruiter_name: recruiterName.trim(),
      recruiter_email: recruiterEmail.trim(),
      recruiter_notes: recruiterNotes.trim(),
      custom_tags: customTags.trim(),
      resume_version_id: resumeVersionId,
      resume_path: resumePath,
      cover_letter_path: coverLetterPath,
    };

    if (editingApp) {
      updateApplication(editingApp.id, appData);
    } else {
      addApplication(appData);
    }
    closeAppModal();
    if (typeof window !== 'undefined' && (window.name === 'jt_clipper' || window.opener)) {
      showToast('Clipped & saved to board! Closing popup...');
      setTimeout(() => {
        try { window.close(); } catch (_) {}
      }, 1200);
    }
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-50 transition-opacity"
        onClick={closeAppModal}
        aria-hidden="true"
      />

      {/* Slideout Panel */}
      <aside
        className="fixed inset-y-0 right-0 w-full max-w-[560px] bg-white dark:bg-[#09090b] border-l border-slate-200 dark:border-white/[0.08] shadow-2xl z-50 flex flex-col overflow-hidden text-slate-900 dark:text-slate-100 transition-transform animate-in slide-in-from-right duration-200"
        aria-modal="true"
        role="dialog"
      >
        {/* Panel Header */}
        <AppModalHeader
          editingApp={editingApp}
          company={company}
          role={role}
          onClose={closeAppModal}
          onFollowUp={openFollowUpModal}
        />

        {/* Panel Body */}
        <div className="flex-1 overflow-y-auto px-3.5 sm:px-6 py-4 sm:py-5">
          <form id="application-modal-form" onSubmit={handleSubmit} className="space-y-4">
            <AppCoreFields
              category={category}
              setCategory={setCategory}
              company={company}
              setCompany={setCompany}
              role={role}
              setRole={setRole}
              stage={stage}
              setStage={setStage}
              dateApplied={dateApplied}
              setDateApplied={setDateApplied}
              deadline={deadline}
              setDeadline={setDeadline}
              interviewDate={interviewDate}
              setInterviewDate={setInterviewDate}
              country={country}
              setCountry={setCountry}
              city={city}
              setCity={setCity}
              salary={salary}
              setSalary={setSalary}
              currency={currency}
              setCurrency={setCurrency}
            />

            <AppCredentialsSection
              showAdvanced={showAdvanced}
              setShowAdvanced={setShowAdvanced}
              portalUrl={portalUrl}
              setPortalUrl={setPortalUrl}
              portalUser={portalUser}
              setPortalUser={setPortalUser}
              portalPass={portalPass}
              setPortalPass={setPortalPass}
              showPortalPass={showPortalPass}
              setShowPortalPass={setShowPortalPass}
              copiedPortalPass={copiedPortalPass}
              setCopiedPortalPass={setCopiedPortalPass}
              recruiterName={recruiterName}
              setRecruiterName={setRecruiterName}
              recruiterEmail={recruiterEmail}
              setRecruiterEmail={setRecruiterEmail}
              recruiterNotes={recruiterNotes}
              setRecruiterNotes={setRecruiterNotes}
            />

            <AppDocumentsSection
              storageMode={storageMode}
              gdriveConnected={gdriveStatus.connected}
              localDocumentsDir={localDocumentsDir}
              setIsDriveModalOpen={setIsDriveModalOpen}
              openDriveModal={openDriveModal}
              handlePickFolder={handlePickFolder}
              versions={versions}
              resumeInputRef={resumeInputRef}
              coverInputRef={coverInputRef}
              handleResumeUpload={handleResumeUpload}
              handleCoverUpload={handleCoverUpload}
              resumeVersionId={resumeVersionId}
              setResumeVersionId={setResumeVersionId}
              resumePath={resumePath}
              setResumePath={setResumePath}
              resumeFileName={resumeFileName}
              setResumeFileName={setResumeFileName}
              resumeUploadError={resumeUploadError}
              setResumeUploadError={setResumeUploadError}
              isUploadingResume={isUploadingResume}
              coverLetterPath={coverLetterPath}
              coverFileName={coverFileName}
              coverUploadError={coverUploadError}
              isUploadingCover={isUploadingCover}
              handleRemoveDocument={handleRemoveDocument}
            />

            {/* Custom Tags */}
            <div className="rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-slate-50/60 dark:bg-[#141416] p-3.5 sm:p-4">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2.5">
                <Tag size={13} className="text-orange-500" />
                Custom Tags
              </span>
              <input
                type="text"
                placeholder="e.g. Tier 1, High Priority, Referral"
                value={customTags}
                onChange={e => setCustomTags(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500/40"
              />
            </div>
          </form>
        </div>

        {/* Sticky Panel Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-slate-200 dark:border-white/[0.08] bg-white/95 dark:bg-[#09090b]/95 backdrop-blur-md shrink-0 flex items-center justify-between gap-3">
          {editingApp ? (
            <button
              type="button"
              onClick={() => {
                const id = editingApp.id;
                closeAppModal();
                deleteApplication(id);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 font-semibold text-xs transition-colors cursor-pointer"
              title="Delete this job application"
            >
              <Trash2 size={13} />
              <span>Delete</span>
            </button>
          ) : (
            <div />
          )}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={closeAppModal}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="application-modal-form"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-semibold text-xs shadow-sm shadow-orange-500/25 transition-all cursor-pointer"
            >
              <Check size={14} strokeWidth={2.5} />
              <span>{editingApp ? 'Save Changes' : 'Add Application'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Duplicate Resume Prompt Modal for Google Drive */}
      {renderDuplicateModal(company, role)}

      {/* Large File (> 7MB) Compression Confirmation Modal */}
      <CompressConfirmModal
        isOpen={Boolean(pendingOversizedDoc)}
        onClose={() => setPendingOversizedDoc(null)}
        file={pendingOversizedDoc?.file || null}
        onConfirmCompress={handleConfirmCompress}
        isCompressing={isCompressingDoc}
      />
    </>
  );
};
