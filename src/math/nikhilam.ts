import { baseDigitWidth, chooseNearestPowerOfTenBase, formatSigned } from './helpers';
import type { ExplanationStep, MathResult, VisualBaseState } from './types';
import { urdhvaMultiply } from './urdhva';
import { RANGES, assertNonNegativeIntegerInRange, assertValidPowerOfTenBase } from './validation';

export interface NikhilamOptions {
  base?: number;
}

/**
 * Nikhilam Navataścaramaṁ Daśataḥ (Base Multiplication).
 * Supports both operands below base, both above base, and mixed signs (with borrow/carry).
 */
export function nikhilamMultiply(
  aInput: number,
  bInput: number,
  options: NikhilamOptions = {}
): MathResult<number> {
  const range = RANGES.nikhilam;
  const a = assertNonNegativeIntegerInRange(aInput, 'a', range.minA, range.maxA);
  const b = assertNonNegativeIntegerInRange(bInput, 'b', range.minB ?? 0, range.maxB ?? range.maxA);

  const base =
    options.base !== undefined
      ? assertValidPowerOfTenBase(options.base)
      : chooseNearestPowerOfTenBase(a, b);
  const rightWidth = baseDigitWidth(base);

  const aDeviation = a - base;
  const bDeviation = b - base;

  const warnings: MathResult<number>['warnings'] = [];
  if (a === 0 || b === 0) {
    warnings.push({ key: 'warnings.zeroOperand' });
  } else if (Math.abs(aDeviation) > base * 0.35 || Math.abs(bDeviation) > base * 0.35) {
    warnings.push({ key: 'warnings.farFromBase', params: { base } });
  }

  const leftRaw = a + bDeviation; // equals b + aDeviation
  const rightMagnitude = urdhvaMultiply(Math.abs(aDeviation), Math.abs(bDeviation)).result;
  const rightIsNegative = (aDeviation < 0 && bDeviation > 0) || (aDeviation > 0 && bDeviation < 0);
  const rightRaw = rightIsNegative && rightMagnitude !== 0 ? -rightMagnitude : rightMagnitude;

  let carryOrBorrow = 0;
  let leftFinal = leftRaw;
  let rightFinal = rightRaw;

  if (rightRaw >= base) {
    carryOrBorrow = Math.floor(rightRaw / base);
    leftFinal = leftRaw + carryOrBorrow;
    rightFinal = rightRaw % base;
  } else if (rightRaw < 0) {
    const borrowCount = Math.ceil(Math.abs(rightRaw) / base);
    carryOrBorrow = -borrowCount;
    leftFinal = leftRaw - borrowCount;
    rightFinal = rightRaw + borrowCount * base;
  }

  const rightPadded = String(rightFinal).padStart(rightWidth, '0');
  const combinedStr =
    leftFinal === 0 ? rightPadded.replace(/^0+(?=\d)/, '') : `${leftFinal}${rightPadded}`;
  const finalResult = Number(combinedStr);

  const baseState: VisualBaseState = {
    base,
    a,
    b,
    aDeviation,
    bDeviation,
    leftRaw,
    rightRaw,
    carryOrBorrow,
    leftFinal,
    rightFinal,
    rightWidth,
  };

  const steps: ExplanationStep[] = [
    {
      id: 'nikhilam-base',
      stepNumber: 1,
      titleKey: 'steps.nikhilam.base.title',
      descriptionKey: 'steps.nikhilam.base.desc',
      params: { base, digits: rightWidth, a, b },
      equation: `Base = ${base} (${rightWidth} zero${rightWidth === 1 ? '' : 's'})`,
      intermediateValue: base,
      visual: { kind: 'base', data: baseState },
    },
    {
      id: 'nikhilam-deviations',
      stepNumber: 2,
      titleKey: 'steps.nikhilam.deviations.title',
      descriptionKey: 'steps.nikhilam.deviations.desc',
      params: {
        a,
        b,
        base,
        aDev: formatSigned(aDeviation),
        bDev: formatSigned(bDeviation),
      },
      equation: `${a} − ${base} = ${formatSigned(aDeviation)},  ${b} − ${base} = ${formatSigned(bDeviation)}`,
      intermediateValue: `${formatSigned(aDeviation)}, ${formatSigned(bDeviation)}`,
      visual: { kind: 'base', data: baseState },
    },
    {
      id: 'nikhilam-left',
      stepNumber: 3,
      titleKey: 'steps.nikhilam.left.title',
      descriptionKey: 'steps.nikhilam.left.desc',
      params: {
        a,
        b,
        aDev: formatSigned(aDeviation),
        bDev: formatSigned(bDeviation),
        leftRaw,
      },
      equation: `${a} + (${formatSigned(bDeviation)}) = ${leftRaw}`,
      intermediateValue: leftRaw,
      visual: { kind: 'base', data: baseState },
    },
    {
      id: 'nikhilam-right',
      stepNumber: 4,
      titleKey: 'steps.nikhilam.right.title',
      descriptionKey: 'steps.nikhilam.right.desc',
      params: {
        aDev: formatSigned(aDeviation),
        bDev: formatSigned(bDeviation),
        rightRaw,
        rightWidth,
      },
      equation: `(${formatSigned(aDeviation)}) × (${formatSigned(bDeviation)}) = ${rightRaw}`,
      intermediateValue: rightRaw,
      visual: { kind: 'base', data: baseState },
    },
  ];

  if (carryOrBorrow > 0) {
    steps.push({
      id: 'nikhilam-carry',
      stepNumber: steps.length + 1,
      titleKey: 'steps.nikhilam.carry.title',
      descriptionKey: 'steps.nikhilam.carry.desc',
      params: {
        rightRaw,
        base,
        carry: carryOrBorrow,
        leftRaw,
        leftFinal,
        rightPadded,
        rightWidth,
      },
      equation: `${leftRaw} | ${rightRaw} → ${leftFinal} | ${rightPadded}`,
      intermediateValue: `${leftFinal} | ${rightPadded}`,
      carry: carryOrBorrow,
      visual: {
        kind: 'carry_borrow',
        label: 'Carry to left part',
        before: `${leftRaw} | ${rightRaw}`,
        after: `${leftFinal} | ${rightPadded}`,
        delta: carryOrBorrow,
        mode: 'carry',
      },
    });
  } else if (carryOrBorrow < 0) {
    const borrowAmt = Math.abs(carryOrBorrow);
    steps.push({
      id: 'nikhilam-borrow',
      stepNumber: steps.length + 1,
      titleKey: 'steps.nikhilam.borrow.title',
      descriptionKey: 'steps.nikhilam.borrow.desc',
      params: {
        rightRaw,
        base,
        borrow: borrowAmt,
        borrowValue: borrowAmt * base,
        leftRaw,
        leftFinal,
        rightPadded,
        rightWidth,
      },
      equation: `${leftRaw} | ${rightRaw} → (${leftRaw} − ${borrowAmt}) | (${borrowAmt * base} ${rightRaw}) = ${leftFinal} | ${rightPadded}`,
      intermediateValue: `${leftFinal} | ${rightPadded}`,
      borrow: borrowAmt,
      visual: {
        kind: 'carry_borrow',
        label: 'Borrow from left part',
        before: `${leftRaw} | ${rightRaw}`,
        after: `${leftFinal} | ${rightPadded}`,
        delta: borrowAmt,
        mode: 'borrow',
      },
    });
  } else {
    steps.push({
      id: 'nikhilam-pad',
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
    id: 'nikhilam-result',
    stepNumber: steps.length + 1,
    titleKey: 'steps.common.result.title',
    descriptionKey: 'steps.common.result.desc',
    params: { expression: `${a} × ${b}`, result: finalResult },
    equation: `${a} × ${b} = ${finalResult}`,
    intermediateValue: finalResult,
    visual: {
      kind: 'result',
      expression: `${a} × ${b}`,
      value: String(finalResult),
    },
  });

  return {
    techniqueId: 'nikhilam',
    category: 'multiplication',
    inputs: { a, b, base },
    result: finalResult,
    formattedResult: String(finalResult),
    steps,
    intermediates: {
      base,
      rightWidth,
      aDeviation,
      bDeviation,
      leftRaw,
      rightRaw,
      carryOrBorrow,
      leftFinal,
      rightFinal,
      rightPadded,
    },
    warnings,
    supportedRange: range,
    expression: `${a} × ${b}`,
  };
}
