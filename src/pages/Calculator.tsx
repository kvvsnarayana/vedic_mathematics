import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AlertCircle, Calculator as CalcIcon, CheckCircle2, Lightbulb, Sparkles } from 'lucide-react';
import { StepVisualizer } from '../components/StepVisualizer';
import {
  MathValidationError,
  TECHNIQUES_BY_ID,
  computeTechnique,
  parseIntegerInput,
  recommendTechniques,
  type CalculatorOperation,
  type MathResult,
  type TechniqueId,
} from '../math';
import { useApp } from '../store/AppContext';

const QUICK_EXAMPLES: Array<{
  label: string;
  op: CalculatorOperation;
  a: string;
  b?: string;
  divisor?: 3 | 9 | 11;
}> = [
  { label: '97 × 96', op: 'multiply', a: '97', b: '96' },
  { label: '98 × 103', op: 'multiply', a: '98', b: '103' },
  { label: '88 × 87', op: 'multiply', a: '88', b: '87' },
  { label: '123 × 456', op: 'multiply', a: '123', b: '456' },
  { label: '78 × 11', op: 'multiply', a: '78', b: '11' },
  { label: '95²', op: 'square', a: '95' },
  { label: '88²', op: 'square', a: '88' },
  { label: 'DR(9875)', op: 'digital_root', a: '9875' },
  { label: '11 | 918082?', op: 'divisibility', a: '918082', divisor: 11 },
];

