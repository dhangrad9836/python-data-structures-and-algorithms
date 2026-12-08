"""Prefix sums, window/level, histograms and run-length coding."""

from __future__ import annotations

MAX_INTENSITY = 4095


def integral_image(image: list[list[int]]) -> list[list[int]]:
    """(h+1) x (w+1) table where cell (y, x) is the sum above and left of it."""
    height = len(image)
    width = len(image[0]) if height else 0
    table = [[0] * (width + 1) for _ in range(height + 1)]
    for y in range(1, height + 1):
        row_sum = 0
        for x in range(1, width + 1):
            row_sum += image[y - 1][x - 1]
            table[y][x] = table[y - 1][x] + row_sum
    return table


def roi_sum(table: list[list[int]], x0: int, y0: int, x1: int, y1: int) -> int:
    """Inclusive rectangle sum in O(1) once the integral image exists."""
    return table[y1 + 1][x1 + 1] - table[y0][x1 + 1] - table[y1 + 1][x0] + table[y0][x0]


def window_level(
    image: list[list[int]], center: int = 1200, width: int = 1600
) -> list[list[int]]:
    """Linear map to 0..255. Values outside the window clip, as on a console."""
    low = center - width // 2
    high = center + width // 2
    result: list[list[int]] = []
    for row in image:
        mapped: list[int] = []
        for value in row:
            scaled = int((value - low) * 255 / max(1, high - low))
            mapped.append(max(0, min(255, scaled)))
        result.append(mapped)
    return result


def histogram(image: list[list[int]], bins: int = 16) -> list[int]:
    """Counts per equal-width bin across the full 12-bit range."""
    counts = [0] * bins
    step = (MAX_INTENSITY + 1) // bins
    for row in image:
        for value in row:
            counts[min(bins - 1, value // step)] += 1
    return counts


def flatten(image: list[list[int]]) -> list[int]:
    return [value for row in image for value in row]


def rle_encode(values: list[int]) -> list[tuple[int, int]]:
    """(value, run length) pairs, scanning once."""
    if not values:
        return []
    runs: list[tuple[int, int]] = []
    current = values[0]
    length = 1
    for value in values[1:]:
        if value == current:
            length += 1
        else:
            runs.append((current, length))
            current = value
            length = 1
    runs.append((current, length))
    return runs


def rle_decode(runs: list[tuple[int, int]]) -> list[int]:
    return [value for value, length in runs for _ in range(length)]
