import { chooseNearestPowerOfTenBase } from './helpers';
import type { Recommendation } from './types';

export type CalculatorOperation = 'multiply' | 'square' | 'digital_root' | 'divisibility';

export interface RecommendationInput {
  operation: CalculatorOperation;
  a: number;
  b?: number;
  divisor?: 3 | 9 | 11;
}

/**
 * Rule-based engine that ranks applicable Vedic techniques and explains why each fits.
 */
export function recommendTechniques(input: RecommendationInput): Recommendation[] {
  const { operation, a, b, divisor } = input;
  const recs: Recommendation[] = [];

  if (operation === 'digital_root') {
    recs.push({
      techniqueId: 'digital_root',
      score: 100,
      reasonKey: 'recommender.digitalRoot',
      reasonParams: { a },
      isOptimal: true,
    });
    return recs;
  }

  if (operation === 'divisibility') {
    if (divisor === 3) {
      recs.push({
        techniqueId: 'divisibility_3',
        score: 100,
        reasonKey: 'recommender.div3',
        reasonParams: { a },
        isOptimal: true,
      });
    } else if (divisor === 9) {
      recs.push({
        techniqueId: 'divisibility_9',
        score: 100,
        reasonKey: 'recommender.div9',
        reasonParams: { a },
        isOptimal: true,
      });
    } else if (divisor === 11) {
      recs.push({
        techniqueId: 'divisibility_11',
        score: 100,
        reasonKey: 'recommender.div11',
        reasonParams: { a },
        isOptimal: true,
      });
    } else {
      recs.push(
        { techniqueId: 'divisibility_3', score: 90, reasonKey: 'recommender.div3', reasonParams: { a }, isOptimal: true },
        { techniqueId: 'divisibility_9', score: 85, reasonKey: 'recommender.div9', reasonParams: { a }, isOptimal: false },
        { techniqueId: 'divisibility_11', score: 80, reasonKey: 'recommender.div11', reasonParams: { a }, isOptimal: false }
      );
    }
    return recs;
  }

  if (operation === 'square') {
    if (a >= 5 && a % 10 === 5) {
      recs.push({
        techniqueId: 'square_ending_5',
        score: 100,
        reasonKey: 'recommender.squareEnding5',
        reasonParams: { a },
        isOptimal: true,
      });
    }
    const base = chooseNearestPowerOfTenBase(a);
    const dev = Math.abs(a - base);
    const nearRatio = dev / base;
    if (nearRatio <= 0.25 && a <= 99_999) {
      recs.push({
        techniqueId: 'near_base_square',
        score: a % 10 === 5 ? 90 : 98,
        reasonKey: 'recommender.nearBaseSquare',
        reasonParams: { a, base, dev },
        isOptimal: recs.length === 0,
      });
    } else if (a <= 99_999) {
      recs.push({
        techniqueId: 'near_base_square',
        score: 65,
        reasonKey: 'recommender.nearBaseSquareFallback',
        reasonParams: { a, base, dev },
        isOptimal: false,
      });
    }
    if (a <= 999_999) {
      recs.push({
        techniqueId: 'urdhva',
        score: recs.some((r) => r.score >= 95) ? 75 : 92,
        reasonKey: 'recommender.urdhvaSquare',
        reasonParams: { a },
        isOptimal: recs.length === 0,
      });
    }
    return finalizeRankings(recs);
  }

  // Multiplication
  if (b === undefined) return recs;

  if (a === b && a >= 5 && a % 10 === 5 && a <= 99_995) {
    recs.push({
      techniqueId: 'square_ending_5',
      score: 100,
      reasonKey: 'recommender.squareEnding5',
      reasonParams: { a },
      isOptimal: true,
    });
  }

  const specialMap: Array<{ k: 5 | 9 | 11 | 25 | 99; id: Recommendation['techniqueId']; key: string; score: number }> = [
    { k: 5, id: 'multiply_5', key: 'recommender.mul5', score: 97 },
    { k: 25, id: 'multiply_25', key: 'recommender.mul25', score: 96 },
    { k: 11, id: 'multiply_11', key: 'recommender.mul11', score: 96 },
    { k: 9, id: 'multiply_9', key: 'recommender.mul9', score: 95 },
    { k: 99, id: 'multiply_99', key: 'recommender.mul99', score: 96 },
  ];

  for (const item of specialMap) {
    if (a === item.k || b === item.k) {
      const other = b === item.k ? a : b;
      if (other <= 99_999_999) {
        recs.push({
          techniqueId: item.id,
          score: item.score,
          reasonKey: item.key,
          reasonParams: { other, multiplier: item.k },
          isOptimal: false,
        });
      }
    }
  }

  if (a <= 99_999 && b <= 99_999) {
    const base = chooseNearestPowerOfTenBase(a, b);
    const devA = Math.abs(a - base);
    const devB = Math.abs(b - base);
    const maxRatio = Math.max(devA, devB) / base;

    if (maxRatio <= 0.15) {
      recs.push({
        techniqueId: 'nikhilam',
        score: 94,
        reasonKey: 'recommender.nikhilamClose',
        reasonParams: { a, b, base, devA, devB },
        isOptimal: false,
      });
    } else if (maxRatio <= 0.25) {
      recs.push({
        techniqueId: 'nikhilam',
        score: 82,
        reasonKey: 'recommender.nikhilamModerate',
        reasonParams: { a, b, base, devA, devB },
        isOptimal: false,
      });
    }
  }

  if (a <= 999_999 && b <= 999_999) {
    const digits = Math.max(String(a).length, String(b).length);
    recs.push({
      techniqueId: 'urdhva',
      score: digits <= 3 ? 86 : 78,
      reasonKey: 'recommender.urdhvaGeneral',
      reasonParams: { a, b, digits },
      isOptimal: false,
    });
  }

  return finalizeRankings(recs);
}

function finalizeRankings(recs: Recommendation[]): Recommendation[] {
  const unique = new Map<string, Recommendation>();
  for (const r of recs) {
    const prev = unique.get(r.techniqueId);
    if (!prev || r.score > prev.score) {
      unique.set(r.techniqueId, { ...r, isOptimal: false });
    }
  }
  const sorted = [...unique.values()].sort((x, y) => y.score - x.score);
  if (sorted.length > 0) {
    sorted[0].isOptimal = true;
  }
  return sorted;
}
