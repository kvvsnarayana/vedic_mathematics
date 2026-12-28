import type { DifficultyLevel } from '../math';

export const DIFFICULTY_BASE_POINTS: Record<DifficultyLevel, number> = {
  beginner: 10,
  intermediate: 15,
  advanced: 20,
  expert: 25,
};

export function calculateQuestionScore(options: {
  isCorrect: boolean;
  difficulty: DifficultyLevel;
  usedHint: boolean;
  alreadyScored: boolean;
}): number {
  if (options.alreadyScored || !options.isCorrect) return 0;
  const base = DIFFICULTY_BASE_POINTS[options.difficulty];
  return options.usedHint ? Math.ceil(base / 2) : base;
}

export function formatDurationMs(ms: number): string {
  const safeMs = Math.max(0, ms);
  if (safeMs < 1000) return `${Math.round(safeMs)}ms`;
  const secs = safeMs / 1000;
  return secs < 10 ? `${secs.toFixed(1)}s` : `${Math.round(secs)}s`;
}

export function computeElapsedMs(startedAtPerfMs: number, nowPerfMs: number): number {
  if (!Number.isFinite(startedAtPerfMs) || !Number.isFinite(nowPerfMs)) return 0;
  return Math.max(0, Math.round(nowPerfMs - startedAtPerfMs));
}

export function computeRemainingSeconds(endAtPerfMs: number, nowPerfMs: number): number {
  if (!Number.isFinite(endAtPerfMs) || !Number.isFinite(nowPerfMs)) return 0;
  return Math.max(0, Math.ceil((endAtPerfMs - nowPerfMs) / 1000));
}
