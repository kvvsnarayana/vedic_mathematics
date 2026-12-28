import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { formatSigned, type ExplanationStep, type MathResult, type StepVisual } from '../math';
import { useApp } from '../store/AppContext';

interface StepVisualizerProps {
  result: MathResult<number | boolean>;
  initialStep?: number;
  compact?: boolean;
}

const DigitRow: React.FC<{
  label: string;
  digits: string;
  highlighted?: number[];
  role?: 'base' | 'deviation' | 'cross' | 'vertical' | 'carry' | 'borrow' | 'result' | 'group';
}> = ({ label, digits, highlighted = [], role = 'vertical' }) => {
  const activeStyle =
    role === 'cross'
      ? 'bg-amber-100 text-amber-900 border-amber-400 dark:bg-amber-900/50 dark:text-amber-200 dark:border-amber-500'
      : role === 'borrow'
      ? 'bg-rose-100 text-rose-900 border-rose-400 dark:bg-rose-900/50 dark:text-rose-200 dark:border-rose-500'
      : role === 'group'
      ? 'bg-teal-100 text-teal-900 border-teal-400 dark:bg-teal-900/50 dark:text-teal-200 dark:border-teal-500'
      : 'bg-indigo-100 text-indigo-900 border-indigo-400 dark:bg-indigo-900/50 dark:text-indigo-200 dark:border-indigo-500';

  return (
    <div className="flex items-center gap-3">
      <span className="w-10 text-xs font-medium text-slate-500 dark:text-slate-400 text-right">{label}</span>
      <div className="flex gap-1.5 flex-wrap">
        {digits.split('').map((ch, idx) => {
          const isHit = highlighted.includes(idx);
          return (
            <span
              key={idx}
              className={`w-10 h-11 rounded-lg border flex items-center justify-center text-lg font-bold tabular-nums transition-all ${
                isHit
                  ? `${activeStyle} scale-105 shadow-sm`
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              {ch}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const VisualDiagram: React.FC<{ visual: StepVisual; step: ExplanationStep }> = ({ visual, step }) => {
  const { t } = useApp();

  if (visual.kind === 'base') {
    const { data } = visual;
    const isSquare = step.id.startsWith('nbs-');
    const showDeviations = isSquare || step.stepNumber >= 2;
    const showLeft = step.stepNumber >= (isSquare ? 2 : 3);
    const showRight = step.stepNumber >= (isSquare ? 3 : 4);
    const showFinalPair = step.stepNumber >= (isSquare ? 4 : 5);
    const displayLeft = showFinalPair ? data.leftFinal : data.leftRaw;
    const displayRight = showFinalPair
      ? String(data.rightFinal).padStart(data.rightWidth, '0')
      : String(data.rightRaw);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-200">
            {t('calculator.baseLabelVisual')}: {data.base}
          </span>
          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            {t('calculator.rightPart')}: {data.rightWidth} digit(s)
          </span>
        </div>

        <div className={`grid ${isSquare ? 'grid-cols-1 max-w-xs' : 'sm:grid-cols-2'} gap-3 font-mono`}>
          <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <span className="text-lg font-bold tabular-nums">{data.a}</span>
            {showDeviations && (
              <span
                className={`px-2 py-0.5 rounded-md text-sm font-bold tabular-nums ${
                  data.aDeviation < 0
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-200'
                    : 'bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-200'
                }`}
              >
                {formatSigned(data.aDeviation)}
              </span>
            )}
          </div>
          {!isSquare && (
            <div className="p-3 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <span className="text-lg font-bold tabular-nums">{data.b}</span>
              {showDeviations && (
                <span
                  className={`px-2 py-0.5 rounded-md text-sm font-bold tabular-nums ${
                    data.bDeviation < 0
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-200'
                      : 'bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-200'
                  }`}
                >
                  {formatSigned(data.bDeviation)}
                </span>
              )}
            </div>
          )}
        </div>

        {(showLeft || showRight) && (
          <div className="flex items-center justify-center gap-3 pt-1">
            {showLeft && (
              <div className="px-4 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-center">
                <div className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                  {t('calculator.leftPart')}
                </div>
                <div className="text-xl font-bold tabular-nums text-indigo-900 dark:text-indigo-100">
                  {displayLeft}
                </div>
              </div>
            )}
            {showLeft && showRight && <span className="text-2xl font-light text-slate-400">|</span>}
            {showRight && (
              <div className="px-4 py-2.5 rounded-xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-center">
                <div className="text-[11px] font-medium text-teal-700 dark:text-teal-300">
                  {t('calculator.rightPart')}
                </div>
                <div className="text-xl font-bold tabular-nums text-teal-900 dark:text-teal-100">
                  {displayRight}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  if (visual.kind === 'cross_column') {
    const { aPadded, bPadded, column, partialDigitsFromRight } = visual;
    const width = aPadded.length;
    const aHighlight = (column.pairs ?? []).map((p) => width - 1 - p.aIndexFromRight);
    const bHighlight = (column.pairs ?? []).map((p) => width - 1 - p.bIndexFromRight);
    const builtRightToLeft = [...partialDigitsFromRight].reverse().join('');

    return (
      <div className="space-y-4">
        <div className="space-y-2">
          <DigitRow label="a" digits={aPadded} highlighted={aHighlight} role={column.pairs?.length === 1 ? 'vertical' : 'cross'} />
          <DigitRow label="b" digits={bPadded} highlighted={bHighlight} role={column.pairs?.length === 1 ? 'vertical' : 'cross'} />
        </div>

        <div className="flex flex-wrap gap-2">
          {(column.pairs ?? []).map((p, idx) => (
            <span
              key={idx}
              className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 text-sm font-semibold tabular-nums text-amber-900 dark:text-amber-200"
            >
              {p.aDigit} × {p.bDigit} = {p.product}
            </span>
          ))}
          {column.carryIn > 0 && (
            <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/40 border border-indigo-200 dark:border-indigo-700 text-sm font-semibold tabular-nums text-indigo-800 dark:text-indigo-200">
              + {t('calculator.carryLabel')} {column.carryIn}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="px-3 py-1.5 rounded-lg bg-teal-50 dark:bg-teal-900/30 text-teal-800 dark:text-teal-200 font-semibold tabular-nums">
            Total: {column.totalWithCarry} → Write {column.digitOut}
          </span>
          {column.carryOut > 0 && (
            <span className="px-3 py-1.5 rounded-lg bg-amber-100 dark:bg-amber-900/50 text-amber-900 dark:text-amber-200 font-semibold tabular-nums">
              {t('calculator.carryLabel')}: {column.carryOut}
            </span>
          )}
          <span className="ml-auto font-mono text-sm text-slate-600 dark:text-slate-300">
            …{builtRightToLeft}
          </span>
        </div>
      </div>
    );
  }

  if (visual.kind === 'carry_borrow') {
    const isBorrow = visual.mode === 'borrow';
    return (
      <div
        className={`p-4 rounded-xl border ${
          isBorrow
            ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800'
            : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800'
        }`}
      >
        <div className="text-xs font-semibold uppercase tracking-wide mb-2 text-slate-600 dark:text-slate-300">
          {isBorrow ? t('calculator.borrowLabel') : t('calculator.carryLabel')} ({visual.delta})
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-xl font-bold tabular-nums">
          <span className="line-through opacity-60">{visual.before}</span>
          <span>→</span>
          <span className={isBorrow ? 'text-rose-700 dark:text-rose-300' : 'text-amber-700 dark:text-amber-300'}>
            {visual.after}
          </span>
        </div>
      </div>
    );
  }

  if (visual.kind === 'subtraction') {
    const { data } = visual;
    const width = data.minuend.length;
    return (
      <div className="space-y-2">
        <DigitRow
          label={t('calculator.minuend')}
          digits={data.minuend}
          highlighted={data.borrowColumns}
          role="borrow"
        />
        <DigitRow
          label="−"
          digits={data.subtrahend.padStart(width, ' ')}
          highlighted={[]}
          role="vertical"
        />
        <div className="h-px bg-slate-300 dark:bg-slate-600 max-w-md" />
        <DigitRow
          label="="
          digits={data.result.padStart(width, ' ')}
          highlighted={[]}
          role="group"
        />
      </div>
    );
  }

  if (visual.kind === 'digit_sum') {
    return (
      <div className="space-y-2.5">
        {visual.rounds.map((round, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-xl border transition-all ${
              idx === visual.activeRound
                ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700 shadow-sm'
                : 'bg-white/70 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 opacity-75'
            }`}
          >
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              {t('calculator.digitSumRound', { round: idx + 1 })}
            </div>
            <div className="font-mono text-base font-bold tabular-nums">
              {round.expression} = <span className="text-[#4338CA] dark:text-indigo-300">{round.sum}</span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (visual.kind === 'alternating') {
    const { data } = visual;
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {data.digits.map((d, idx) => {
            const isOdd = data.oddFromRightIndices.includes(idx);
            return (
              <div key={idx} className="flex flex-col items-center">
                <span
                  className={`w-10 h-11 rounded-lg border flex items-center justify-center text-lg font-bold tabular-nums ${
                    isOdd
                      ? 'bg-indigo-100 border-indigo-400 text-indigo-900 dark:bg-indigo-900/50 dark:text-indigo-200'
                      : 'bg-amber-100 border-amber-400 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200'
                  }`}
                >
                  {d}
                </span>
                <span className="text-[10px] font-bold mt-0.5 text-slate-500 dark:text-slate-400">
                  {isOdd ? '+' : '−'}
                </span>
              </div>
            );
          })}
        </div>
        <div className="grid sm:grid-cols-2 gap-2 text-sm tabular-nums">
          <div className="px-3 py-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200 font-semibold">
            {t('calculator.oddPositions')}: {data.oddSum}
          </div>
          <div className="px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-semibold">
            {t('calculator.evenPositions')}: {data.evenSum}
          </div>
        </div>
      </div>
    );
  }

  if (visual.kind === 'digits') {
    return (
      <div className="space-y-2.5">
        {visual.operands.labelA && (
          <DigitRow
            label="n"
            digits={visual.operands.labelA}
            highlighted={visual.operands.aIndices}
            role={visual.operands.role}
          />
        )}
        {visual.operands.labelB && (
          <DigitRow
            label="b"
            digits={visual.operands.labelB}
            highlighted={visual.operands.bIndices}
            role={visual.operands.role}
          />
        )}
        {visual.expression && (
          <div className="font-mono text-base font-bold text-slate-800 dark:text-slate-100 pt-1">
            {visual.expression}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl bg-teal-50 dark:bg-teal-950/50 border border-teal-200 dark:border-teal-800 flex flex-wrap items-center justify-between gap-2">
      <span className="font-mono text-base text-teal-800 dark:text-teal-200">{visual.expression}</span>
      <span className="text-2xl sm:text-3xl font-extrabold tabular-nums text-[#0D9488] dark:text-teal-300">
        {visual.value}
      </span>
    </div>
  );
};

export const StepVisualizer: React.FC<StepVisualizerProps> = ({
  result,
  initialStep = 0,
  compact = false,
}) => {
  const { t } = useApp();
  const [stepIndex, setStepIndex] = useState(initialStep);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setStepIndex(initialStep);
    setIsPlaying(false);
  }, [result.expression, result.techniqueId, initialStep]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= result.steps.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [isPlaying, result.steps.length]);

  const activeStep = result.steps[stepIndex] ?? result.steps[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex >= result.steps.length - 1;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
      {/* Header & Progress Dots */}
      <div className="px-4 sm:px-5 py-3.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#4338CA] text-white tabular-nums">
            {t('common.stepOf', { current: stepIndex + 1, total: result.steps.length })}
          </span>
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {t(`techniques.${result.techniqueId}.short`)}
          </span>
        </div>

        <div className="flex items-center gap-1" role="tablist" aria-label={t('calculator.stepControlsLabel')}>
          {result.steps.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={idx === stepIndex}
              aria-label={t('common.stepOf', { current: idx + 1, total: result.steps.length })}
              onClick={() => {
                setIsPlaying(false);
                setStepIndex(idx);
              }}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === stepIndex
                  ? 'w-6 bg-[#4338CA]'
                  : idx < stepIndex
                  ? 'w-2 bg-[#0D9488]'
                  : 'w-2 bg-slate-300 dark:bg-slate-600'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Active Step Body */}
      <div key={activeStep.id} className="p-4 sm:p-6 space-y-4 animate-fade-in">
        <div>
          <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {t(activeStep.titleKey, activeStep.params)}
          </h4>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
            {t(activeStep.descriptionKey, activeStep.params)}
          </p>
        </div>

        <div className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 overflow-x-auto">
          {activeStep.equation}
        </div>

        {activeStep.visual && (
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80">
            <VisualDiagram visual={activeStep.visual} step={activeStep} />
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((i) => Math.max(0, i - 1));
            }}
            disabled={isFirst}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            {t('calculator.previousStep')}
          </button>

          <button
            type="button"
            onClick={() => {
              if (isLast) {
                setStepIndex(0);
                setIsPlaying(true);
              } else {
                setIsPlaying((p) => !p);
              }
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-[#0D9488] dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/40 transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? t('common.pause') : t('common.play')}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setStepIndex((i) => Math.min(result.steps.length - 1, i + 1));
            }}
            disabled={isLast}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4338CA] text-white text-sm font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#3730A3] transition-colors cursor-pointer"
          >
            {t('calculator.nextStep')}
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Compact All-Steps Summary */}
      {!compact && (
        <details className="border-t border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/30">
          <summary className="px-5 py-3 text-sm font-semibold cursor-pointer select-none text-slate-700 dark:text-slate-200 hover:text-[#4338CA]">
            {t('calculator.showAllSteps')} ({result.steps.length})
          </summary>
          <ol className="px-5 pb-4 space-y-2 text-sm">
            {result.steps.map((s, idx) => (
              <li
                key={s.id}
                className={`flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 px-3 py-2 rounded-lg cursor-pointer ${
                  idx === stepIndex
                    ? 'bg-indigo-100/70 dark:bg-indigo-900/40'
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex(idx);
                }}
              >
                <span className="font-bold text-[#4338CA] dark:text-indigo-300 tabular-nums shrink-0">
                  {idx + 1}. {t(s.titleKey, s.params)}
                </span>
                <span className="font-mono text-xs text-slate-600 dark:text-slate-300 sm:ml-auto">
                  {s.equation}
                </span>
              </li>
            ))}
          </ol>
        </details>
      )}
    </div>
  );
};
