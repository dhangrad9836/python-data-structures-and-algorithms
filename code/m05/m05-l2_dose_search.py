"""Two binary searches against the morning's contrast dose audit log.

The log is append-only, so it is already sorted by time. That single fact is
what buys us O(log n) lookups; without it, binary search is meaningless.
"""

from __future__ import annotations

from bisect import bisect_left, bisect_right

# (minutes since 07:00, recorded volume in mL). Sorted by construction.
DOSE_LOG: list[tuple[int, float]] = [
    (5, 9.0),
    (12, 12.0),
    (27, 9.0),
    (41, 15.0),
    (58, 12.0),
    (73, 9.0),
    (86, 18.0),
    (94, 12.0),
    (110, 9.0),
    (121, 15.0),
]


def clock(minute: int) -> str:
    """Turn 'minutes since 07:00' into a wall clock string."""
    return f"{7 + minute // 60:02d}:{minute % 60:02d}"


def first_at_or_after(log: list[tuple[int, float]], minute: int) -> tuple[int, float] | None:
    """Find the first entry whose time is >= minute, in O(log n).

    Searching tuples directly avoids building a separate key list on every
    call: (minute, -inf) sorts before any real entry at that same minute.
    """
    index = bisect_left(log, (minute, float("-inf")))
    return log[index] if index < len(log) else None


def doses_between(
    log: list[tuple[int, float]], start: int, end: int
) -> tuple[int, float]:
    """Count entries in [start, end] with two bisects, never scanning the log."""
    left = bisect_left(log, (start, float("-inf")))
    right = bisect_right(log, (end, float("inf")))
    window = log[left:right]
    return len(window), sum(volume for _, volume in window)


def scanners_needed(studies: int, minutes_each: int, block_minutes: int) -> int:
    """Smallest number of scanners that clears the list inside the block.

    Binary search on the *answer*: the predicate "k scanners are enough" is
    monotone (if 3 work, 4 also work), so we can halve the candidate range.
    """
    def enough(k: int) -> bool:
        waves = -(-studies // k)  # ceiling division without floats
        return waves * minutes_each <= block_minutes

    low, high = 1, studies
    while low < high:
        mid = (low + high) // 2
        if enough(mid):
            high = mid
        else:
            low = mid + 1
    return low


if __name__ == "__main__":
    print(f"log: {len(DOSE_LOG)} entries, {sum(v for _, v in DOSE_LOG):.1f} mL")

    hit = first_at_or_after(DOSE_LOG, 42)
    if hit is not None:
        minute, volume = hit
        print(f"first dose at or after 07:42 -> {clock(minute)}, {volume:.1f} mL")

    count, total = doses_between(DOSE_LOG, 30, 90)
    print(f"doses between 07:30 and 08:30 -> {count} entries, {total:.1f} mL")

    k = scanners_needed(34, 22, 450)
    print(f"scanners for 34 studies at 22 min in a 450 min block: {k}")
