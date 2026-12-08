"""Build an eight-week interview drill plan with spaced reviews."""

from __future__ import annotations

from datetime import date, timedelta

START = date(2027, 1, 4)  # a Monday; set this to your own start date

# (pattern, module, difficulty 1-3). Three problems a week, rotating.
PATTERNS: list[tuple[str, str, int]] = [
    ("hash map", "m03", 1),
    ("two pointers", "m10", 1),
    ("sliding window", "m02", 2),
    ("prefix sums", "m02", 1),
    ("stack", "m04", 2),
    ("binary search", "m05", 2),
    ("heap / top-k", "m07", 2),
    ("intervals", "m10", 2),
    ("BFS / DFS", "m08", 2),
    ("dynamic programming", "m09", 3),
    ("union-find", "m08", 3),
    ("graph shortest path", "m08", 3),
]

REVIEW_OFFSETS = (0, 2, 7, 21)  # days after first study


def build_plan(start: date, patterns: list[tuple[str, str, int]]) -> dict[date, list[str]]:
    """Assign three new patterns per week for four weeks, plus reviews."""
    plan: dict[date, list[str]] = {}
    for week in range(4):
        for slot in range(3):
            index = week * 3 + slot
            if index >= len(patterns):
                break
            name, module, level = patterns[index]
            first = start + timedelta(days=week * 7 + slot)
            for offset in REVIEW_OFFSETS:
                day = first + timedelta(days=offset)
                stars = "*" * level
                plan.setdefault(day, []).append(f"{name} ({module}, {stars})")
    return plan


def print_plan(plan: dict[date, list[str]]) -> None:
    print(f"{'date':<12} {'day':<4} work")
    print("-" * 62)
    for day in sorted(plan):
        tasks = "; ".join(plan[day])
        print(f"{day.isoformat():<12} {day.strftime('%a'):<4} {tasks}")
    total = sum(len(v) for v in plan.values())
    print("-" * 62)
    print(f"{total} sessions over {len(plan)} days. Re-solve, do not re-read.")


if __name__ == "__main__":
    print_plan(build_plan(START, PATTERNS))
