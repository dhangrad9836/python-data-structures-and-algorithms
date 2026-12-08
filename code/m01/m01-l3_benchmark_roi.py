"""benchmark_roi.py  -  sum a region of interest three ways and time each one.

Wall-clock numbers depend on the machine; the ratios do not. Every approach
must return the same number, and the program checks that before reporting.

Run: python benchmark_roi.py
"""

from __future__ import annotations

import time

SIZE = 512
ROI = (200, 150, 340, 300)  # x0, y0, x1, y1 (x1 and y1 exclusive)


def build_phantom(size: int) -> list[list[int]]:
    """Deterministic 12-bit image: smooth background, bright disc, dark block."""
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


def roi_sum_loop(grid: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    """The obvious version: two loops over the rectangle."""
    x0, y0, x1, y1 = roi
    total = 0
    for y in range(y0, y1):
        for x in range(x0, x1):
            total += grid[y][x]
    return total


def roi_sum_slices(grid: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    """Same complexity, less Python: sum each row slice, in C."""
    x0, y0, x1, y1 = roi
    return sum(sum(row[x0:x1]) for row in grid[y0:y1])


def build_integral(grid: list[list[int]]) -> list[list[int]]:
    """Integral image: prefix[y][x] is the sum of everything above and left."""
    height = len(grid)
    width = len(grid[0])
    prefix = [[0] * (width + 1) for _ in range(height + 1)]
    for y in range(height):
        row_sum = 0
        for x in range(width):
            row_sum += grid[y][x]
            prefix[y + 1][x + 1] = prefix[y][x + 1] + row_sum
    return prefix


def roi_sum_integral(prefix: list[list[int]], roi: tuple[int, int, int, int]) -> int:
    """Four lookups, whatever the rectangle size."""
    x0, y0, x1, y1 = roi
    return prefix[y1][x1] - prefix[y0][x1] - prefix[y1][x0] + prefix[y0][x0]


def timed(fn, repeat: int = 5):
    """Run several times and keep the best: scheduling noise only adds time."""
    result = None
    best_ms = float("inf")
    for _ in range(repeat):
        start = time.perf_counter()
        result = fn()
        elapsed_ms = (time.perf_counter() - start) * 1000
        best_ms = min(best_ms, elapsed_ms)
    return result, best_ms


def main() -> None:
    grid = build_phantom(SIZE)
    print(f"{SIZE} x {SIZE} phantom, ROI {ROI[0]},{ROI[1]} to {ROI[2]},{ROI[3]}")

    loop_sum, loop_ms = timed(lambda: roi_sum_loop(grid, ROI))
    slice_sum, slice_ms = timed(lambda: roi_sum_slices(grid, ROI))

    build_start = time.perf_counter()
    prefix = build_integral(grid)
    build_ms = (time.perf_counter() - build_start) * 1000

    queries = 10_000
    integral_sum = 0
    query_start = time.perf_counter()
    for _ in range(queries):
        integral_sum = roi_sum_integral(prefix, ROI)
    query_ms = (time.perf_counter() - query_start) * 1000

    print(f"sum = {loop_sum:,}\n")
    print(f"double loop          {loop_ms:8.2f} ms   O(area)")
    print(f"built-in sum         {slice_ms:8.2f} ms   O(area), in C")
    print(f"integral x{queries:,}       {query_ms:8.2f} ms   O(1) each, after a {build_ms:.1f} ms build")
    print(f"\nall three agree: {loop_sum == slice_sum == integral_sum}")
    print("For 1,000 ROIs the build is paid back 1,000 times.")


if __name__ == "__main__":
    main()
