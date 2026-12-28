import { MathValidationError, type SupportedRange } from './types';

export const RANGES: Record<string, SupportedRange> = {
  nikhilam: {
    minA: 0,
    maxA: 99_999,
    minB: 0,
    maxB: 99_999,
    integerOnly: true,
    descriptionKey: 'ranges.nikhilam',
  },
  urdhva: {
    minA: 0,
    maxA: 999_999,
    minB: 0,
    maxB: 999_999,
    integerOnly: true,
    descriptionKey: 'ranges.urdhva',
  },
  square_ending_5: {
    minA: 5,
    maxA: 99_995,
    integerOnly: true,
    descriptionKey: 'ranges.square_ending_5',
  },
  near_base_square: {
    minA: 0,
    maxA: 99_999,
    integerOnly: true,
    descriptionKey: 'ranges.near_base_square',
  },
  special_mult: {
    minA: 0,
    maxA: 99_999_999,
    integerOnly: true,
    descriptionKey: 'ranges.special_mult',
  },
  number_theory: {
    minA: 0,
    maxA: 999_999_999_999,
    integerOnly: true,
    descriptionKey: 'ranges.number_theory',
  },
};

export function assertNonNegativeIntegerInRange(
  value: unknown,
  label: 'a' | 'b',
  min: number,
  max: number
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new MathValidationError(
      'NOT_A_NUMBER',
      `Operand ${label} must be a finite number.`,
      { operand: label }
    );
  }
  if (!Number.isInteger(value)) {
    throw new MathValidationError(
      'NOT_INTEGER',
      `Operand ${label} must be an integer.`,
      { operand: label, value }
    );
  }
  if (value < 0) {
    throw new MathValidationError(
      'NEGATIVE_NOT_SUPPORTED',
      `Operand ${label} must be non-negative for this technique.`,
      { operand: label, value }
    );
  }
  if (value < min || value > max) {
    throw new MathValidationError(
      'OUT_OF_RANGE',
      `Operand ${label} must be between ${min} and ${max}.`,
      { operand: label, min, max, value }
    );
  }
  return value === 0 ? 0 : value; // normalize -0 to 0
}

export function assertValidPowerOfTenBase(base: number): number {
  const validBases = [10, 100, 1000, 10000, 100000];
  if (!validBases.includes(base)) {
    throw new MathValidationError(
      'INVALID_BASE',
      `Base must be one of ${validBases.join(', ')}.`,
      { base }
    );
  }
  return base;
}

export function parseIntegerInput(
  raw: string,
  options: { min: number; max: number; allowNegative?: boolean } = {
    min: -999_999_999_999,
    max: 999_999_999_999,
    allowNegative: false,
  }
): { ok: true; value: number } | { ok: false; errorKey: string; params?: Record<string, number> } {
  const trimmed = raw.trim().replaceAll(',', '').replaceAll(' ', '');
  if (trimmed === '') {
    return { ok: false, errorKey: 'errors.input.empty' };
  }
  const pattern = options.allowNegative ? /^-?\d+$/ : /^\d+$/;
  if (!pattern.test(trimmed)) {
    if (!options.allowNegative && /^-\d+$/.test(trimmed)) {
      return { ok: false, errorKey: 'errors.input.negative' };
    }
    return { ok: false, errorKey: 'errors.input.invalidInteger' };
  }
  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed)) {
    return { ok: false, errorKey: 'errors.input.outOfRange', params: { min: options.min, max: options.max } };
  }
  if (parsed < options.min || parsed > options.max) {
    return { ok: false, errorKey: 'errors.input.outOfRange', params: { min: options.min, max: options.max } };
  }
  return { ok: true, value: parsed === 0 ? 0 : parsed };
}
