import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, BookOpen, Calculator, CheckCircle2, Dumbbell, Info } from 'lucide-react';
import { LEARN_ENTRIES } from '../data/learnContent';
import { TECHNIQUES_BY_ID, type TechniqueCategory } from '../math';
import { useApp } from '../store/AppContext';

const CATEGORIES: Array<'all' | TechniqueCategory> = [
  'all',
  'multiplication',
  'squaring',
  'special_multiplication',
  'number_theory',
];

export const Learn: React.FC = () => {
  const { t, language } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'all' | TechniqueCategory>('all');

  const filtered = LEARN_ENTRIES.filter((entry) => {
    if (selectedCategory === 'all') return true;
    return TECHNIQUES_BY_ID[entry.techniqueId].category === selectedCategory;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5">
          <BookOpen className="w-7 h-7 text-[#4338CA] dark:text-indigo-400" aria-hidden="true" />
          {t('learn.title')}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">{t('learn.subtitle')}</p>
      </header>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label={t('learn.title')}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#4338CA] text-white shadow-sm'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {cat === 'all' ? t('learn.filterAll') : t(`categories.${cat}`)}
          </button>
        ))}
      </div>

      {/* Technique Cards */}
      <div className="grid gap-6">
        {filtered.map((entry) => {
          const meta = TECHNIQUES_BY_ID[entry.techniqueId];
          const calcQuery = new URLSearchParams({
            technique: entry.techniqueId,
            a: String(entry.exampleInput.a),
            ...(entry.exampleInput.b !== undefined ? { b: String(entry.exampleInput.b) } : {}),
            ...(entry.exampleInput.base !== undefined ? { base: String(entry.exampleInput.base) } : {}),
          }).toString();

          return (
            <article
              key={entry.techniqueId}
              id={entry.techniqueId}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: meta.accentColor }}
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      {t(`categories.${meta.category}`)}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold">{t(`techniques.${entry.techniqueId}.name`)}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {t('learn.sanskritName')}: <span className="italic">{meta.sanskritName}</span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 shrink-0">
                  <Link
                    to={`/calculator?${calcQuery}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <Calculator className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                    {t('common.tryInCalculator')}
                  </Link>
                  <Link
                    to={`/practice?technique=${entry.techniqueId}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4338CA] text-white text-xs sm:text-sm font-semibold hover:bg-[#3730A3] transition-colors"
                  >
                    <Dumbbell className="w-4 h-4" aria-hidden="true" />
                    {t('common.practiceThis')}
                  </Link>
                </div>
              </div>

              {/* Formula banner */}
              <div className="px-4 py-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-800/70 font-mono text-sm sm:text-base font-bold text-[#4338CA] dark:text-indigo-200 overflow-x-auto">
                {entry.formula}
              </div>

              {/* Details Grid */}
              <div className="grid md:grid-cols-2 gap-4 text-sm leading-relaxed">
                <div className="space-y-1.5">
                  <h3 className="font-bold text-slate-800 dark:text-slate-100">
                    {t('learn.ruleHeading')}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-300">{entry.rule[language]}</p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                    {t('learn.whenToUse')}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-300">{entry.whenToUse[language]}</p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-indigo-500" aria-hidden="true" />
                    {t('learn.limitations')}
                  </h3>
                  <p className="text-slate-600 dark:text-slate-300">{entry.limitations[language]}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <strong>{t('learn.supportedRange')}:</strong> {t(meta.supportedRange.descriptionKey)}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                    {t('learn.commonMistakes')}
                  </h3>
                  <ul className="list-disc pl-5 space-y-1 text-slate-600 dark:text-slate-300">
                    {entry.mistakes[language].map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Worked Example */}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {t('learn.workedExample')}:{' '}
                    <span className="font-mono text-[#0D9488] dark:text-teal-300">
                      {entry.exampleLabel}
                    </span>
                  </h3>
                </div>
                <ol className="list-decimal pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                  {entry.exampleWalkthrough[language].map((line, idx) => (
                    <li key={idx}>{line}</li>
                  ))}
                </ol>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