export const Calculator: React.FC = () => {
  const { t } = useApp();
  const [searchParams] = useSearchParams();

  const initialTech = searchParams.get('technique') as TechniqueId | null;
  const initialOp: CalculatorOperation =
    initialTech === 'square_ending_5' || initialTech === 'near_base_square'
      ? 'square'
      : initialTech === 'digital_root'
      ? 'digital_root'
      : initialTech === 'divisibility_3' ||
        initialTech === 'divisibility_9' ||
        initialTech === 'divisibility_11'
      ? 'divisibility'
      : 'multiply';

  const [operation, setOperation] = useState<CalculatorOperation>(initialOp);
  const [inputA, setInputA] = useState(searchParams.get('a') ?? '97');
  const [inputB, setInputB] = useState(
    searchParams.get('b') ??
      (initialTech === 'multiply_5'
        ? '5'
        : initialTech === 'multiply_9'
        ? '9'
        : initialTech === 'multiply_11'
        ? '11'
        : initialTech === 'multiply_25'
        ? '25'
        : initialTech === 'multiply_99'
        ? '99'
        : '96')
  );
  const [divisor, setDivisor] = useState<3 | 9 | 11>(
    initialTech === 'divisibility_9' ? 9 : initialTech === 'divisibility_11' ? 11 : 3
  );
  const [selectedTech, setSelectedTech] = useState<TechniqueId | 'auto'>(
    initialTech && initialTech in TECHNIQUES_BY_ID ? initialTech : 'auto'
  );
  const [baseOverride, setBaseOverride] = useState<string>(searchParams.get('base') ?? 'auto');
  const [activeResult, setActiveResult] = useState<MathResult<number | boolean> | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const parsedA = useMemo(
    () => parseIntegerInput(inputA, { min: 0, max: 999_999_999_999, allowNegative: false }),
    [inputA]
  );
  const parsedB = useMemo(
    () => parseIntegerInput(inputB, { min: 0, max: 999_999_999, allowNegative: false }),
    [inputB]
  );

  const recommendations = useMemo(() => {
    if (!parsedA.ok) return [];
    if (operation === 'multiply') {
      if (!parsedB.ok) return [];
      return recommendTechniques({ operation, a: parsedA.value, b: parsedB.value });
    }
    if (operation === 'divisibility') {
      return recommendTechniques({ operation, a: parsedA.value, divisor });
    }
    return recommendTechniques({ operation, a: parsedA.value });
  }, [operation, parsedA, parsedB, divisor]);

  const effectiveTech: TechniqueId | null = useMemo(() => {
    if (selectedTech !== 'auto') {
      // keep user choice only if still compatible with selected operation
      const compatible = recommendations.some((r) => r.techniqueId === selectedTech);
      if (compatible) return selectedTech;
    }
    return recommendations[0]?.techniqueId ?? null;
  }, [selectedTech, recommendations]);

  const activeRecommendation = useMemo(
    () => recommendations.find((r) => r.techniqueId === effectiveTech) ?? recommendations[0] ?? null,
    [recommendations, effectiveTech]
  );

  const runCalculation = (
    overrideOp = operation,
    overrideA = inputA,
    overrideB = inputB,
    overrideDiv = divisor,
    overrideTech: TechniqueId | 'auto' = selectedTech,
    overrideBase = baseOverride
  ) => {
    setErrorMsg(null);
    const maxA =
      overrideOp === 'digital_root' || overrideOp === 'divisibility' ? 999_999_999_999 : 99_999_999;
    const pA = parseIntegerInput(overrideA, { min: 0, max: maxA, allowNegative: false });
    if (!pA.ok) {
      setActiveResult(null);
      setErrorMsg(t(pA.errorKey, pA.params));
      return;
    }

    let pBVal: number | undefined;
    if (overrideOp === 'multiply') {
      const pB = parseIntegerInput(overrideB, { min: 0, max: 999_999_999, allowNegative: false });
      if (!pB.ok) {
        setActiveResult(null);
        setErrorMsg(t(pB.errorKey, pB.params));
        return;
      }
      pBVal = pB.value;
    }

    const recs = recommendTechniques({
      operation: overrideOp,
      a: pA.value,
      b: pBVal,
      divisor: overrideOp === 'divisibility' ? overrideDiv : undefined,
    });

    const techToUse =
      overrideTech !== 'auto' && recs.some((r) => r.techniqueId === overrideTech)
        ? overrideTech
        : recs[0]?.techniqueId;

    if (!techToUse) {
      setActiveResult(null);
      setErrorMsg(t('errors.input.outOfRange', { min: 0, max: 999_999 }));
      return;
    }

    // For special multipliers where user put the special factor in `a` (e.g. 11 × 78), pass the other operand as `a`.
    let argA = pA.value;
    let argB = pBVal;
    const meta = TECHNIQUES_BY_ID[techToUse];
    if (overrideOp === 'multiply' && meta.fixedMultiplier !== undefined && pBVal !== undefined) {
      argA = pBVal === meta.fixedMultiplier ? pA.value : pBVal;
      argB = meta.fixedMultiplier;
    } else if (techToUse === 'square_ending_5' && overrideOp === 'multiply') {
      argA = pA.value;
      argB = undefined;
    }

    const parsedBase =
      (techToUse === 'nikhilam' || techToUse === 'near_base_square') && overrideBase !== 'auto'
        ? Number(overrideBase)
        : undefined;

    try {
      const computed = computeTechnique(techToUse, argA, argB, parsedBase);
      setActiveResult(computed);
    } catch (err) {
      setActiveResult(null);
      if (err instanceof MathValidationError) {
        setErrorMsg(t(err.i18nKey, err.params));
      } else {
        setErrorMsg(String(err));
      }
    }
  };

  // Auto-calculate initial example on mount
  useEffect(() => {
    runCalculation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runCalculation();
  };

  const applyExample = (ex: (typeof QUICK_EXAMPLES)[number]) => {
    setOperation(ex.op);
    setInputA(ex.a);
    setInputB(ex.b ?? '');
    if (ex.divisor) setDivisor(ex.divisor);
    setSelectedTech('auto');
    setBaseOverride('auto');
    runCalculation(ex.op, ex.a, ex.b ?? '', ex.divisor ?? divisor, 'auto', 'auto');
  };

  const supportsBaseOverride = effectiveTech === 'nikhilam' || effectiveTech === 'near_base_square';

  return (
    <div className="space-y-6 animate-fade-in">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5">
          <CalcIcon className="w-7 h-7 text-[#0D9488] dark:text-teal-400" aria-hidden="true" />
          {t('calculator.title')}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">{t('calculator.subtitle')}</p>
      </header>

      {/* Quick Examples */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
          {t('calculator.examplesTitle')}:
        </span>
        {QUICK_EXAMPLES.map((ex) => (
          <button
            key={ex.label}
            type="button"
            onClick={() => applyExample(ex)}
            className="px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#4338CA] hover:text-[#4338CA] dark:hover:text-indigo-300 transition-colors cursor-pointer"
          >
            {ex.label}
          </button>
        ))}
      </div>

      {/* Input Card */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5"
        noValidate
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="calc-operation" className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {t('calculator.operationLabel')}
            </label>
            <select
              id="calc-operation"
              value={operation}
              onChange={(e) => {
                const nextOp = e.target.value as CalculatorOperation;
                setOperation(nextOp);
                setSelectedTech('auto');
                setBaseOverride('auto');
              }}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium"
            >
              <option value="multiply">{t('calculator.operations.multiply')}</option>
              <option value="square">{t('calculator.operations.square')}</option>
              <option value="digital_root">{t('calculator.operations.digital_root')}</option>
              <option value="divisibility">{t('calculator.operations.divisibility')}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="calc-a" className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {t('calculator.operandA')}
            </label>
            <input
              id="calc-a"
              type="text"
              inputMode="numeric"
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              placeholder={t('calculator.placeholderA')}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono font-semibold tabular-nums"
            />
          </div>

          {operation === 'multiply' && (
            <div className="space-y-1.5">
              <label htmlFor="calc-b" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {t('calculator.operandB')}
              </label>
              <input
                id="calc-b"
                type="text"
                inputMode="numeric"
                value={inputB}
                onChange={(e) => setInputB(e.target.value)}
                placeholder={t('calculator.placeholderB')}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-mono font-semibold tabular-nums"
              />
            </div>
          )}

          {operation === 'divisibility' && (
            <div className="space-y-1.5">
              <label htmlFor="calc-div" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {t('calculator.divisorLabel')}
              </label>
              <select
                id="calc-div"
                value={divisor}
                onChange={(e) => setDivisor(Number(e.target.value) as 3 | 9 | 11)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold"
              >
                <option value={3}>3</option>
                <option value={9}>9</option>
                <option value={11}>11</option>
              </select>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="calc-tech" className="text-xs font-bold text-slate-700 dark:text-slate-200">
              {t('calculator.techniqueLabel')}
            </label>
            <select
              id="calc-tech"
              value={selectedTech}
              onChange={(e) => setSelectedTech(e.target.value as TechniqueId | 'auto')}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium"
            >
              <option value="auto">{t('calculator.autoRecommend')}</option>
              {recommendations.map((rec) => (
                <option key={rec.techniqueId} value={rec.techniqueId}>
                  {t(`techniques.${rec.techniqueId}.short`)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4">
          {supportsBaseOverride ? (
            <div className="space-y-1.5 w-full sm:w-56">
              <label htmlFor="calc-base" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                {t('calculator.baseLabel')}
              </label>
              <select
                id="calc-base"
                value={baseOverride}
                onChange={(e) => setBaseOverride(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                <option value="auto">{t('calculator.baseAuto')}</option>
                <option value="10">10</option>
                <option value="100">100</option>
                <option value="1000">1,000</option>
                <option value="10000">10,000</option>
                <option value="100000">100,000</option>
              </select>
            </div>
          ) : (
            <div />
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            {t('calculator.solveBtn')}
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-200"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}
      </form>

      {/* Recommendations Panel */}
      {recommendations.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-[#F59E0B]" aria-hidden="true" />
            <h2 className="font-bold text-base">{t('recommender.title')}</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {recommendations.map((rec) => {
              const isSelected = rec.techniqueId === effectiveTech;
              return (
                <button
                  key={rec.techniqueId}
                  type="button"
                  onClick={() => {
                    setSelectedTech(rec.techniqueId);
                    runCalculation(operation, inputA, inputB, divisor, rec.techniqueId, baseOverride);
                  }}
                  className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-[#4338CA] shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm">
                      {t(`techniques.${rec.techniqueId}.short`)}
                    </span>
                    {rec.isOptimal && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0D9488] text-white">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        {t('common.optimal')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {t(rec.reasonKey, rec.reasonParams)}
                  </p>
                </button>
              );
            })}
          </div>
          {activeRecommendation && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              <strong>{t('calculator.whyTitle')}:</strong>{' '}
              {t(activeRecommendation.reasonKey, activeRecommendation.reasonParams)}
            </p>
          )}
        </section>
      )}

      {/* Warnings */}
      {activeResult && activeResult.warnings.length > 0 && (
        <div className="space-y-2">
          {activeResult.warnings.map((w, i) => (
            <div
              key={i}
              className="flex items-start gap-2 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-sm text-amber-800 dark:text-amber-200"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t(w.key, w.params)}</span>
            </div>
          ))}
        </div>
      )}

      {/* Final Answer Banner + Step-by-Step Visualizer */}
      {activeResult && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-r from-[#4338CA] to-[#0D9488] text-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-md">
            <div>
              <div className="text-xs uppercase tracking-wider font-semibold text-indigo-100">
                {t(`techniques.${activeResult.techniqueId}.name`)}
              </div>
              <div className="text-xl sm:text-2xl font-mono font-bold mt-1">
                {activeResult.expression}
              </div>
            </div>
            <div
              data-testid="calculator-result"
              className="text-3xl sm:text-4xl font-extrabold tabular-nums bg-white/15 px-5 py-2 rounded-2xl backdrop-blur"
            >
              {typeof activeResult.result === 'boolean'
                ? activeResult.result
                  ? t('common.divisible')
                  : t('common.notDivisible')
                : activeResult.formattedResult}
            </div>
          </div>

          <StepVisualizer result={activeResult} />

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('calculator.rangeNote', {
              range: t(activeResult.supportedRange.descriptionKey),
            })}
          </p>
        </section>
      )}
    </div>
  );
};
