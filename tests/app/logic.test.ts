import { describe, expect, it } from 'vitest';
import { en as enDict } from '../../src/i18n/en';
import { te as teDict } from '../../src/i18n/te';
import { collectKeys as getKeys, translate } from '../../src/i18n';
import {
  calculateQuestionScore,
  computeElapsedMs,
  computeRemainingSeconds,
} from '../../src/store/scoring';
import {
  LEGACY_STORAGE_KEY,
  STORAGE_KEY_V2,
  computeDailyStreak,
  computeTechniqueBreakdown,
  createDefaultState,
  loadStoredState,
  recordAttemptInState,
  recordSpeedResultInState,
  resetProgressPreserveSettings,
  saveStoredState,
  type AttemptRecord,
} from '../../src/store/storage';

function makeMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(k) {
      return map.has(k) ? map.get(k)! : null;
    },
    key(i) {
      return [...map.keys()][i] ?? null;
    },
    removeItem(k) {
      map.delete(k);
    },
    setItem(k, v) {
      map.set(k, String(v));
    },
  };
}

function makeAttempt(overrides: Partial<AttemptRecord> = {}): AttemptRecord {
  return {
    id: overrides.id ?? 'att-1',
    questionKey: overrides.questionKey ?? 'nikhilam:97:96',
    techniqueId: overrides.techniqueId ?? 'nikhilam',
    difficulty: overrides.difficulty ?? 'beginner',
    mode: overrides.mode ?? 'unlimited',
    promptExpression: overrides.promptExpression ?? '97 × 96',
    userAnswerLabel: overrides.userAnswerLabel ?? '9312',
    expectedLabel: overrides.expectedLabel ?? '9312',
    isCorrect: overrides.isCorrect ?? true,
    pointsAwarded: overrides.pointsAwarded ?? 10,
    usedHint: overrides.usedHint ?? false,
    elapsedMs: overrides.elapsedMs ?? 4200,
    timestamp: overrides.timestamp ?? Date.now(),
    dateKey: overrides.dateKey ?? '2026-12-27',
  };
}

describe('Scoring & timestamp timer helpers', () => {
  it('awards difficulty points once and halves credit on hint usage', () => {
    expect(calculateQuestionScore({ isCorrect: true, difficulty: 'beginner', usedHint: false, alreadyScored: false })).toBe(10);
    expect(calculateQuestionScore({ isCorrect: true, difficulty: 'intermediate', usedHint: true, alreadyScored: false })).toBe(8);
    expect(calculateQuestionScore({ isCorrect: true, difficulty: 'expert', usedHint: false, alreadyScored: false })).toBe(25);
    expect(calculateQuestionScore({ isCorrect: true, difficulty: 'expert', usedHint: false, alreadyScored: true })).toBe(0);
    expect(calculateQuestionScore({ isCorrect: false, difficulty: 'expert', usedHint: false, alreadyScored: false })).toBe(0);
  });

  it('computes non-negative monotonic elapsed time and countdown remaining seconds', () => {
    expect(computeElapsedMs(1000, 3450)).toBe(2450);
    expect(computeElapsedMs(5000, 3000)).toBe(0);
    expect(computeRemainingSeconds(60000, 1200)).toBe(59);
    expect(computeRemainingSeconds(60000, 65000)).toBe(0);
  });
});

