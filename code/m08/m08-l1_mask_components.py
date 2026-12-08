"""Label connected lesions in a binary mask.

A threshold turns one slice into 1s (flagged tissue) and 0s (background).
BFS then walks each 4-connected island and stamps it with an id, the same
bookkeeping a segmentation tool does before it measures lesion area.
"""

from collections import deque

MASK_ROWS = [
    "00000000000000000000",
    "00000000000000000000",
    "00011110000000000000",
    "00011110000000000000",
    "00011110000000111000",
    "00000000000000111000",
    "00000000000000111000",
    "00000000000000000000",
    "00000000000000000000",
    "00000000000000000000",
    "00000000000000000000",
    "00000000000000000000",
    "00000000000011110000",
    "00000000000011110000",
    "00000000000011110000",
    "00000000000000000000",
    "00000000000000000000",
    "00000000000000000000",
    "00000000000000000000",
    "00000000000000000000",
]

NEIGHBOURS_4 = ((1, 0), (-1, 0), (0, 1), (0, -1))


def load_mask(rows: list[str]) -> list[list[int]]:
    mask = [[int(ch) for ch in row] for row in rows]
    width = len(mask[0])
    assert all(len(row) == width for row in mask), "ragged mask"
    return mask


def flood(mask: list[list[int]], labels: list[list[int]], start_r: int, start_c: int, tag: int) -> None:
    """BFS from one seed cell, claiming every 4-connected neighbour."""
    rows, cols = len(mask), len(mask[0])
    queue = deque([(start_r, start_c)])
    labels[start_r][start_c] = tag
    while queue:
        r, c = queue.popleft()
        for dr, dc in NEIGHBOURS_4:
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and mask[nr][nc] == 1 and labels[nr][nc] == 0:
                labels[nr][nc] = tag
                queue.append((nr, nc))


def label_components(mask: list[list[int]]) -> tuple[list[list[int]], int]:
    rows, cols = len(mask), len(mask[0])
    labels = [[0] * cols for _ in range(rows)]
    count = 0
    for r in range(rows):
        for c in range(cols):
            if mask[r][c] == 1 and labels[r][c] == 0:
                count += 1
                flood(mask, labels, r, c, count)
    return labels, count


def areas(labels: list[list[int]], count: int) -> list[int]:
    sizes = [0] * (count + 1)
    for row in labels:
        for tag in row:
            if tag:
                sizes[tag] += 1
    return sizes[1:]


def render(labels: list[list[int]]) -> str:
    """One letter per region so the shape is visible in a terminal."""
    out = []
    for row in labels:
        cells = []
        for tag in row:
            cells.append(" ." if tag == 0 else f" {chr(64 + tag)}")
        out.append("".join(cells))
    return "\n".join(out)


def main() -> None:
    mask = load_mask(MASK_ROWS)
    labels, count = label_components(mask)
    print(f"Detected {count} regions")
    for i, size in enumerate(areas(labels, count), start=1):
        print(f"  region {chr(64 + i)}: {size} pixels")
    print("\nLabelled mask:")
    print(render(labels))


if __name__ == "__main__":
    main()
