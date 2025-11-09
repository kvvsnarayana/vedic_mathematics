let currentAnswer = 0;
let score = 0;
let timer = 0;
let timerInterval;

function generateProblem() {
  const method = document.getElementById("sutraSelect").value;
  const a = Math.floor(Math.random() * 10) + 90;
  const b = Math.floor(Math.random() * 10) + 90;

  document.getElementById("problemArea").innerText = `${a} × ${b}`;
  currentAnswer = method === "nikhilam" ? nikhilamMultiply(a, b) : a * b;
  document.getElementById("feedback").innerText = "";
  document.getElementById("explanation").innerText = "";

  resetTimer();
  startTimer();
}

function checkAnswer() {
  const userInput = parseInt(document.getElementById("userAnswer").value);
  const feedback = document.getElementById("feedback");
  const explanation = document.getElementById("explanation");

  stopTimer();

  if (userInput === currentAnswer) {
    feedback.innerText = "🎉 Correct!";
    feedback.style.color = "green";
    score += 10;
    updateLeaderboard(timer);
  } else {
    feedback.innerText = `❌ Incorrect. Try again!`;
    feedback.style.color = "red";
  }

  document.getElementById("score").innerText = score;
  explanation.innerText = getExplanation();
}

function nikhilamMultiply(a, b) {
  const base = 100;
  const aDiff = base - a;
  const bDiff = base - b;
  const left = a - bDiff;
  const right = aDiff * bDiff;
  return left * base + right;
}

function getExplanation() {
  const method = document.getElementById("sutraSelect").value;
  if (method === "nikhilam") {
    return "Nikhilam: Subtract from base, cross-subtract, multiply differences, and combine.";
  } else {
    return "Ūrdhva: Multiply digits vertically and crosswise, then sum diagonals.";
  }
}

function startTimer() {
  timer = 0;
  timerInterval = setInterval(() => {
    timer++;
    document.getElementById("timer").innerText = timer;
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

function resetTimer() {
  stopTimer();
  document.getElementById("timer").innerText = "0";
}

function updateLeaderboard(timeTaken) {
  const leaderboard = JSON.parse(localStorage.getItem("vedicLeaderboard") || "[]");
  leaderboard.push({ score, time: timeTaken });
  leaderboard.sort((a, b) => b.score - a.score || a.time - b.time);
  localStorage.setItem("vedicLeaderboard", JSON.stringify(leaderboard.slice(0, 5)));
  renderLeaderboard();
}

function renderLeaderboard() {
  const list = document.getElementById("leaderboard");
  const leaderboard = JSON.parse(localStorage.getItem("vedicLeaderboard") || "[]");
  list.innerHTML = "";
  leaderboard.forEach((entry, index) => {
    const li = document.createElement("li");
    li.innerText = `#${index + 1} – ${entry.score} pts in ${entry.time}s`;
    list.appendChild(li);
  });
}

function setLanguage() {
  const lang = document.getElementById("language").value;
  const sutraLabel = document.getElementById("sutraLabel");
  if (lang === "te") {
    sutraLabel.innerText = "సూత్రాన్ని ఎంచుకోండి:";
    document.querySelector("h1").innerText = "🧠 వేద గణిత శిక్షణ";
  } else {
    sutraLabel.innerText = "Choose a Sutra:";
    document.querySelector("h1").innerText = "🧠 Vedic Mental Math Trainer";
  }
}

renderLeaderboard();
function getExplanation(a, b, method) {
  if (method === "nikhilam") {
    const base = 100;
    const aDiff = base - a;
    const bDiff = base - b;
    const left = a - bDiff;
    const right = aDiff * bDiff;
    const result = left * base + right;

    return `🧠 Nikhilam Explanation:
1. Base = ${base}
2. 100 - ${a} = ${aDiff}, 100 - ${b} = ${bDiff}
3. Left part = ${a} - ${bDiff} = ${left}
4. Right part = ${aDiff} × ${bDiff} = ${right}
5. Final result = ${left} × ${base} + ${right} = ${result}`;
  } else {
    // Ūrdhva Tiryagbhyām (simplified for 2-digit × 2-digit)
    const a1 = Math.floor(a / 10), a0 = a % 10;
    const b1 = Math.floor(b / 10), b0 = b % 10;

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

    return `🧠 Ūrdhva Tiryagbhyām Explanation:
1. Split ${a} as ${a1} and ${a0}, ${b} as ${b1} and ${b0}
2. Step 1 (units × units): ${a0} × ${b0} = ${step1}
3. Step 2 (crosswise): ${a1}×${b0} + ${a0}×${b1} = ${step2}
4. Step 3 (tens × tens): ${a1} × ${b1} = ${step3}
5. Combine with carries:
   - Units: ${unit1}
   - Tens: ${unit2}
   - Hundreds+: ${sum3}
6. Final result = ${result}`;
  }
}
function checkAnswer() {
  const userInput = parseInt(document.getElementById("userAnswer").value);
  const feedback = document.getElementById("feedback");
  const explanation = document.getElementById("explanation");
  const method = document.getElementById("sutraSelect").value;
  const [a, b] = document.getElementById("problemArea").innerText.split("×").map(x => parseInt(x.trim()));

  stopTimer();

  if (userInput === currentAnswer) {
    feedback.innerText = "🎉 Correct!";
    feedback.style.color = "green";
    score += 10;
    updateLeaderboard(timer);
  } else {
    feedback.innerText = `❌ Incorrect. Try again!`;
    feedback.style.color = "red";
  }

  document.getElementById("score").innerText = score;
  explanation.innerText = getExplanation(a, b, method);
}
