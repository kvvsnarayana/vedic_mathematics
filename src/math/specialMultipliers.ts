import { columnSubtract, digitsToNumber, divideBy2WithSteps, divideBy4WithSteps, toDigits } from './helpers';
import { MathValidationError, type ExplanationStep, type MathResult } from './types';
import { RANGES, assertNonNegativeIntegerInRange } from './validation';

export function multiplyBy5(nInput: number): MathResult<number> {
  const range = RANGES.special_mult;
  const n = assertNonNegativeIntegerInRange(nInput, 'a', range.minA, range.maxA);

  const { quotient, remainder, halfString } = divideBy2WithSteps(n);
  const result = Number(halfString);

  const steps: ExplanationStep[] = [
    {
      id: 'mul5-rule',
      stepNumber: 1,
      titleKey: 'steps.mul5.halve.title',
      descriptionKey: 'steps.mul5.halve.desc',
      params: { n, quotient, remainder },
      equation: `${n} ÷ 2 = ${quotient} R ${remainder}`,
      intermediateValue: remainder === 0 ? `${quotient}` : `${quotient}.5`,
      visual: {
        kind: 'digits',
        operands: { aIndices: [String(n).length - 1], labelA: String(n), role: 'group' },
        expression: `${n} ÷ 2 = ${quotient} R ${remainder}`,
      },
    },
    {
      id: 'mul5-append',
      stepNumber: 2,
      titleKey: remainder === 0 ? 'steps.mul5.even.title' : 'steps.mul5.odd.title',
      descriptionKey: remainder === 0 ? 'steps.mul5.even.desc' : 'steps.mul5.odd.desc',
      params: { quotient, suffix: remainder === 0 ? '0' : '5', result },
      equation: `${quotient} → ${halfString}`,
      intermediateValue: result,
      visual: {
        kind: 'result',
        expression: `${n} × 5`,
        value: String(result),
      },
    },
  ];

  return {
    techniqueId: 'multiply_5',
    category: 'special_multiplication',
    inputs: { a: n, b: 5 },
    result,
    formattedResult: String(result),
    steps,
    intermediates: { quotient, remainder, suffix: remainder === 0 ? '0' : '5' },
    warnings: n === 0 ? [{ key: 'warnings.zeroOperand' }] : [],
    supportedRange: range,
    expression: `${n} × 5`,
  };
}

export function multiplyBy9(nInput: number): MathResult<number> {
  const range = RANGES.special_mult;
  const n = assertNonNegativeIntegerInRange(nInput, 'a', range.minA, range.maxA);

  const times10 = Number(`${n}0`);
  const subtraction = columnSubtract(times10, n);
  const result = subtraction.value;

  const steps: ExplanationStep[] = [
    {
      id: 'mul9-shift',
      stepNumber: 1,
      titleKey: 'steps.mul9.shift.title',
      descriptionKey: 'steps.mul9.shift.desc',
      params: { n, times10 },
      equation: `${n} × 10 = ${times10}`,
      intermediateValue: times10,
      visual: {
        kind: 'digits',
        operands: { aIndices: [String(times10).length - 1], labelA: String(times10), role: 'base' },
        expression: `${n} × (10 − 1) = ${times10} − ${n}`,
      },
    },
    {
      id: 'mul9-sub',
      stepNumber: 2,
      titleKey: 'steps.mul9.subtract.title',
      descriptionKey: 'steps.mul9.subtract.desc',
      params: { times10, n, result, borrows: subtraction.borrowColumns.length },
      equation: `${times10} − ${n} = ${result}`,
      intermediateValue: result,
      borrow: subtraction.borrowColumns.length > 0 ? subtraction.borrowColumns.length : undefined,
      visual: {
        kind: 'subtraction',
        data: {
          minuend: subtraction.minuend,
          subtrahend: subtraction.subtrahend,
          result: subtraction.result,
          borrowColumns: subtraction.borrowColumns,
        },
      },
    },
  ];

  if (n >= 1 && n <= 9) {
    steps.push({
      id: 'mul9-pattern',
      stepNumber: 3,
      titleKey: 'steps.mul9.pattern.title',
      descriptionKey: 'steps.mul9.pattern.desc',
      params: { n, left: n - 1, right: 10 - n, result },
      equation: `${n - 1} | ${10 - n} = ${result}`,
      intermediateValue: result,
      visual: { kind: 'result', expression: `${n} × 9`, value: String(result) },
    });
  } else {
    steps.push({
      id: 'mul9-result',
      stepNumber: 3,
      titleKey: 'steps.common.result.title',
      descriptionKey: 'steps.common.result.desc',
      params: { expression: `${n} × 9`, result },
      equation: `${n} × 9 = ${result}`,
      intermediateValue: result,
      visual: { kind: 'result', expression: `${n} × 9`, value: String(result) },
    });
  }

  return {
    techniqueId: 'multiply_9',
    category: 'special_multiplication',
    inputs: { a: n, b: 9 },
    result,
    formattedResult: String(result),
    steps,
    intermediates: { times10, borrowColumns: subtraction.borrowColumns },
    warnings: n === 0 ? [{ key: 'warnings.zeroOperand' }] : [],
    supportedRange: range,
    expression: `${n} × 9`,
  };
}

