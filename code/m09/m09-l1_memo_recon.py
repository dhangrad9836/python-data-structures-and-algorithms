"""Reconstruction batching: a naive cost model and the memoised one.

A job covers 1, 2 or 3 slices. Each job pays a fixed setup cost plus a
per-slice cost. The planner only needs the minimum total time for n slices,
but the inherited implementation recomputes the same smaller cases forever.
"""

from functools import lru_cache

SETUP_MS = 40.0       # room prep, localiser, sequence start
PER_SLICE_MS = 25.0   # acquisition and reconstruction per slice
MAX_BATCH = 3         # one job can cover at most three slices

calls_naive = 0
calls_memo = 0
memo: dict[int, float] = {}


def min_time_naive(n: int) -> float:
    """Minimum time for n slices, computed without remembering anything."""
    global calls_naive
    calls_naive += 1
    if n == 0:
        return 0.0
    best = float("inf")
    for k in range(1, min(MAX_BATCH, n) + 1):
        candidate = SETUP_MS + k * PER_SLICE_MS + min_time_naive(n - k)
        best = min(best, candidate)
    return best


def min_time_memo(n: int) -> float:
    """Same recurrence; every answer is stored the first time it is computed."""
    global calls_memo
    calls_memo += 1
    if n == 0:
        return 0.0
    if n in memo:
        return memo[n]              # a hit is one dictionary lookup
    best = float("inf")
    for k in range(1, min(MAX_BATCH, n) + 1):
        candidate = SETUP_MS + k * PER_SLICE_MS + min_time_memo(n - k)
        best = min(best, candidate)
    memo[n] = best                  # compute once, read many times
    return best


@lru_cache(maxsize=None)
def min_time_cached(n: int) -> float:
    """The standard-library version: same idea, one decorator."""
    if n == 0:
        return 0.0
    return min(
        SETUP_MS + k * PER_SLICE_MS + min_time_cached(n - k)
        for k in range(1, min(MAX_BATCH, n) + 1)
    )


if __name__ == "__main__":
    print(f"{'slices':>6} {'naive calls':>12} {'memo calls':>11} {'cost (s)':>9}")
    for n in (5, 8, 10, 12, 15, 18):
        calls_naive = 0
        calls_memo = 0
        memo.clear()
        cost = min_time_naive(n)
        min_time_memo(n)
        print(f"{n:>6} {calls_naive:>12,} {calls_memo:>11,} {cost / 1000:>9.2f}")

    print()
    print("lru_cache, 18 slices:", round(min_time_cached(18) / 1000, 2), "s")
    print("cache info:", min_time_cached.cache_info())
