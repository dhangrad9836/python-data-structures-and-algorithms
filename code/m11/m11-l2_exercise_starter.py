"""Extend the drill planner. TODO: extra review and summary."""

from __future__ import annotations

from datetime import date, timedelta

START = date(2027, 1, 4)
PATTERNS = [("hash map", "m03", 1), ("dynamic programming", "m09", 3)]
REVIEW_OFFSETS = (0, 2, 7, 21)


def build_plan(start, patterns):
    plan = {}
    for week in range(4):
        for slot in range(3):
            index = week * 3 + slot
            if index >= len(patterns):
                break
            name, module, level = patterns[index]
            first = start + timedelta(days=week * 7 + slot)
            for offset in REVIEW_OFFSETS:
                plan.setdefault(first + timedelta(days=offset), []).append(name)
    return plan


if __name__ == "__main__":
    print(build_plan(START, PATTERNS))
