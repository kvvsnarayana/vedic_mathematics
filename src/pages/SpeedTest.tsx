import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Play, RotateCcw, Timer, Trophy, XCircle } from 'lucide-react';
import {
  generateQuestion,
  getTodayDateKey,
  parseIntegerInput,
  type DifficultyLevel,
  type GeneratedQuestion,
  type TechniqueId,
} from '../math';
import { useApp } from '../store/AppContext';
import {
  calculateQuestionScore,
  computeElapsedMs,
  computeRemainingSeconds,
} from '../store/scoring';

const SPRINT_DURATION_MS = 60_000;

const MIXES: Record<string, TechniqueId[]> = {
  mixAll: ['nikhilam', 'urdhva', 'square_ending_5', 'near_base_square', 'multiply_5', 'multiply_9', 'multiply_11', 'multiply_25', 'multiply_99'],
  mixMult: ['nikhilam', 'urdhva'],
  mixSpecial: ['multiply_5', 'multiply_9', 'multiply_11', 'multiply_25', 'multiply_99'],
  mixSquare: ['square_ending_5', 'near_base_square'],
};

const DIFFICULTIES: DifficultyLevel[] = ['beginner', 'intermediate', 'advanced', 'expert'];

export const SpeedTest: React.FC = () => {
  const { t, state, recordAttempt, recordSpeedResult } = useApp();
  const [mixKey, setMixKey] = useState<string>('mixAll');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('beginner');
  const [phase, setPhase] = useState<'ready' | 'running' | 'done'>('ready');

  const [currentQuestion, setCurrentQuestion] = useState<GeneratedQuestion | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [lastFlash, setLastFlash] = useState<'ok' | 'err' | null>(null);
  const [finishMeta, setFinishMeta] = useState<{ isNewBest: boolean; previousBest: number | null } | null>(null);

  const endAtRef = useRef<number>(0);
  const qStartRef = useRef<number>(0);
  const seenKeysRef = useRef<Set<string>>(new Set());
  const scoredIdsRef = useRef<Set<string>>(new Set());
  const statsRef = useRef({ score: 0, correct: 0, total: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  const bestKey = `${mixKey}:${difficulty}`;
  const currentBest = state.speedBests[bestKey] ?? null;

  const pickNextQuestion = useCallback(() => {
    const pool = MIXES[mixKey] ?? MIXES.mixAll;
    const techId = pool[Math.floor(Math.random() * pool.length)];
    const q = generateQuestion({
      techniqueId: techId,
      difficulty,
      excludeKeys: seenKeysRef.current,
    });
    seenKeysRef.current.add(q.key);
    setCurrentQuestion(q);
    setAnswerText('');
    qStartRef.current = performance.now();
    setTimeout(() => inputRef.current?.focus(), 10);
  }, [mixKey, difficulty]);

  const finishSprint = useCallback(() => {
    const { score: s, correct: c, total: tot } = statsRef.current;
    const accuracy = tot > 0 ? Math.round((c / tot) * 100) : 0;
    const outcome = recordSpeedResult({
      mixKey,
      difficulty,
      score: s,
      correctCount: c,
      totalAttempts: tot,
      accuracy,
      achievedAt: Date.now(),
    });
    setFinishMeta({
      isNewBest: outcome.isNewBest,
      previousBest: outcome.previousBest?.score ?? null,
    });
    setPhase('done');
  }, [mixKey, difficulty, recordSpeedResult]);

  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      const rem = computeRemainingSeconds(endAtRef.current, performance.now());
      setSecondsLeft(rem);
      if (rem <= 0) {
        window.clearInterval(id);
        finishSprint();
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, finishSprint]);

  const startSprint = () => {
    seenKeysRef.current = new Set();
    scoredIdsRef.current = new Set();
    statsRef.current = { score: 0, correct: 0, total: 0 };
    setScore(0);
    setCorrectCount(0);
    setTotalAttempts(0);
    setLastFlash(null);
    setFinishMeta(null);
    setSecondsLeft(60);
    endAtRef.current = performance.now() + SPRINT_DURATION_MS;
    setPhase('running');
    pickNextQuestion();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'running' || !currentQuestion) return;
    if (scoredIdsRef.current.has(currentQuestion.id)) return;

    const parsed = parseIntegerInput(answerText, {
      min: 0,
      max: 999_999_999_999,
      allowNegative: false,
    });
    if (!parsed.ok) return;

    const expected = currentQuestion.expectedNumber ?? 0;
    const isCorrect = parsed.value === expected;
    const elapsedMs = computeElapsedMs(qStartRef.current, performance.now());
    const pts = calculateQuestionScore({
      isCorrect,
      difficulty,
      usedHint: false,
      alreadyScored: scoredIdsRef.current.has(currentQuestion.id),
    });

    scoredIdsRef.current.add(currentQuestion.id);

    statsRef.current = {
      score: statsRef.current.score + pts,
      correct: statsRef.current.correct + (isCorrect ? 1 : 0),
      total: statsRef.current.total + 1,
    };

    setScore(statsRef.current.score);
    setCorrectCount(statsRef.current.correct);
    setTotalAttempts(statsRef.current.total);
    setLastFlash(isCorrect ? 'ok' : 'err');
    window.setTimeout(() => setLastFlash(null), 450);

    recordAttempt(
      {
        id: currentQuestion.id,
        questionKey: currentQuestion.key,
        techniqueId: currentQuestion.techniqueId,
        difficulty,
        mode: 'speed60',
        promptExpression: currentQuestion.promptExpression,
        userAnswerLabel: String(parsed.value),
        expectedLabel: String(expected),
        isCorrect,
        pointsAwarded: pts,
        usedHint: false,
        elapsedMs,
        timestamp: Date.now(),
        dateKey: getTodayDateKey(),
      },
      isCorrect
        ? undefined
        : {
            key: currentQuestion.key,
            techniqueId: currentQuestion.techniqueId,
            difficulty,
            a: currentQuestion.a,
            b: currentQuestion.b,
            base: currentQuestion.base,
            promptExpression: currentQuestion.promptExpression,
            answerType: 'number',
            expectedNumber: expected,
          }
    );

    pickNextQuestion();
  };

  const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 0;

  return (
    <div className="space-y-6 max-w-3xl mx-auto animate-fade-in">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2.5">
          <Timer className="w-7 h-7 text-[#F59E0B]" aria-hidden="true" />
          {t('speedTest.title')}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">{t('speedTest.subtitle')}</p>
      </header>

      {phase === 'ready' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="speed-mix" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {t('speedTest.selectMix')}
                </label>
                <select
                  id="speed-mix"
                  value={mixKey}
                  onChange={(e) => setMixKey(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium"
                >
                  {Object.keys(MIXES).map((k) => (
                    <option key={k} value={k}>
                      {t(`speedTest.${k}`)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="speed-diff" className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  {t('speedTest.selectDifficulty')}
                </label>
                <select
                  id="speed-diff"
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
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <Trophy className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                {t('speedTest.bestScoreCard')}
              </div>
              <span className="font-mono font-bold tabular-nums text-sm">
                {currentBest
                  ? `${currentBest.score} ${t('common.points')} · ${currentBest.accuracy}%`
                  : t('speedTest.noBestYet')}
              </span>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">{t('speedTest.sprintScoringNote')}</p>

            <button
              type="button"
              onClick={startSprint}
              data-testid="speed-start-btn"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] text-white font-bold text-sm shadow-md cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              {t('speedTest.startTest')}
            </button>
          </div>
        </div>
      )}

      {phase === 'running' && currentQuestion && (
        <div className="space-y-5">
          {/* Progress Bar */}
          <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-100 ${
                secondsLeft <= 10 ? 'bg-rose-500' : 'bg-[#0D9488]'
              }`}
              style={{ width: `${(secondsLeft / 60) * 100}%` }}
            />
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">{t('speedTest.timeLeft')}</div>
              <div
                data-testid="speed-time-left"
                className={`text-2xl font-extrabold tabular-nums ${
                  secondsLeft <= 10 ? 'text-rose-600 dark:text-rose-400' : ''
                }`}
              >
                {secondsLeft}s
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">{t('common.score')}</div>
              <div data-testid="speed-score" className="text-2xl font-extrabold tabular-nums text-[#4338CA] dark:text-indigo-300">
                {score}
              </div>
            </div>
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">{t('common.accuracy')}</div>
              <div className="text-2xl font-extrabold tabular-nums text-[#0D9488] dark:text-teal-300">
                {totalAttempts ? `${accuracy}%` : '—'}
              </div>
            </div>
          </div>

          <div
            className={`rounded-3xl border bg-white dark:bg-slate-900 p-6 sm:p-10 shadow-sm text-center space-y-6 transition-colors ${
              lastFlash === 'ok'
                ? 'border-teal-400 ring-2 ring-teal-200 dark:ring-teal-900'
                : lastFlash === 'err'
                ? 'border-rose-400 ring-2 ring-rose-200 dark:ring-rose-900'
                : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-[#4338CA] dark:text-indigo-300">
                {t(`techniques.${currentQuestion.techniqueId}.short`)}
              </span>
              {lastFlash === 'ok' && <CheckCircle2 className="w-5 h-5 text-[#0D9488]" />}
              {lastFlash === 'err' && <XCircle className="w-5 h-5 text-rose-500" />}
            </div>

            <div data-testid="speed-question" className="text-4xl sm:text-5xl font-extrabold font-mono tabular-nums">
              {currentQuestion.promptExpression}
            </div>

            <form onSubmit={handleSubmit} className="max-w-md mx-auto flex gap-2" noValidate>
              <input
                ref={inputRef}
                type="text"
                inputMode="numeric"
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                data-testid="speed-answer-input"
                placeholder={t('practice.answerPlaceholder')}
                autoComplete="off"
                className="flex-1 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-lg font-mono font-bold text-center tabular-nums"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-[#4338CA] hover:bg-[#3730A3] text-white font-bold text-sm cursor-pointer"
              >
                {t('common.submit')}
              </button>
            </form>

            <button
              type="button"
              onClick={finishSprint}
              data-testid="speed-stop-btn"
              className="text-xs font-semibold text-slate-500 hover:text-rose-600 cursor-pointer"
            >
              {t('speedTest.stopEarly')}
            </button>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div
          data-testid="speed-summary"
          className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 shadow-sm text-center space-y-5"
        >
          <Trophy className="w-12 h-12 text-[#F59E0B] mx-auto" aria-hidden="true" />
          <h2 className="text-2xl sm:text-3xl font-extrabold">{t('speedTest.resultTitle')}</h2>

          {finishMeta?.isNewBest && score > 0 && (
            <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-900/50 dark:text-amber-200 text-xs font-bold">
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              {t('speedTest.newPersonalBest')}
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40">
              <div className="text-xs text-slate-600 dark:text-slate-300">{t('common.score')}</div>
              <div className="text-2xl font-extrabold tabular-nums text-[#4338CA] dark:text-indigo-200 mt-1">
                {score}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40">
              <div className="text-xs text-slate-600 dark:text-slate-300">{t('speedTest.questionsPerMin')}</div>
              <div className="text-2xl font-extrabold tabular-nums text-[#0D9488] dark:text-teal-200 mt-1">
                {correctCount}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800">
              <div className="text-xs text-slate-600 dark:text-slate-300">{t('common.attempts')}</div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">{totalAttempts}</div>
            </div>
            <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800">
              <div className="text-xs text-slate-600 dark:text-slate-300">{t('common.accuracy')}</div>
              <div className="text-2xl font-extrabold tabular-nums mt-1">{accuracy}%</div>
            </div>
          </div>

          {finishMeta?.previousBest !== null && finishMeta?.previousBest !== undefined && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t('speedTest.previousBest', { score: finishMeta.previousBest })}
            </p>
          )}

          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={startSprint}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#4338CA] text-white font-semibold text-sm hover:bg-[#3730A3] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              {t('speedTest.playAgain')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
