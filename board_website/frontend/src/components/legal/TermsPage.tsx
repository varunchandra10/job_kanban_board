import React from 'react';
import { FileCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { LegalPageShell } from './LegalPageShell';

const cardClass = 'bg-[#141416] border border-white/[0.08] rounded-2xl p-6 md:p-8';

export const TermsPage: React.FC = () => {
  return (
    <LegalPageShell
      badgeIcon={<FileCheck size={12} />}
      badgeText="User Agreement"
      title="Terms of Service"
      subtitle="Last Updated: December 5, 2026 • Effective Immediately"
      activePage="terms"
    >
      <section className={cardClass}>
        <h2 className="text-lg font-bold text-white flex items-center gap-2.5 m-0 mb-3">
          <CheckCircle2 size={18} className="text-orange-400" />
          1. Acceptance of Terms
        </h2>
        <p className="m-0 text-zinc-300 leading-relaxed">
          By accessing or using Tracksey (&quot;the Service&quot;) via the web at{' '}
          <a href="https://kanban-board-job.vercel.app" className="text-sky-400 underline">
            https://kanban-board-job.vercel.app
          </a>{' '}
          or the Tracksey Desktop application, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the application.
        </p>
      </section>

      <section className={cardClass}>
        <h2 className="text-lg font-bold text-white flex items-center gap-2.5 m-0 mb-3">
          <CheckCircle2 size={18} className="text-orange-400" />
          2. Description of Service
        </h2>
        <p className="m-0 text-zinc-300 leading-relaxed">
          Tracksey is a career management workspace across web and desktop that helps job seekers track applications across Kanban stages, log daily technical learnings and Pomodoro focus sprints, practice DSA with 1-4-7 spaced repetition, clip job postings via the Universal Job Clipper, and manage resumes/cover letters locally or via Google Drive.
        </p>
      </section>

      <section className={cardClass}>
        <h2 className="text-lg font-bold text-white flex items-center gap-2.5 m-0 mb-3">
          <CheckCircle2 size={18} className="text-orange-400" />
          3. User Accounts and Responsibilities
        </h2>
        <ul className="list-disc pl-6 space-y-2 text-zinc-300 m-0">
          <li>You are responsible for safeguarding your login credentials and for any activities under your account.</li>
          <li>You agree not to upload malicious code or violate any third-party intellectual property rights when uploading resumes or notes.</li>
          <li>You must be at least 13 years old to use the Service.</li>
        </ul>
      </section>

      <section className={cardClass}>
        <h2 className="text-lg font-bold text-white flex items-center gap-2.5 m-0 mb-3">
          <CheckCircle2 size={18} className="text-orange-400" />
          4. Third-Party Services (Google APIs)
        </h2>
        <p className="m-0 text-zinc-300 leading-relaxed">
          The Service integrates with Google OAuth and Google Drive APIs. When connecting your Google account, you grant the Service permission to store files strictly inside designated Tracksey folders. Your relationship with Google is governed by Google&apos;s own Terms of Service.
        </p>
      </section>

      <section className={cardClass}>
        <h2 className="text-lg font-bold text-white flex items-center gap-2.5 m-0 mb-3">
          <AlertCircle size={18} className="text-amber-400" />
          5. Disclaimer of Warranties &amp; Limitation of Liability
        </h2>
        <p className="m-0 text-zinc-300 leading-relaxed">
          Tracksey is provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot; basis without warranties of any kind, whether express or implied. In no event shall the developer be liable for any direct, indirect, incidental, special, or consequential damages arising out of the use or inability to use the service.
        </p>
      </section>
    </LegalPageShell>
  );
};

export default TermsPage;
