"""Median filter a row with quickselect."""

from __future__ import annotations

import random

ROW = [120, 3000, 2800, 110, 2950, 3010, 90, 2880, 2990, 100, 3050, 95]


def kth_smallest(values: list[int], k: int, rng: random.Random) -> int:
    a = values[:]
    # TODO: partition in place until position k holds the answer
    return sorted(a)[k]


def median_filter(row: list[int], rng: random.Random) -> list[int]:
    out: list[int] = []
    for i in range(len(row)):
        window = row[max(0, i - 1) : i + 2]
        out.append(0)  # TODO: median of the window
    return out


if __name__ == "__main__":
    rng = random.Random(11)
    print("filtered:", median_filter(ROW, rng))
