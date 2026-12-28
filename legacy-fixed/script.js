(() => {
  "use strict";

  const STORAGE_KEY = "vedicLeaderboard";
  const MIN_ANSWER = -1_000_000_000;
  const MAX_ANSWER = 1_000_000_000;

  const TEXT = {
    en: {
      title: "Vedic Mental Math Trainer",
      langLabel: "Language:",
      sutraLabel: "Choose a Sutra:",
      optNikhilam: "Nikhilam (Base Method)",
      optUrdhva: "Urdhva Tiryagbhyam",
      newProblem: "New Problem",
      placeholder: "Your Answer",
      submit: "Submit",
      retry: "Retry",
      time: "Time:",
      score: "Score:",
      leaderboard: "Leaderboard (Local)",
      promptStart: 'Press "New Problem" to begin',
      activeMethod: (name) => `Active method (locked): ${name}`,
      emptyAnswer: "Please enter an integer answer before submitting.",
      invalidAnswer: "Invalid input. Enter a whole number (digits only, optional minus sign).",
      outOfRange: `Answer must be between ${MIN_ANSWER} and ${MAX_ANSWER}.`,
      alreadyScored: "This question has already been scored. Start a new problem to earn more points.",
      correct: (pts) => `Correct! (+${pts} pts)`,
      incorrect: (ans) => `Incorrect. Expected ${ans}. Try again or start a new problem.`,
      noProblem: "Generate a problem first.",
      emptyBoard: "No recorded scores yet.",
      boardItem: (rank, entry) => `#${rank} - ${entry.score} pts in ${entry.time}s`,
      methodNames: {
        nikhilam: "Nikhilam (Base Method)",
        urdhva: "Urdhva Tiryagbhyam",
      },
    },
    te: {
      title: "వేద గణిత మానసిక శిక్షణ",
      langLabel: "భాష:",
      sutraLabel: "సూత్రాన్ని ఎంచుకోండి:",
      optNikhilam: "నిఖిలం (ఆధార పద్ధతి)",
      optUrdhva: "ఊర్ధ్వ తిర్యగ్భ్యామ్",
      newProblem: "కొత్త ప్రశ్న",
      placeholder: "మీ సమాధానం",
      submit: "సమర్పించండి",
      retry: "మళ్లీ ప్రయత్నించండి",
      time: "సమయం:",
      score: "స్కోర్:",
      leaderboard: "లీడర్‌బోర్డ్ (స్థానికం)",
      promptStart: 'ప్రారంభించడానికి "కొత్త ప్రశ్న" నొక్కండి',
      activeMethod: (name) => `ప్రస్తుత పద్ధతి (లాక్ చేయబడింది): ${name}`,
      emptyAnswer: "దయచేసి సమర్పించే ముందు పూర్ణాంక సమాధానం నమోదు చేయండి.",
      invalidAnswer: "చెల్లని ఇన్‌పుట్. కేవలం పూర్ణాంకాన్ని నమోదు చేయండి.",
      outOfRange: `సమాధానం ${MIN_ANSWER} మరియు ${MAX_ANSWER} మధ్య ఉండాలి.`,
      alreadyScored: "ఈ ప్రశ్నకు ఇప్పటికే స్కోర్ నమోదైంది. మరిన్ని పాయింట్ల కోసం కొత్త ప్రశ్న ప్రారంభించండి.",
      correct: (pts) => `సరైనది! (+${pts} పాయింట్లు)`,
      incorrect: (ans) => `తప్పు. సరైన సమాధానం ${ans}. మళ్లీ ప్రయత్నించండి లేదా కొత్త ప్రశ్న తీసుకోండి.`,
      noProblem: "ముందుగా ఒక ప్రశ్నను సృష్టించండి.",
      emptyBoard: "ఇంకా స్కోర్‌లు నమోదు కాలేదు.",
      boardItem: (rank, entry) => `#${rank} - ${entry.time} సెకన్లలో ${entry.score} పాయింట్లు`,
      methodNames: {
        nikhilam: "నిఖిలం (ఆధార పద్ధతి)",
        urdhva: "ఊర్ధ్వ తిర్యగ్భ్యామ్",
      },
    },
  };

  let state = {
    lang: "en",
    score: 0,
    elapsedSeconds: 0,
    startTimeMs: null,
    timerId: null,
    currentProblem: null, // { a, b, method, answer, scored, attempts }
    lastOutcome: null, // null | { kind: 'empty'|'invalid'|'range'|'alreadyScored'|'correct'|'incorrect'|'noProblem' }
  };

  const els = {};

  function safeReadLeaderboard() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (entry) =>
            entry &&
            typeof entry === "object" &&
            Number.isFinite(entry.score) &&
            entry.score >= 0 &&
            Number.isFinite(entry.time) &&
            entry.time >= 0
        )
        .map((entry) => ({
          score: Math.floor(entry.score),
          time: Math.max(0, Math.round(entry.time * 100) / 100),
          method: entry.method === "nikhilam" || entry.method === "urdhva" ? entry.method : undefined,
        }));
    } catch {
      return [];
    }
  }

  function safeWriteLeaderboard(entries) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, 5)));
    } catch {
      // Ignore storage quota/privacy mode failures safely.
    }
  }

  function nikhilamMultiply(a, b) {
    const base = 100;
    const aDev = a - base;
    const bDev = b - base;
    const left = a + bDev;
    const right = aDev * bDev;
    return left * base + right;
  }

  function urdhvaMultiply(a, b) {
    const aDigits = String(a).split("").map(Number).reverse();
    const bDigits = String(b).split("").map(Number).reverse();
    const totalCols = aDigits.length + bDigits.length - 1;
    const out = [];
    let carry = 0;

    for (let col = 0; col < totalCols; col++) {
      let colSum = carry;
      for (let i = 0; i <= col; i++) {
        const j = col - i;
        if (i < aDigits.length && j < bDigits.length) {
          colSum += aDigits[i] * bDigits[j];
        }
      }
      out.push(colSum % 10);
      carry = Math.floor(colSum / 10);
    }

    while (carry > 0) {
      out.push(carry % 10);
      carry = Math.floor(carry / 10);
    }

    return Number(out.reverse().join(""));
  }

  function getExplanation(a, b, method, lang = "en") {
    if (method === "nikhilam") {
      const base = 100;
      const aDiff = base - a;
      const bDiff = base - b;
      const left = a - bDiff;
      const right = aDiff * bDiff;
      const rightPadded = String(right).padStart(2, "0");
      const result = left * base + right;

      if (lang === "te") {
        return [
          "నిఖిలం (ఆధార పద్ధతి) వివరణ:",
          `1. ఆధారం = ${base}`,
          `2. లోటులు: ${base} - ${a} = ${aDiff}, ${base} - ${b} = ${bDiff}`,
          `3. ఎడమ భాగం: ${a} - ${bDiff} = ${left}`,
          `4. కుడి భాగం: ${aDiff} × ${bDiff} = ${right} (2 అంకెలు: ${rightPadded})`,
          `5. తుది సమాధానం: ${left} × ${base} + ${right} = ${result}`,
        ].join("\n");
      }

      return [
        "Nikhilam Explanation:",
        `1. Base = ${base}`,
        `2. Deficits: ${base} - ${a} = ${aDiff}, ${base} - ${b} = ${bDiff}`,
        `3. Left part: ${a} - ${bDiff} = ${left}`,
        `4. Right part: ${aDiff} × ${bDiff} = ${right} (2 digits: ${rightPadded})`,
        `5. Final result: ${left} × ${base} + ${right} = ${result}`,
      ].join("\n");
    }

    const a1 = Math.floor(a / 10);
    const a0 = a % 10;
    const b1 = Math.floor(b / 10);
    const b0 = b % 10;
    const step1 = a0 * b0;
    const step2 = a1 * b0 + a0 * b1;
    const step3 = a1 * b1;
    const carry1 = Math.floor(step1 / 10);
    const unit1 = step1 % 10;
    const sum2 = step2 + carry1;
    const carry2 = Math.floor(sum2 / 10);
    const unit2 = sum2 % 10;
    const sum3 = step3 + carry2;
    const result = sum3 * 100 + unit2 * 10 + unit1;

    if (lang === "te") {
      return [
        "ఊర్ధ్వ తిర్యగ్భ్యామ్ వివరణ:",
        `1. ${a} → (${a1}, ${a0}), ${b} → (${b1}, ${b0})`,
        `2. ఒకట్ల స్థానం: ${a0} × ${b0} = ${step1} (అంకె ${unit1}, శేషం ${carry1})`,
        `3. అడ్డ గుణకారం: ${a1}×${b0} + ${a0}×${b1} = ${step2}; శేషంతో = ${sum2} (అంకె ${unit2}, శేషం ${carry2})`,
        `4. పదుల స్థానం: ${a1} × ${b1} = ${step3}; శేషంతో = ${sum3}`,
        `5. తుది సమాధానం: ${result}`,
      ].join("\n");
    }

    return [
      "Urdhva Tiryagbhyam Explanation:",
      `1. Split ${a} into (${a1}, ${a0}) and ${b} into (${b1}, ${b0})`,
      `2. Units (vertical): ${a0} × ${b0} = ${step1} (write ${unit1}, carry ${carry1})`,
      `3. Crosswise: ${a1}×${b0} + ${a0}×${b1} = ${step2}; plus carry ${carry1} = ${sum2} (write ${unit2}, carry ${carry2})`,
      `4. Tens (vertical): ${a1} × ${b1} = ${step3}; plus carry ${carry2} = ${sum3}`,
      `5. Final result: ${result}`,
    ].join("\n");
  }

  function validateAnswerInput(raw) {
    const trimmed = String(raw ?? "").trim();
    if (trimmed === "") return { ok: false, kind: "empty" };
    if (!/^-?\d+$/.test(trimmed)) return { ok: false, kind: "invalid" };
    const value = Number(trimmed);
    if (!Number.isSafeInteger(value) || value < MIN_ANSWER || value > MAX_ANSWER) {
      return { ok: false, kind: "range" };
    }
    return { ok: true, value };
  }

  function stopTimer() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    if (state.startTimeMs !== null) {
      state.elapsedSeconds = Math.max(0, Math.floor((Date.now() - state.startTimeMs) / 1000));
      state.startTimeMs = null;
    }
    if (els.timer) els.timer.innerText = String(state.elapsedSeconds);
  }

  function resetTimer() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    state.startTimeMs = null;
    state.elapsedSeconds = 0;
    if (els.timer) els.timer.innerText = "0";
  }

  function startTimer() {
    resetTimer();
    state.startTimeMs = Date.now();
    state.timerId = setInterval(() => {
      if (state.startTimeMs === null) return;
      state.elapsedSeconds = Math.max(0, Math.floor((Date.now() - state.startTimeMs) / 1000));
      if (els.timer) els.timer.innerText = String(state.elapsedSeconds);
    }, 250);
  }

  function updateLeaderboard(timeTaken, method) {
    const leaderboard = safeReadLeaderboard();
    leaderboard.push({ score: state.score, time: timeTaken, method });
    leaderboard.sort((x, y) => y.score - x.score || x.time - y.time);
    safeWriteLeaderboard(leaderboard);
    renderLeaderboard();
  }

  function renderLeaderboard() {
    if (!els.leaderboard) return;
    const t = TEXT[state.lang];
    const leaderboard = safeReadLeaderboard();
    els.leaderboard.innerHTML = "";

    if (leaderboard.length === 0) {
      const li = document.createElement("li");
      li.innerText = t.emptyBoard;
      els.leaderboard.appendChild(li);
      return;
    }

    leaderboard.forEach((entry, index) => {
      const li = document.createElement("li");
      li.innerText = t.boardItem(index + 1, entry);
      els.leaderboard.appendChild(li);
    });
  }

  function renderFeedback() {
    const t = TEXT[state.lang];
    if (!els.feedback || !els.explanation) return;
    els.feedback.className = "feedback";

    if (!state.lastOutcome) {
      els.feedback.innerText = "";
      els.explanation.innerText = "";
      return;
    }

    const { kind } = state.lastOutcome;
    if (kind === "correct" && state.currentProblem) {
      els.feedback.classList.add("ok");
      els.feedback.innerText = t.correct(10);
      els.explanation.innerText = getExplanation(
        state.currentProblem.a,
        state.currentProblem.b,
        state.currentProblem.method,
        state.lang
      );
    } else if (kind === "incorrect" && state.currentProblem) {
      els.feedback.classList.add("err");
      els.feedback.innerText = t.incorrect(state.currentProblem.answer);
      els.explanation.innerText = getExplanation(
        state.currentProblem.a,
        state.currentProblem.b,
        state.currentProblem.method,
        state.lang
      );
    } else {
      els.feedback.classList.add("err");
      if (kind === "empty") els.feedback.innerText = t.emptyAnswer;
      else if (kind === "invalid") els.feedback.innerText = t.invalidAnswer;
      else if (kind === "range") els.feedback.innerText = t.outOfRange;
      else if (kind === "alreadyScored") els.feedback.innerText = t.alreadyScored;
      else if (kind === "noProblem") els.feedback.innerText = t.noProblem;
    }
  }

  function renderLanguage() {
    const t = TEXT[state.lang];
    document.documentElement.lang = state.lang;
    if (els.appTitle) els.appTitle.innerText = t.title;
    if (els.langLabel) els.langLabel.innerText = t.langLabel;
    if (els.sutraLabel) els.sutraLabel.innerText = t.sutraLabel;
    if (els.optNikhilam) els.optNikhilam.innerText = t.optNikhilam;
    if (els.optUrdhva) els.optUrdhva.innerText = t.optUrdhva;
    if (els.newProblemBtn) els.newProblemBtn.innerText = t.newProblem;
    if (els.userAnswer) els.userAnswer.placeholder = t.placeholder;
    if (els.answerLabel) els.answerLabel.innerText = t.placeholder;
    if (els.submitBtn) els.submitBtn.innerText = t.submit;
    if (els.retryBtn) els.retryBtn.innerText = t.retry;
    if (els.timeLabel) els.timeLabel.innerText = t.time;
    if (els.scoreLabel) els.scoreLabel.innerText = t.score;
    if (els.leaderboardHeading) els.leaderboardHeading.innerText = t.leaderboard;

    if (state.currentProblem && els.activeMethodBadge) {
      els.activeMethodBadge.innerText = t.activeMethod(t.methodNames[state.currentProblem.method]);
    } else if (els.problemArea) {
      els.problemArea.innerText = t.promptStart;
    }

    renderFeedback();
    renderLeaderboard();
  }

  function generateProblem() {
    const method = els.sutraSelect.value === "urdhva" ? "urdhva" : "nikhilam";
    const a = method === "nikhilam"
      ? Math.floor(Math.random() * 10) + 90
      : Math.floor(Math.random() * 89) + 11;
    const b = method === "nikhilam"
      ? Math.floor(Math.random() * 10) + 90
      : Math.floor(Math.random() * 89) + 11;

    const answer = method === "nikhilam" ? nikhilamMultiply(a, b) : urdhvaMultiply(a, b);
    state.currentProblem = { a, b, method, answer, scored: false, attempts: 0 };
    state.lastOutcome = null;

    els.problemArea.innerText = `${a} × ${b}`;
    els.activeMethodBadge.innerText = TEXT[state.lang].activeMethod(TEXT[state.lang].methodNames[method]);
    els.userAnswer.value = "";
    els.userAnswer.focus();
    els.submitBtn.disabled = false;
    els.retryBtn.hidden = true;

    renderFeedback();
    startTimer();
  }

  function retryCurrentProblem() {
    if (!state.currentProblem || state.currentProblem.scored) return;
    state.lastOutcome = null;
    els.userAnswer.value = "";
    els.userAnswer.focus();
    els.submitBtn.disabled = false;
    els.retryBtn.hidden = true;
    renderFeedback();
    startTimer();
  }

  function checkAnswer(event) {
    if (event) event.preventDefault();

    if (!state.currentProblem) {
      state.lastOutcome = { kind: "noProblem" };
      renderFeedback();
      return;
    }

    if (state.currentProblem.scored) {
      state.lastOutcome = { kind: "alreadyScored" };
      renderFeedback();
      return;
    }

    const validation = validateAnswerInput(els.userAnswer.value);
    if (!validation.ok) {
      state.lastOutcome = { kind: validation.kind };
      renderFeedback();
      return;
    }

    stopTimer();
    state.currentProblem.attempts += 1;

    if (validation.value === state.currentProblem.answer) {
      state.currentProblem.scored = true;
      state.score += 10;
      state.lastOutcome = { kind: "correct" };
      els.score.innerText = String(state.score);
      els.submitBtn.disabled = true;
      els.retryBtn.hidden = true;
      updateLeaderboard(state.elapsedSeconds, state.currentProblem.method);
    } else {
      state.lastOutcome = { kind: "incorrect" };
      els.retryBtn.hidden = false;
    }

    renderFeedback();
  }

  function setLanguage() {
    state.lang = els.language.value === "te" ? "te" : "en";
    renderLanguage();
  }

  if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", () => {
      [
        "appTitle",
        "langLabel",
        "language",
        "sutraLabel",
        "sutraSelect",
        "optNikhilam",
        "optUrdhva",
        "newProblemBtn",
        "activeMethodBadge",
        "problemArea",
        "answerForm",
        "answerLabel",
        "userAnswer",
        "submitBtn",
        "retryBtn",
        "feedback",
        "explanation",
        "timeLabel",
        "timer",
        "scoreLabel",
        "score",
        "leaderboardHeading",
        "leaderboard",
      ].forEach((id) => {
        els[id] = document.getElementById(id);
      });

      els.language.addEventListener("change", setLanguage);
      els.newProblemBtn.addEventListener("click", generateProblem);
      els.answerForm.addEventListener("submit", checkAnswer);
      els.retryBtn.addEventListener("click", retryCurrentProblem);
      renderLanguage();
    });
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = {
      nikhilamMultiply,
      urdhvaMultiply,
      getExplanation,
      validateAnswerInput,
    };
  }
})();
