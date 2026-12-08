"""Module 2 lab: an ROI analyser over a 32 x 32 phantom.

Build the image, build the integral image once, then answer three ROI queries
in constant time each. Finish the TODO and the report should match the
expected numbers in the lab notes.

Run: python lab_roi.py
"""

from __future__ import annotations

SIZE = 32

REGIONS = {
    "left lesion": (5, 6, 11, 12),
    "right lesion": (22, 20, 28, 26),
    "background": (0, 0, 8, 8),
}


def build_phantom() -> list[list[int]]:
    grid: list[list[int]] = []
    for y in range(SIZE):
        row: list[int] = []
        for x in range(SIZE):
            row.append(120 + (x * 2 + y) % 30)
        grid.append(row)

    for y in range(6, 12):
        for x in range(5, 11):
            grid[y][x] = 2800

    for y in range(20, 26):
        for x in range(22, 28):
            grid[y][x] = 1900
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


def roi_sum(prefix: list[list[int]], box: tuple[int, int, int, int]) -> int:
    x0, y0, x1, y1 = box
    return prefix[y1][x1] - prefix[y0][x1] - prefix[y1][x0] + prefix[y0][x0]


def roi_mean(prefix: list[list[int]], box: tuple[int, int, int, int]) -> float:
    x0, y0, x1, y1 = box
    # TODO: divide the sum by the number of pixels in the box
    return 0.0


def main() -> None:
    grid = build_phantom()
    prefix = build_integral(grid)

    print(f"{SIZE} x {SIZE} phantom, integral table {len(prefix)} x {len(prefix[0])}")
    print(f"{'region':<14}{'sum':>9}{'mean':>9}")
    for name, box in REGIONS.items():
        total = roi_sum(prefix, box)
        print(f"{name:<14}{total:>9,}{roi_mean(prefix, box):>9.1f}")

    print("\nOne query costs four lookups, whatever the box size.")


if __name__ == "__main__":
    main()
