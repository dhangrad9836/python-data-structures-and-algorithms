"""Fill in the two bisect-based queries."""

from __future__ import annotations

from bisect import bisect_left, bisect_right

DOSE_LOG: list[tuple[int, float]] = [
    (5, 9.0), (12, 12.0), (27, 9.0), (41, 15.0), (58, 12.0),
    (73, 9.0), (86, 18.0), (94, 12.0), (110, 9.0), (121, 15.0),
]


def first_at_or_after(minute: int) -> tuple[int, float] | None:
    index = 0  # TODO: replace with a bisect
    return DOSE_LOG[index] if index < len(DOSE_LOG) else None


def count_between(start: int, end: int) -> tuple[int, float]:
    left, right = 0, 0  # TODO: two bisects
    window = DOSE_LOG[left:right]
    return len(window), sum(v for _, v in window)


if __name__ == "__main__":
    print("first after 07:42:", first_at_or_after(42))
    print("window 07:20-08:00:", count_between(20, 60))
    print("window 09:00-10:00:", count_between(120, 180))
