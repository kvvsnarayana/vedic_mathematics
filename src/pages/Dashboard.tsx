import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Calendar,
  Flame,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  Trophy,
} from 'lucide-react';
import { TECHNIQUE_LIST, getTodayDateKey } from '../math';
import { useApp } from '../store/AppContext';

export const Dashboard: React.FC = () => {
  const { t, state, streak, overallAccuracy } = useApp();
  const todayKey = getTodayDateKey();
  const dailyDone = state.dailyCompletions[todayKey];
  const hasAttempts = state.attempts.length > 0;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Banner */}
      <section className="rounded-3xl bg-gradient-to-br from-[#4338CA] via-indigo-700 to-[#0D9488] text-white p-6 sm:p-10 shadow-lg">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold backdrop-blur">
            <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
            <span>{t('app.subtitle')}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            {t('dashboard.heroTitle')}
          </h1>
          <p className="text-sm sm:text-base text-indigo-100 leading-relaxed">
            {t('dashboard.heroSubtitle')}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/practice"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-[#4338CA] font-semibold text-sm shadow hover:bg-indigo-50 transition-colors"
            >
              {t('dashboard.startPractice')}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/calculator"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm backdrop-blur transition-colors"
            >
              <Calculator className="w-4 h-4" aria-hidden="true" />
              {t('dashboard.openCalculator')}
            </Link>
            <Link
              to="/learn"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm transition-colors"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              {t('dashboard.exploreLearn')}
            </Link>
          </div>
        </div>
      </section>

      {/* Daily Challenge + Revision Cards */}
      <section className="grid md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 text-sm font-bold text-[#4338CA] dark:text-indigo-300">
                <Calendar className="w-4 h-4" aria-hidden="true" />
                {t('dashboard.dailyChallengeTitle')}
              </div>
              <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {todayKey}
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t('dashboard.dailyChallengeDesc', { date: todayKey })}
            </p>
            {dailyDone && (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488] dark:text-teal-300 bg-teal-50 dark:bg-teal-950/50 px-3 py-1 rounded-full">
                <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                {t('dashboard.dailyCompleted', {
                  score: dailyDone.score,
                  accuracy: dailyDone.accuracy,
                })}
              </div>
            )}
          </div>
          <Link
            to="/practice?mode=daily"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#4338CA] text-white text-sm font-semibold hover:bg-[#3730A3] transition-colors"
          >
            {dailyDone ? t('dashboard.resumeDaily') : t('dashboard.startDaily')}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-sm font-bold text-[#F59E0B] dark:text-amber-300">
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              {t('dashboard.revisionQueue')}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {state.revisionQueue.length > 0
                ? t('dashboard.revisionReady', { count: state.revisionQueue.length })
                : t('dashboard.revisionEmpty')}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('dashboard.dailyStreakHint')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/practice?mode=revision"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D9488] text-white text-sm font-semibold hover:bg-teal-700 transition-colors"
            >
              {t('practice.modes.revision')}
            </Link>
            <Link
              to="/speed-test"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <Timer className="w-4 h-4" aria-hidden="true" />
              {t('nav.speedTest')}
            </Link>
          </div>
        </div>
      </section>

      {/* Real Stats Summary (no fabricated values) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">{t('dashboard.statsTitle')}</h2>
          <Link
            to="/progress"
            className="text-sm font-semibold text-[#4338CA] dark:text-indigo-300 hover:underline"
          >
            {t('nav.progress')} →
          </Link>
        </div>

        {!hasAttempts ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 text-center space-y-2">
            <Target className="w-8 h-8 text-slate-400 mx-auto" aria-hidden="true" />
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
              {t('dashboard.emptyStats')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('dashboard.totalAttempts')}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tabular-nums mt-1 text-[#4338CA] dark:text-indigo-300">
                {state.attempts.length}
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('dashboard.overallAccuracy')}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tabular-nums mt-1 text-[#0D9488] dark:text-teal-300">
                {overallAccuracy}%
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                {t('dashboard.currentStreak')}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tabular-nums mt-1 text-[#F59E0B]">
                {streak} {streak === 1 ? t('common.day') : t('common.days')}
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {t('dashboard.revisionQueue')}
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold tabular-nums mt-1">
                {state.revisionQueue.length}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Technique Quick Links */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold">{t('dashboard.quickLinks')}</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TECHNIQUE_LIST.slice(0, 9).map((tech) => (
            <Link
              key={tech.id}
              to={`/practice?technique=${tech.id}`}
              className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:border-[#4338CA]/50 dark:hover:border-indigo-500/50 transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: tech.accentColor }}
                  aria-hidden="true"
                />
                <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide mr-auto">
                  {t(`categories.${tech.category}`)}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#4338CA] group-hover:translate-x-0.5 transition-all" />
              </div>
              <h3 className="font-bold text-sm mt-2">{t(`techniques.${tech.id}.name`)}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                {t(`techniques.${tech.id}.tagline`)}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};
