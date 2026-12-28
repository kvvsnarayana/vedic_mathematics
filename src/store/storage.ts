import type { Language } from '../i18n';
import type { DifficultyLevel, TechniqueId } from '../math';
import { getTodayDateKey } from '../math/generator';

export type ThemeMode = 'light' | 'dark';

export type PracticeMode =
  | 'guided'
  | 'unlimited'
  | 'accuracy20'
  | 'daily'
  | 'custom'
  | 'revision'
  | 'speed60';

export interface AttemptRecord {
  id: string;
  questionKey: string;
  techniqueId: TechniqueId;
  difficulty: DifficultyLevel;
  mode: PracticeMode;
  promptExpression: string;
  userAnswerLabel: string;
  expectedLabel: string;
  isCorrect: boolean;
  pointsAwarded: number;
  usedHint: boolean;
  elapsedMs: number;
  timestamp: number;
  dateKey: string;
}

export interface RevisionItem {
  key: string;
  techniqueId: TechniqueId;
  difficulty: DifficultyLevel;
  a: number;
  b?: number;
  base?: number;
  promptExpression: string;
  answerType: 'number' | 'boolean';
  expectedNumber?: number;
  expectedBoolean?: boolean;
  lastMissedAt: number;
  missCount: number;
}

export interface SpeedBestRecord {
  mixKey: string;
  difficulty: DifficultyLevel;
  score: number;
  correctCount: number;
  totalAttempts: number;
  accuracy: number;
  achievedAt: number;
}

export interface DailyCompletion {
  dateKey: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  accuracy: number;
  elapsedMs: number;
  completedAt: number;
}

export interface LegacyLeaderboardEntry {
  score: number;
  time: number;
}

export interface StoredState {
  version: 2;
  settings: {
    language: Language;
    theme: ThemeMode;
  };
  attempts: AttemptRecord[];
  revisionQueue: RevisionItem[];
  speedBests: Record<string, SpeedBestRecord>; // key: `${mixKey}:${difficulty}`
  dailyCompletions: Record<string, DailyCompletion>;
  legacyEntries: LegacyLeaderboardEntry[];
  legacyMigrated: boolean;
}

export const STORAGE_KEY_V2 = 'vedicMathTrainer:v2';
export const LEGACY_STORAGE_KEY = 'vedicLeaderboard';
const MAX_ATTEMPT_HISTORY = 500;

export function createDefaultState(): StoredState {
  return {
    version: 2,
    settings: {
      language: 'en',
      theme: 'light',
    },
    attempts: [],
    revisionQueue: [],
    speedBests: {},
    dailyCompletions: {},
    legacyEntries: [],
    legacyMigrated: false,
  };
}

function getSafeStorage(storage?: Storage): Storage | null {
  if (storage) return storage;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function readLegacyEntries(storage: Storage): LegacyLeaderboardEntry[] {
  try {
    const raw = storage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is { score: number; time: number } =>
          !!item &&
          typeof item === 'object' &&
          typeof (item as { score?: unknown }).score === 'number' &&
          Number.isFinite((item as { score: number }).score) &&
          (item as { score: number }).score >= 0 &&
          typeof (item as { time?: unknown }).time === 'number' &&
          Number.isFinite((item as { time: number }).time) &&
          (item as { time: number }).time >= 0
      )
      .slice(0, 20)
      .map((item) => ({ score: Math.floor(item.score), time: Math.round(item.time * 100) / 100 }));
  } catch {
    return [];
  }
}

function sanitizeStoredState(raw: unknown): StoredState {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<StoredState>;

  const lang: Language = obj.settings?.language === 'te' ? 'te' : 'en';
  const theme: ThemeMode = obj.settings?.theme === 'dark' ? 'dark' : 'light';

  const attempts = Array.isArray(obj.attempts)
    ? obj.attempts
        .filter(
          (a): a is AttemptRecord =>
            !!a &&
            typeof a === 'object' &&
            typeof a.id === 'string' &&
            typeof a.techniqueId === 'string' &&
            typeof a.isCorrect === 'boolean' &&
            typeof a.elapsedMs === 'number' &&
            Number.isFinite(a.elapsedMs)
        )
        .slice(-MAX_ATTEMPT_HISTORY)
    : [];

  const revisionQueue = Array.isArray(obj.revisionQueue)
    ? obj.revisionQueue.filter(
        (r): r is RevisionItem =>
          !!r && typeof r === 'object' && typeof r.key === 'string' && typeof r.a === 'number'
      )
    : [];

  const speedBests =
    obj.speedBests && typeof obj.speedBests === 'object' && !Array.isArray(obj.speedBests)
      ? obj.speedBests
      : {};

  const dailyCompletions =
    obj.dailyCompletions && typeof obj.dailyCompletions === 'object' && !Array.isArray(obj.dailyCompletions)
      ? obj.dailyCompletions
      : {};

  const legacyEntries = Array.isArray(obj.legacyEntries)
    ? obj.legacyEntries.filter(
        (l): l is LegacyLeaderboardEntry =>
          !!l &&
          typeof l === 'object' &&
          typeof l.score === 'number' &&
          Number.isFinite(l.score) &&
          typeof l.time === 'number' &&
          Number.isFinite(l.time)
      )
    : [];

  return {
    version: 2,
    settings: { language: lang, theme },
    attempts,
    revisionQueue,
    speedBests,
    dailyCompletions,
    legacyEntries,
    legacyMigrated: Boolean(obj.legacyMigrated),
  };
}

