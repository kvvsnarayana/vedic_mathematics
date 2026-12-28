import { computeTechnique } from './metadata';
import type { DifficultyLevel, MathResult, TechniqueId } from './types';

export interface GeneratedQuestion {
  id: string;
  key: string; // canonical deduplication key e.g. "nikhilam:97:96"
  techniqueId: TechniqueId;
  difficulty: DifficultyLevel;
  a: number;
  b?: number;
  base?: number;
  answerType: 'number' | 'boolean';
  expectedNumber?: number;
  expectedBoolean?: boolean;
  promptExpression: string;
  solution: MathResult<number | boolean>;
  createdAt: number;
}

/** Deterministic PRNG (Mulberry32) used for Daily Challenge seeds and tests */
export function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function dateKeyToSeed(dateKey: string): number {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function randInt(min: number, max: number, rng: () => number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function generateOperandsForTechnique(
  techniqueId: TechniqueId,
  difficulty: DifficultyLevel,
  rng: () => number
): { a: number; b?: number; base?: number } {
  switch (techniqueId) {
    case 'nikhilam': {
      if (difficulty === 'beginner') {
        return { a: randInt(91, 99, rng), b: randInt(91, 99, rng), base: 100 };
      }
      if (difficulty === 'intermediate') {
        const mode = rng();
        if (mode < 0.45) return { a: randInt(88, 99, rng), b: randInt(88, 99, rng), base: 100 };
        if (mode < 0.85) return { a: randInt(101, 112, rng), b: randInt(101, 112, rng), base: 100 };
        return { a: randInt(92, 99, rng), b: randInt(101, 108, rng), base: 100 };
      }
      if (difficulty === 'advanced') {
        const mode = rng();
        if (mode < 0.5) return { a: randInt(985, 999, rng), b: randInt(985, 999, rng), base: 1000 };
        if (mode < 0.8) return { a: randInt(1002, 1018, rng), b: randInt(1002, 1018, rng), base: 1000 };
        return { a: randInt(988, 999, rng), b: randInt(1002, 1015, rng), base: 1000 };
      }
      // expert: mix base 100, 1000, and 10000 with borrows & carries
      const basePick = rng();
      if (basePick < 0.4) return { a: randInt(82, 98, rng), b: randInt(103, 118, rng), base: 100 };
      if (basePick < 0.75) return { a: randInt(975, 998, rng), b: randInt(1003, 1024, rng), base: 1000 };
      return { a: randInt(9985, 9999, rng), b: randInt(9985, 9999, rng), base: 10000 };
    }

    case 'urdhva': {
      if (difficulty === 'beginner') {
        return { a: randInt(12, 34, rng), b: randInt(11, 29, rng) };
      }
      if (difficulty === 'intermediate') {
        return { a: randInt(21, 89, rng), b: randInt(21, 89, rng) };
      }
      if (difficulty === 'advanced') {
        return { a: randInt(102, 399, rng), b: randInt(102, 299, rng) };
      }
      return { a: randInt(213, 987, rng), b: randInt(123, 897, rng) };
    }

    case 'square_ending_5': {
      if (difficulty === 'beginner') return { a: randInt(1, 9, rng) * 10 + 5 };
      if (difficulty === 'intermediate') return { a: randInt(5, 19, rng) * 10 + 5 };
      if (difficulty === 'advanced') return { a: randInt(12, 49, rng) * 10 + 5 };
      return { a: randInt(50, 199, rng) * 10 + 5 };
    }

    case 'near_base_square': {
      if (difficulty === 'beginner') {
        return { a: rng() < 0.7 ? randInt(92, 99, rng) : randInt(101, 108, rng), base: 100 };
      }
      if (difficulty === 'intermediate') {
        return { a: rng() < 0.5 ? randInt(85, 99, rng) : randInt(101, 118, rng), base: 100 };
      }
      if (difficulty === 'advanced') {
        return { a: rng() < 0.5 ? randInt(982, 999, rng) : randInt(1001, 1022, rng), base: 1000 };
      }
      return { a: rng() < 0.5 ? randInt(9975, 9999, rng) : randInt(10001, 10025, rng), base: 10000 };
    }

    case 'multiply_5': {
      if (difficulty === 'beginner') return { a: randInt(12, 98, rng) };
      if (difficulty === 'intermediate') return { a: randInt(41, 499, rng) };
      if (difficulty === 'advanced') return { a: randInt(235, 4999, rng) };
      return { a: randInt(1250, 49999, rng) };
    }

    case 'multiply_9': {
      if (difficulty === 'beginner') return { a: randInt(2, 25, rng) };
      if (difficulty === 'intermediate') return { a: randInt(18, 150, rng) };
      if (difficulty === 'advanced') return { a: randInt(125, 1999, rng) };
      return { a: randInt(1200, 19999, rng) };
    }

    case 'multiply_11': {
      if (difficulty === 'beginner') return { a: randInt(12, 54, rng) };
      if (difficulty === 'intermediate') return { a: randInt(26, 99, rng) };
      if (difficulty === 'advanced') return { a: randInt(123, 989, rng) };
      return { a: randInt(1234, 29876, rng) };
    }

    case 'multiply_25': {
      if (difficulty === 'beginner') return { a: randInt(4, 36, rng) };
      if (difficulty === 'intermediate') return { a: randInt(17, 199, rng) };
      if (difficulty === 'advanced') return { a: randInt(85, 1999, rng) };
      return { a: randInt(415, 9999, rng) };
    }

    case 'multiply_99': {
      if (difficulty === 'beginner') return { a: randInt(11, 49, rng) };
      if (difficulty === 'intermediate') return { a: randInt(21, 99, rng) };
      if (difficulty === 'advanced') return { a: randInt(101, 499, rng) };
      return { a: randInt(250, 4999, rng) };
    }

    case 'digital_root': {
      if (difficulty === 'beginner') return { a: randInt(12, 999, rng) };
      if (difficulty === 'intermediate') return { a: randInt(1000, 99999, rng) };
      if (difficulty === 'advanced') return { a: randInt(100_000, 99_999_999, rng) };
      return { a: randInt(100_000_000, 999_999_999, rng) };
    }

    case 'divisibility_3':
    case 'divisibility_9':
    case 'divisibility_11': {
      const divisor = techniqueId === 'divisibility_3' ? 3 : techniqueId === 'divisibility_9' ? 9 : 11;
      const [min, max] =
        difficulty === 'beginner'
          ? [100, 999]
          : difficulty === 'intermediate'
          ? [1000, 99_999]
          : difficulty === 'advanced'
          ? [100_000, 9_999_999]
          : [10_000_000, 999_999_999];
      // Balance roughly 50% divisible / 50% non-divisible
      let n = randInt(min, max, rng);
      const wantDivisible = rng() < 0.5;
      const rem = n % divisor;
      if (wantDivisible && rem !== 0) {
        n += divisor - rem;
      } else if (!wantDivisible && rem === 0) {
        n += randInt(1, divisor - 1, rng);
      }
      if (n > max) n -= divisor;
      return { a: n };
    }
  }
}

let questionCounter = 0;

export function generateQuestion(options: {
  techniqueId: TechniqueId;
  difficulty: DifficultyLevel;
  excludeKeys?: Set<string>;
  rng?: () => number;
  maxAttempts?: number;
}): GeneratedQuestion {
  const { techniqueId, difficulty, excludeKeys, rng = Math.random, maxAttempts = 40 } = options;

  let chosen = generateOperandsForTechnique(techniqueId, difficulty, rng);
  let key = `${techniqueId}:${chosen.a}:${chosen.b ?? ''}`;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (!excludeKeys || !excludeKeys.has(key)) break;
    chosen = generateOperandsForTechnique(techniqueId, difficulty, rng);
    key = `${techniqueId}:${chosen.a}:${chosen.b ?? ''}`;
  }

  const solution = computeTechnique(techniqueId, chosen.a, chosen.b, chosen.base);
  const answerType: 'number' | 'boolean' = typeof solution.result === 'boolean' ? 'boolean' : 'number';
  questionCounter += 1;

  return {
    id: `q-${Date.now()}-${questionCounter}-${Math.floor(rng() * 10000)}`,
    key,
    techniqueId,
    difficulty,
    a: chosen.a,
    b: chosen.b,
    base: chosen.base,
    answerType,
    expectedNumber: typeof solution.result === 'number' ? solution.result : undefined,
    expectedBoolean: typeof solution.result === 'boolean' ? solution.result : undefined,
    promptExpression: solution.expression,
    solution,
    createdAt: Date.now(),
  };
}

export function generateSessionQuestions(options: {
  techniques: TechniqueId[];
  difficulty: DifficultyLevel;
  count: number;
  rng?: () => number;
}): GeneratedQuestion[] {
  const { techniques, difficulty, count, rng = Math.random } = options;
  const pool = techniques.length > 0 ? techniques : (['nikhilam', 'urdhva'] as TechniqueId[]);
  const seen = new Set<string>();
  const questions: GeneratedQuestion[] = [];

  for (let i = 0; i < count; i++) {
    const techniqueId = pool[Math.floor(rng() * pool.length)];
    const q = generateQuestion({ techniqueId, difficulty, excludeKeys: seen, rng });
    seen.add(q.key);
    questions.push(q);
  }

  return questions;
}

export function generateDailyChallenge(dateKey = getTodayDateKey()): GeneratedQuestion[] {
  const rng = createSeededRng(dateKeyToSeed(`vedic-daily-${dateKey}`));
  const allTechniques: TechniqueId[] = [
    'nikhilam',
    'urdhva',
    'square_ending_5',
    'near_base_square',
    'multiply_5',
    'multiply_9',
    'multiply_11',
    'multiply_25',
    'multiply_99',
    'digital_root',
    'divisibility_3',
    'divisibility_9',
    'divisibility_11',
  ];
  const diffs: DifficultyLevel[] = [
    'beginner',
    'beginner',
    'intermediate',
    'intermediate',
    'intermediate',
    'advanced',
    'advanced',
    'advanced',
    'expert',
    'expert',
  ];

  const seen = new Set<string>();
  const questions: GeneratedQuestion[] = [];

  for (let i = 0; i < 10; i++) {
    const pickIdx = Math.floor(rng() * allTechniques.length);
    const techniqueId = allTechniques[pickIdx];
    const q = generateQuestion({
      techniqueId,
      difficulty: diffs[i],
      excludeKeys: seen,
      rng,
    });
    seen.add(q.key);
    questions.push({ ...q, id: `daily-${dateKey}-${i + 1}` });
  }

  return questions;
}
