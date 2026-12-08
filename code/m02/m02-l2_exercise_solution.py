"""Exercise solution: mean, max and the cost of one edited pixel.

Run: python exercise_solution.py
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
    x0, y0, x1, y1 = roi
    return roi_sum(prefix, x0, y0, x1, y1) / ((x1 - x0) * (y1 - y0))


def roi_max(grid: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    """Prefix sums add; they cannot answer min or max."""
    x0, y0, x1, y1 = roi
    best = grid[y0][x0]
    for y in range(y0, y1):
        for x in range(x0, x1):
            best = max(best, grid[y][x])
    return best


def cells_invalidated(x: int, y: int) -> int:
    """How many prefix cells change when grid[y][x] changes.

    prefix[i][j] holds grid[0:i][0:j], so it includes (x, y) when i > y and
    j > x. That is (SIZE - y) rows of the table times (SIZE - x) columns.
    """
    return (SIZE - y) * (SIZE - x)


grid = build_phantom()
prefix = build_integral(grid)
print("ROI mean:", roi_mean(prefix, ROI))
print("ROI max:", roi_max(grid, ROI))
print("prefix cells invalidated by editing one pixel:", cells_invalidated(6, 5))
print("prefix cells in the whole table:", (SIZE + 1) ** 2)
