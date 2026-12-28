import { digitsToNumber } from './helpers';
import type { ExplanationStep, MathResult, VisualColumnState, VisualCrossPair } from './types';
import { RANGES, assertNonNegativeIntegerInRange } from './validation';

/**
 * Computes a × b using the authentic Ūrdhva Tiryagbhyām (vertically and crosswise)
 * column-convolution algorithm with explicit right-to-left carry propagation.
 * Standard JS multiplication (`a * b`) is never used as the result computation.
 */
export function urdhvaMultiply(aInput: number, bInput: number): MathResult<number> {
  const range = RANGES.urdhva;
  const a = assertNonNegativeIntegerInRange(aInput, 'a', range.minA, range.maxA);
  const b = assertNonNegativeIntegerInRange(bInput, 'b', range.minB ?? 0, range.maxB ?? range.maxA);

  const aRawStr = String(a);
  const bRawStr = String(b);
  const width = Math.max(aRawStr.length, bRawStr.length);
  const aPadded = aRawStr.padStart(width, '0');
  const bPadded = bRawStr.padStart(width, '0');

  const aFromRight = aPadded.split('').map(Number).reverse();
  const bFromRight = bPadded.split('').map(Number).reverse();

  const totalColumns = width * 2 - 1;
  const warnings: MathResult<number>['warnings'] = [];
  if (a === 0 || b === 0) {
    warnings.push({ key: 'warnings.zeroOperand' });
  } else if (width >= 4) {
    warnings.push({ key: 'warnings.largeUrdhva', params: { digits: width } });
  }

  const steps: ExplanationStep[] = [
    {
      id: 'urdhva-align',
      stepNumber: 1,
      titleKey: 'steps.urdhva.align.title',
      descriptionKey: 'steps.urdhva.align.desc',
      params: { a: aPadded, b: bPadded, width, columns: totalColumns },
      equation: `${aPadded} × ${bPadded}`,
      intermediateValue: `${width}-digit alignment`,
      highlights: {
        aIndices: Array.from({ length: width }, (_, i) => i),
        bIndices: Array.from({ length: width }, (_, i) => i),
        role: 'vertical',
      },
      visual: {
        kind: 'digits',
        operands: {
          aIndices: Array.from({ length: width }, (_, i) => i),
          bIndices: Array.from({ length: width }, (_, i) => i),
          labelA: aPadded,
          labelB: bPadded,
          role: 'vertical',
        },
        expression: `${aPadded} × ${bPadded}`,
      },
    },
  ];

  const resultDigitsFromRight: number[] = [];
  const columnSums: number[] = [];
  const carries: number[] = [];
  let carry = 0;

  for (let col = 0; col < totalColumns; col++) {
    const pairs: VisualCrossPair[] = [];
    const aIndices: number[] = [];
    const bIndices: number[] = [];
    let rawSum = 0;

    // Order pairs left-to-right across the cross pattern for readable teaching output
    for (let i = 0; i <= col; i++) {
      const j = col - i;
      if (i < width && j < width) {
        const aDigit = aFromRight[i];
        const bDigit = bFromRight[j];
        const product = aDigit * bDigit; // single-digit table lookup (0..9 × 0..9)
        pairs.push({ aIndexFromRight: i, bIndexFromRight: j, aDigit, bDigit, product });
        aIndices.push(width - 1 - i);
        bIndices.push(width - 1 - j);
        rawSum += product;
      }
    }

    const carryIn = carry;
    const totalWithCarry = rawSum + carryIn;
    const digitOut = totalWithCarry % 10;
    const carryOut = Math.floor(totalWithCarry / 10);

    columnSums.push(rawSum);
    carries.push(carryOut);
    resultDigitsFromRight.push(digitOut);
    carry = carryOut;

    const pairExpr = pairs.map((p) => `${p.aDigit}×${p.bDigit}`).join(' + ');
    const equation =
      carryIn > 0
        ? `(${pairExpr}) + ${carryIn} = ${totalWithCarry} → ${digitOut} (carry ${carryOut})`
        : `${pairExpr} = ${totalWithCarry} → ${digitOut} (carry ${carryOut})`;

    const isVertical = pairs.length === 1;
    const columnState: VisualColumnState = {
      columnIndex: col,
      pairs,
      carryIn,
      rawSum,
      totalWithCarry,
      digitOut,
      carryOut,
    };

    steps.push({
      id: `urdhva-col-${col}`,
      stepNumber: steps.length + 1,
      titleKey: isVertical ? 'steps.urdhva.vertical.title' : 'steps.urdhva.crosswise.title',
      descriptionKey: isVertical ? 'steps.urdhva.vertical.desc' : 'steps.urdhva.crosswise.desc',
      params: {
        column: col + 1,
        pairExpr,
        rawSum,
        carryIn,
        totalWithCarry,
        digitOut,
        carryOut,
      },
      equation,
      intermediateValue: totalWithCarry,
      carry: carryOut > 0 ? carryOut : undefined,
      highlights: {
        aIndices: [...new Set(aIndices)].sort((x, y) => x - y),
        bIndices: [...new Set(bIndices)].sort((x, y) => x - y),
        labelA: aPadded,
        labelB: bPadded,
        role: isVertical ? 'vertical' : 'cross',
      },
      visual: {
        kind: 'cross_column',
        aPadded,
        bPadded,
        column: columnState,
        partialDigitsFromRight: [...resultDigitsFromRight],
      },
    });
  }

  while (carry > 0) {
    const flushDigit = carry % 10;
    const prevCarry = carry;
    carry = Math.floor(carry / 10);
    resultDigitsFromRight.push(flushDigit);

    steps.push({
      id: `urdhva-flush-${resultDigitsFromRight.length}`,
      stepNumber: steps.length + 1,
      titleKey: 'steps.urdhva.flushCarry.title',
      descriptionKey: 'steps.urdhva.flushCarry.desc',
      params: { prevCarry, digitOut: flushDigit, carryOut: carry },
      equation: `carry ${prevCarry} → write ${flushDigit}`,
      intermediateValue: flushDigit,
      carry: carry > 0 ? carry : undefined,
      visual: {
        kind: 'carry_borrow',
        label: 'Remaining carry',
        before: String(prevCarry),
        after: String(flushDigit),
        delta: prevCarry,
        mode: 'carry',
      },
    });
  }

  const finalResult = digitsToNumber(resultDigitsFromRight);

  steps.push({
    id: 'urdhva-result',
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
    techniqueId: 'urdhva',
    category: 'multiplication',
    inputs: { a, b },
    result: finalResult,
    formattedResult: String(finalResult),
    steps,
    intermediates: {
      aPadded,
      bPadded,
      width,
      columnSums,
      carries,
      digitsFromRight: resultDigitsFromRight,
    },
    warnings,
    supportedRange: range,
    expression: `${a} × ${b}`,
  };
}
