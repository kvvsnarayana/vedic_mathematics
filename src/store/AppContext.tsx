import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { translate, type Language, type TranslationParams } from '../i18n';
import {
  computeDailyStreak,
  computeTechniqueBreakdown,
  loadStoredState,
  recordAttemptInState,
  recordSpeedResultInState,
  resetProgressPreserveSettings,
  saveStoredState,
  type AttemptRecord,
  type DailyCompletion,
  type RevisionItem,
  type SpeedBestRecord,
  type StoredState,
  type TechniqueStats,
  type ThemeMode,
} from './storage';

interface AppContextValue {
  state: StoredState;
  language: Language;
  theme: ThemeMode;
  t: (key: string, params?: TranslationParams) => string;
  setLanguage: (lang: Language) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  recordAttempt: (
    attempt: AttemptRecord,
    revisionPayload?: Omit<RevisionItem, 'lastMissedAt' | 'missCount'>
  ) => void;
  recordSpeedResult: (result: SpeedBestRecord) => {
    isNewBest: boolean;
    previousBest: SpeedBestRecord | null;
  };
  recordDailyCompletion: (completion: DailyCompletion) => void;
  resetAllProgress: () => void;
  streak: number;
  techniqueStats: TechniqueStats[];
  overallAccuracy: number;
  avgTimeMs: number;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StoredState>(() => loadStoredState());

  useEffect(() => {
    saveStoredState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.settings.theme === 'dark');
  }, [state.settings.theme]);

  useEffect(() => {
    document.documentElement.lang = state.settings.language;
  }, [state.settings.language]);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, language } }));
  }, []);

  const setTheme = useCallback((theme: ThemeMode) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, theme } }));
  }, []);

  const toggleTheme = useCallback(() => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }, []);

  const recordAttempt = useCallback(
    (attempt: AttemptRecord, revisionPayload?: Omit<RevisionItem, 'lastMissedAt' | 'missCount'>) => {
      setState((prev) => recordAttemptInState(prev, attempt, revisionPayload));
    },
    []
  );

  const recordSpeedResult = useCallback(
    (result: SpeedBestRecord) => {
      let outcome: { isNewBest: boolean; previousBest: SpeedBestRecord | null } = {
        isNewBest: false,
        previousBest: null,
      };
      setState((prev) => {
        const res = recordSpeedResultInState(prev, result);
        outcome = { isNewBest: res.isNewBest, previousBest: res.previousBest };
        return res.nextState;
      });
      return outcome;
    },
    []
  );

  const recordDailyCompletion = useCallback((completion: DailyCompletion) => {
    setState((prev) => ({
      ...prev,
      dailyCompletions: {
        ...prev.dailyCompletions,
        [completion.dateKey]: completion,
      },
    }));
  }, []);

  const resetAllProgress = useCallback(() => {
    setState((prev) => resetProgressPreserveSettings(prev));
  }, []);

  const t = useCallback(
    (key: string, params?: TranslationParams) => translate(state.settings.language, key, params),
    [state.settings.language]
  );

  const streak = useMemo(() => computeDailyStreak(state.attempts), [state.attempts]);
  const techniqueStats = useMemo(() => computeTechniqueBreakdown(state.attempts), [state.attempts]);
  const overallAccuracy = useMemo(() => {
    if (state.attempts.length === 0) return 0;
    const correct = state.attempts.filter((a) => a.isCorrect).length;
    return Math.round((correct / state.attempts.length) * 100);
  }, [state.attempts]);

  const avgTimeMs = useMemo(() => {
    if (state.attempts.length === 0) return 0;
    const sum = state.attempts.reduce((acc, a) => acc + Math.max(0, a.elapsedMs), 0);
    return Math.round(sum / state.attempts.length);
  }, [state.attempts]);

  const value: AppContextValue = useMemo(
    () => ({
      state,
      language: state.settings.language,
      theme: state.settings.theme,
      t,
      setLanguage,
      setTheme,
      toggleTheme,
      recordAttempt,
      recordSpeedResult,
      recordDailyCompletion,
      resetAllProgress,
      streak,
      techniqueStats,
      overallAccuracy,
      avgTimeMs,
    }),
    [
      state,
      t,
      setLanguage,
      setTheme,
      toggleTheme,
      recordAttempt,
      recordSpeedResult,
      recordDailyCompletion,
      resetAllProgress,
      streak,
      techniqueStats,
      overallAccuracy,
      avgTimeMs,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
