#!/usr/bin/env python3
"""Build data/questions.json from compact source records."""

from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "tools" / "questions_source.json"
OUTPUT = ROOT / "data" / "questions.json"

DIFFICULTIES = {"easy", "normal", "hard"}
CATEGORIES = {"名物", "名所"}


def main() -> None:
    records = json.loads(SOURCE.read_text(encoding="utf-8"))
    questions = []
    for index, record in enumerate(records, start=1):
        difficulty, category, prefecture, fact_key, question, correct, wrongs, explanation = record
        if difficulty not in DIFFICULTIES:
            raise SystemExit(f"bad difficulty at {index}: {difficulty}")
        if category not in CATEGORIES:
            raise SystemExit(f"bad category at {index}: {category}")
        if len(wrongs) != 3:
            raise SystemExit(f"need 3 distractors at {index}")
        choices = [correct, *wrongs]
        if len(set(choices)) != 4:
            raise SystemExit(f"duplicate choices at {index}: {question}")
        questions.append(
            {
                "id": f"q{index:03d}",
                "difficulty": difficulty,
                "category": category,
                "prefecture": prefecture,
                "factKey": fact_key,
                "question": question,
                "choices": choices,
                "answer": 0,
                "explanation": explanation,
            }
        )

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps(questions, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    counts = {key: 0 for key in ("easy", "normal", "hard")}
    for question in questions:
        counts[question["difficulty"]] += 1
    print(f"wrote {len(questions)} questions: {counts}")


if __name__ == "__main__":
    main()
