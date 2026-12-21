import {
  QUESTIONS_PER_ROUND,
  difficultyLabel,
  filterByDifficulty,
  loadHistory,
  pickRoundQuestions,
  rankForScore,
  saveRoundResult,
  shuffleChoices,
} from "./js/game-logic.js";

const app = document.getElementById("app");

const state = {
  questions: [],
  difficulty: "easy",
  round: [],
  index: 0,
  score: 0,
  answers: [],
  locked: false,
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function categoryClass(category) {
  return category === "名所" ? "category-spot" : "category-food";
}

async function loadQuestions() {
  const response = await fetch("./data/questions.json", { cache: "no-store" });
  if (!response.ok) {
    throw new Error("問題データの読み込みに失敗しました。");
  }
  const data = await response.json();
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("問題データが空です。");
  }
  return data;
}

function renderError(message) {
  app.innerHTML = `
    <section class="panel">
      <p class="error-text">${escapeHtml(message)}</p>
      <div class="nav-row">
        <button class="primary-btn" type="button" id="retry-load">再読み込み</button>
      </div>
    </section>
  `;
  document.getElementById("retry-load")?.addEventListener("click", () => {
    window.location.reload();
  });
}

function historySummary(history, difficulty) {
  const entry = history[difficulty];
  if (!entry || entry.plays === 0) {
    return "まだプレイ記録はありません";
  }
  return `最高 ${entry.best} / 10　前回 ${entry.last} / 10　プレイ ${entry.plays} 回`;
}

function renderStart() {
  const history = loadHistory();
  app.innerHTML = `
    <section class="panel">
      <h2 class="section-title">難易度を選ぶ</h2>
      <p class="muted">選んだ難易度から、重複なしで10問を出題します。選択肢の並びも毎回変わります。</p>
      <div class="difficulty-grid">
        <button class="diff-btn easy" type="button" data-difficulty="easy">
          <strong>やさしい</strong>
          <span>誰もが知る名所と定番の名物</span>
          <span class="history-line">${escapeHtml(historySummary(history, "easy"))}</span>
        </button>
        <button class="diff-btn normal" type="button" data-difficulty="normal">
          <strong>ふつう</strong>
          <span>各地で親しまれる名物と名所</span>
          <span class="history-line">${escapeHtml(historySummary(history, "normal"))}</span>
        </button>
        <button class="diff-btn hard" type="button" data-difficulty="hard">
          <strong>むずかしい</strong>
          <span>郷土史や伝統工芸まで踏み込む問題</span>
          <span class="history-line">${escapeHtml(historySummary(history, "hard"))}</span>
        </button>
        <button class="diff-btn mix" type="button" data-difficulty="mix">
          <strong>全難易度ミックス</strong>
          <span>500問すべてから10問を出題</span>
          <span class="history-line">${escapeHtml(historySummary(history, "mix"))}</span>
        </button>
      </div>
    </section>
    <section class="panel history-card">
      <h2 class="section-title">このゲームについて</h2>
      <p class="history-note">全500問。やさしい167問、ふつう167問、むずかしい166問です。成績はこの端末のブラウザに保存されます。</p>
    </section>
    <p class="copyright">©2026 Zeronicle</p>
  `;

  app.querySelectorAll("[data-difficulty]").forEach((button) => {
    button.addEventListener("click", () => startRound(button.dataset.difficulty));
  });
}

function startRound(difficulty) {
  const pool = filterByDifficulty(state.questions, difficulty);
  const selected = pickRoundQuestions(pool, QUESTIONS_PER_ROUND).map((question) =>
    shuffleChoices(question)
  );
  state.difficulty = difficulty;
  state.round = selected;
  state.index = 0;
  state.score = 0;
  state.answers = [];
  state.locked = false;
  renderQuestion();
}

function currentQuestion() {
  return state.round[state.index];
}

