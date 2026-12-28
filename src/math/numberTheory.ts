import { toDigits } from './helpers';
import type {
  ExplanationStep,
  MathResult,
  VisualAlternatingPositions,
  VisualDigitSumRound,
} from './types';
import { RANGES, assertNonNegativeIntegerInRange } from './validation';

function buildDigitSumRounds(n: number): VisualDigitSumRound[] {
  const rounds: VisualDigitSumRound[] = [];
  let current = n;

  while (true) {
    const digits = toDigits(current);
    const sum = digits.reduce((acc, d) => acc + d, 0);
    rounds.push({
      input: String(current),
      digits,
      expression: digits.join(' + '),
      sum,
    });
    if (sum < 10) break;
    current = sum;
  }

  return rounds;
}

/**
 * Digital root (Bījāṅka) via repeated digit summation (equivalent to casting out nines).
 */
export function digitalRoot(nInput: number): MathResult<number> {
  const range = RANGES.number_theory;
  const n = assertNonNegativeIntegerInRange(nInput, 'a', range.minA, range.maxA);

  const rounds = buildDigitSumRounds(n);
  const root = rounds[rounds.length - 1].sum;

  const steps: ExplanationStep[] = rounds.map((round, idx) => ({
    id: `dr-round-${idx}`,
    stepNumber: idx + 1,
    titleKey: idx === 0 ? 'steps.digitalRoot.initial.title' : 'steps.digitalRoot.repeat.title',
    descriptionKey: idx === 0 ? 'steps.digitalRoot.initial.desc' : 'steps.digitalRoot.repeat.desc',
    params: {
      round: idx + 1,
      input: round.input,
      expression: round.expression,
      sum: round.sum,
    },
    equation: `${round.expression} = ${round.sum}`,
    intermediateValue: round.sum,
    visual: {
      kind: 'digit_sum',
      rounds,
      activeRound: idx,
    },
  }));

  steps.push({
    id: 'dr-result',
    stepNumber: steps.length + 1,
    titleKey: 'steps.digitalRoot.result.title',
    descriptionKey: 'steps.digitalRoot.result.desc',
    params: { n, root },
    equation: `DR(${n}) = ${root}`,
    intermediateValue: root,
    visual: {
      kind: 'result',
      expression: `DR(${n})`,
      value: String(root),
    },
  });

  return {
    techniqueId: 'digital_root',
    category: 'number_theory',
    inputs: { a: n },
    result: root,
    formattedResult: String(root),
    steps,
    intermediates: {
      rounds: rounds.map((r) => r.sum),
      roundCount: rounds.length,
    },
    warnings: [],
    supportedRange: range,
    expression: `DR(${n})`,
  };
}

function divisibilityBy3Or9(nInput: number, divisor: 3 | 9): MathResult<boolean> {
  const range = RANGES.number_theory;
  const n = assertNonNegativeIntegerInRange(nInput, 'a', range.minA, range.maxA);

  const rounds = buildDigitSumRounds(n);
  const firstSum = rounds[0].sum;
  const finalRoot = rounds[rounds.length - 1].sum;
  const remainder = finalRoot % divisor;
  const isDivisible = remainder === 0;

  const steps: ExplanationStep[] = [
    {
      id: `div${divisor}-sum`,
      stepNumber: 1,
      titleKey: 'steps.divisibility.digitSum.title',
      descriptionKey: 'steps.divisibility.digitSum.desc',
      params: { n, expression: rounds[0].expression, sum: firstSum, divisor },
      equation: `${rounds[0].expression} = ${firstSum}`,
      intermediateValue: firstSum,
      visual: { kind: 'digit_sum', rounds, activeRound: 0 },
    },
  ];

  if (rounds.length > 1) {
    steps.push({
      id: `div${divisor}-reduce`,
      stepNumber: 2,
      titleKey: 'steps.divisibility.reduce.title',
      descriptionKey: 'steps.divisibility.reduce.desc',
      params: { firstSum, finalRoot },
      equation: `${rounds.map((r) => r.sum).join(' → ')}`,
      intermediateValue: finalRoot,
      visual: { kind: 'digit_sum', rounds, activeRound: rounds.length - 1 },
    });
  }

  steps.push({
    id: `div${divisor}-check`,
    stepNumber: steps.length + 1,
    titleKey: isDivisible ? 'steps.divisibility.yes.title' : 'steps.divisibility.no.title',
    descriptionKey: isDivisible ? 'steps.divisibility.yes.desc' : 'steps.divisibility.no.desc',
    params: { n, divisor, sum: finalRoot, remainder },
    equation: `${finalRoot} mod ${divisor} = ${remainder}`,
    intermediateValue: isDivisible ? 'Yes' : 'No',
    visual: {
      kind: 'result',
      expression: `${n} ÷ ${divisor}`,
      value: isDivisible ? 'Yes' : 'No',
    },
  });

  return {
    techniqueId: divisor === 3 ? 'divisibility_3' : 'divisibility_9',
    category: 'number_theory',
    inputs: { a: n, b: divisor },
    result: isDivisible,
    formattedResult: isDivisible ? 'Divisible' : 'Not divisible',
    steps,
    intermediates: {
      divisor,
      digitSum: firstSum,
      digitalRoot: finalRoot,
      remainder,
      rounds: rounds.map((r) => r.sum),
    },
    warnings: [],
    supportedRange: range,
    expression: `${divisor} | ${n}?`,
  };
}

