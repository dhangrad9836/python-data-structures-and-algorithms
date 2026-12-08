"""Exercise solution: one prefix row per image row.

The query still loops over rows, but each row costs two lookups instead of
one addition per pixel. For a tall, narrow ROI that is a large win, and it
needs only a fraction of the memory of the full integral image.

Run: python exercise_solution.py
"""

from __future__ import annotations

SIZE = 512
ROI = (200, 150, 340, 300)


def build_phantom(size: int) -> list[list[int]]:
    grid: list[list[int]] = []
    for y in range(size):
        row: list[int] = []
        for x in range(size):
            value = 400 + (x * 7 + y * 13) % 120
            if (x - 300) ** 2 + (y - 220) ** 2 < 60**2:
                value = 3000
            elif 200 <= x < 260 and 300 <= y < 340:
                value = 120
            row.append(value)
        grid.append(row)
    return grid


def build_row_prefix(grid: list[list[int]]) -> list[list[int]]:
    """For every row, a list where index i holds the sum of the first i cells."""
    prefix: list[list[int]] = []
    for row in grid:
        acc = 0
        prow = [0]
        for value in row:
            acc += value
            prow.append(acc)
        prefix.append(prow)
    return prefix


def roi_sum_rows(prefix: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    """Add one subtraction per row instead of one add per pixel."""
    x0, y0, x1, y1 = roi
    total = 0
    for y in range(y0, y1):
        total += prefix[y][x1] - prefix[y][x0]
    return total


grid = build_phantom(SIZE)
prefix = build_row_prefix(grid)
x0, y0, x1, y1 = ROI

direct = sum(sum(r[x0:x1]) for r in grid[y0:y1])
print("direct sum     :", direct)
print("row-prefix sum :", roi_sum_rows(prefix, ROI))
print("row-prefix matches a direct sum:", roi_sum_rows(prefix, ROI) == direct)
print("rows touched by the query:", y1 - y0)
