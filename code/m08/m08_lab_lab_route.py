"""Lab: route a patient from ED to MR and back, then check the series graph."""
import heapq

WALKS = {
    "ED": {"CT": 5, "MR": 6, "WARD": 9},
    "CT": {"MR": 3, "WARD": 5},
    "MR": {"WARD": 7, "THEATRE": 8},
    "WARD": {"THEATRE": 4},
    "THEATRE": {"RECOVERY": 5},
    "RECOVERY": {"WARD": 3},
}

for node, edges in WALKS.items():
    for neighbour, minutes in edges.items():
        WALKS.setdefault(neighbour, {})[node] = minutes


def shortest(graph, start, goal):
    dist = {start: 0}
    previous = {}
    heap = [(0, start)]
    done = set()
    while heap:
        d, node = heapq.heappop(heap)
        if node in done:
            continue
        done.add(node)
        for neighbour, minutes in graph.get(node, {}).items():
            if d + minutes < dist.get(neighbour, float("inf")):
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


if __name__ == "__main__":
    out = shortest(WALKS, "ED", "MR")
    back = shortest(WALKS, "MR", "ED")
    print("outbound:", " -> ".join(out[1]), f"({out[0]} min)")
    print("return:  ", " -> ".join(back[1]), f"({back[0]} min)")
