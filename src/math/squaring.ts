import { baseDigitWidth, chooseNearestPowerOfTenBase, formatSigned } from './helpers';
import {
  MathValidationError,
  type ExplanationStep,
  type MathResult,
  type VisualBaseState,
} from './types';
import { urdhvaMultiply } from './urdhva';
import { RANGES, assertNonNegativeIntegerInRange, assertValidPowerOfTenBase } from './validation';

/**
 * Ekādhikena Pūrvena — Square of a number ending in 5.
 * For n = 10p + 5, n² = 100 · p · (p + 1) + 25.
 */
export function squareEndingIn5(nInput: number): MathResult<number> {
  const range = RANGES.square_ending_5;
  const n = assertNonNegativeIntegerInRange(nInput, 'a', range.minA, range.maxA);

  if (n % 10 !== 5) {
    throw new MathValidationError(
      'MUST_END_IN_5',
      `Number ${n} does not end in 5.`,
      { value: n }
    );
  }

  const nStr = String(n);
  const prefix = (n - 5) / 10;
  const nextPrefix = prefix + 1;
  const leftPart = prefix === 0 ? 0 : urdhvaMultiply(prefix, nextPrefix).result;
  const combined = leftPart === 0 ? '25' : `${leftPart}25`;
  const finalResult = Number(combined);

  const prefixIndices = Array.from({ length: Math.max(0, nStr.length - 1) }, (_, i) => i);

  const steps: ExplanationStep[] = [
    {
      id: 'sq5-split',
      stepNumber: 1,
      titleKey: 'steps.square5.split.title',
      descriptionKey: 'steps.square5.split.desc',
      params: { n, prefix },
      equation: `${n} = [${prefix}] | 5`,
      intermediateValue: prefix,
      highlights: {
        aIndices: prefixIndices,
        labelA: nStr,
        role: 'group',
      },
      visual: {
        kind: 'digits',
        operands: { aIndices: prefixIndices, labelA: nStr, role: 'group' },
        expression: `${prefix} | 5`,
      },
    },
    {
      id: 'sq5-left',
      stepNumber: 2,
      titleKey: 'steps.square5.left.title',
      descriptionKey: 'steps.square5.left.desc',
      params: { prefix, nextPrefix, leftPart },
      equation: `${prefix} × ${nextPrefix} = ${leftPart}`,
      intermediateValue: leftPart,
      visual: {
        kind: 'digits',
        operands: { aIndices: [nStr.length - 1], labelA: nStr, role: 'vertical' },
        expression: `${prefix} × (${prefix} + 1) = ${leftPart}`,
      },
    },
    {
      id: 'sq5-append',
      stepNumber: 3,
      titleKey: 'steps.square5.append.title',
      descriptionKey: 'steps.square5.append.desc',
      params: { leftPart, result: finalResult },
      equation: `${leftPart} | 25 = ${finalResult}`,
      intermediateValue: finalResult,
      visual: {
        kind: 'result',
        expression: `${n}²`,
        value: String(finalResult),
      },
    },
  ];

  return {
    techniqueId: 'square_ending_5',
    category: 'squaring',
    inputs: { a: n },
    result: finalResult,
    formattedResult: String(finalResult),
    steps,
    intermediates: { prefix, nextPrefix, leftPart, rightPart: '25' },
    warnings: [],
    supportedRange: range,
    expression: `${n}²`,
  };
}

/**
 * Yāvadūnam Tāvadūnīkṛtya — Near-base squaring.
 * For n = B + d, n² = B · (n + d) + d².
 */
