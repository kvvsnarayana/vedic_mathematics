import { describe, expect, it } from 'vitest';
import {
  MathValidationError,
  createSeededRng,
  digitalRoot,
  divisibilityBy11,
  divisibilityBy3,
  divisibilityBy9,
  generateDailyChallenge,
  generateQuestion,
  generateSessionQuestions,
  multiplyBy11,
  multiplyBy25,
  multiplyBy5,
  multiplyBy9,
  multiplyBy99,
  nearBaseSquare,
  nikhilamMultiply,
  parseIntegerInput,
  recommendTechniques,
  squareEndingIn5,
  urdhvaMultiply,
} from '../../src/math';

describe('Nikhilam multiplication', () => {
  it('handles both below base (no carry, with zero padding)', () => {
    const res = nikhilamMultiply(97, 96, { base: 100 });
    expect(res.result).toBe(97 * 96);
    expect(res.intermediates.base).toBe(100);
    expect(res.intermediates.aDeviation).toBe(-3);
    expect(res.intermediates.bDeviation).toBe(-4);
    expect(res.intermediates.carryOrBorrow).toBe(0);

    const padded = nikhilamMultiply(99, 98, { base: 100 });
    expect(padded.result).toBe(9702);
    expect(padded.intermediates.rightPadded).toBe('02');
  });

  it('handles both above base and carry overflow', () => {
    const simple = nikhilamMultiply(104, 107, { base: 100 });
    expect(simple.result).toBe(11128);
    expect(simple.intermediates.carryOrBorrow).toBe(0);

    const carryBelow = nikhilamMultiply(88, 87, { base: 100 });
    expect(carryBelow.result).toBe(88 * 87);
    expect(carryBelow.intermediates.carryOrBorrow).toBe(1);

    const carryAbove = nikhilamMultiply(112, 113, { base: 100 });
    expect(carryAbove.result).toBe(112 * 113);
    expect(carryAbove.intermediates.carryOrBorrow).toBe(1);
  });

  it('handles mixed signs requiring single and multi-unit borrow', () => {
    const single = nikhilamMultiply(98, 103, { base: 100 });
    expect(single.result).toBe(98 * 103);
    expect(single.intermediates.carryOrBorrow).toBe(-1);
    expect(single.intermediates.rightFinal).toBe(94);

    const multi = nikhilamMultiply(85, 112, { base: 100 });
    expect(multi.result).toBe(85 * 112);
    expect(multi.intermediates.carryOrBorrow).toBe(-2);
    expect(multi.intermediates.rightFinal).toBe(20);
  });

  it('handles base 10, 1000, 10000 and boundary/zero cases', () => {
    expect(nikhilamMultiply(8, 9, { base: 10 }).result).toBe(72);
    expect(nikhilamMultiply(997, 996, { base: 1000 }).result).toBe(997 * 996);
    expect(nikhilamMultiply(999, 1004, { base: 1000 }).result).toBe(999 * 1004);
    expect(nikhilamMultiply(9995, 9992, { base: 10000 }).result).toBe(9995 * 9992);
    expect(nikhilamMultiply(100, 100, { base: 100 }).result).toBe(10000);
    expect(nikhilamMultiply(0, 99, { base: 100 }).result).toBe(0);
    expect(nikhilamMultiply(0, 105, { base: 100 }).result).toBe(0);
  });

  it('matches standard arithmetic on 300 randomized cases', () => {
    const rng = createSeededRng(42);
    for (let i = 0; i < 300; i++) {
      const a = Math.floor(rng() * 12000);
      const b = Math.floor(rng() * 12000);
      const res = nikhilamMultiply(a, b);
      expect(res.result).toBe(a * b);
      expect(res.steps.length).toBeGreaterThanOrEqual(5);
    }
  });
});

