"""Finish the filtered search: only step-free edges when asked."""
import heapq

EDGES = {
    "ED": [("CT", 5, True), ("MR", 6, False), ("WARD", 12, True)],
    "CT": [("MR", 3, False), ("WARD", 4, True)],
    "MR": [],
    "WARD": [("MR", 9, True)],
}


def shortest(start, goal, step_free_only):
    dist = {start: 0}
    previous = {}
    heap = [(0, start)]
    done = set()
    while heap:
        d, node = heapq.heappop(heap)
        if node in done:
            continue
        done.add(node)
        for neighbour, minutes, free in EDGES.get(node, []):
            # TODO: skip the edge when step_free_only and not free,
            # then relax exactly as in the lesson.
            pass
    return None


if __name__ == "__main__":
    print(shortest("ED", "MR", False))
