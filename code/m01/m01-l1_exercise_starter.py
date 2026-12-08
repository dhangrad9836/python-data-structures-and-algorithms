"""Exercise starter: add a logarithmic routine and a cut-off search.

Run: python exercise_starter.py
"""

from __future__ import annotations


def steps_logarithmic(n: int) -> int:
    """Halve n until nothing is left. Return the number of halvings."""
    # TODO: while a width is still greater than zero, count it and halve it
    return 0


def first_n_over(limit: int) -> int:
    """Smallest n whose quadratic step count (n * n) is greater than limit."""
    # TODO: walk n upward until n * n is greater than the limit
    return 0


print("halvings to empty 4,096 slices:", steps_logarithmic(4_096))
print("first n where n^2 exceeds 1,000,000:", first_n_over(1_000_000))
