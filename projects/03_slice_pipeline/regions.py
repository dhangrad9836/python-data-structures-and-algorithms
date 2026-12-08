"""Connected components: BFS labelling and a union-find version."""

from __future__ import annotations

from collections import deque

NEIGHBOURS_4 = ((1, 0), (-1, 0), (0, 1), (0, -1))


def make_mask(image: list[list[int]], threshold: int) -> list[list[bool]]:
    return [[value >= threshold for value in row] for row in image]


def label_components(mask: list[list[bool]]) -> tuple[list[list[int]], int]:
    """Breadth-first flood fill. Returns labels and the component count."""
    height = len(mask)
    width = len(mask[0]) if height else 0
    labels = [[0] * width for _ in range(height)]
    next_label = 1

    for y in range(height):
        for x in range(width):
            if not mask[y][x] or labels[y][x]:
                continue
            labels[y][x] = next_label
            queue: deque[tuple[int, int]] = deque([(y, x)])
            while queue:
                cy, cx = queue.popleft()
                for dy, dx in NEIGHBOURS_4:
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < height and 0 <= nx < width:
                        if mask[ny][nx] and not labels[ny][nx]:
                            labels[ny][nx] = next_label
                            queue.append((ny, nx))
            next_label += 1

    return labels, next_label - 1


class UnionFind:
    """Path compression plus union by rank. Near-constant per operation."""

    def __init__(self) -> None:
        self.parent: dict[int, int] = {}
        self.rank: dict[int, int] = {}

    def add(self, item: int) -> None:
        self.parent.setdefault(item, item)
        self.rank.setdefault(item, 0)

    def find(self, item: int) -> int:
        self.add(item)
        root = item
        while self.parent[root] != root:
            root = self.parent[root]
        while self.parent[item] != root:
            self.parent[item], item = root, self.parent[item]
        return root

    def union(self, a: int, b: int) -> None:
        root_a, root_b = self.find(a), self.find(b)
        if root_a == root_b:
            return
        if self.rank[root_a] < self.rank[root_b]:
            root_a, root_b = root_b, root_a
        self.parent[root_b] = root_a
        if self.rank[root_a] == self.rank[root_b]:
            self.rank[root_a] += 1


def label_components_union_find(mask: list[list[bool]]) -> tuple[list[list[int]], int]:
    """Two-pass labelling: provisional labels, merges, then compaction."""
    height = len(mask)
    width = len(mask[0]) if height else 0
    provisional = [[0] * width for _ in range(height)]
    union_find = UnionFind()
    next_label = 1

    for y in range(height):
        for x in range(width):
            if not mask[y][x]:
                continue
            left = provisional[y][x - 1] if x > 0 else 0
            up = provisional[y - 1][x] if y > 0 else 0
            if left and up:
                provisional[y][x] = min(left, up)
                union_find.union(left, up)
            elif left or up:
                provisional[y][x] = left or up
            else:
                provisional[y][x] = next_label
                union_find.add(next_label)
                next_label += 1

    mapping: dict[int, int] = {}
    labels = [[0] * width for _ in range(height)]
    for y in range(height):
        for x in range(width):
            label = provisional[y][x]
            if not label:
                continue
            root = union_find.find(label)
            if root not in mapping:
                mapping[root] = len(mapping) + 1
            labels[y][x] = mapping[root]

    return labels, len(mapping)


def component_stats(
    labels: list[list[int]], label: int, image: list[list[int]]
) -> dict[str, object]:
    """Area, bounding box, mean intensity and perimeter for one label."""
    height = len(labels)
    width = len(labels[0]) if height else 0
    pixels: list[tuple[int, int]] = []
    for y in range(height):
        for x in range(width):
            if labels[y][x] == label:
                pixels.append((y, x))

    if not pixels:
        return {"area": 0, "bbox": (0, 0, 0, 0), "mean": 0.0, "perimeter": 0}

    ys = [y for y, _ in pixels]
    xs = [x for _, x in pixels]
    total = sum(image[y][x] for y, x in pixels)

    perimeter = 0
    for y, x in pixels:
        for dy, dx in NEIGHBOURS_4:
            ny, nx = y + dy, x + dx
            if not (0 <= ny < height and 0 <= nx < width) or labels[ny][nx] != label:
                perimeter += 1

    return {
        "area": len(pixels),
        "bbox": (min(xs), min(ys), max(xs), max(ys)),
        "mean": total / len(pixels),
        "perimeter": perimeter,
    }
