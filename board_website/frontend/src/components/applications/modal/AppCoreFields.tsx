import React from 'react';
import {
  Briefcase,
  Landmark,
  Beaker,
  FileText,
  Clock,
  MapPin,
  DollarSign,
} from 'lucide-react';
import { ApplicationStage } from '../../../types';
import { STAGES, COUNTRIES } from '../../../utils/constants';
import { JellyRadio } from '../../animations/JellyRadio';

type TrackCategory = 'Industry' | 'Government' | 'Research';

interface AppCoreFieldsProps {
  category: TrackCategory;
  setCategory: (val: TrackCategory) => void;
  company: string;
  setCompany: (val: string) => void;
  role: string;
  setRole: (val: string) => void;
  stage: ApplicationStage;
  setStage: (val: ApplicationStage) => void;
  dateApplied: string;
  setDateApplied: (val: string) => void;
  deadline: string;
  setDeadline: (val: string) => void;
  interviewDate: string;
  setInterviewDate: (val: string) => void;
  country: string;
  setCountry: (val: string) => void;
  city: string;
  setCity: (val: string) => void;
  salary: string;
  setSalary: (val: string) => void;
  currency: string;
  setCurrency: (val: string) => void;
}

/**
 * Core application fields: Target Track, Organization & Role, Stage & Timeline, Location, and Compensation.
 */
export const AppCoreFields: React.FC<AppCoreFieldsProps> = ({
  category,
  setCategory,
  company,
  setCompany,
  role,
  setRole,
  stage,
  setStage,
  dateApplied,
  setDateApplied,
  deadline,
  setDeadline,
  interviewDate,
  setInterviewDate,
  country,
  setCountry,
  city,
  setCity,
  salary,
  setSalary,
  currency,
  setCurrency,
}) => {
  return (
    <>
      {/* 1. Target Category Pills */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-slate-50/60 dark:bg-[#141416] p-3.5 sm:p-4 overflow-hidden">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-2.5">
          <Briefcase size={13} className="text-orange-500" />
          Target Track
        </span>
        <JellyRadio
          items={[
            { value: 'Industry', label: 'Industry', icon: <Briefcase size={14} /> },
            { value: 'Government', label: 'Government', icon: <Landmark size={14} /> },
            { value: 'Research', label: 'Research', icon: <Beaker size={14} /> },
          ]}
          value={category}
          onChange={val => setCategory(val as TrackCategory)}
          size="md"
          gap={8}
          radius={14}
          swell={0.18}
          barge={5}
          shrink={0.05}
          jelly={1}
          bounce={0.25}
          stagger={22}
          stiffness={580}
          className="w-full"
        />
      </div>

      {/* 2. Company & Role */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-slate-50/60 dark:bg-[#141416] p-3.5 sm:p-4 overflow-hidden">
        <div className="flex items-center justify-between mb-3">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400">
            <FileText size={13} className="text-orange-500" />
            Organization &amp; Role
          </span>
          <span className="text-[10px] bg-red-500/10 text-red-500 px-1.5 py-0.5 rounded font-semibold">
            Required
          </span>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="modalCompanyInput">
              Company / Institution <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="modalCompanyInput"
              placeholder="e.g. Google, ISRO, Microsoft, IISc"
              value={company}
              onChange={e => setCompany(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              autoFocus
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="modalRoleInput">
              Role / Designation
            </label>
            <input
              type="text"
              id="modalRoleInput"
              placeholder="e.g. Senior Software Engineer, Data Scientist"
              value={role}
              onChange={e => setRole(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        </div>
      </div>

      {/* 3. Stage & Timeline */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-slate-50/60 dark:bg-[#141416] p-3.5 sm:p-4 overflow-hidden">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-3">
          <Clock size={13} className="text-orange-500" />
          Stage &amp; Timeline
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="modalStageSelect">
              Pipeline Stage
            </label>
            <select
              id="modalStageSelect"
              value={stage}
              onChange={e => setStage(e.target.value as ApplicationStage)}
              className="w-full min-w-0 max-w-full box-border px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              {STAGES.map(s => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="modalDateApplied">
              Date Applied
            </label>
            <input
              type="date"
              id="modalDateApplied"
              value={dateApplied}
              onChange={e => setDateApplied(e.target.value)}
              className="w-full min-w-0 max-w-full box-border px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="modalDeadline">
              Application Deadline <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              type="date"
              id="modalDeadline"
              value={deadline}
              onChange={e => setDeadline(e.target.value)}
              className="w-full min-w-0 max-w-full box-border px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="modalInterviewDate">
              Interview Date <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              type="date"
              id="modalInterviewDate"
              value={interviewDate}
              onChange={e => setInterviewDate(e.target.value)}
              className="w-full min-w-0 max-w-full box-border px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        </div>
      </div>

      {/* 4. Location & Workplace */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-slate-50/60 dark:bg-[#141416] p-3.5 sm:p-4 overflow-hidden">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-3">
          <MapPin size={13} className="text-orange-500" />
          Location &amp; Workplace
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="modalCountrySelect">
              Country
            </label>
            <select
              id="modalCountrySelect"
              value={country}
              onChange={e => setCountry(e.target.value)}
              className="w-full min-w-0 max-w-full box-border px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              {COUNTRIES.map(c => (
                <option key={c.code} value={c.code}>
                  {c.name} {c.code !== 'REMOTE' ? `(${c.code})` : ''}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1" htmlFor="modalCityInput">
              City / Workplace
            </label>
            <input
              type="text"
              id="modalCityInput"
              placeholder="e.g. San Francisco, Bengaluru"
              value={city}
              onChange={e => setCity(e.target.value)}
              className="w-full min-w-0 max-w-full box-border px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        </div>
      </div>

      {/* 5. Compensation */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-slate-50/60 dark:bg-[#141416] p-3.5 sm:p-4 overflow-hidden">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400 mb-3">
          <DollarSign size={13} className="text-orange-500" />
          Compensation
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="sm:col-span-2 min-w-0">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
              Salary / Stipend
            </label>
            <input
              type="text"
              placeholder="e.g. 180,000 or 30 LPA"
              value={salary}
              onChange={e => setSalary(e.target.value)}
              className="w-full min-w-0 max-w-full box-border px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
          <div className="min-w-0">
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">Currency</label>
            <select
              value={currency}
              onChange={e => setCurrency(e.target.value)}
              className="w-full min-w-0 max-w-full box-border px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#18181b] text-slate-900 dark:text-slate-100 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="USD">USD ($)</option>
              <option value="INR">INR (₹)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="CAD">CAD ($)</option>
              <option value="SGD">SGD ($)</option>
            </select>
          </div>
        </div>
      </div>
    </>
  );
};