function renderQuestion() {
  const question = currentQuestion();
  const progress = `${state.index + 1} / ${QUESTIONS_PER_ROUND}`;
  app.innerHTML = `
    <section class="panel">
      <div class="quiz-meta">
        <div class="progress">${escapeHtml(progress)}</div>
        <div class="badge-row">
          <span class="badge">${escapeHtml(difficultyLabel(question.difficulty))}</span>
          <span class="badge ${categoryClass(question.category)}">${escapeHtml(question.category)}</span>
        </div>
      </div>
      <h2 class="question-text">${escapeHtml(question.question)}</h2>
      <div class="choice-list">
        ${question.choices
          .map(
            (choice, index) => `
              <button class="choice-btn" type="button" data-choice="${index}">
                ${escapeHtml(choice)}
              </button>
            `
          )
          .join("")}
      </div>
      <div id="feedback-slot"></div>
    </section>
  `;

  app.querySelectorAll("[data-choice]").forEach((button) => {
    button.addEventListener("click", () => submitAnswer(Number(button.dataset.choice)));
  });
}

function submitAnswer(choiceIndex) {
  if (state.locked) return;
  state.locked = true;
  const question = currentQuestion();
  const correct = choiceIndex === question.answer;
  if (correct) state.score += 1;

  state.answers.push({
    question,
    selected: choiceIndex,
    correct,
  });

  app.querySelectorAll("[data-choice]").forEach((button) => {
    const index = Number(button.dataset.choice);
    button.disabled = true;
    if (index === question.answer) button.classList.add("is-correct");
    if (index === choiceIndex && !correct) button.classList.add("is-wrong");
  });

  const slot = document.getElementById("feedback-slot");
  const isLast = state.index === QUESTIONS_PER_ROUND - 1;
  slot.innerHTML = `
    <div class="feedback ${correct ? "ok" : "ng"}">
      <h2>${correct ? "正解です" : "不正解です"}</h2>
      <p>正解：${escapeHtml(question.choices[question.answer])}</p>
      <p>都道府県・地域：${escapeHtml(question.prefecture)}</p>
      <p>解説：${escapeHtml(question.explanation)}</p>
      <div class="nav-row">
        <button class="primary-btn" type="button" id="next-btn">
          ${isLast ? "結果を見る" : "次の問題へ"}
        </button>
      </div>
    </div>
  `;
  document.getElementById("next-btn")?.addEventListener("click", goNext);
}

function goNext() {
  if (state.index >= QUESTIONS_PER_ROUND - 1) {
    finishRound();
    return;
  }
  state.index += 1;
  state.locked = false;
  renderQuestion();
}

function finishRound() {
  saveRoundResult(state.difficulty, state.score);
  const rank = rankForScore(state.score);
  app.innerHTML = `
    <section class="panel score-hero">
      <p class="muted">${escapeHtml(difficultyLabel(state.difficulty))}</p>
      <p class="score">${state.score} / 10</p>
      <h2>${escapeHtml(rank.title)}</h2>
      <p>${escapeHtml(rank.message)}</p>
      <div class="result-actions" style="justify-content:center;margin-top:12px;">
        <button class="primary-btn" type="button" id="replay-btn">同じ難易度でもう一度</button>
        <button class="ghost-btn" type="button" id="home-btn">難易度選択へ戻る</button>
      </div>
    </section>
    <section class="panel">
      <h2 class="section-title">今回の10問を振り返る</h2>
      <ol class="review-list">
        ${state.answers
          .map((entry, index) => {
            const q = entry.question;
            return `
              <li class="review-item">
                <h3>第${index + 1}問　${escapeHtml(q.question)}</h3>
                <p class="${entry.correct ? "ok-text" : "ng-text"}">
                  ${entry.correct ? "正解" : "不正解"}　あなたの回答：${escapeHtml(q.choices[entry.selected])}
                </p>
                <p>正解：${escapeHtml(q.choices[q.answer])}</p>
                <p>都道府県・地域：${escapeHtml(q.prefecture)}</p>
                <p>解説：${escapeHtml(q.explanation)}</p>
              </li>
            `;
          })
          .join("")}
      </ol>
    </section>
  `;
  document.getElementById("replay-btn")?.addEventListener("click", () => startRound(state.difficulty));
  document.getElementById("home-btn")?.addEventListener("click", renderStart);
}

async function boot() {
  try {
    state.questions = await loadQuestions();
    renderStart();
  } catch (error) {
    renderError(error instanceof Error ? error.message : "読み込みに失敗しました。");
  }
}

boot();
