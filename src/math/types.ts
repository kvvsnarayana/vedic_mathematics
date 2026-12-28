export type TechniqueId =
  | 'nikhilam'
  | 'urdhva'
  | 'square_ending_5'
  | 'near_base_square'
  | 'multiply_5'
  | 'multiply_9'
  | 'multiply_11'
  | 'multiply_25'
  | 'multiply_99'
  | 'digital_root'
  | 'divisibility_3'
  | 'divisibility_9'
  | 'divisibility_11';

export type TechniqueCategory =
  | 'multiplication'
  | 'squaring'
  | 'special_multiplication'
  | 'number_theory';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export type SupportedRange = {
  minA: number;
  maxA: number;
  minB?: number;
  maxB?: number;
  integerOnly: true;
  descriptionKey: string;
};

export type HighlightedDigits = {
  aIndices?: number[]; // 0-based from left in operand A string
  bIndices?: number[]; // 0-based from left in operand B string
  labelA?: string;
  labelB?: string;
  role?: 'base' | 'deviation' | 'cross' | 'vertical' | 'carry' | 'borrow' | 'result' | 'group';
};

export type VisualCrossPair = {
  aIndexFromRight: number;
  bIndexFromRight: number;
  aDigit: number;
  bDigit: number;
  product: number;
};

export type VisualColumnState = {
  columnIndex: number; // 0 = units (rightmost)
  pairs?: VisualCrossPair[];
  carryIn: number;
  rawSum: number;
  totalWithCarry: number;
  digitOut: number;
  carryOut: number;
};

export type VisualBaseState = {
  base: number;
  a: number;
  b: number;
  aDeviation: number;
  bDeviation: number;
  leftRaw: number;
  rightRaw: number;
  carryOrBorrow: number; // >0 carry into left, <0 borrow from left
  leftFinal: number;
  rightFinal: number;
  rightWidth: number;
};

export type VisualBorrowSubtraction = {
  minuend: string;
  subtrahend: string;
  result: string;
  borrowColumns: number[]; // indices from left where borrow occurred
};

export type VisualDigitSumRound = {
  input: string;
  digits: number[];
  expression: string;
  sum: number;
};

export type VisualAlternatingPositions = {
  digits: number[];
  oddFromRightIndices: number[]; // left-based indices for visual highlighting
  evenFromRightIndices: number[];
  oddSum: number;
  evenSum: number;
  difference: number;
  remainderMod11: number;
};

export type StepVisual =
  | { kind: 'digits'; operands: HighlightedDigits; expression?: string }
  | { kind: 'base'; data: VisualBaseState }
  | { kind: 'cross_column'; aPadded: string; bPadded: string; column: VisualColumnState; partialDigitsFromRight: number[] }
  | { kind: 'carry_borrow'; label: string; before: string; after: string; delta: number; mode: 'carry' | 'borrow' }
  | { kind: 'subtraction'; data: VisualBorrowSubtraction }
  | { kind: 'digit_sum'; rounds: VisualDigitSumRound[]; activeRound: number }
  | { kind: 'alternating'; data: VisualAlternatingPositions }
  | { kind: 'result'; expression: string; value: string };

export type StepParams = Record<string, string | number | boolean>;

export interface ExplanationStep {
  id: string;
  stepNumber: number;
  titleKey: string;
  descriptionKey: string;
  params: StepParams;
  equation: string;
  intermediateValue: string | number;
  carry?: number;
  borrow?: number;
  highlights?: HighlightedDigits;
  visual?: StepVisual;
}

export interface MathResult<TResult = number | boolean> {
  techniqueId: TechniqueId;
  category: TechniqueCategory;
  inputs: { a: number; b?: number; base?: number };
  result: TResult;
  formattedResult: string;
  steps: ExplanationStep[];
  intermediates: Record<string, number | string | boolean | number[] | string[]>;
  warnings: Array<{ key: string; params?: StepParams }>;
  supportedRange: SupportedRange;
  expression: string;
}

export type MathErrorCode =
  | 'NOT_A_NUMBER'
  | 'NOT_INTEGER'
  | 'NEGATIVE_NOT_SUPPORTED'
  | 'OUT_OF_RANGE'
  | 'MUST_END_IN_5'
  | 'INVALID_BASE'
  | 'MISSING_OPERAND'
  | 'UNSUPPORTED_MULTIPLIER';

export class MathValidationError extends Error {
  public readonly code: MathErrorCode;
  public readonly i18nKey: string;
  public readonly params: StepParams;

  constructor(code: MathErrorCode, message: string, params: StepParams = {}) {
    super(message);
    this.name = 'MathValidationError';
    this.code = code;
    this.i18nKey = `errors.math.${code}`;
    this.params = params;
  }
}

export interface TechniqueMetadata {
  id: TechniqueId;
  category: TechniqueCategory;
  arity: 1 | 2;
  fixedMultiplier?: number;
  divisor?: number;
  supportedRange: SupportedRange;
  sanskritName: string;
  accentColor: string;
}

export interface Recommendation {
  techniqueId: TechniqueId;
  score: number;
  reasonKey: string;
  reasonParams: StepParams;
  isOptimal: boolean;
}
