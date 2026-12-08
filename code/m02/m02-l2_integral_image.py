"""integral_image.py  -  a 16 x 16 phantom and an integral image.

One pass over the pixels buys an O(1) sum for any rectangle, which is exactly
what a viewer needs when the radiologist drags an ROI across the image.

Run: python integral_image.py
"""

from __future__ import annotations

SIZE = 16


def build_phantom() -> list[list[int]]:
    """Bright 5 x 5 lesion at (6, 5), on a smooth gradient background."""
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


def show(grid: list[list[int]]) -> None:
    """Two characters per pixel: bright, soft tissue, air."""
    for row in grid:
        print("".join("##" if v >= 3000 else "++" if v >= 200 else ".." for v in row))


def build_integral(grid: list[list[int]]) -> list[list[int]]:
    """prefix[y][x] = sum of grid[0:y][0:x]. Padded by one row and column."""
    height = len(grid)
    width = len(grid[0])
    prefix = [[0] * (width + 1) for _ in range(height + 1)]
    for y in range(height):
        row_sum = 0
        for x in range(width):
            row_sum += grid[y][x]
            prefix[y + 1][x + 1] = prefix[y][x + 1] + row_sum
    return prefix


def roi_sum(prefix: list[list[int]], x0: int, y0: int, x1: int, y1: int) -> int:
    """Inclusion-exclusion: whole block, minus two strips, plus the corner."""
    return prefix[y1][x1] - prefix[y0][x1] - prefix[y1][x0] + prefix[y0][x0]


def main() -> None:
    grid = build_phantom()
    print("phantom (## bright lesion, ++ tissue, .. air)\n")
    show(grid)

    prefix = build_integral(grid)

    lesion = roi_sum(prefix, 6, 5, 11, 10)
    tissue = roi_sum(prefix, 0, 0, 5, 5)
    full = roi_sum(prefix, 0, 0, SIZE, SIZE)

    print(f"\nlesion ROI  sum {lesion:>6,}  mean {lesion / 25:>8.1f}")
    print(f"corner ROI  sum {tissue:>6,}  mean {tissue / 25:>8.1f}")
    print(f"whole image sum {full:>6,}")
    print(f"strip check (lesion + rest == whole): {lesion + roi_sum(prefix, 0, 0, 6, 16) + roi_sum(prefix, 11, 0, 16, 16) + roi_sum(prefix, 6, 0, 11, 5) + roi_sum(prefix, 6, 10, 11, 16) == full}")
    print(f"\nprefix table is {len(prefix)} x {len(prefix[0])} = {len(prefix) * len(prefix[0])} cells")


if __name__ == "__main__":
    main()
