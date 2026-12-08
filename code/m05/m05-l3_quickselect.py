"""Quickselect: the median of an ROI without sorting the ROI.

A 64x64 phantom is a good stand-in for a real ROI: deterministic, easy to
inspect, and large enough that the difference between O(n log n) and O(n)
shows up in the pass count.
"""

from __future__ import annotations

import random


def phantom(size: int = 64) -> list[list[int]]:
    """A deterministic disc phantom with a textured background."""
    rows: list[list[int]] = []
    for y in range(size):
        row: list[int] = []
        for x in range(size):
            radius = ((x - size / 2) ** 2 + (y - size / 2) ** 2) ** 0.5
            value = 3000 - int(radius * 40) if radius < 28 else 120
            value += (x * 7 + y * 13) % 97  # fixed texture, no randomness
            row.append(max(0, min(4095, value)))
        rows.append(row)
    return rows


def quickselect(values: list[int], k: int, rng: random.Random) -> int:
    """Return the k-th smallest value (0-based), partitioning in place.

    Average O(n): each partition throws away roughly half the remaining range,
    so the work is n + n/2 + n/4 + ... = 2n. Worst case O(n^2) if the pivot is
    always the smallest or largest value, which is why we pick at random.
    """
    low, high = 0, len(values) - 1
    while True:
        pivot_index = rng.randint(low, high)
        values[low], values[pivot_index] = values[pivot_index], values[low]
        pivot = values[low]

        store = low + 1
        for i in range(low + 1, high + 1):
            if values[i] < pivot:
                values[i], values[store] = values[store], values[i]
                store += 1
        values[low], values[store - 1] = values[store - 1], values[low]
        pivot_position = store - 1

        if pivot_position == k:
            return values[pivot_position]
        if pivot_position < k:
            low = pivot_position + 1
        else:
            high = pivot_position - 1


def main() -> None:
    rows = phantom()
    flat = [value for row in rows for value in row]
    rng = random.Random(7)  # fixed seed keeps the demo reproducible

    median = quickselect(flat[:], len(flat) // 2, rng)
    p90 = quickselect(flat[:], int(len(flat) * 0.90), rng)

    ordered = sorted(flat)
    print(f"pixels:   {len(flat)}")
    print(f"min/max:  {min(flat)} / {max(flat)}")
    print(f"median:   {median}")
    print(f"p90:      {p90}")
    print(f"agrees with sorted(): {median == ordered[len(flat) // 2]} and {p90 == ordered[int(len(flat) * 0.90)]}")


if __name__ == "__main__":
    main()