export function loadStoredState(storageArg?: Storage): StoredState {
  const storage = getSafeStorage(storageArg);
  if (!storage) return createDefaultState();

  let state = createDefaultState();
  try {
    const raw = storage.getItem(STORAGE_KEY_V2);
    if (raw) {
      state = sanitizeStoredState(JSON.parse(raw));
    }
  } catch {
    state = createDefaultState();
  }

  if (!state.legacyMigrated) {
    const legacy = readLegacyEntries(storage);
    if (legacy.length > 0) {
      state = {
        ...state,
        legacyEntries: legacy,
        legacyMigrated: true,
      };
      saveStoredState(state, storage);
    }
  }

  return state;
}

export function saveStoredState(state: StoredState, storageArg?: Storage): void {
  const storage = getSafeStorage(storageArg);
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY_V2, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function recordAttemptInState(
  prev: StoredState,
  attempt: AttemptRecord,
  revisionPayload?: Omit<RevisionItem, 'lastMissedAt' | 'missCount'>
): StoredState {
  // Guard against duplicate recording of the same question attempt ID
  if (prev.attempts.some((a) => a.id === attempt.id)) {
    return prev;
  }

  const nextAttempts = [...prev.attempts, attempt].slice(-MAX_ATTEMPT_HISTORY);
  let nextRevision = [...prev.revisionQueue];

  if (attempt.isCorrect) {
    nextRevision = nextRevision.filter((item) => item.key !== attempt.questionKey);
  } else if (revisionPayload) {
    const existingIdx = nextRevision.findIndex((item) => item.key === revisionPayload.key);
    if (existingIdx >= 0) {
      const existing = nextRevision[existingIdx];
      nextRevision[existingIdx] = {
        ...existing,
        lastMissedAt: attempt.timestamp,
        missCount: existing.missCount + 1,
      };
    } else {
      nextRevision.unshift({
        ...revisionPayload,
        lastMissedAt: attempt.timestamp,
        missCount: 1,
      });
    }
  }

  return {
    ...prev,
    attempts: nextAttempts,
    revisionQueue: nextRevision.slice(0, 100),
  };
}

export function recordSpeedResultInState(
  prev: StoredState,
  result: SpeedBestRecord
): { nextState: StoredState; isNewBest: boolean; previousBest: SpeedBestRecord | null } {
  const key = `${result.mixKey}:${result.difficulty}`;
  const existing = prev.speedBests[key] ?? null;
  const isNewBest =
    !existing ||
    result.score > existing.score ||
    (result.score === existing.score && result.correctCount > existing.correctCount);

  if (!isNewBest) {
    return { nextState: prev, isNewBest: false, previousBest: existing };
  }

  return {
    nextState: {
      ...prev,
      speedBests: {
        ...prev.speedBests,
        [key]: result,
      },
    },
    isNewBest: true,
    previousBest: existing,
  };
}

export function resetProgressPreserveSettings(prev: StoredState): StoredState {
  return {
    ...createDefaultState(),
    settings: { ...prev.settings },
    legacyMigrated: true, // do not immediately re-import old entries after user explicit reset
  };
}

function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return getTodayDateKey(dt);
}

export function computeDailyStreak(attempts: AttemptRecord[], todayKey = getTodayDateKey()): number {
  if (attempts.length === 0) return 0;
  const activeDates = new Set(attempts.map((a) => a.dateKey));

  let cursor = activeDates.has(todayKey) ? todayKey : shiftDateKey(todayKey, -1);
  if (!activeDates.has(cursor)) return 0;

  let streak = 0;
  while (activeDates.has(cursor)) {
    streak += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return streak;
}

export interface TechniqueStats {
  techniqueId: TechniqueId;
  attempts: number;
  correct: number;
  accuracy: number;
  avgTimeMs: number;
}

export function computeTechniqueBreakdown(attempts: AttemptRecord[]): TechniqueStats[] {
  const map = new Map<TechniqueId, { attempts: number; correct: number; totalMs: number }>();

  for (const a of attempts) {
    const row = map.get(a.techniqueId) ?? { attempts: 0, correct: 0, totalMs: 0 };
    row.attempts += 1;
    if (a.isCorrect) row.correct += 1;
    row.totalMs += Math.max(0, a.elapsedMs);
    map.set(a.techniqueId, row);
  }

  return [...map.entries()]
    .map(([techniqueId, row]) => ({
      techniqueId,
      attempts: row.attempts,
      correct: row.correct,
      accuracy: row.attempts === 0 ? 0 : Math.round((row.correct / row.attempts) * 100),
      avgTimeMs: row.attempts === 0 ? 0 : Math.round(row.totalMs / row.attempts),
    }))
    .sort((x, y) => y.attempts - x.attempts);
}

export function computeRollingAccuracySeries(
  attempts: AttemptRecord[],
  bucketSize = 5
): Array<{ label: string; accuracy: number; count: number }> {
  if (attempts.length === 0) return [];
  const recent = attempts.slice(-40);
  const buckets: Array<{ label: string; accuracy: number; count: number }> = [];

  for (let i = 0; i < recent.length; i += bucketSize) {
    const slice = recent.slice(i, i + bucketSize);
    const correct = slice.filter((a) => a.isCorrect).length;
    buckets.push({
      label: `#${i + 1}-${i + slice.length}`,
      accuracy: Math.round((correct / slice.length) * 100),
      count: slice.length,
    });
  }
  return buckets;
}