export function divisibilityBy3(nInput: number): MathResult<boolean> {
  return divisibilityBy3Or9(nInput, 3);
}

export function divisibilityBy9(nInput: number): MathResult<boolean> {
  return divisibilityBy3Or9(nInput, 9);
}

/**
 * Divisibility by 11 using the alternating digit sum (odd positions from right − even positions from right).
 */
export function divisibilityBy11(nInput: number): MathResult<boolean> {
  const range = RANGES.number_theory;
  const n = assertNonNegativeIntegerInRange(nInput, 'a', range.minA, range.maxA);

  const digits = toDigits(n);
  const oddFromRightIndices: number[] = [];
  const evenFromRightIndices: number[] = [];
  const oddDigits: number[] = [];
  const evenDigits: number[] = [];

  for (let i = 0; i < digits.length; i++) {
    const posFromRight = digits.length - i; // 1-based from right
    if (posFromRight % 2 === 1) {
      oddFromRightIndices.push(i);
      oddDigits.push(digits[i]);
    } else {
      evenFromRightIndices.push(i);
      evenDigits.push(digits[i]);
    }
  }

  const oddSum = oddDigits.reduce((acc, d) => acc + d, 0);
  const evenSum = evenDigits.reduce((acc, d) => acc + d, 0);
  const difference = oddSum - evenSum;
  const remainderMod11 = ((difference % 11) + 11) % 11;
  const isDivisible = remainderMod11 === 0;

  const altData: VisualAlternatingPositions = {
    digits,
    oddFromRightIndices,
    evenFromRightIndices,
    oddSum,
    evenSum,
    difference,
    remainderMod11,
  };

  const oddExpr = oddDigits.length ? oddDigits.join(' + ') : '0';
  const evenExpr = evenDigits.length ? evenDigits.join(' + ') : '0';

  const steps: ExplanationStep[] = [
    {
      id: 'div11-group',
      stepNumber: 1,
      titleKey: 'steps.div11.group.title',
      descriptionKey: 'steps.div11.group.desc',
      params: { n, oddExpr, oddSum, evenExpr, evenSum },
      equation: `Odd(R): ${oddExpr} = ${oddSum}  |  Even(R): ${evenExpr} = ${evenSum}`,
      intermediateValue: `${oddSum} vs ${evenSum}`,
      visual: { kind: 'alternating', data: altData },
    },
    {
      id: 'div11-diff',
      stepNumber: 2,
      titleKey: 'steps.div11.diff.title',
      descriptionKey: 'steps.div11.diff.desc',
      params: { oddSum, evenSum, difference },
      equation: `${oddSum} − ${evenSum} = ${difference}`,
      intermediateValue: difference,
      visual: { kind: 'alternating', data: altData },
    },
    {
      id: 'div11-check',
      stepNumber: 3,
      titleKey: isDivisible ? 'steps.divisibility.yes.title' : 'steps.divisibility.no.title',
      descriptionKey: isDivisible ? 'steps.div11.yes.desc' : 'steps.div11.no.desc',
      params: { n, divisor: 11, difference, remainder: remainderMod11 },
      equation: `${difference} mod 11 = ${remainderMod11}`,
      intermediateValue: isDivisible ? 'Yes' : 'No',
      visual: {
        kind: 'result',
        expression: `${n} ÷ 11`,
        value: isDivisible ? 'Yes' : 'No',
      },
    },
  ];

  return {
    techniqueId: 'divisibility_11',
    category: 'number_theory',
    inputs: { a: n, b: 11 },
    result: isDivisible,
    formattedResult: isDivisible ? 'Divisible' : 'Not divisible',
    steps,
    intermediates: {
      divisor: 11,
      oddSum,
      evenSum,
      difference,
      remainder: remainderMod11,
      oddDigits,
      evenDigits,
    },
    warnings: [],
    supportedRange: range,
    expression: `11 | ${n}?`,
  };
}
