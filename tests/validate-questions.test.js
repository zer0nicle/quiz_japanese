import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const questions = JSON.parse(readFileSync(join(root, "data/questions.json"), "utf8"));

const PREFECTURES = [
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
  "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
  "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県",
  "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県",
  "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県",
  "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県",
  "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県",
];

const DIFFICULTY_COUNTS = { easy: 167, normal: 167, hard: 166 };

function normalize(text) {
  return String(text).replace(/\s+/g, "").toLowerCase();
}

test("question bank contains exactly 500 items", () => {
  assert.equal(questions.length, 500);
});

test("difficulty split is 167 / 167 / 166", () => {
  const counts = { easy: 0, normal: 0, hard: 0 };
  for (const question of questions) {
    assert.ok(question.difficulty in counts, `unknown difficulty: ${question.difficulty}`);
    counts[question.difficulty] += 1;
  }
  assert.deepEqual(counts, DIFFICULTY_COUNTS);
});

test("every question has four unique choices and a valid answer", () => {
  for (const question of questions) {
    assert.equal(typeof question.id, "string");
    assert.ok(question.id.length > 0);
    assert.ok(["名物", "名所"].includes(question.category), question.id);
    assert.ok(typeof question.prefecture === "string" && question.prefecture.trim(), question.id);
    assert.ok(typeof question.question === "string" && question.question.trim(), question.id);
    assert.ok(typeof question.explanation === "string" && question.explanation.trim(), question.id);
    assert.ok(typeof question.factKey === "string" && question.factKey.trim(), question.id);
    assert.equal(question.choices.length, 4, question.id);
    const unique = new Set(question.choices.map((choice) => choice.trim()));
    assert.equal(unique.size, 4, `${question.id} has duplicate or empty choices`);
    for (const choice of question.choices) {
      assert.ok(typeof choice === "string" && choice.trim(), question.id);
    }
    assert.ok(Number.isInteger(question.answer), question.id);
    assert.ok(question.answer >= 0 && question.answer <= 3, question.id);
  }
});

test("questions, ids, and fact keys are unique", () => {
  const ids = questions.map((question) => question.id);
  const texts = questions.map((question) => normalize(question.question));
  const facts = questions.map((question) => normalize(question.factKey));
  assert.equal(new Set(ids).size, 500);
  assert.equal(new Set(texts).size, 500);
  assert.equal(new Set(facts).size, 500);
});

test("all 47 prefectures appear in the bank", () => {
  const found = new Set();
  for (const question of questions) {
    for (const prefecture of PREFECTURES) {
      if (question.prefecture.includes(prefecture)) found.add(prefecture);
    }
  }
  assert.deepEqual([...found].sort(), [...PREFECTURES].sort());
});

test("GitHub Pages assets use relative paths", () => {
  const html = readFileSync(join(root, "index.html"), "utf8");
  assert.match(html, /href="\.\/styles\.css"/);
  assert.match(html, /src="\.\/app\.js"/);
  assert.doesNotMatch(html, /(?:href|src)="\/[^/]/);
  const app = readFileSync(join(root, "app.js"), "utf8");
  assert.match(app, /fetch\("\.\/data\/questions\.json"/);
});

test("volatile ranking phrases are not used", () => {
  const banned = [/日本一/, /現在最も/, /近年/, /ランキング/, /ナンバーワン/, /No\.1/i];
  for (const question of questions) {
    const blob = `${question.question} ${question.explanation} ${question.choices.join(" ")}`;
    for (const pattern of banned) {
      assert.equal(pattern.test(blob), false, `${question.id} contains volatile claim: ${pattern}`);
    }
  }
});
