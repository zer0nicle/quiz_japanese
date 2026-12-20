export const DIFFICULTIES = {
  easy: { id: "easy", label: "やさしい", expectedCount: 167 },
  normal: { id: "normal", label: "ふつう", expectedCount: 167 },
  hard: { id: "hard", label: "むずかしい", expectedCount: 166 },
};

export const QUESTIONS_PER_ROUND = 10;
export const STORAGE_KEY = "nihon-meibutsu-quiz-v1";

export function fisherYatesShuffle(items, random = Math.random) {
  const array = items.slice();
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

export function pickRoundQuestions(pool, count = QUESTIONS_PER_ROUND, random = Math.random) {
  if (!Array.isArray(pool) || pool.length < count) {
    throw new Error("出題できる問題数が足りません。");
  }
  return fisherYatesShuffle(pool, random).slice(0, count);
}

export function shuffleChoices(question, random = Math.random) {
  const indexed = question.choices.map((choice, index) => ({ choice, index }));
  const shuffled = fisherYatesShuffle(indexed, random);
  return {
    ...question,
    choices: shuffled.map((item) => item.choice),
    answer: shuffled.findIndex((item) => item.index === question.answer),
  };
}

export function filterByDifficulty(questions, difficulty) {
  if (difficulty === "mix") {
    return questions.slice();
  }
  return questions.filter((question) => question.difficulty === difficulty);
}

export function rankForScore(score) {
  if (score === 10) return { title: "特選の旅人", message: "全問正解です。名物も名所も、しっかり地図に刻まれています。" };
  if (score >= 8) return { title: "上級の旅人", message: "すばらしい成績です。あともう一歩で全問正解です。" };
  if (score >= 6) return { title: "中級の旅人", message: "よく知っています。解説を読めば、次はさらに伸びます。" };
  if (score >= 4) return { title: "見習いの旅人", message: "半分近く正解できました。気になった土地を旅の予習にしてみましょう。" };
  return { title: "これからの旅人", message: "ここからが本番です。解説を手がかりに、もう一度挑戦してみてください。" };
}

export function emptyHistory() {
  return {
    easy: { plays: 0, best: 0, last: null },
    normal: { plays: 0, best: 0, last: null },
    hard: { plays: 0, best: 0, last: null },
    mix: { plays: 0, best: 0, last: null },
  };
}

export function loadHistory(storage = globalThis.localStorage) {
  const fallback = emptyHistory();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const history = emptyHistory();
    for (const key of Object.keys(history)) {
      const entry = parsed?.[key];
      if (!entry || typeof entry !== "object") continue;
      history[key] = {
        plays: Number.isFinite(entry.plays) ? entry.plays : 0,
        best: Number.isFinite(entry.best) ? entry.best : 0,
        last: Number.isFinite(entry.last) ? entry.last : null,
      };
    }
    return history;
  } catch {
    return fallback;
  }
}

export function saveRoundResult(difficulty, score, storage = globalThis.localStorage) {
  const history = loadHistory(storage);
  const key = history[difficulty] ? difficulty : "mix";
  const current = history[key];
  history[key] = {
    plays: current.plays + 1,
    best: Math.max(current.best, score),
    last: score,
  };
  if (storage) {
    storage.setItem(STORAGE_KEY, JSON.stringify(history));
  }
  return history;
}

export function difficultyLabel(difficulty) {
  if (difficulty === "mix") return "全難易度ミックス";
  return DIFFICULTIES[difficulty]?.label ?? difficulty;
}
