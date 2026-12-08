"""Lab: race three sorts on 2,000 intensities and prove they agree."""

from __future__ import annotations

import time

VALUES = [((i * 37) % 4096) for i in range(2000)]


def insertion_sort(items: list[int]) -> list[int]:
    a = items[:]
    for i in range(1, len(a)):
        current = a[i]
        j = i - 1
        while j >= 0 and a[j] > current:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = current
    return a


def merge_sort(items: list[int]) -> list[int]:
    if len(items) <= 1:
        return items[:]
    mid = len(items) // 2
    left = merge_sort(items[:mid])
    right = merge_sort(items[mid:])
    merged: list[int] = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged


def counting_sort(items: list[int], max_value: int = 4095) -> list[int]:
    counts = [0] * (max_value + 1)
    for v in items:
        counts[v] += 1
    out: list[int] = []
    for value, count in enumerate(counts):
        if count:
            out.extend([value] * count)
    return out


def timed(label: str, fn) -> list[int]:
    start = time.perf_counter()
    result = fn(VALUES)
    elapsed = (time.perf_counter() - start) * 1000
    print(f"{label:<12} {elapsed:8.2f} ms")
    return result


if __name__ == "__main__":
    print(f"{len(VALUES)} intensities\n")
    a = timed("insertion", insertion_sort)
    b = timed("merge", merge_sort)
    c = timed("counting", counting_sort)

    reference = sorted(VALUES)
    print()
    print("all three correct:", a == reference and b == reference and c == reference)
