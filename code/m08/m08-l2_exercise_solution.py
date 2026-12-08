"""Exercise solution: shortest route that only uses step-free edges."""

import heapq

# (neighbour, minutes, step_free)
EDGES: dict[str, list[tuple[str, int, bool]]] = {
    "ED": [("CT", 5, True), ("MR", 6, False), ("WARD", 12, True)],
    "CT": [("MR", 3, False), ("WARD", 4, True)],
    "MR": [],
    "WARD": [("MR", 9, True)],
}

for _node, _edges in list(EDGES.items()):
    for _neighbour, _minutes, _free in _edges:
        EDGES.setdefault(_neighbour, [])


def shortest(start: str, goal: str, step_free_only: bool) -> tuple[int, list[str]] | None:
    dist: dict[str, int] = {start: 0}
    previous: dict[str, str] = {}
    heap: list[tuple[int, str]] = [(0, start)]
    done: set[str] = set()

    while heap:
        d, node = heapq.heappop(heap)
        if node in done:
            continue
        done.add(node)
        for neighbour, minutes, free in EDGES[node]:
            if step_free_only and not free:
                continue
            if d + minutes < dist.get(neighbour, 10**9):
                dist[neighbour] = d + minutes
                previous[neighbour] = node
                heapq.heappush(heap, (d + minutes, neighbour))

    if goal not in dist:
        return None
    path = [goal]
    while path[-1] != start:
        path.append(previous[path[-1]])
    path.reverse()
    return dist[goal], path


def main() -> None:
    minutes, path = shortest("ED", "MR", step_free_only=False)
    print("Fastest:", " -> ".join(path), f"({minutes} min)")
    minutes, path = shortest("ED", "MR", step_free_only=True)
    print("Step-free:", " -> ".join(path), f"({minutes} min)")


if __name__ == "__main__":
    main()
