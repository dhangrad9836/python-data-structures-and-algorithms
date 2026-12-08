"""Exercise starter: add a row-prefix approach that beats the double loop.

Run: python exercise_starter.py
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
    # TODO: build one prefix row per image row, starting with a leading 0
    return []


def roi_sum_rows(prefix: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    """Add one subtraction per row instead of one add per pixel."""
    # TODO: document what prefix[y][x1] - prefix[y][x0] means
    return 0


grid = build_phantom(SIZE)
prefix = build_row_prefix(grid)
x0, y0, x1, y1 = ROI

print("row-prefix sum:", roi_sum_rows(prefix, ROI))
print("row-prefix matches a direct sum:", roi_sum_rows(prefix, ROI) == sum(sum(r[x0:x1]) for r in grid[y0:y1]))