export function nearBaseSquare(nInput: number, explicitBase?: number): MathResult<number> {
  const range = RANGES.near_base_square;
  const n = assertNonNegativeIntegerInRange(nInput, 'a', range.minA, range.maxA);

  const base =
    explicitBase !== undefined
      ? assertValidPowerOfTenBase(explicitBase)
      : chooseNearestPowerOfTenBase(n);
  const rightWidth = baseDigitWidth(base);
  const deviation = n - base;

  const warnings: MathResult<number>['warnings'] = [];
  if (n === 0) {
    warnings.push({ key: 'warnings.zeroOperand' });
  } else if (Math.abs(deviation) > base * 0.35) {
    warnings.push({ key: 'warnings.farFromBase', params: { base } });
  }

  const leftRaw = n + deviation;
  const rightRaw = urdhvaMultiply(Math.abs(deviation), Math.abs(deviation)).result;

  let carry = 0;
  let leftFinal = leftRaw;
  let rightFinal = rightRaw;

  if (rightRaw >= base) {
    carry = Math.floor(rightRaw / base);
    leftFinal = leftRaw + carry;
    rightFinal = rightRaw % base;
  }

  const rightPadded = String(rightFinal).padStart(rightWidth, '0');
  const combined = leftFinal === 0 ? rightPadded.replace(/^0+(?=\d)/, '') : `${leftFinal}${rightPadded}`;
  const finalResult = Number(combined);

  const baseState: VisualBaseState = {
    base,
    a: n,
    b: n,
    aDeviation: deviation,
    bDeviation: deviation,
    leftRaw,
    rightRaw,
    carryOrBorrow: carry,
    leftFinal,
    rightFinal,
    rightWidth,
  };

  const steps: ExplanationStep[] = [
    {
      id: 'nbs-base',
      stepNumber: 1,
      titleKey: 'steps.nearBaseSquare.base.title',
      descriptionKey: 'steps.nearBaseSquare.base.desc',
      params: { n, base, deviation: formatSigned(deviation), rightWidth },
      equation: `Base = ${base}, d = ${n} − ${base} = ${formatSigned(deviation)}`,
      intermediateValue: formatSigned(deviation),
      visual: { kind: 'base', data: baseState },
    },
    {
      id: 'nbs-left',
      stepNumber: 2,
      titleKey: 'steps.nearBaseSquare.left.title',
      descriptionKey: 'steps.nearBaseSquare.left.desc',
      params: { n, deviation: formatSigned(deviation), leftRaw },
      equation: `${n} + (${formatSigned(deviation)}) = ${leftRaw}`,
      intermediateValue: leftRaw,
      visual: { kind: 'base', data: baseState },
    },
    {
      id: 'nbs-right',
      stepNumber: 3,
      titleKey: 'steps.nearBaseSquare.right.title',
      descriptionKey: 'steps.nearBaseSquare.right.desc',
      params: { deviation: formatSigned(deviation), rightRaw, rightWidth },
      equation: `(${formatSigned(deviation)})² = ${rightRaw}`,
      intermediateValue: rightRaw,
      visual: { kind: 'base', data: baseState },
    },
  ];

  if (carry > 0) {
    steps.push({
      id: 'nbs-carry',
      stepNumber: steps.length + 1,
      titleKey: 'steps.nearBaseSquare.carry.title',
      descriptionKey: 'steps.nearBaseSquare.carry.desc',
      params: { leftRaw, rightRaw, base, carry, leftFinal, rightPadded, rightWidth },
      equation: `${leftRaw} | ${rightRaw} → ${leftFinal} | ${rightPadded}`,
      intermediateValue: `${leftFinal} | ${rightPadded}`,
      carry,
      visual: {
        kind: 'carry_borrow',
        label: 'Carry to left part',
        before: `${leftRaw} | ${rightRaw}`,
        after: `${leftFinal} | ${rightPadded}`,
        delta: carry,
        mode: 'carry',
      },
    });
  } else {
    steps.push({
      id: 'nbs-pad',
      stepNumber: steps.length + 1,
      titleKey: 'steps.nikhilam.pad.title',
      descriptionKey: 'steps.nikhilam.pad.desc',
      params: { rightRaw, rightPadded, rightWidth, leftFinal },
      equation: `${leftFinal} | ${rightPadded}`,
      intermediateValue: `${leftFinal} | ${rightPadded}`,
      visual: { kind: 'base', data: baseState },
    });
  }

  steps.push({
    id: 'nbs-result',
    stepNumber: steps.length + 1,
    titleKey: 'steps.common.result.title',
    descriptionKey: 'steps.common.result.desc',
    params: { expression: `${n}²`, result: finalResult },
    equation: `${n}² = ${finalResult}`,
    intermediateValue: finalResult,
    visual: { kind: 'result', expression: `${n}²`, value: String(finalResult) },
  });

  return {
    techniqueId: 'near_base_square',
    category: 'squaring',
    inputs: { a: n, base },
    result: finalResult,
    formattedResult: String(finalResult),
    steps,
    intermediates: { base, deviation, leftRaw, rightRaw, carry, leftFinal, rightFinal, rightPadded },
    warnings,
    supportedRange: range,
    expression: `${n}²`,
  };
}
