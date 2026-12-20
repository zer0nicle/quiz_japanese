#!/usr/bin/env python3
from __future__ import annotations

import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TOOLS = ROOT / "tools"
SOURCES = [
    "src_hokkaido_tohoku.json",
    "src_kanto.json",
    "src_chubu.json",
    "src_kinki.json",
    "src_chugoku_shikoku.json",
    "src_kyushu_okinawa.json",
    "src_extra.json",
]


def main() -> None:
    records = []
    for name in SOURCES:
        path = TOOLS / name
        if not path.exists():
            continue
        chunk = json.loads(path.read_text(encoding="utf-8"))
        print(f"{name}: {len(chunk)}")
        records.extend(chunk)

    keys = [row[3] for row in records]
    questions = [row[4] for row in records]
    diffs = Counter(row[0] for row in records)
    print("total", len(records), dict(diffs))
    dup_keys = [key for key, count in Counter(keys).items() if count > 1]
    dup_qs = [text for text, count in Counter(questions).items() if count > 1]
    if dup_keys:
        print("duplicate fact keys:", dup_keys)
    if dup_qs:
        print("duplicate questions:", dup_qs)

    (TOOLS / "questions_source.json").write_text(
        json.dumps(records, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
