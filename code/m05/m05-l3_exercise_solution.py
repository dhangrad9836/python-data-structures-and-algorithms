"""Exercise: a 3-wide median filter powered by quickselect."""

from __future__ import annotations

import random

ROW = [120, 3000, 2800, 110, 2950, 3010, 90, 2880, 2990, 100, 3050, 95]


def kth_smallest(values: list[int], k: int, rng: random.Random) -> int:
    a = values[:]  # work on a copy; the caller's data must not change
    low, high = 0, len(a) - 1
    while True:
        pivot_index = rng.randint(low, high)
        a[low], a[pivot_index] = a[pivot_index], a[low]
        pivot = a[low]
        store = low + 1
        for i in range(low + 1, high + 1):
            if a[i] < pivot:
                a[i], a[store] = a[store], a[i]
                store += 1
        a[low], a[store - 1] = a[store - 1], a[low]
        position = store - 1
        if position == k:
            return a[position]
        if position < k:
            low = position + 1
        else:
            high = position - 1


def median_filter(row: list[int], rng: random.Random) -> list[int]:
    out: list[int] = []
    for i in range(len(row)):
        window = row[max(0, i - 1) : i + 2]  # clamp at the edges
        out.append(kth_smallest(window, len(window) // 2, rng))
    return out


def median_filter_sorted(row: list[int]) -> list[int]:
    out: list[int] = []
    for i in range(len(row)):
        window = sorted(row[max(0, i - 1) : i + 2])
        out.append(window[len(window) // 2])
    return out


if __name__ == "__main__":
    rng = random.Random(11)
    filtered = median_filter(ROW, rng)
    print("input:   ", ROW)
    print("filtered:", filtered)
    print("matches sorted-based filter:", filtered == median_filter_sorted(ROW))
