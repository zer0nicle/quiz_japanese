import test from "node:test";
import assert from "node:assert/strict";
import {
  QUESTIONS_PER_ROUND,
  fisherYatesShuffle,
  pickRoundQuestions,
  rankForScore,
  shuffleChoices,
} from "../js/game-logic.js";

test("Fisher-Yates shuffle keeps the same items", () => {
  const source = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const shuffled = fisherYatesShuffle(source, () => 0.3);
  assert.deepEqual(shuffled.slice().sort((a, b) => a - b), source);
  assert.deepEqual(source, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test("a round contains 10 distinct questions", () => {
  const pool = Array.from({ length: 40 }, (_, index) => ({ id: index + 1 }));
  const round = pickRoundQuestions(pool, QUESTIONS_PER_ROUND, () => 0.42);
  assert.equal(round.length, 10);
  assert.equal(new Set(round.map((item) => item.id)).size, 10);
});

test("choice shuffle preserves the correct answer text", () => {
  const question = {
    choices: ["北海道", "青森県", "岩手県", "宮城県"],
    answer: 0,
  };
  const shuffled = shuffleChoices(question, () => 0.7);
  assert.equal(shuffled.choices[shuffled.answer], "北海道");
  assert.deepEqual(shuffled.choices.slice().sort(), question.choices.slice().sort());
});

test("rank messages cover perfect and low scores", () => {
  assert.equal(rankForScore(10).title, "特選の旅人");
  assert.equal(rankForScore(2).title, "これからの旅人");
});
