"""Exercise solution: 4-connected versus 8-connected component counts."""

from collections import deque

ROWS = [
    "011000",
    "000100",
    "000010",
    "000000",
]


def count_components(mask: list[list[int]], diagonal: bool) -> int:
    rows, cols = len(mask), len(mask[0])
    seen = [[False] * cols for _ in range(rows)]
    steps = [(1, 0), (-1, 0), (0, 1), (0, -1)]
    if diagonal:
        steps += [(1, 1), (1, -1), (-1, 1), (-1, -1)]

    count = 0
    for r in range(rows):
        for c in range(cols):
            if mask[r][c] != 1 or seen[r][c]:
                continue
            count += 1
            queue = deque([(r, c)])
            seen[r][c] = True
            while queue:
                cr, cc = queue.popleft()
                for dr, dc in steps:
                    nr, nc = cr + dr, cc + dc
                    if 0 <= nr < rows and 0 <= nc < cols and mask[nr][nc] == 1 and not seen[nr][nc]:
                        seen[nr][nc] = True
                        queue.append((nr, nc))
    return count


def main() -> None:
    mask = [[int(ch) for ch in row] for row in ROWS]
    print("4-connected:", count_components(mask, diagonal=False))
    print("8-connected:", count_components(mask, diagonal=True))


if __name__ == "__main__":
    main()
