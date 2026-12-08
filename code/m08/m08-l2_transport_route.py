"""Dijkstra over the hospital's walking graph.

Edges are minutes of pushing a bed. The graph is small, but the same code
runs a department wayfinder or a PACS node topology map.
"""

from __future__ import annotations

import heapq

# Undirected edges: minutes to walk between two areas.
WALKS: dict[str, dict[str, int]] = {
    "ED": {"CT": 5, "MR": 6, "WARD": 9},
    "CT": {"MR": 3, "WARD": 5},
    "MR": {"WARD": 7, "THEATRE": 8},
    "WARD": {"THEATRE": 4},
    "THEATRE": {"RECOVERY": 5},
    "RECOVERY": {"WARD": 3},
}

for _node, _edges in WALKS.items():
    for _neighbour, _minutes in _edges.items():
        WALKS.setdefault(_neighbour, {})[_node] = _minutes


def dijkstra(graph: dict[str, dict[str, int]], start: str, goal: str) -> tuple[int, list[str]] | None:
    dist = {start: 0}
    previous: dict[str, str] = {}
    heap: list[tuple[int, str]] = [(0, start)]
    settled: set[str] = set()

    while heap:
        d, node = heapq.heappop(heap)
        if node in settled:
            continue
        settled.add(node)
        if node == goal:
            break
        for neighbour, minutes in graph.get(node, {}).items():
            candidate = d + minutes
            if candidate < dist.get(neighbour, float("inf")):
                dist[neighbour] = candidate
                previous[neighbour] = node
                heapq.heappush(heap, (candidate, neighbour))

    if goal not in dist:
        return None

    path = [goal]
    while path[-1] != start:
        path.append(previous[path[-1]])
    path.reverse()
    return dist[goal], path


def route_text(path: list[str]) -> str:
    return " -> ".join(path)


def main() -> None:
    for goal in ("MR", "THEATRE", "RECOVERY"):
        result = dijkstra(WALKS, "ED", goal)
        assert result is not None
        minutes, path = result
        print(f"{goal:<8} {minutes:>2} min   {route_text(path)}")

    print("\nThe reverse edges were added by the loop at the top:")
    back = dijkstra(WALKS, "MR", "ED")
    assert back is not None
    print(f"  MR -> ED: {back[0]} min via {' -> '.join(back[1])}")


if __name__ == "__main__":
    main()