/**
 * Multiplication by 11 via flanking with zeros and summing adjacent digit pairs right-to-left with carry.
 */
export function multiplyBy11(nInput: number): MathResult<number> {
  const range = RANGES.special_mult;
  const n = assertNonNegativeIntegerInRange(nInput, 'a', range.minA, range.maxA);

  const originalDigits = toDigits(n);
  const flanked = [0, ...originalDigits, 0];
  const resultDigitsFromRight: number[] = [];
  const pairSums: number[] = [];
  const carries: number[] = [];
  let carry = 0;

  const steps: ExplanationStep[] = [
    {
      id: 'mul11-flank',
      stepNumber: 1,
      titleKey: 'steps.mul11.flank.title',
      descriptionKey: 'steps.mul11.flank.desc',
      params: { n, flanked: flanked.join('') },
      equation: `${n} → 0${n}0`,
      intermediateValue: `0${n}0`,
      visual: {
        kind: 'digits',
        operands: {
          aIndices: [0, flanked.length - 1],
          labelA: flanked.join(''),
          role: 'group',
        },
        expression: `0 | ${String(n)} | 0`,
      },
    },
  ];

  for (let i = flanked.length - 1; i >= 1; i--) {
    const rightD = flanked[i];
    const leftD = flanked[i - 1];
    const rawSum = leftD + rightD;
    const carryIn = carry;
    const total = rawSum + carryIn;
    const digitOut = total % 10;
    const carryOut = Math.floor(total / 10);

    pairSums.push(rawSum);
    carries.push(carryOut);
    resultDigitsFromRight.push(digitOut);
    carry = carryOut;

    steps.push({
      id: `mul11-pair-${flanked.length - 1 - i}`,
      stepNumber: steps.length + 1,
      titleKey: 'steps.mul11.pair.title',
      descriptionKey: 'steps.mul11.pair.desc',
      params: {
        leftD,
        rightD,
        rawSum,
        carryIn,
        total,
        digitOut,
        carryOut,
      },
      equation:
        carryIn > 0
          ? `${leftD} + ${rightD} + ${carryIn} = ${total} → ${digitOut} (carry ${carryOut})`
          : `${leftD} + ${rightD} = ${total} → ${digitOut} (carry ${carryOut})`,
      intermediateValue: total,
      carry: carryOut > 0 ? carryOut : undefined,
      highlights: {
        aIndices: [i - 1, i],
        labelA: flanked.join(''),
        role: 'cross',
      },
      visual: {
        kind: 'digits',
        operands: { aIndices: [i - 1, i], labelA: flanked.join(''), role: 'cross' },
        expression: `${leftD} + ${rightD}${carryIn > 0 ? ` + ${carryIn}` : ''} = ${total}`,
      },
    });
  }

  while (carry > 0) {
    resultDigitsFromRight.push(carry % 10);
    carry = Math.floor(carry / 10);
  }

  const result = digitsToNumber(resultDigitsFromRight);

  steps.push({
    id: 'mul11-result',
    stepNumber: steps.length + 1,
    titleKey: 'steps.common.result.title',
    descriptionKey: 'steps.common.result.desc',
    params: { expression: `${n} × 11`, result },
    equation: `${n} × 11 = ${result}`,
    intermediateValue: result,
    visual: { kind: 'result', expression: `${n} × 11`, value: String(result) },
  });

  return {
    techniqueId: 'multiply_11',
    category: 'special_multiplication',
    inputs: { a: n, b: 11 },
    result,
    formattedResult: String(result),
    steps,
    intermediates: { flanked: flanked.join(''), pairSums, carries },
    warnings: n === 0 ? [{ key: 'warnings.zeroOperand' }] : [],
    supportedRange: range,
    expression: `${n} × 11`,
  };
}