describe('Urdhva Tiryagbhyam multiplication', () => {
  it('computes column carries authentically for 1-, 2-, 3-, and 4-digit numbers', () => {
    expect(urdhvaMultiply(0, 0).result).toBe(0);
    expect(urdhvaMultiply(0, 456).result).toBe(0);
    expect(urdhvaMultiply(7, 8).result).toBe(56);
    expect(urdhvaMultiply(23, 47).result).toBe(1081);
    expect(urdhvaMultiply(99, 99).result).toBe(9801);
    expect(urdhvaMultiply(123, 456).result).toBe(56088);
    expect(urdhvaMultiply(123, 45).result).toBe(5535);
    expect(urdhvaMultiply(999, 999).result).toBe(998001);
    expect(urdhvaMultiply(2345, 6789).result).toBe(2345 * 6789);
  });

  it('exposes exact intermediate cross-column sums and carries', () => {
    const res = urdhvaMultiply(23, 47);
    expect(res.intermediates.columnSums).toEqual([21, 26, 8]);
    expect(res.intermediates.carries).toEqual([2, 2, 1]);
    const crossStep = res.steps.find((s) => s.titleKey === 'steps.urdhva.crosswise.title');
    expect(crossStep?.visual?.kind).toBe('cross_column');
  });

  it('matches standard arithmetic on 500 randomized cases', () => {
    const rng = createSeededRng(1337);
    for (let i = 0; i < 500; i++) {
      const a = Math.floor(rng() * 100000);
      const b = Math.floor(rng() * 100000);
      expect(urdhvaMultiply(a, b).result).toBe(a * b);
    }
  });
});

describe('Squaring techniques', () => {
  it('squares numbers ending in 5 accurately', () => {
    for (const n of [5, 15, 25, 35, 95, 105, 195, 995, 9995]) {
      expect(squareEndingIn5(n).result).toBe(n * n);
    }
  });

  it('rejects numbers not ending in 5', () => {
    expect(() => squareEndingIn5(24)).toThrow(MathValidationError);
    try {
      squareEndingIn5(24);
    } catch (e) {
      expect((e as MathValidationError).code).toBe('MUST_END_IN_5');
    }
  });

  it('squares near-base numbers with carry and padding', () => {
    const cases = [0, 8, 9, 10, 12, 85, 96, 99, 100, 103, 114, 988, 997, 1004, 1015, 9992];
    for (const n of cases) {
      expect(nearBaseSquare(n).result).toBe(n * n);
    }
    expect(nearBaseSquare(88, 100).intermediates.carry).toBe(1);
    expect(nearBaseSquare(97, 100).intermediates.rightPadded).toBe('09');
  });
});

describe('Special multipliers (×5, ×9, ×11, ×25, ×99)', () => {
  const sample = [0, 1, 2, 3, 4, 5, 9, 10, 11, 19, 25, 48, 73, 99, 100, 275, 999, 4321, 98765];

  it('matches oracle across edge cases and randomized inputs', () => {
    for (const n of sample) {
      expect(multiplyBy5(n).result).toBe(n * 5);
      expect(multiplyBy9(n).result).toBe(n * 9);
      expect(multiplyBy11(n).result).toBe(n * 11);
      expect(multiplyBy25(n).result).toBe(n * 25);
      expect(multiplyBy99(n).result).toBe(n * 99);
    }

    const rng = createSeededRng(2026);
    for (let i = 0; i < 200; i++) {
      const n = Math.floor(rng() * 500000);
      expect(multiplyBy5(n).result).toBe(n * 5);
      expect(multiplyBy9(n).result).toBe(n * 9);
      expect(multiplyBy11(n).result).toBe(n * 11);
      expect(multiplyBy25(n).result).toBe(n * 25);
      expect(multiplyBy99(n).result).toBe(n * 99);
    }
  });

  it('records carry propagation for ×11', () => {
    const res = multiplyBy11(99);
    expect(res.result).toBe(1089);
    expect((res.intermediates.carries as number[]).some((c) => c > 0)).toBe(true);
  });
});

