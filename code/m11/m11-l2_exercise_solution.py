"""A drill planner with an extra review for hard patterns and a summary."""

from __future__ import annotations

from collections import Counter
from datetime import date, timedelta

START = date(2027, 1, 4)
PATTERNS: list[tuple[str, str, int]] = [
    ("hash map", "m03", 1),
    ("two pointers", "m10", 1),
    ("sliding window", "m02", 2),
    ("binary search", "m05", 2),
    ("dynamic programming", "m09", 3),
    ("graph shortest path", "m08", 3),
]
REVIEW_OFFSETS = (0, 2, 7, 21)
HARD_EXTRA = 45


def build_plan(start: date, patterns: list[tuple[str, str, int]]) -> dict[date, list[str]]:
    plan: dict[date, list[str]] = {}
    for week in range(4):
        for slot in range(3):
            index = week * 3 + slot
            if index >= len(patterns):
                break
            name, module, level = patterns[index]
            first = start + timedelta(days=week * 7 + slot)
            offsets = REVIEW_OFFSETS + ((HARD_EXTRA,) if level == 3 else ())
            for offset in offsets:
                plan.setdefault(first + timedelta(days=offset), []).append(name)
    return plan


def summarize(plan: dict[date, list[str]], patterns: list[tuple[str, str, int]]) -> None:
    counts = Counter(name for day in plan.values() for name in day)
    print(f"\n{'pattern':<22}{'module':<8}sessions")
    print("-" * 40)
    for name, module, _level in patterns:
        print(f"{name:<22}{module:<8}{counts[name]}")
    missing = [name for name, _m, _l in patterns if counts[name] < 2]
    assert not missing, f"each pattern needs at least 2 sessions: {missing}"


def print_plan(plan: dict[date, list[str]]) -> None:
    print(f"{'date':<12} {'day':<4} work")
    print("-" * 62)
    for day in sorted(plan):
        print(f"{day.isoformat():<12} {day.strftime('%a'):<4} {'; '.join(plan[day])}")


if __name__ == "__main__":
    plan = build_plan(START, PATTERNS)
    print_plan(plan)
    summarize(plan, PATTERNS)
