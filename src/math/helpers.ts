import type { VisualBorrowSubtraction } from './types';

export function toDigits(n: number): number[] {
  return String(Math.abs(Math.trunc(n))).split('').map(Number);
}

export function digitsToNumber(digitsFromRight: number[]): number {
  if (digitsFromRight.length === 0) return 0;
  let value = 0;
  let multiplier = 1;
  for (let i = 0; i < digitsFromRight.length; i++) {
    value += digitsFromRight[i] * multiplier;
    multiplier *= 10;
  }
  return value;
}

export function chooseNearestPowerOfTenBase(a: number, b?: number): number {
  const candidates = [10, 100, 1000, 10000, 100000];
  const refValues = b === undefined ? [a] : [a, b];

  let bestBase = 100;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const base of candidates) {
    const devSum = refValues.reduce((sum, v) => sum + Math.abs(v - base), 0);
    // Prefer bases where right-side product/deviation stays compact relative to base
    const maxDev = refValues.reduce((mx, v) => Math.max(mx, Math.abs(v - base)), 0);
    const relativePenalty = devSum / base;
    const oversizePenalty = maxDev >= base * 0.5 ? 2 : 0;
    const score = relativePenalty + oversizePenalty;

    if (score < bestScore) {
      bestScore = score;
      bestBase = base;
    }
  }

  return bestBase;
}

export function baseDigitWidth(base: number): number {
  return Math.round(Math.log10(base));
}

export function formatSigned(n: number): string {
  return n >= 0 ? `+${n}` : `${n}`;
}

/**
 * Performs column-by-column subtraction (minuend - subtrahend) for non-negative integers
 * where minuend >= subtrahend, returning exact borrow positions for visual teaching.
 */
export function columnSubtract(minuend: number, subtrahend: number): VisualBorrowSubtraction & { value: number } {
  const mStr = String(minuend);
  const sStr = String(subtrahend).padStart(mStr.length, '0');
  const mDigits = mStr.split('').map(Number);
  const sDigits = sStr.split('').map(Number);
  const resDigits = new Array<number>(mDigits.length).fill(0);
  const borrowColumns: number[] = [];

  let borrow = 0;
  for (let i = mDigits.length - 1; i >= 0; i--) {
    let diff = mDigits[i] - borrow - sDigits[i];
    if (diff < 0) {
      diff += 10;
      borrow = 1;
      borrowColumns.push(i);
    } else {
      borrow = 0;
    }
    resDigits[i] = diff;
  }

  const trimmed = resDigits.join('').replace(/^0+(?=\d)/, '');
  return {
    minuend: mStr,
    subtrahend: String(subtrahend),
    result: trimmed,
    borrowColumns: borrowColumns.reverse(),
    value: Number(trimmed),
  };
}

/**
 * Adds a non-negative integer and a single-digit decimal/carry chain helper
 * used by ×5 and ×11 place-value rules without invoking raw JS multiplication.
 */
export function divideBy2WithSteps(n: number): { quotient: number; remainder: number; halfString: string } {
  const digits = toDigits(n);
  const qDigits: number[] = [];
  let rem = 0;

  for (const d of digits) {
    const current = rem * 10 + d;
    qDigits.push(Math.floor(current / 2));
    rem = current % 2;
  }

  const qStr = qDigits.join('').replace(/^0+(?=\d)/, '') || '0';
  return {
    quotient: Number(qStr),
    remainder: rem,
    halfString: rem === 0 ? `${qStr}0` : `${qStr}5`,
  };
}

export function divideBy4WithSteps(n: number): { quotient: number; remainder: number; suffix: string } {
  const digits = toDigits(n);
  const qDigits: number[] = [];
  let rem = 0;

  for (const d of digits) {
    const current = rem * 10 + d;
    qDigits.push(Math.floor(current / 4));
    rem = current % 4;
  }

  const qStr = qDigits.join('').replace(/^0+(?=\d)/, '') || '0';
  const suffixMap: Record<number, string> = { 0: '00', 1: '25', 2: '50', 3: '75' };
  return {
    quotient: Number(qStr),
    remainder: rem,
    suffix: suffixMap[rem],
  };
}
