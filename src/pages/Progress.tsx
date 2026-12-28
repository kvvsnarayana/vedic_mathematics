import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Flame, History, RotateCcw, Trash2, Trophy } from 'lucide-react';
import { useApp } from '../store/AppContext';
import { formatDurationMs } from '../store/scoring';
import { computeRollingAccuracySeries } from '../store/storage';

export const Progress: React.FC = () => {
  const { t, state, streak, techniqueStats, overallAccuracy, avgTimeMs, resetAllProgress } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [justReset, setJustReset] = useState(false);

  const accuracyChartData = useMemo(
    () =>
      techniqueStats.map((row) => ({
        name: t(`techniques.${row.techniqueId}.short`),
        accuracy: row.accuracy,
        attempts: row.attempts,
      })),
    [techniqueStats, t]
  );

  const trendData = useMemo(
    () => computeRollingAccuracySeries(state.attempts, 5),
    [state.attempts]
  );

  const speedBestRows = Object.values(state.speedBests).sort((a, b) => b.score - a.score);
  const hasAttempts = state.attempts.length > 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5">
            <BarChart3 className="w-7 h-7 text-[#4338CA] dark:text-indigo-400" aria-hidden="true" />
            {t('progress.title')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t('progress.subtitle')}</p>
        </div>

        {(hasAttempts || state.legacyEntries.length > 0 || speedBestRows.length > 0) && (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            data-testid="reset-progress-btn"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-sm font-semibold hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            {t('progress.resetBtn')}
          </button>
        )}
      </header>

      {justReset && (
        <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-sm text-teal-800 dark:text-teal-200">
          {t('progress.resetConfirmed')}
        </div>
      )}

      {state.legacyEntries.length > 0 && (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 p-4 text-sm space-y-1">
          <div className="font-bold text-amber-900 dark:text-amber-200">
            {t('progress.legacyNoticeTitle')}
          </div>
          <p className="text-xs text-amber-800 dark:text-amber-300">
            {t('progress.legacyNoticeDesc', { count: state.legacyEntries.length })}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {state.legacyEntries.map((entry, idx) => (
              <span
                key={idx}
                className="px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-amber-200 dark:border-amber-700 text-xs font-mono tabular-nums"
              >
                #{idx + 1}: {entry.score} pts · {entry.time}s
              </span>
            ))}
          </div>
        </div>
      )}

      {!hasAttempts ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-4">
          <BarChart3 className="w-12 h-12 text-slate-400 mx-auto" aria-hidden="true" />
          <h2 className="text-xl font-bold">{t('progress.emptyTitle')}</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
            {t('progress.emptyDesc')}
          </p>
          <Link
            to="/practice"
            className="inline-flex items-center px-5 py-2.5 rounded-xl bg-[#4338CA] text-white text-sm font-semibold hover:bg-[#3730A3]"
          >
            {t('progress.startFirst')}
          </Link>
        </div>
      ) : (
        <>
          {/* KPI Summary Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('common.attempts')}
              </div>
              <div data-testid="progress-attempts-count" className="text-3xl font-extrabold tabular-nums text-[#4338CA] dark:text-indigo-300 mt-1">
                {state.attempts.length}
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('common.accuracy')}
              </div>
              <div className="text-3xl font-extrabold tabular-nums text-[#0D9488] dark:text-teal-300 mt-1">
                {overallAccuracy}%
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {t('progress.avgTimeOverall')}
              </div>
              <div className="text-3xl font-extrabold tabular-nums mt-1">
                {formatDurationMs(avgTimeMs)}
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-[#F59E0B]" aria-hidden="true" />
                {t('common.streak')}
              </div>
              <div className="text-3xl font-extrabold tabular-nums text-[#F59E0B] mt-1">
                {streak} {streak === 1 ? t('common.day') : t('common.days')}
              </div>
            </div>
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
              <h2 className="font-bold text-base">{t('progress.accuracyByTechnique')}</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={accuracyChartData} margin={{ top: 8, right: 8, left: -16, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.25} />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-18} textAnchor="end" />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="accuracy" name="%" fill="#4338CA" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
              <h2 className="font-bold text-base">{t('progress.recentSessions')}</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 8, right: 12, left: -16, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.25} />
                    <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="accuracy" name="%" stroke="#0D9488" strokeWidth={2.5} dot={{ r: 4 }} isAnimationActive={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Technique Breakdown Table */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3 overflow-x-auto">
            <h2 className="font-bold text-base">{t('progress.techniqueTable')}</h2>
            <table className="w-full text-sm text-left min-w-[480px]">
              <thead className="text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-3">{t('progress.colTechnique')}</th>
                  <th className="py-2 px-3">{t('progress.colAttempts')}</th>
                  <th className="py-2 px-3">{t('progress.colCorrect')}</th>
                  <th className="py-2 px-3">{t('progress.colAccuracy')}</th>
                  <th className="py-2 pl-3">{t('progress.colAvgTime')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                {techniqueStats.map((row) => (
                  <tr key={row.techniqueId}>
                    <td className="py-2.5 pr-3 font-semibold">{t(`techniques.${row.techniqueId}.name`)}</td>
                    <td className="py-2.5 px-3">{row.attempts}</td>
                    <td className="py-2.5 px-3">{row.correct}</td>
                    <td className="py-2.5 px-3 font-bold text-[#0D9488] dark:text-teal-300">{row.accuracy}%</td>
                    <td className="py-2.5 pl-3">{formatDurationMs(row.avgTimeMs)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Speed Test Personal Bests + Revision Queue */}
          <div className="grid lg:grid-cols-2 gap-6">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
              <h2 className="font-bold text-base flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                {t('progress.speedBestsTitle')}
              </h2>
              {speedBestRows.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">{t('progress.noSpeedBests')}</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {speedBestRows.map((b) => (
                    <li
                      key={`${b.mixKey}:${b.difficulty}`}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                    >
                      <span>
                        {t(`speedTest.${b.mixKey}`)} · {t(`difficulties.${b.difficulty}`)}
                      </span>
                      <span className="font-mono font-bold tabular-nums text-[#4338CA] dark:text-indigo-300">
                        {b.score} {t('common.points')} ({b.accuracy}%)
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-[#0D9488]" aria-hidden="true" />
                  {t('progress.revisionListTitle')} ({state.revisionQueue.length})
                </h2>
                {state.revisionQueue.length > 0 && (
                  <Link
                    to="/practice?mode=revision"
                    className="text-xs font-semibold text-[#4338CA] dark:text-indigo-300 hover:underline"
                  >
                    {t('progress.practiceRevision')} →
                  </Link>
                )}
              </div>
              {state.revisionQueue.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">{t('dashboard.revisionEmpty')}</p>
              ) : (
                <ul className="space-y-1.5 text-sm">
                  {state.revisionQueue.slice(0, 8).map((item) => (
                    <li
                      key={item.key}
                      className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                    >
                      <span className="font-mono font-semibold">{item.promptExpression}</span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {t(`techniques.${item.techniqueId}.short`)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Recent Attempts */}
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3 overflow-x-auto">
            <h2 className="font-bold text-base flex items-center gap-2">
              <History className="w-4 h-4 text-slate-500" aria-hidden="true" />
              {t('progress.recentAttempts')}
            </h2>
            <table className="w-full text-sm text-left min-w-[520px]">
              <thead className="text-xs uppercase text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="py-2 pr-3">{t('progress.colQuestion')}</th>
                  <th className="py-2 px-3">{t('progress.colTechnique')}</th>
                  <th className="py-2 px-3">{t('progress.colAnswer')}</th>
                  <th className="py-2 px-3">{t('progress.colResult')}</th>
                  <th className="py-2 pl-3">{t('common.time')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 tabular-nums">
                {[...state.attempts]
                  .reverse()
                  .slice(0, 15)
                  .map((a) => (
                    <tr key={a.id}>
                      <td className="py-2 pr-3 font-mono font-semibold">{a.promptExpression}</td>
                      <td className="py-2 px-3 text-xs">{t(`techniques.${a.techniqueId}.short`)}</td>
                      <td className="py-2 px-3 font-mono">{a.userAnswerLabel}</td>
                      <td className="py-2 px-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            a.isCorrect
                              ? 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-200'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200'
                          }`}
                        >
                          {a.isCorrect ? t('common.correct') : t('common.incorrect')}
                        </span>
                      </td>
                      <td className="py-2 pl-3 text-xs text-slate-500 dark:text-slate-400">
                        {formatDurationMs(a.elapsedMs)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Confirmed Reset Modal */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 max-w-md w-full p-6 shadow-2xl space-y-4">
            <h2 id="reset-modal-title" className="text-lg font-bold">
              {t('progress.resetModalTitle')}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t('progress.resetModalDesc')}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold cursor-pointer"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                data-testid="confirm-reset-btn"
                onClick={() => {
                  resetAllProgress();
                  setConfirmOpen(false);
                  setJustReset(true);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
              >
                {t('common.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
