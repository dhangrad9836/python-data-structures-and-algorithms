"""Longest bounded-dose window and rolling maxima."""

from collections import deque

DOSE = [1.2, 0.8, 1.5, 0.0, 2.1, 1.4, 0.6, 1.0]
LIMIT = 3.5


def longest_under(values: list[float], limit: float) -> tuple[int, int]:
    """Two pointers: both ends only move forward, so the total work is O(n)."""
    left = 0
    running = 0.0
    best_len = 0
    best_start = 0
    for right, v in enumerate(values):
        running += v
        while running > limit and left <= right:
            running -= values[left]
            left += 1
        if right - left + 1 > best_len:
            best_len = right - left + 1
            best_start = left
    return best_len, best_start


def window_max(values: list[float], k: int) -> list[float]:
    dq: deque[int] = deque()
    out: list[float] = []
    for i, v in enumerate(values):
        while dq and values[dq[-1]] <= v:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(values[dq[0]])
    return out


if __name__ == "__main__":
    length, start = longest_under(DOSE, LIMIT)
    print("longest:", length, "hours from index", start)
    print("maxima:", window_max(DOSE, 3))
