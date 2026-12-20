#!/usr/bin/env python3
"""Adjust difficulty labels so the bank is exactly 167 / 167 / 166."""

from __future__ import annotations

import json
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "tools" / "questions_source.json"

TO_EASY = {
    "hokkaido-otaru-canal",
    "aomori-oirase",
    "iwate-hiraizumi",
    "miyagi-sendai-castle",
    "tokyo-imperial",
    "kanagawa-enoshima",
    "kyoto-nijo",
    "kyoto-ginkaku",
    "kyoto-amanohashidate",
}

TO_HARD = {
    "aomori-sannai",
    "iwate-nanbu-tekki",
    "miyagi-zuihoden",
    "akita-kakunodate",
    "yamagata-dewasanzan",
    "fukushima-goshikinuma",
    "ibaraki-tsukuba",
    "tochigi-chuzenji",
    "gunma-haruna",
    "saitama-kitain",
    "chiba-nokogiri",
    "niigata-kiyotsu",
    "toyama-gokayama",
    "ishikawa-higashi",
    "fukui-ichijodani",
    "shiga-funazushi",
    "kagawa-shodoshima-somen",
}


def main() -> None:
    records = json.loads(SOURCE.read_text(encoding="utf-8"))
    keys = {row[3] for row in records}
    missing = (TO_EASY | TO_HARD) - keys
    if missing:
        raise SystemExit(f"missing keys: {sorted(missing)}")

    for row in records:
        if row[3] in TO_EASY:
            row[0] = "easy"
        elif row[3] in TO_HARD:
            row[0] = "hard"

    counts = Counter(row[0] for row in records)
    print(len(records), dict(counts))
    SOURCE.write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
