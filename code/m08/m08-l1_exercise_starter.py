"""Finish flood() so each island gets its own label."""
from collections import deque

ROWS = ["011000", "000100", "000010", "000000"]


def label(mask):
    rows, cols = len(mask), len(mask[0])
    labels = [[0] * cols for _ in range(rows)]
    tag = 0
    for r in range(rows):
        for c in range(cols):
            if mask[r][c] == 1 and labels[r][c] == 0:
                tag += 1
                queue = deque([(r, c)])
                labels[r][c] = tag
                while queue:
                    # TODO: pop a cell, look at its four neighbours,
                    # and claim every unclaimed mask cell.
                    break
    return labels, tag


if __name__ == "__main__":
    mask = [[int(ch) for ch in row] for row in ROWS]
    labels, count = label(mask)
    print("components:", count)
