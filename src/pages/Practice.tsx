import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Dumbbell,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
  Timer,
  Trophy,
  XCircle,
} from 'lucide-react';
import { StepVisualizer } from '../components/StepVisualizer';
import {
  TECHNIQUE_LIST,
  computeTechnique,
  generateDailyChallenge,
  generateQuestion,
  generateSessionQuestions,
  getTodayDateKey,
  parseIntegerInput,
  type DifficultyLevel,
  type GeneratedQuestion,
  type TechniqueId,
} from '../math';
import { useApp } from '../store/AppContext';
import { calculateQuestionScore, computeElapsedMs, formatDurationMs } from '../store/scoring';
import type { PracticeMode } from '../store/storage';

type SelectableMode = Exclude<PracticeMode, 'speed60'>;

const MODES: SelectableMode[] = [
  'guided',
  'unlimited',
  'accuracy20',
  'daily',
  'custom',
  'revision',
];

const DIFFICULTIES: DifficultyLevel[] = ['beginner', 'intermediate', 'advanced', 'expert'];

interface SessionOutcome {
  questionId: string;
  isCorrect: boolean;
  pointsAwarded: number;
  elapsedMs: number;
  userAnswerLabel: string;
  expectedLabel: string;
  usedHint: boolean;
}

export const Practice: React.FC = () => {
  const { t, state, recordAttempt, recordDailyCompletion } = useApp();
  const [searchParams] = useSearchParams();

  const paramMode = searchParams.get('mode') as SelectableMode | null;
  const paramTech = searchParams.get('technique') as TechniqueId | null;

  const [mode, setMode] = useState<SelectableMode>(
    paramMode && MODES.includes(paramMode) ? paramMode : 'guided'
  );
  const [technique, setTechnique] = useState<TechniqueId>(
    paramTech && TECHNIQUE_LIST.some((x) => x.id === paramTech) ? paramTech : 'nikhilam'
  );
  const [customTechniques, setCustomTechniques] = useState<TechniqueId[]>([
    'nikhilam',
    'urdhva',
    'square_ending_5',
    'multiply_11',
  ]);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('beginner');
  const [customCount, setCustomCount] = useState<number>(10);

  // Active session state
  const [phase, setPhase] = useState<'setup' | 'active' | 'summary'>('setup');
  const [queue, setQueue] = useState<GeneratedQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [seenKeys, setSeenKeys] = useState<Set<string>>(new Set());
  const [answerText, setAnswerText] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintUsedForCurrent, setHintUsedForCurrent] = useState(false);
  const [currentOutcome, setCurrentOutcome] = useState<SessionOutcome | null>(null);
  const [sessionOutcomes, setSessionOutcomes] = useState<SessionOutcome[]>([]);
  const [elapsedDisplayMs, setElapsedDisplayMs] = useState(0);

  const scoredIdsRef = useRef<Set<string>>(new Set());
  const questionStartRef = useRef<number>(0);
  const sessionStartRef = useRef<number>(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);

  const activeQuestion = queue[currentIdx] ?? null;

  const startQuestionClock = useCallback(() => {
    const now = performance.now();
    questionStartRef.current = now;
    setElapsedDisplayMs(0);
  }, []);

  useEffect(() => {
    if (phase !== 'active' || currentOutcome !== null || !activeQuestion) return;
    const id = window.setInterval(() => {
      setElapsedDisplayMs(computeElapsedMs(questionStartRef.current, performance.now()));
    }, 200);
    return () => window.clearInterval(id);
  }, [phase, currentOutcome, activeQuestion]);

  const startSession = useCallback(
    (overrideMode: SelectableMode = mode) => {
      scoredIdsRef.current = new Set();
      setSessionOutcomes([]);
      setCurrentOutcome(null);
      setInputError(null);
      setAnswerText('');
      setShowHint(false);
      setHintUsedForCurrent(false);
      setCurrentIdx(0);
      sessionStartRef.current = performance.now();

      let nextQueue: GeneratedQuestion[] = [];
      if (overrideMode === 'daily') {
        nextQueue = generateDailyChallenge(getTodayDateKey());
      } else if (overrideMode === 'accuracy20') {
        nextQueue = generateSessionQuestions({
          techniques: [technique],
          difficulty,
          count: 20,
        });
      } else if (overrideMode === 'custom') {
        nextQueue = generateSessionQuestions({
          techniques: customTechniques.length > 0 ? customTechniques : [technique],
          difficulty,
          count: Math.max(1, Math.min(50, customCount)),
        });
      } else if (overrideMode === 'revision') {
        nextQueue = state.revisionQueue.map((item, idx) => {
          const solution = computeTechnique(item.techniqueId, item.a, item.b, item.base);
          return {
            id: `rev-${item.key}-${Date.now()}-${idx}`,
            key: item.key,
            techniqueId: item.techniqueId,
            difficulty: item.difficulty,
            a: item.a,
            b: item.b,
            base: item.base,
            answerType: item.answerType,
            expectedNumber: item.expectedNumber,
            expectedBoolean: item.expectedBoolean,
            promptExpression: item.promptExpression,
            solution,
            createdAt: Date.now(),
          };
        });
        if (nextQueue.length === 0) {
          setQueue([]);
          setPhase('active');
          return;
        }
      } else {
        const first = generateQuestion({ techniqueId: technique, difficulty });
        nextQueue = [first];
      }

      setQueue(nextQueue);
      setSeenKeys(new Set(nextQueue.map((q) => q.key)));
      setPhase('active');
      startQuestionClock();
      setTimeout(() => inputRef.current?.focus(), 20);
    },
    [mode, technique, difficulty, customTechniques, customCount, state.revisionQueue, startQuestionClock]
  );

  // Respect deep-link query params gracefully
  useEffect(() => {
    if (paramMode && MODES.includes(paramMode)) setMode(paramMode);
    if (paramTech && TECHNIQUE_LIST.some((x) => x.id === paramTech)) setTechnique(paramTech);
  }, [paramMode, paramTech]);

  const toggleCustomTechnique = (id: TechniqueId) => {
    setCustomTechniques((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((x) => x !== id) : prev) : [...prev, id]
    );
  };

  const evaluateAnswer = (booleanChoice?: boolean) => {
    if (!activeQuestion) return;

    if (scoredIdsRef.current.has(activeQuestion.id) || currentOutcome !== null) {
      setInputError(t('practice.alreadyScored'));
      return;
    }

    setInputError(null);
    let isCorrect = false;
    let userAnswerLabel = '';
    let expectedLabel = '';

    if (activeQuestion.answerType === 'boolean') {
      if (booleanChoice === undefined) {
        setInputError(t('errors.input.mustChooseBoolean'));
        return;
      }
      const expected = Boolean(activeQuestion.expectedBoolean);
      isCorrect = booleanChoice === expected;
      userAnswerLabel = booleanChoice ? t('common.divisible') : t('common.notDivisible');
      expectedLabel = expected ? t('common.divisible') : t('common.notDivisible');
    } else {
      const parsed = parseIntegerInput(answerText, {
        min: 0,
        max: 999_999_999_999,
        allowNegative: false,
      });
      if (!parsed.ok) {
        setInputError(t(parsed.errorKey, parsed.params));
        return;
      }
      const expected = activeQuestion.expectedNumber ?? 0;
      isCorrect = parsed.value === expected;
      userAnswerLabel = String(parsed.value);
      expectedLabel = String(expected);
    }

    const elapsedMs = computeElapsedMs(questionStartRef.current, performance.now());
    setElapsedDisplayMs(elapsedMs);

    const alreadyScored = scoredIdsRef.current.has(activeQuestion.id);
    const pointsAwarded = calculateQuestionScore({
      isCorrect,
      difficulty: activeQuestion.difficulty,
      usedHint: hintUsedForCurrent,
      alreadyScored,
    });

    scoredIdsRef.current.add(activeQuestion.id);

    const outcome: SessionOutcome = {
      questionId: activeQuestion.id,
      isCorrect,
      pointsAwarded,
      elapsedMs,
      userAnswerLabel,
      expectedLabel,
      usedHint: hintUsedForCurrent,
    };

    setCurrentOutcome(outcome);
    setSessionOutcomes((prev) => [...prev, outcome]);

    recordAttempt(
      {
        id: activeQuestion.id,
        questionKey: activeQuestion.key,
        techniqueId: activeQuestion.techniqueId,
        difficulty: activeQuestion.difficulty,
        mode,
        promptExpression: activeQuestion.promptExpression,
        userAnswerLabel,
        expectedLabel,
        isCorrect,
        pointsAwarded,
        usedHint: hintUsedForCurrent,
        elapsedMs,
        timestamp: Date.now(),
        dateKey: getTodayDateKey(),
      },
      isCorrect
        ? undefined
        : {
            key: activeQuestion.key,
            techniqueId: activeQuestion.techniqueId,
            difficulty: activeQuestion.difficulty,
            a: activeQuestion.a,
            b: activeQuestion.b,
            base: activeQuestion.base,
            promptExpression: activeQuestion.promptExpression,
            answerType: activeQuestion.answerType,
            expectedNumber: activeQuestion.expectedNumber,
            expectedBoolean: activeQuestion.expectedBoolean,
          }
    );

    setTimeout(() => nextBtnRef.current?.focus(), 20);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentOutcome !== null) {
      handleNext();
      return;
    }
    evaluateAnswer();
  };

  const handleNext = () => {
    const isUnlimited = mode === 'guided' || mode === 'unlimited';
    setCurrentOutcome(null);
    setAnswerText('');
    setInputError(null);
    setShowHint(false);
    setHintUsedForCurrent(false);

    if (isUnlimited) {
      const nextQ = generateQuestion({
        techniqueId: technique,
        difficulty,
        excludeKeys: seenKeys,
      });
      setSeenKeys((prev) => {
        const copy = new Set(prev);
        copy.add(nextQ.key);
        return copy;
      });
      setQueue((prev) => [...prev, nextQ]);
      setCurrentIdx((idx) => idx + 1);
      startQuestionClock();
      setTimeout(() => inputRef.current?.focus(), 20);
      return;
    }

    if (currentIdx + 1 >= queue.length) {
      if (mode === 'daily') {
        const correctCount = sessionOutcomes.filter((o) => o.isCorrect).length;
        const score = sessionOutcomes.reduce((s, o) => s + o.pointsAwarded, 0);
        const total = sessionOutcomes.length;
        recordDailyCompletion({
          dateKey: getTodayDateKey(),
          score,
          correctCount,
          totalQuestions: total,
          accuracy: total ? Math.round((correctCount / total) * 100) : 0,
          elapsedMs: computeElapsedMs(sessionStartRef.current, performance.now()),
          completedAt: Date.now(),
        });
      }
      setPhase('summary');
      return;
    }

    setCurrentIdx((idx) => idx + 1);
    startQuestionClock();
    setTimeout(() => inputRef.current?.focus(), 20);
  };

  const sessionScore = useMemo(
    () => sessionOutcomes.reduce((sum, o) => sum + o.pointsAwarded, 0),
    [sessionOutcomes]
  );
  const sessionCorrect = useMemo(
    () => sessionOutcomes.filter((o) => o.isCorrect).length,
    [sessionOutcomes]
  );
  const sessionAccuracy = sessionOutcomes.length
    ? Math.round((sessionCorrect / sessionOutcomes.length) * 100)
    : 0;

  if (phase === 'setup') {
    return (
      <div className="space-y-6 animate-fade-in">
        <header className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5">
            <Dumbbell className="w-7 h-7 text-[#4338CA] dark:text-indigo-400" aria-hidden="true" />
            {t('practice.title')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{t('practice.subtitle')}</p>
        </header>

        {/* Mode Grid */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t('practice.selectMode')}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {MODES.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                data-testid={`mode-${m}`}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                  mode === m
                    ? 'bg-indigo-50/70 dark:bg-indigo-950/40 border-[#4338CA] shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm">{t(`practice.modes.${m}`)}</span>
                  {m === 'revision' && (
                    <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200 tabular-nums">
                      {state.revisionQueue.length}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {t(`practice.modeDesc.${m}`)}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Configuration */}
        {mode !== 'daily' && mode !== 'revision' && (
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              {mode !== 'custom' && (
                <div className="space-y-1.5">
                  <label htmlFor="practice-tech" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {t('practice.selectTechnique')}
                  </label>
                  <select
                    id="practice-tech"
                    value={technique}
                    onChange={(e) => setTechnique(e.target.value as TechniqueId)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium"
                  >
                    {TECHNIQUE_LIST.map((tech) => (
                      <option key={tech.id} value={tech.id}>
                        {t(`techniques.${tech.id}.name`)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="practice-diff" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {t('practice.selectDifficulty')}
                </label>
                <select
                  id="practice-diff"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium"
                >
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>
                      {t(`difficulties.${d}`)}
                    </option>
                  ))}
                </select>
              </div>

              {mode === 'custom' && (
                <div className="space-y-1.5">
                  <label htmlFor="practice-count" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    {t('practice.questionCount')}
                  </label>
                  <input
                    id="practice-count"
                    type="number"
                    min={1}
                    max={50}
                    value={customCount}
                    onChange={(e) => setCustomCount(Math.max(1, Math.min(50, Number(e.target.value) || 10)))}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm tabular-nums"
                  />
                </div>
              )}
            </div>

            {mode === 'custom' && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {t('practice.selectTechniques')}
                </span>
                <div className="flex flex-wrap gap-2">
                  {TECHNIQUE_LIST.map((tech) => {
                    const active = customTechniques.includes(tech.id);
                    return (
                      <button
                        key={tech.id}
                        type="button"
                        onClick={() => toggleCustomTechnique(tech.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#4338CA] border-[#4338CA] text-white'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {t(`techniques.${tech.id}.short`)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Scoring Rules */}
        <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/70 dark:border-indigo-800 p-4 text-sm">
          <div className="font-bold text-[#4338CA] dark:text-indigo-200">
            {t('practice.scoringRulesTitle')}
          </div>
          <p className="text-slate-700 dark:text-slate-300 mt-1 text-xs leading-relaxed">
            {t('practice.scoringRulesBody')}
          </p>
        </div>

        <button
          type="button"
          onClick={() => startSession(mode)}
          data-testid="start-practice-btn"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] text-white font-bold text-sm shadow-md transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          {t('practice.startSession')}
        </button>
      </div>
    );
  }

  if (phase === 'summary') {
    return (
      <div className="space-y-6 max-w-2xl mx-auto animate-fade-in">
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 text-center shadow-sm space-y-5">
          <Trophy className="w-12 h-12 text-[#F59E0B] mx-auto" aria-hidden="true" />
          <h1 className="text-2xl sm:text-3xl font-extrabold">{t('practice.sessionSummary')}</h1>

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40">
              <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                {t('common.score')}
              </div>
              <div className="text-2xl font-extrabold tabular-nums text-[#4338CA] dark:text-indigo-200 mt-1">
                {sessionScore}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40">
              <div className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                {t('common.accuracy')}
              </div>
              <div className="text-2xl font-extrabold tabular-nums text-[#0D9488] dark:text-teal-200 mt-1">
                {sessionAccuracy}%
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                {t('common.correct')}
              </div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">
                {sessionCorrect}/{sessionOutcomes.length}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <button
              type="button"
              onClick={() => startSession(mode)}
              className="px-5 py-2.5 rounded-xl bg-[#4338CA] text-white font-semibold text-sm hover:bg-[#3730A3] cursor-pointer"
            >
              {t('common.retry')}
            </button>
            <button
              type="button"
              onClick={() => setPhase('setup')}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-sm hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {t('practice.backToSetup')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Empty revision queue state
  if (mode === 'revision' && !activeQuestion) {
    return (
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center max-w-xl mx-auto space-y-4">
        <RotateCcw className="w-10 h-10 text-[#0D9488] mx-auto" aria-hidden="true" />
        <h2 className="text-xl font-bold">{t('practice.revisionEmptyTitle')}</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">{t('practice.revisionEmptyDesc')}</p>
        <button
          type="button"
          onClick={() => setPhase('setup')}
          className="px-5 py-2.5 rounded-xl bg-[#4338CA] text-white text-sm font-semibold cursor-pointer"
        >
          {t('practice.backToSetup')}
        </button>
      </div>
    );
  }

  if (!activeQuestion) return null;

  const isUnlimited = mode === 'guided' || mode === 'unlimited';
  const hintStep = activeQuestion.solution.steps[0];

  return (
    <div className="space-y-5 max-w-3xl mx-auto animate-fade-in">
      {/* Session Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
          <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-[#4338CA] dark:bg-indigo-900/50 dark:text-indigo-200 tabular-nums">
            {isUnlimited
              ? t('practice.unlimitedBadge', { current: currentIdx + 1 })
              : t('practice.questionNumber', { current: currentIdx + 1, total: queue.length })}
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            {t(`difficulties.${activeQuestion.difficulty}`)}
          </span>
        </div>

        <div className="flex items-center gap-4 text-sm font-bold tabular-nums">
          <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300" data-testid="practice-timer">
            <Timer className="w-4 h-4" aria-hidden="true" />
            {formatDurationMs(elapsedDisplayMs)}
          </span>
          <span className="text-[#0D9488] dark:text-teal-300" data-testid="practice-score">
            {t('common.score')}: {sessionScore}
          </span>
          <button
            type="button"
            onClick={() => setPhase('summary')}
            className="text-xs font-semibold px-3 py-1 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            {t('practice.quitSession')}
          </button>
        </div>
      </div>

      {/* Question Card */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            data-testid="locked-method-badge"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-teal-50 dark:bg-teal-950/50 text-[#0D9488] dark:text-teal-300 border border-teal-200 dark:border-teal-800"
          >
            {t('common.activeMethodLocked', {
              name: t(`techniques.${activeQuestion.techniqueId}.short`),
            })}
          </span>

          <button
            type="button"
            onClick={() => {
              setShowHint((v) => !v);
              if (!showHint && currentOutcome === null) setHintUsedForCurrent(true);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            {showHint ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showHint ? t('practice.hideHint') : t('practice.hintBtn')}
          </button>
        </div>

        <div
          data-testid="practice-question"
          className="text-center text-3xl sm:text-5xl font-extrabold tracking-tight font-mono py-4 tabular-nums"
        >
          {activeQuestion.promptExpression}
        </div>

        {showHint && hintStep && (
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-sm text-amber-900 dark:text-amber-200 space-y-1">
            <div className="font-bold text-xs uppercase">{t(hintStep.titleKey, hintStep.params)}</div>
            <p>{t(hintStep.descriptionKey, hintStep.params)}</p>
            {hintUsedForCurrent && currentOutcome === null && (
              <p className="text-xs opacity-80">{t('practice.hintPenaltyNote')}</p>
            )}
          </div>
        )}

        {/* Answer Input Form */}
        {activeQuestion.answerType === 'boolean' ? (
          <div className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={currentOutcome !== null}
                onClick={() => evaluateAnswer(true)}
                className="py-3.5 rounded-xl bg-[#0D9488] hover:bg-teal-700 disabled:opacity-50 text-white font-bold text-sm cursor-pointer"
              >
                {t('practice.divisibleChoice')}
              </button>
              <button
                type="button"
                disabled={currentOutcome !== null}
                onClick={() => evaluateAnswer(false)}
                className="py-3.5 rounded-xl bg-slate-700 hover:bg-slate-800 disabled:opacity-50 text-white font-bold text-sm cursor-pointer"
              >
                {t('practice.notDivisibleChoice')}
              </button>
            </div>
            {currentOutcome !== null && (
              <button
                ref={nextBtnRef}
                type="button"
                onClick={handleNext}
                data-testid="practice-next-btn"
                className="w-full py-3 rounded-xl bg-[#4338CA] text-white font-bold text-sm cursor-pointer"
              >
                {t('practice.nextQuestion')}
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3" noValidate>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                ref={inputRef}
                type="text"
                inputMode="numeric"
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                disabled={currentOutcome !== null}
                data-testid="practice-answer-input"
                placeholder={t('practice.answerPlaceholder')}
                autoComplete="off"
                className="flex-1 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-lg font-mono font-bold tabular-nums disabled:opacity-60"
              />
              {currentOutcome === null ? (
                <button
                  type="submit"
                  data-testid="practice-submit-btn"
                  className="px-6 py-3 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] text-white font-bold text-sm shadow-sm cursor-pointer"
                >
                  {t('practice.submitAnswer')}
                </button>
              ) : (
                <button
                  ref={nextBtnRef}
                  type="button"
                  onClick={handleNext}
                  data-testid="practice-next-btn"
                  className="px-6 py-3 rounded-xl bg-[#0D9488] hover:bg-teal-700 text-white font-bold text-sm shadow-sm cursor-pointer"
                >
                  {t('practice.nextQuestion')}
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">{t('practice.keyboardTip')}</p>
          </form>
        )}

        {inputError && (
          <div
            role="alert"
            className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-sm text-rose-700 dark:text-rose-200"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{inputError}</span>
          </div>
        )}

        {/* Result Feedback */}
        {currentOutcome && (
          <div
            data-testid="practice-feedback"
            role="status"
            className={`p-4 rounded-2xl border flex items-center gap-3 font-bold text-sm sm:text-base ${
              currentOutcome.isCorrect
                ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-300 dark:border-teal-800 text-teal-800 dark:text-teal-200'
                : 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
            }`}
          >
            {currentOutcome.isCorrect ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {currentOutcome.isCorrect
                ? t('practice.correctFeedback', { points: currentOutcome.pointsAwarded })
                : t('practice.incorrectFeedback', { expected: currentOutcome.expectedLabel })}
            </span>
          </div>
        )}
      </div>

      {/* Step-by-Step Solution after answering */}
      {currentOutcome && <StepVisualizer result={activeQuestion.solution} compact={mode !== 'guided'} />}
    </div>
  );
};
