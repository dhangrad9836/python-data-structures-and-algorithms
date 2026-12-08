"""Transport routing between departments.

The graph is small, but the pattern is the one used for every routing problem:
adjacency list, queue or heap, predecessor map, then walk backwards.
"""

from __future__ import annotations

import heapq
from collections import deque

# Undirected corridors, in minutes.
EDGES: list[tuple[str, str, int]] = [
    ("ED", "CT", 4),
    ("ED", "MRI", 6),
    ("ED", "PACS", 14),
    ("ED", "WARD", 9),
    ("CT", "MRI", 3),
    ("CT", "WARD", 6),
    ("MRI", "WARD", 5),
    ("MRI", "PACS", 2),
    ("PACS", "READING", 3),
    ("READING", "WARD", 7),
]


def build_graph() -> dict[str, dict[str, int]]:
    graph: dict[str, dict[str, int]] = {}
    for a, b, minutes in EDGES:
        graph.setdefault(a, {})[b] = minutes
        graph.setdefault(b, {})[a] = minutes
    return graph


DEPARTMENTS = build_graph()


def bfs_path(graph: dict[str, dict[str, int]], start: str, goal: str) -> list[str] | None:
    """Fewest number of corridors, ignoring their length."""
    if start == goal:
        return [start]
    seen = {start}
    queue: deque[list[str]] = deque([[start]])
    while queue:
        path = queue.popleft()
        # Sorting neighbours keeps the answer deterministic when several
        # shortest paths exist.
        for neighbour in sorted(graph.get(path[-1], {})):
            if neighbour == goal:
                return path + [neighbour]
            if neighbour not in seen:
                seen.add(neighbour)
                queue.append(path + [neighbour])
    return None


def dijkstra(
    graph: dict[str, dict[str, int]], start: str
) -> tuple[dict[str, int], dict[str, str]]:
    """Shortest travel time from start to every reachable department."""
    distance = {start: 0}
    previous: dict[str, str] = {}
    heap: list[tuple[int, str]] = [(0, start)]

    while heap:
        minutes, node = heapq.heappop(heap)
        if minutes > distance.get(node, float("inf")):
            continue
        for neighbour, weight in sorted(graph.get(node, {}).items()):
            candidate = minutes + weight
            if candidate < distance.get(neighbour, float("inf")):
                distance[neighbour] = candidate
                previous[neighbour] = node
                heapq.heappush(heap, (candidate, neighbour))

    return distance, previous


def fastest_path(
    graph: dict[str, dict[str, int]], start: str, goal: str
) -> tuple[list[str], int]:
    """Shortest travel time plus the corridor list that achieves it."""
    distance, previous = dijkstra(graph, start)
    if goal not in distance:
        return [], -1

    path = [goal]
    while path[-1] != start:
        path.append(previous[path[-1]])
    path.reverse()
    return path, distance[goal]