describe('localStorage persistence, recovery & legacy migration', () => {
  it('migrates valid legacy vedicLeaderboard entries safely once', () => {
    const storage = makeMemoryStorage();
    storage.setItem(
      LEGACY_STORAGE_KEY,
      JSON.stringify([
        { score: 30, time: 5 },
        { score: -1, time: 2 },
        { score: 'bad', time: 4 },
        { score: 10, time: 3.456 },
      ])
    );

    const loaded = loadStoredState(storage);
    expect(loaded.legacyMigrated).toBe(true);
    expect(loaded.legacyEntries).toEqual([
      { score: 30, time: 5 },
      { score: 10, time: 3.46 },
    ]);
    // original legacy key stays untouched
    expect(storage.getItem(LEGACY_STORAGE_KEY)).not.toBeNull();
  });

  it('recovers cleanly from corrupt JSON in v2 storage', () => {
    const storage = makeMemoryStorage();
    storage.setItem(STORAGE_KEY_V2, '{not-valid-json');
    const loaded = loadStoredState(storage);
    expect(loaded).toEqual(createDefaultState());
  });

  it('prevents duplicate attempt scoring and tracks revision queue accurately', () => {
    let state = createDefaultState();
    const missed = makeAttempt({ id: 'a1', questionKey: 'urdhva:23:47', techniqueId: 'urdhva', isCorrect: false, pointsAwarded: 0 });
    state = recordAttemptInState(state, missed, {
      key: 'urdhva:23:47',
      techniqueId: 'urdhva',
      difficulty: 'beginner',
      a: 23,
      b: 47,
      promptExpression: '23 × 47',
      answerType: 'number',
      expectedNumber: 1081,
    });
    expect(state.attempts.length).toBe(1);
    expect(state.revisionQueue.length).toBe(1);

    // Duplicate ID ignored
    state = recordAttemptInState(state, missed);
    expect(state.attempts.length).toBe(1);

    // Answering correctly removes from revision queue
    const fixed = makeAttempt({ id: 'a2', questionKey: 'urdhva:23:47', techniqueId: 'urdhva', isCorrect: true, pointsAwarded: 10 });
    state = recordAttemptInState(state, fixed);
    expect(state.attempts.length).toBe(2);
    expect(state.revisionQueue.length).toBe(0);
  });

  it('computes streaks, technique breakdown, speed bests, and reset preserving settings', () => {
    let state = createDefaultState();
    state.settings = { language: 'te', theme: 'dark' };
    state = recordAttemptInState(state, makeAttempt({ id: 'd1', dateKey: '2026-12-25', techniqueId: 'nikhilam', isCorrect: true, elapsedMs: 2000 }));
    state = recordAttemptInState(state, makeAttempt({ id: 'd2', dateKey: '2026-12-26', techniqueId: 'nikhilam', isCorrect: false, elapsedMs: 4000 }));
    state = recordAttemptInState(state, makeAttempt({ id: 'd3', dateKey: '2026-12-27', techniqueId: 'multiply_11', isCorrect: true, elapsedMs: 3000 }));

    expect(computeDailyStreak(state.attempts, '2026-12-27')).toBe(3);
    expect(computeDailyStreak(state.attempts, '2026-12-28')).toBe(3);
    expect(computeDailyStreak(state.attempts, '2026-12-29')).toBe(0);

    const breakdown = computeTechniqueBreakdown(state.attempts);
    const nikh = breakdown.find((r) => r.techniqueId === 'nikhilam');
    expect(nikh?.accuracy).toBe(50);
    expect(nikh?.avgTimeMs).toBe(3000);

    const res1 = recordSpeedResultInState(state, {
      mixKey: 'all',
      difficulty: 'beginner',
      score: 40,
      correctCount: 4,
      totalAttempts: 5,
      accuracy: 80,
      achievedAt: 1000,
    });
    expect(res1.isNewBest).toBe(true);
    const res2 = recordSpeedResultInState(res1.nextState, {
      mixKey: 'all',
      difficulty: 'beginner',
      score: 30,
      correctCount: 3,
      totalAttempts: 4,
      accuracy: 75,
      achievedAt: 2000,
    });
    expect(res2.isNewBest).toBe(false);

    const storage = makeMemoryStorage();
    saveStoredState(res1.nextState, storage);
    expect(loadStoredState(storage).settings.language).toBe('te');

    const cleared = resetProgressPreserveSettings(res1.nextState);
    expect(cleared.attempts).toEqual([]);
    expect(cleared.settings).toEqual({ language: 'te', theme: 'dark' });
    expect(cleared.legacyMigrated).toBe(true);
  });
});

describe('English & Telugu i18n dictionary parity', () => {
  it('has 100% matching translation keys and interpolates parameters', () => {
    const enKeys = getKeys(enDict);
    const teKeys = getKeys(teDict);
    expect(teKeys).toEqual(enKeys);
    expect(enKeys.length).toBeGreaterThan(150);
    expect(translate('en', 'practice.correctFeedback', { points: 15 })).toContain('15');
    expect(translate('te', 'practice.correctFeedback', { points: 15 })).toContain('15');
    expect(translate('te', 'nav.calculator')).not.toBe('Calculator');
  });
});
