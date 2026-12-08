"""Exercise starter: mean, max and the cost of one edited pixel.

Run: python exercise_starter.py
"""

from __future__ import annotations

SIZE = 16
ROI = (6, 5, 11, 10)


def build_phantom() -> list[list[int]]:
    grid: list[list[int]] = []
    for y in range(SIZE):
        row: list[int] = []
        for x in range(SIZE):
            row.append(80 + (x * 3 + y * 5) % 40)
        grid.append(row)
    for y in range(5, 10):
        for x in range(6, 11):
            grid[y][x] = 3200
    return grid


def build_integral(grid: list[list[int]]) -> list[list[int]]:
    height, width = len(grid), len(grid[0])
    prefix = [[0] * (width + 1) for _ in range(height + 1)]
    for y in range(height):
        row_sum = 0
        for x in range(width):
            row_sum += grid[y][x]
            prefix[y + 1][x + 1] = prefix[y][x + 1] + row_sum
    return prefix


def roi_sum(prefix: list[list[int]], x0: int, y0: int, x1: int, y1: int) -> int:
    return prefix[y1][x1] - prefix[y0][x1] - prefix[y1][x0] + prefix[y0][x0]


def roi_mean(prefix: list[list[int]], roi: tuple[int, int, int, int]) -> float:
    # TODO: sum / number of pixels (careful: x1 and y1 are exclusive)
    return 0.0


def roi_max(grid: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    # TODO: the maximum cannot come from a prefix table; scan the rectangle
    return 0


def cells_invalidated(x: int, y: int) -> int:
    """How many prefix cells change when grid[y][x] changes."""
    # TODO: every prefix cell below and to the right of (x, y)
    return 0


grid = build_phantom()
prefix = build_integral(grid)
print("ROI mean:", roi_mean(prefix, ROI))
print("ROI max:", roi_max(grid, ROI))
print("prefix cells invalidated by editing one pixel:", cells_invalidated(6, 5))
