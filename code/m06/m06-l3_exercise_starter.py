"""Mode and percentiles straight from the histogram."""

from __future__ import annotations

VALUES = [120, 3000, 3000, 80, 2900, 3000, 80, 120, 3000, 3950, 80, 2900]


def histogram(values: list[int], max_value: int = 4095) -> list[int]:
    counts = [0] * (max_value + 1)
    # TODO: tally each value
    return counts


def mode_from_histogram(counts: list[int]) -> int:
    return 0  # TODO


def percentile_from_histogram(counts: list[int], total: int, percentile: float) -> int:
    return 0  # TODO


if __name__ == "__main__":
    counts = histogram(VALUES)
    print("mode:", mode_from_histogram(counts))
    print("p50: ", percentile_from_histogram(counts, len(VALUES), 0.50))
    print("p95: ", percentile_from_histogram(counts, len(VALUES), 0.95))
