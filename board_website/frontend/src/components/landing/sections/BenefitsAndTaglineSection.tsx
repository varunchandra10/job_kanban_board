import React from 'react';
import { RevealSection } from '../../animations/RevealSection';
import { TaglineReveal } from '../../animations/TaglineReveal';

const PILLARS = [
  {
    num: '01',
    title: 'Clear stage visibility',
    desc: 'See where every role stands at a glance instead of scrolling through stale rows.',
  },
  {
    num: '02',
    title: 'Exact resume version',
    desc: 'Open the exact PDF you submitted directly from Google Drive or your local disk.',
  },
  {
    num: '03',
    title: 'Interview loop memory',
    desc: 'Capture round questions and feedback right away so every next round is sharper.',
  },
  {
    num: '04',
    title: 'Complete data ownership',
    desc: 'Keep files on your own Drive or PC and export SQLite or CSV backups anytime.',
  },
];

export const BenefitsAndTaglineSection: React.FC = () => {
  return (
    <>
      <section id="benefits" className="py-16 sm:py-20">
        <RevealSection className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-[560px]">
            <div className="text-xs font-semibold uppercase tracking-widest text-orange-600 dark:text-orange-400 mb-2">
              Why Tracksey
            </div>
            <h2 className="font-['Outfit',sans-serif] text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-white m-0 text-balance">
              Outperform messy spreadsheets
            </h2>
          </div>
          <p className="text-slate-600 dark:text-zinc-400 text-sm sm:text-base max-w-[380px] m-0 leading-relaxed text-pretty">
            Built to keep every application, resume version, and interview note one click away.
          </p>
        </RevealSection>

        <RevealSection className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {PILLARS.map(item => (
            <div
              key={item.num}
              className="border-t border-slate-200 dark:border-white/10 pt-6 flex flex-col gap-2.5"
            >
              <span className="font-mono text-xs text-orange-600 dark:text-orange-400">
                {item.num}
              </span>
              <h3 className="font-['Outfit',sans-serif] text-lg font-semibold tracking-tight text-slate-900 dark:text-white m-0">
                {item.title}
              </h3>
              <p className="text-slate-600 dark:text-zinc-400 text-sm leading-relaxed m-0">
                {item.desc}
              </p>
            </div>
          ))}
        </RevealSection>
      </section>

      <RevealSection className="py-16 sm:py-20">
        <TaglineReveal text="Consistency turns daily applications, DSA practice, and interview notes into offers." />
      </RevealSection>
    </>
  );
};