export function multiplyBy25(nInput: number): MathResult<number> {
  const range = RANGES.special_mult;
  const n = assertNonNegativeIntegerInRange(nInput, 'a', range.minA, range.maxA);

  const { quotient, remainder, suffix } = divideBy4WithSteps(n);
  const combined = quotient === 0 ? suffix.replace(/^0+(?=\d)/, '') || '0' : `${quotient}${suffix}`;
  const result = Number(combined);

  const steps: ExplanationStep[] = [
    {
      id: 'mul25-div4',
      stepNumber: 1,
      titleKey: 'steps.mul25.divide.title',
      descriptionKey: 'steps.mul25.divide.desc',
      params: { n, quotient, remainder },
      equation: `${n} ÷ 4 = ${quotient} R ${remainder}`,
      intermediateValue: `${quotient} R ${remainder}`,
      visual: {
        kind: 'digits',
        operands: { labelA: String(n), role: 'group' },
        expression: `${n} ÷ 4 = ${quotient} R ${remainder}`,
      },
    },
    {
      id: 'mul25-append',
      stepNumber: 2,
      titleKey: 'steps.mul25.append.title',
      descriptionKey: 'steps.mul25.append.desc',
      params: { quotient, remainder, suffix, result },
      equation: `R ${remainder} → append "${suffix}" → ${result}`,
      intermediateValue: result,
      visual: { kind: 'result', expression: `${n} × 25`, value: String(result) },
    },
  ];

  return {
    techniqueId: 'multiply_25',
    category: 'special_multiplication',
    inputs: { a: n, b: 25 },
    result,
    formattedResult: String(result),
    steps,
    intermediates: { quotient, remainder, suffix },
    warnings: n === 0 ? [{ key: 'warnings.zeroOperand' }] : [],
    supportedRange: range,
    expression: `${n} × 25`,
  };
}

export function multiplyBy99(nInput: number): MathResult<number> {
  const range = RANGES.special_mult;
  const n = assertNonNegativeIntegerInRange(nInput, 'a', range.minA, range.maxA);

  const times100 = Number(`${n}00`);
  const subtraction = columnSubtract(times100, n);
  const result = subtraction.value;

  const steps: ExplanationStep[] = [
    {
      id: 'mul99-shift',
      stepNumber: 1,
      titleKey: 'steps.mul99.shift.title',
      descriptionKey: 'steps.mul99.shift.desc',
      params: { n, times100 },
      equation: `${n} × 100 = ${times100}`,
      intermediateValue: times100,
      visual: {
        kind: 'digits',
        operands: {
          aIndices: [String(times100).length - 2, String(times100).length - 1],
          labelA: String(times100),
          role: 'base',
        },
        expression: `${n} × (100 − 1) = ${times100} − ${n}`,
      },
    },
    {
      id: 'mul99-sub',
      stepNumber: 2,
      titleKey: 'steps.mul99.subtract.title',
      descriptionKey: 'steps.mul99.subtract.desc',
      params: { times100, n, result, borrows: subtraction.borrowColumns.length },
      equation: `${times100} − ${n} = ${result}`,
      intermediateValue: result,
      borrow: subtraction.borrowColumns.length > 0 ? subtraction.borrowColumns.length : undefined,
      visual: {
        kind: 'subtraction',
        data: {
          minuend: subtraction.minuend,
          subtrahend: subtraction.subtrahend,
          result: subtraction.result,
          borrowColumns: subtraction.borrowColumns,
        },
      },
    },
  ];

  if (n >= 1 && n <= 99) {
    const left = n - 1;
    const right = String(100 - n).padStart(2, '0');
    steps.push({
      id: 'mul99-complement',
      stepNumber: 3,
      titleKey: 'steps.mul99.complement.title',
      descriptionKey: 'steps.mul99.complement.desc',
      params: { n, left, right, result },
      equation: `${left} | ${right} = ${result}`,
      intermediateValue: result,
      visual: { kind: 'result', expression: `${n} × 99`, value: String(result) },
    });
  } else {
    steps.push({
      id: 'mul99-result',
      stepNumber: 3,
      titleKey: 'steps.common.result.title',
      descriptionKey: 'steps.common.result.desc',
      params: { expression: `${n} × 99`, result },
      equation: `${n} × 99 = ${result}`,
      intermediateValue: result,
      visual: { kind: 'result', expression: `${n} × 99`, value: String(result) },
    });
  }

  return {
    techniqueId: 'multiply_99',
    category: 'special_multiplication',
    inputs: { a: n, b: 99 },
    result,
    formattedResult: String(result),
    steps,
    intermediates: { times100, borrowColumns: subtraction.borrowColumns },
    warnings: n === 0 ? [{ key: 'warnings.zeroOperand' }] : [],
    supportedRange: range,
    expression: `${n} × 99`,
  };
}

export function multiplyBySpecial(nInput: number, multiplier: 5 | 9 | 11 | 25 | 99): MathResult<number> {
  switch (multiplier) {
    case 5:
      return multiplyBy5(nInput);
    case 9:
      return multiplyBy9(nInput);
    case 11:
      return multiplyBy11(nInput);
    case 25:
      return multiplyBy25(nInput);
    case 99:
      return multiplyBy99(nInput);
    default:
      throw new MathValidationError('UNSUPPORTED_MULTIPLIER', `Unsupported special multiplier: ${multiplier}`);
  }
}
