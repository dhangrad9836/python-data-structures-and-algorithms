"""Exercise: first-at-or-after and a window count with bisect."""

from __future__ import annotations

from bisect import bisect_left, bisect_right

DOSE_LOG: list[tuple[int, float]] = [
    (5, 9.0), (12, 12.0), (27, 9.0), (41, 15.0), (58, 12.0),
    (73, 9.0), (86, 18.0), (94, 12.0), (110, 9.0), (121, 15.0),
]


def first_at_or_after(minute: int) -> tuple[int, float] | None:
    index = bisect_left(DOSE_LOG, (minute, float("-inf")))
    return DOSE_LOG[index] if index < len(DOSE_LOG) else None


def count_between(start: int, end: int) -> tuple[int, float]:
    left = bisect_left(DOSE_LOG, (start, float("-inf")))
    right = bisect_right(DOSE_LOG, (end, float("inf")))
    window = DOSE_LOG[left:right]
    return len(window), sum(v for _, v in window)


if __name__ == "__main__":
    print("first after 07:42:", first_at_or_after(42))
    print("window 07:20-08:00:", count_between(20, 60))
    print("window 09:00-10:00:", count_between(120, 180))
