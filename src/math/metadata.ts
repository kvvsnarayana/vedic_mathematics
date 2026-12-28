import { nikhilamMultiply } from './nikhilam';
import { digitalRoot, divisibilityBy11, divisibilityBy3, divisibilityBy9 } from './numberTheory';
import { multiplyBy11, multiplyBy25, multiplyBy5, multiplyBy9, multiplyBy99 } from './specialMultipliers';
import { nearBaseSquare, squareEndingIn5 } from './squaring';
import { MathValidationError, type MathResult, type TechniqueId, type TechniqueMetadata } from './types';
import { urdhvaMultiply } from './urdhva';
import { RANGES } from './validation';

export const TECHNIQUE_LIST: TechniqueMetadata[] = [
  {
    id: 'nikhilam',
    category: 'multiplication',
    arity: 2,
    supportedRange: RANGES.nikhilam,
    sanskritName: 'Nikhilaṁ Navataścaramaṁ Daśataḥ',
    accentColor: '#4338CA',
  },
  {
    id: 'urdhva',
    category: 'multiplication',
    arity: 2,
    supportedRange: RANGES.urdhva,
    sanskritName: 'Ūrdhva Tiryagbhyām',
    accentColor: '#0D9488',
  },
  {
    id: 'square_ending_5',
    category: 'squaring',
    arity: 1,
    supportedRange: RANGES.square_ending_5,
    sanskritName: 'Ekādhikena Pūrvena',
    accentColor: '#F59E0B',
  },
  {
    id: 'near_base_square',
    category: 'squaring',
    arity: 1,
    supportedRange: RANGES.near_base_square,
    sanskritName: 'Yāvadūnam Tāvadūnīkṛtya',
    accentColor: '#6366F1',
  },
  {
    id: 'multiply_5',
    category: 'special_multiplication',
    arity: 1,
    fixedMultiplier: 5,
    supportedRange: RANGES.special_mult,
    sanskritName: 'Half & Shift (×5)',
    accentColor: '#0D9488',
  },
  {
    id: 'multiply_9',
    category: 'special_multiplication',
    arity: 1,
    fixedMultiplier: 9,
    supportedRange: RANGES.special_mult,
    sanskritName: 'Ekanyūnena / 10n − n (×9)',
    accentColor: '#4338CA',
  },
  {
    id: 'multiply_11',
    category: 'special_multiplication',
    arity: 1,
    fixedMultiplier: 11,
    supportedRange: RANGES.special_mult,
    sanskritName: 'Adjacent Digit Sum (×11)',
    accentColor: '#F59E0B',
  },
  {
    id: 'multiply_25',
    category: 'special_multiplication',
    arity: 1,
    fixedMultiplier: 25,
    supportedRange: RANGES.special_mult,
    sanskritName: 'Quarter & Shift (×25)',
    accentColor: '#0D9488',
  },
  {
    id: 'multiply_99',
    category: 'special_multiplication',
    arity: 1,
    fixedMultiplier: 99,
    supportedRange: RANGES.special_mult,
    sanskritName: 'Ekanyūnena / 100n − n (×99)',
    accentColor: '#4338CA',
  },
  {
    id: 'digital_root',
    category: 'number_theory',
    arity: 1,
    supportedRange: RANGES.number_theory,
    sanskritName: 'Bījāṅka (Navaseśa)',
    accentColor: '#F59E0B',
  },
  {
    id: 'divisibility_3',
    category: 'number_theory',
    arity: 1,
    divisor: 3,
    supportedRange: RANGES.number_theory,
    sanskritName: 'Digit Sum Test (÷3)',
    accentColor: '#0D9488',
  },
  {
    id: 'divisibility_9',
    category: 'number_theory',
    arity: 1,
    divisor: 9,
    supportedRange: RANGES.number_theory,
    sanskritName: 'Casting Out Nines (÷9)',
    accentColor: '#4338CA',
  },
  {
    id: 'divisibility_11',
    category: 'number_theory',
    arity: 1,
    divisor: 11,
    supportedRange: RANGES.number_theory,
    sanskritName: 'Alternating Sum Test (÷11)',
    accentColor: '#F59E0B',
  },
];

export const TECHNIQUES_BY_ID: Record<TechniqueId, TechniqueMetadata> = Object.fromEntries(
  TECHNIQUE_LIST.map((t) => [t.id, t])
) as Record<TechniqueId, TechniqueMetadata>;

export function computeTechnique(
  techniqueId: TechniqueId,
  a: number,
  b?: number,
  base?: number
): MathResult<number | boolean> {
  switch (techniqueId) {
    case 'nikhilam':
      if (b === undefined) {
        throw new MathValidationError('MISSING_OPERAND', 'Nikhilam requires two operands.');
      }
      return nikhilamMultiply(a, b, base !== undefined ? { base } : {});
    case 'urdhva':
      if (b === undefined) {
        throw new MathValidationError('MISSING_OPERAND', 'Urdhva Tiryagbhyam requires two operands.');
      }
      return urdhvaMultiply(a, b);
    case 'square_ending_5':
      return squareEndingIn5(a);
    case 'near_base_square':
      return nearBaseSquare(a, base);
    case 'multiply_5':
      return multiplyBy5(a);
    case 'multiply_9':
      return multiplyBy9(a);
    case 'multiply_11':
      return multiplyBy11(a);
    case 'multiply_25':
      return multiplyBy25(a);
    case 'multiply_99':
      return multiplyBy99(a);
    case 'digital_root':
      return digitalRoot(a);
    case 'divisibility_3':
      return divisibilityBy3(a);
    case 'divisibility_9':
      return divisibilityBy9(a);
    case 'divisibility_11':
      return divisibilityBy11(a);
  }
}
