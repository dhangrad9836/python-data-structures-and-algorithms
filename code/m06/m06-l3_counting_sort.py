"""Counting sort on 12-bit intensities: O(n + k), no comparisons at all."""

from __future__ import annotations

MAX_INTENSITY = 4095


def phantom(size: int = 64) -> list[list[int]]:
    """Deterministic phantom: a bright disc, a dark rim, and texture."""
    rows: list[list[int]] = []
    for y in range(size):
        row: list[int] = []
        for x in range(size):
            radius = ((x - size / 2) ** 2 + (y - size / 2) ** 2) ** 0.5
            if radius < 20:
                value = 3200
            elif radius < 28:
                value = 1800
            else:
                value = 90
            value += (x * 11 + y * 17) % 251
            row.append(max(0, min(MAX_INTENSITY, value)))
        rows.append(row)
    return rows


def counting_sort(values: list[int], max_value: int = MAX_INTENSITY) -> tuple[list[int], list[int]]:
    """Bucket by intensity. Stable by construction and linear in n + k."""
    counts = [0] * (max_value + 1)
    for value in values:
        counts[value] += 1

    ordered: list[int] = []
    for value, count in enumerate(counts):
        if count:
            ordered.extend([value] * count)
    return ordered, counts


def percentile_from_histogram(counts: list[int], total: int, percentile: float) -> int:
    """Walk the cumulative histogram until we pass the requested fraction."""
    target = total * percentile
    seen = 0
    for value, count in enumerate(counts):
        seen += count
        if seen >= target:
            return value
    return len(counts) - 1


if __name__ == "__main__":
    flat = [value for row in phantom() for value in row]
    ordered, counts = counting_sort(flat)

    mode = max(range(len(counts)), key=lambda value: counts[value])
    buckets_used = sum(1 for count in counts if count)

    print(f"pixels:        {len(flat)}")
    print(f"range:         {min(flat)} .. {max(flat)}")
    print(f"buckets used:  {buckets_used} of {MAX_INTENSITY + 1}")
    print(f"mode:          {mode} ({counts[mode]} pixels)")
    print(f"p95:           {percentile_from_histogram(counts, len(flat), 0.95)}")
    print(f"matches sorted(): {ordered == sorted(flat)}")