describe('Digital roots & divisibility rules', () => {
  it('computes digital root accurately including zero and multiples of 9', () => {
    const cases: Array<[number, number]> = [
      [0, 0],
      [5, 5],
      [9, 9],
      [10, 1],
      [18, 9],
      [9875, 2],
      [123456789, 9],
      [999999999999, 9],
    ];
    for (const [n, expected] of cases) {
      const oracle = n === 0 ? 0 : 1 + ((n - 1) % 9);
      expect(digitalRoot(n).result).toBe(expected);
      expect(expected).toBe(oracle);
    }
  });

  it('verifies divisibility by 3, 9, and 11 against modulo oracle', () => {
    const rng = createSeededRng(777);
    for (let i = 0; i < 300; i++) {
      const n = Math.floor(rng() * 1_000_000_000);
      expect(divisibilityBy3(n).result).toBe(n % 3 === 0);
      expect(divisibilityBy9(n).result).toBe(n % 9 === 0);
      expect(divisibilityBy11(n).result).toBe(n % 11 === 0);
    }
    expect(divisibilityBy11(0).result).toBe(true);
    expect(divisibilityBy11(121).result).toBe(true);
    expect(divisibilityBy11(1001).result).toBe(true);
    expect(divisibilityBy11(13579).result).toBe(13579 % 11 === 0);
    expect(divisibilityBy11(918082).result).toBe(true);
  });
});

describe('Input validation & recommender & generator', () => {
  it('rejects NaN, decimals, negatives, and out-of-range inputs', () => {
    expect(() => urdhvaMultiply(Number.NaN, 10)).toThrow(MathValidationError);
    expect(() => urdhvaMultiply(12.5, 10)).toThrow(MathValidationError);
    expect(() => urdhvaMultiply(-5, 10)).toThrow(MathValidationError);
    expect(() => nikhilamMultiply(100000, 10)).toThrow(MathValidationError);
    expect(() => nikhilamMultiply(95, 95, { base: 50 })).toThrow(MathValidationError);
    expect(parseIntegerInput('').ok).toBe(false);
    expect(parseIntegerInput('12.3').ok).toBe(false);
    expect(parseIntegerInput('abc').ok).toBe(false);
    expect(parseIntegerInput('-1').ok).toBe(false);
    expect(parseIntegerInput('1,234', { min: 0, max: 5000 })).toEqual({ ok: true, value: 1234 });
  });

  it('recommends appropriate Vedic techniques with rationale', () => {
    expect(recommendTechniques({ operation: 'multiply', a: 97, b: 96 })[0].techniqueId).toBe('nikhilam');
    expect(recommendTechniques({ operation: 'multiply', a: 45, b: 45 })[0].techniqueId).toBe('square_ending_5');
    expect(recommendTechniques({ operation: 'multiply', a: 47, b: 11 })[0].techniqueId).toBe('multiply_11');
    expect(recommendTechniques({ operation: 'multiply', a: 36, b: 25 })[0].techniqueId).toBe('multiply_25');
    expect(recommendTechniques({ operation: 'multiply', a: 43, b: 67 })[0].techniqueId).toBe('urdhva');
    expect(recommendTechniques({ operation: 'square', a: 98 })[0].techniqueId).toBe('near_base_square');
    expect(recommendTechniques({ operation: 'square', a: 75 })[0].techniqueId).toBe('square_ending_5');
  });

  it('avoids repeated questions and produces deterministic daily challenges', () => {
    const qs = generateSessionQuestions({
      techniques: ['nikhilam'],
      difficulty: 'beginner',
      count: 15,
      rng: createSeededRng(100),
    });
    const keys = new Set(qs.map((q) => q.key));
    expect(keys.size).toBe(15);

    const d1 = generateDailyChallenge('2026-12-27');
    const d2 = generateDailyChallenge('2026-12-27');
    const d3 = generateDailyChallenge('2026-12-28');
    expect(d1.length).toBe(10);
    expect(d1.map((q) => q.key)).toEqual(d2.map((q) => q.key));
    expect(d1.map((q) => q.key)).not.toEqual(d3.map((q) => q.key));

    const single = generateQuestion({ techniqueId: 'square_ending_5', difficulty: 'advanced', rng: createSeededRng(5) });
    expect(single.a % 10).toBe(5);
    expect(single.expectedNumber).toBe(single.a * single.a);
  });
});
