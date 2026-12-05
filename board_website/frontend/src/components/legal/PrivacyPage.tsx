import React from 'react';
import { Lock, FileText, CheckCircle2, HardDrive } from 'lucide-react';
import { LegalPageShell } from './LegalPageShell';

const cardClass = 'bg-[#141416] border border-white/[0.08] rounded-2xl p-6 md:p-8';

export const PrivacyPage: React.FC = () => {
  return (
    <LegalPageShell
      badgeIcon={<Lock size={12} />}
      badgeText="Privacy & Data Protection"
      title="Privacy Policy"
      subtitle="Last Updated: December 5, 2026 • Effective Immediately"
      activePage="privacy"
    >
      <section className={cardClass}>
        <h2 className="text-lg font-bold text-white flex items-center gap-2.5 m-0 mb-3">
          <CheckCircle2 size={18} className="text-orange-400" />
          1. Overview
        </h2>
        <p className="m-0 text-zinc-300 leading-relaxed">
          Tracksey (&quot;we&quot;, &quot;our&quot;, or &quot;the Service&quot;), available on the web at{' '}
          <a href="https://kanban-board-job.vercel.app" className="text-sky-400 underline">
            https://kanban-board-job.vercel.app
          </a>{' '}
          and as a cross-platform Desktop application, is a career management and job search platform for organizing applications, daily learnings, DSA spaced-repetition practice, focus sprints, and job search documents.
        </p>
      </section>

      <section className={cardClass}>
        <h2 className="text-lg font-bold text-white flex items-center gap-2.5 m-0 mb-3">
          <CheckCircle2 size={18} className="text-orange-400" />
          2. Information We Collect &amp; Local Storage
        </h2>
        <p className="mb-4">We collect only the minimal data required to power your workspace across devices:</p>
        <ul className="list-disc pl-6 space-y-2 text-zinc-300 m-0">
          <li>
            <strong className="text-white">Account Information:</strong> Email address, display name, and optional profile avatar when registering via email or Google Sign-In.
          </li>
          <li>
            <strong className="text-white">Career &amp; Practice Records:</strong> Job applications, stages, interview dates, optional encrypted portal credentials, daily learning logs, Pomodoro focus sprint history, and DSA 1-4-7 spaced-repetition progress.
          </li>
          <li>
            <strong className="text-white">Documents &amp; Desktop Storage:</strong> Resumes and cover letters saved to your Google Drive folder or, in the Desktop app, your chosen local storage directory.
          </li>
          <li>
            <strong className="text-white">Notifications &amp; Preferences:</strong> Optional Web Push subscription endpoints and email reminder preferences (configurable in Profile → Settings), plus local browser preferences for theme, sound cues, and offline sync queue.
          </li>
          <li>
            <strong className="text-white">Public Portfolio (Opt-In):</strong> If you enable a public portfolio link (<code className="bg-black/40 px-1.5 py-0.5 rounded text-orange-300 text-xs">/u/username</code>), only the profile summary and stats you explicitly choose to share are publicly visible.
          </li>
        </ul>
      </section>

      <section className="bg-[#141416] border border-sky-500/20 rounded-2xl p-6 md:p-8">
        <h2 className="text-lg font-bold text-white flex items-center gap-2.5 m-0 mb-3">
          <HardDrive size={18} className="text-sky-400" />
          3. Google API Services &amp; Google Drive Limited Use Disclosure
        </h2>
        <p className="mb-4">
          Tracksey uses Google APIs (OAuth 2.0 and Google Drive API) to authenticate users and enable document storage. In compliance with Google&apos;s Limited Use policy:
        </p>
        <ul className="list-disc pl-6 space-y-2 text-zinc-300 m-0">
          <li>
            <strong className="text-white">Minimal Scopes:</strong> We use the <code className="bg-black/40 px-1.5 py-0.5 rounded text-sky-300 text-xs">drive.file</code> scope, which grants access <em>strictly to files and folders created or opened by Tracksey</em>.
          </li>
          <li>
            <strong className="text-white">No Third-Party Transfers:</strong> Google user data and uploaded documents are never sold, transferred, or disclosed to third parties.
          </li>
          <li>
            <strong className="text-white">No AI Training:</strong> We do not use your Google user data, resumes, or application records to train generalized machine learning or artificial intelligence models.
          </li>
          <li>
            <strong className="text-white">Limited Use Compliance:</strong> Tracksey&apos;s use of information received from Google APIs adheres to the{' '}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noreferrer"
              className="text-sky-400 underline"
            >
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements.
          </li>
        </ul>
      </section>

      <section className={cardClass}>
        <h2 className="text-lg font-bold text-white flex items-center gap-2.5 m-0 mb-3">
          <Lock size={18} className="text-orange-400" />
          4. Data Isolation &amp; Security
        </h2>
        <p className="mb-3">
          We employ strict multi-tenant database isolation. Every job application, learning note, and document record is associated exclusively with your authenticated user ID.
        </p>
        <p className="m-0">
          Passwords are salted and hashed using cryptographic algorithms before storage and are never stored in plain text.
        </p>
      </section>

      <section className={cardClass}>
        <h2 className="text-lg font-bold text-white flex items-center gap-2.5 m-0 mb-3">
          <FileText size={18} className="text-orange-400" />
          5. Data Retention &amp; Revocation of Access
        </h2>
        <ul className="list-disc pl-6 space-y-2 text-zinc-300 m-0">
          <li>
            You can revoke Tracksey&apos;s access to your Google account at any time via{' '}
            <a
              href="https://myaccount.google.com/permissions"
              target="_blank"
              rel="noreferrer"
              className="text-sky-400 underline"
            >
              Google Account Security Permissions
            </a>
            .
          </li>
          <li>
            You may request deletion of your account and database records via the GitHub link below.
          </li>
        </ul>
      </section>
    </LegalPageShell>
  );
};

export default PrivacyPage;
