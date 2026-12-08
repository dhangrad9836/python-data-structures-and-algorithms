"""Exercise solution: a logarithmic count and the quadratic cut-off.

Run: python exercise_solution.py
"""

from __future__ import annotations


def steps_logarithmic(n: int) -> int:
    """Halve n until nothing is left. Return the number of halvings."""
    steps = 0
    width = n
    while width > 0:
        steps += 1
        width //= 2
    return steps


def first_n_over(limit: int) -> int:
    """Smallest n whose quadratic step count (n * n) is greater than limit."""
    n = 1
    while n * n <= limit:
        n += 1
    return n


print("halvings to empty 4,096 slices:", steps_logarithmic(4_096))
print("first n where n^2 exceeds 1,000,000:", first_n_over(1_000_000))
