export default {
  id: "m08",
  number: 8,
  title: "Graphs: The Hospital as a Network",
  tagline:
    "Rooms, walks, lesions and dependencies are all nodes and edges: label a mask, route a bed, and order a reconstruction without creating a cycle.",
  hours: 9,
  theme:
    "Every corridor is an edge, every department is a node, and every reconstruction plan is a directed acyclic graph that the scanner has to respect.",
  prereqs:
    "Modules 4, 5 and 7. You need queues and BFS discipline from module 4, recursion from module 5, and the heap from module 7 — Dijkstra is a priority queue with a graph attached.",
  objectives: [
    "Choose between an adjacency list and a matrix, and implement BFS and DFS without revisiting nodes.",
    "Label connected regions in a binary mask and report their areas.",
    "Implement Dijkstra with a heap, reconstruct the path, and explain why negative weights break it.",
    "Topologically sort a dependency graph and detect cycles with Kahn's algorithm.",
    "Implement union-find with path compression and union by rank.",
  ],
  lessons: [
    {
      id: "m08-l1",
      title: "Graphs and Traversal: Connected Components on a Mask",
      minutes: 40,
      summary:
        "Adjacency lists, BFS with a visited set, and the four-neighbour walk that turns a thresholded slice into labelled lesions.",
      body: [
        {
          t: "p",
          text: "A segmentation tool hands you a binary mask: 1 where the threshold fired, 0 where it did not. The radiologist does not want the mask, they want **how many lesions and how big**. Counting is a graph problem in disguise. Each flagged pixel is a node; two flagged pixels that touch are joined by an edge; a lesion is a connected component.",
        },
        {
          t: "p",
          text: "A graph is a set of vertices and a set of edges. The two standard representations trade memory against lookup speed. An **adjacency list** stores, for each vertex, only its neighbours; an **adjacency matrix** stores a V×V table of booleans or weights.",
        },
        {
          t: "table",
          head: ["", "Adjacency list", "Adjacency matrix"],
          rows: [
            ["memory", "O(V + E)", "O(V²)"],
            ["scan neighbours of v", "O(degree(v))", "O(V)"],
            ["test one edge", "O(degree(v))", "O(1)"],
            ["good for", "sparse graphs, images, road maps", "dense graphs, tiny V"],
          ],
        },
        {
          t: "p",
          text: "A 512×512 slice has 262,144 pixels and at most four edges each, so it is spectacularly sparse: an adjacency list (or, better, no explicit graph at all — just the grid) wins by orders of magnitude. Storing a 262,144 × 262,144 matrix would need about 68 billion cells.",
        },
        {
          t: "h",
          text: "BFS: expand in rings",
        },
        {
          t: "p",
          text: "Breadth-first search starts at one cell, marks it, and puts it in a queue. Then it repeatedly takes the oldest cell, looks at its unvisited neighbours, marks and enqueues them. The queue is exactly the one from module 4: first in, first out, so the search expands evenly in all directions. Mark a node **when you enqueue it**, not when you dequeue it, or the same cell can enter the queue several times and a dense mask will explode.",
        },
        {
          t: "p",
          text: "Depth-first search follows one direction to the end before backing up. Written recursively it is three lines; written iteratively it uses a stack. On a 512×512 mask a snake-shaped lesion can nest 100,000 calls deep and hit Python's recursion limit, so the iterative form is the safe default for image work.",
        },
        {
          t: "note",
          kind: "mri",
          title: "From pixels to millimetres",
          text: "A region's pixel count becomes an area only when you know the pixel spacing. A 512×512 image with a 0.5 mm in-plane resolution has 0.25 mm² per pixel, so a 12-pixel lesion is 3 mm². The graph algorithm counts cells; the DICOM header supplies the scale.",
        },
        {
          t: "p",
          text: "The outer double loop tries every cell as a seed. If the cell is flagged and unlabelled, it starts a new component, increments the counter and floods from there. Each cell is visited once, so the whole labelling pass is O(rows × cols) — linear in the image, which is why it runs inside a viewer without a spinner.",
        },
        {
          t: "p",
          text: "BFS and DFS find the same components; they differ in shape and in what they are good for. BFS gives shortest paths in hop count, so it is the right base for a distance transform or a flood fill that spreads evenly. DFS is smaller to write and better at exhausting one branch, which helps with maze-like structures and topological sorting. For a 512×512 slice, write the DFS with an explicit stack: a spiral lesion can nest deeper than Python's default recursion limit.",
        },
        {
          t: "note",
          kind: "warn",
          title: "Four neighbours or eight?",
          text: "Four-connectivity treats diagonal touching as separate; eight-connectivity joins it. Neither is wrong, but the choice changes the count, and clinical tools must state it. The exercise makes you measure the difference.",
        },
        {
          t: "p",
          text: "The trade-off in one sentence: traversal is O(V + E) with a visited set, and the only real decisions are the representation, the connectivity rule and whether recursion is safe.",
        },
      ],
      code: {
        filename: "mask_components.py",
        caption:
          "Three islands of 12, 9 and 12 pixels. Change one neighbour list to eight directions and the counts change with it.",
        source: String.raw`"""Label connected lesions in a binary mask.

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
`,
      },
      quiz: [
        {
          q: "Why is an adjacency matrix a poor choice for a 512×512 image mask?",
          options: [
            "Matrices cannot store 0 and 1",
            "It needs V² cells — about 68 billion for 262,144 pixels — while each pixel has at most four edges",
            "It cannot represent diagonal neighbours",
            "It makes BFS impossible",
          ],
          answer: 1,
          why: "A matrix stores an entry for every pair of vertices whether or not an edge exists. Images are extremely sparse, so a list or the grid itself is far smaller and faster to scan.",
        },
        {
          q: "When should a node be marked visited in BFS?",
          options: [
            "When it is dequeued",
            "When it is enqueued",
            "After all its neighbours are processed",
            "Only after the search finishes",
          ],
          answer: 1,
          why: "Marking at enqueue time prevents the same node being added by several neighbours. Marking at dequeue lets duplicates pile up, which can turn a dense mask into an explosion of queue entries.",
        },
        {
          q: "A lesion of 12 pixels sits on a grid with 0.5 mm × 0.5 mm pixels. What area do you report?",
          options: ["12 mm²", "6 mm²", "3 mm²", "0.25 mm²"],
          answer: 2,
          why: "Each pixel covers 0.5 × 0.5 = 0.25 mm², so 12 pixels is 3 mm². The algorithm counts cells; the spacing comes from the image metadata.",
        },
      ],
      exercise: {
        title: "Eight neighbours change the count",
        prompt:
          "Radiology tools let you choose four- or eight-connectivity, and the two answers can differ. Take the small mask in the starter, add the four diagonal steps, and count components both ways. The diagonal chain in the corner is the whole demonstration.",
        tasks: [
          "Write `count_components(mask, diagonal)` that starts a BFS at every unvisited flagged cell.",
          "Add the four diagonal offsets when `diagonal` is true, and keep marking on enqueue.",
          "Print both counts and explain in one sentence why eight-connectivity finds fewer regions.",
        ],
        starter: String.raw`"""Finish flood() so each island gets its own label."""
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
`,
        solution: String.raw`"""Exercise solution: 4-connected versus 8-connected component counts."""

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
`,
        expected: "4-connected: 3\n8-connected: 1",
      },
      takeaways: [
        "An image mask is a sparse graph; scan the grid instead of materialising a matrix.",
        "BFS expands in rings with a queue and marks nodes when enqueueing them.",
        "Connected components are one outer pass plus one flood per unlabelled seed: O(V + E).",
        "The connectivity rule is part of the answer — state it whenever you report a lesion count.",
      ],
    },
    {
      id: "m08-l2",
      title: "Shortest Paths with Dijkstra",
      minutes: 45,
      summary:
        "Grow a settled cloud from the start, relax every edge out of it, and reconstruct the route the porter actually walks.",
      body: [
        {
          t: "p",
          text: "A patient in ED needs an MR with contrast, and the porter has four possible routes through the building. The shortest route is not the one with the fewest turns; it is the one with the smallest total walking time, and one corridor is currently blocked by a bed wash. Weighted graphs are how you answer that, and Dijkstra's algorithm is the standard answer.",
        },
        {
          t: "p",
          text: "Each vertex keeps the best known distance from the start, initially infinity except the start, which is 0. A min-heap holds candidate vertices ordered by that distance. Repeatedly pop the closest unsettled vertex, declare it **settled** (its distance is final), and relax its edges: if going through it improves a neighbour's distance, update the neighbour and push it.",
        },
        {
          t: "ol",
          items: [
            "Distance to the start is 0; every other distance is infinity.",
            "Pop the smallest tentative distance from the heap.",
            "If it is already settled, skip it. Otherwise settle it.",
            "For each neighbour, compute `d + weight`. If that beats the neighbour's current distance, record it and push it.",
            "Stop when the goal is settled, or when the heap is empty (the goal is unreachable).",
          ],
        },
        {
          t: "p",
          text: "Settling a node is a promise: no later path can be shorter, because every edge weight is non-negative and the heap always hands you the smallest candidate first. That is the entire correctness argument, and it is also why negative weights break the algorithm — a “long” edge could later undercut a settled node, invalidating the promise. Bellman-Ford handles negative edges by relaxing everything V−1 times instead.",
        },
        {
          t: "table",
          head: ["Graph", "Algorithm", "Cost"],
          rows: [
            ["unweighted", "BFS", "O(V + E)"],
            ["non-negative weights", "Dijkstra with a binary heap", "O((V + E) log V)"],
            ["negative weights, no negative cycle", "Bellman-Ford", "O(V·E)"],
            ["all pairs, small graph", "Floyd-Warshall", "O(V³)"],
          ],
        },
        {
          t: "p",
          text: "Unreachable is a normal answer, not an exception. If the heap empties and the goal was never settled, the graph is partitioned — a corridor closed for construction, a PACS node offline, a mask region with no path to the seed. Returning `None` forces the caller to handle it; returning a huge number quietly produces a nonsense route. The same distinction matters in a distance transform: unreachable pixels keep infinity and are excluded from the statistics.",
        },
        {
          t: "p",
          text: "The heap is what makes the algorithm practical at scale. Without it you would scan every unsettled vertex for the minimum on each step, which is O(V²) and fine for five departments but hopeless for a 262,144-pixel grid where each pixel is a node. With a binary heap the cost is O((V + E) log V), and if you can estimate the remaining distance you can add A*: order the heap by `distance_so_far + heuristic` and settle far fewer nodes while keeping the same guarantee, provided the heuristic never overestimates.",
        },
        {
          t: "p",
          text: "Path reconstruction is a side table, not a second search. Every time you improve a neighbour, store `previous[neighbour] = node`. At the end, walk backwards from the goal to the start and reverse. If a node's distance never improved, it is unreachable — return `None` rather than inventing a route.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Why the graph is undirected in practice",
          text: "Corridors work both ways, so the demo adds the reverse edge for every forward edge. Forgetting that produces a graph where you can reach MR but never come back — a bug that only appears when the porter has to return the patient.",
        },
        {
          t: "note",
          kind: "warn",
          title: "Zero weights and ties",
          text: "Dijkstra handles zero-weight edges, but ties make the chosen path depend on pop order. If two routes are equally fast you need a tie-break rule (fewer turns, step-free, less crowded) expressed as a second cost, not as hope.",
        },
        {
          t: "p",
          text: "The trade-off in one sentence: Dijkstra is BFS with a priority queue and a distance table, it is optimal for non-negative weights, and it costs O((V + E) log V) — cheap enough to run on every request.",
        },
      ],
      code: {
        filename: "transport_route.py",
        caption:
          "MR is 6 minutes direct, theatre 13 minutes via the ward. The reverse edges are added in the loop so the return trip exists.",
        source: String.raw`"""Dijkstra over the hospital's walking graph.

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
`,
      },
      quiz: [
        {
          q: "What does it mean to “settle” a vertex in Dijkstra?",
          options: [
            "Its distance is final and cannot improve",
            "It has been added to the heap",
            "All its edges have been deleted",
            "It is the goal vertex",
          ],
          answer: 0,
          why: "With non-negative weights, the heap pops the smallest tentative distance, so no later path can undercut it. Settling is the correctness promise — and the reason negative edges are forbidden.",
        },
        {
          q: "Why does a negative edge weight break Dijkstra?",
          options: [
            "The heap cannot store negative numbers",
            "A settled vertex could later be reached by a shorter path, so its final distance was wrong",
            "Negative weights create cycles",
            "It makes the graph undirected",
          ],
          answer: 1,
          why: "The algorithm never revisits settled nodes. A negative edge discovered later could improve an already-settled distance, invalidating every path built on it. Bellman-Ford avoids the shortcut.",
        },
        {
          q: "You need the fewest-hops route (not the fastest). Which algorithm?",
          options: ["Dijkstra with weight 1 on every edge", "BFS", "Bellman-Ford", "Union-find"],
          answer: 1,
          why: "Unweighted fewest-hops is exactly BFS: O(V + E) and no heap. Dijkstra with unit weights gives the same answer more slowly; the other two are for weighted graphs or connectivity only.",
        },
      ],
      exercise: {
        title: "Add a second cost: step-free routing",
        prompt:
          "A patient is on a trolley with an IV pole and cannot use the stairs. Add a `step_free` flag to each edge and run the same search restricted to those edges. The fastest route changes, and the exercise is to see why the answer is allowed to be longer.",
        tasks: [
          "Change the edge list to `(neighbour, minutes, step_free)` and skip non-step-free edges when the flag is set.",
          "Run the search twice: once unrestricted, once step-free, printing the path and the total minutes.",
          "Explain in one sentence why Dijkstra still returns the optimal step-free route even though that route is slower overall.",
        ],
        starter: String.raw`"""Finish the filtered search: only step-free edges when asked."""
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
`,
        solution: String.raw`"""Exercise solution: shortest route that only uses step-free edges."""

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
`,
        expected: "Fastest: ED -> MR (6 min)\nStep-free: ED -> CT -> WARD -> MR (18 min)",
      },
      takeaways: [
        "Dijkstra grows a settled cloud outward; settling a node is a promise that its distance is final.",
        "A heap of candidate distances makes each relaxation O(log V), giving O((V + E) log V).",
        "Store `previous` as you relax so the path can be reconstructed without a second search.",
        "Non-negative weights are a precondition, not a suggestion — negative edges need Bellman-Ford.",
      ],
    },
    {
      id: "m08-l3",
      title: "Topological Sort and Union-Find",
      minutes: 45,
      summary:
        "Order a reconstruction job so no series is built before its dependency, detect the cycle that makes it impossible, and merge regions with near-constant union-find.",
      body: [
        {
          t: "p",
          text: "The scanner finishes acquisition and the reconstruction queue wakes up. The ADC map cannot be computed before diffusion, diffusion needs the localizer for geometry, and post-contrast T1 needs both the T1 and T2 acquisitions finished. Nothing here is about distance; it is about **order**, and getting it wrong means a job that waits forever or a map computed on the wrong geometry.",
        },
        {
          t: "p",
          text: "A directed acyclic graph is the right model: an arrow from A to B means B depends on A, and a cycle means the job can never start. Topological sort produces an order that respects every arrow. Kahn's algorithm does it with one insight: any node with in-degree zero has no unmet dependency, so it can run now.",
        },
        {
          t: "ol",
          items: [
            "Count the in-degree of every node — how many prerequisites it has.",
            "Put every zero-in-degree node in a queue.",
            "Pop a node, append it to the order, and remove its outgoing edges by decrementing its children's in-degrees.",
            "When a child reaches zero, enqueue it.",
            "At the end, compare the order length with the node count. Fewer means a cycle, and the nodes left over are exactly the ones inside it.",
          ],
        },
        {
          t: "p",
          text: "The sort is O(V + E): each node enters the queue once and each edge is examined once. Sorting the initial zero-in-degree list makes the output deterministic, which matters when two valid orders exist and you want the same one on every run.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Where this shows up in a scanner",
          text: "Reconstruction pipelines are job graphs. Multi-echo sequences, derived maps and reformats all declare prerequisites. A cycle in that graph is a configuration bug that would hang a scanner until someone notices the queue is not moving — the sort is also the validation step.",
        },
        {
          t: "h",
          text: "Union-find: which region is this cell really in?",
        },
        {
          t: "p",
          text: "After a threshold pass you often have provisional labels that touch. Union-find answers “are these two in the same set?” and “merge these sets” in almost constant time. Each element points to a parent; the root is the set's representative. `find` walks to the root, `union` attaches one root to the other.",
        },
        {
          t: "p",
          text: "Two optimisations make it fast. **Path compression** makes every node on the walk point straight at the root, flattening the tree for next time. **Union by rank** attaches the shorter tree under the taller one, so depth grows slowly. Together, the amortised cost per operation is O(α(n)), the inverse Ackermann function, which is at most 4 for any input that fits in memory — effectively constant.",
        },
        {
          t: "table",
          head: ["Operation", "Cost with both optimisations"],
          rows: [
            ["find", "O(α(n)) amortised"],
            ["union", "O(α(n)) amortised"],
            ["build n sets", "O(n)"],
            ["Kruskal's MST over E edges", "O(E log E), dominated by sorting"],
          ],
        },
        {
          t: "p",
          text: "Kahn's algorithm is not the only topological sort. A depth-first search that appends a node after exploring all its children, then reverses the result, produces the same order in the same O(V + E); the DFS version also detects cycles by colouring nodes grey on entry and black on exit, and a grey-to-grey edge is the cycle. Kahn is usually easier to reason about because the in-degree array makes the “what is ready now” question explicit, which is exactly the question a worklist asks.",
        },
        {
          t: "p",
          text: "The same structure powers Kruskal's minimum spanning tree: sort the edges by weight and union the endpoints whenever they are in different sets, skipping edges that would create a cycle. For image work it merges adjacent labels after a threshold pass, which is cheaper than re-running a full flood fill.",
        },
        {
          t: "p",
          text: "The trade-off in one sentence: topological sort answers “in what order” for a DAG and detects impossible dependencies; union-find answers “same group?” and merges groups in near-constant time, but it cannot tell you the path between two members.",
        },
      ],
      code: {
        filename: "series_order.py",
        caption:
          "Eight series in a valid order, a cycle reported as `None`, then union-find collapsing five merges into three regions.",
        source: String.raw`"""Build order for a protocol's series, plus union-find for mask regions.

Kahn's algorithm answers "what can I reconstruct now?" and detects the
impossible case: a dependency cycle, which a scanner worklist must reject.
"""

from __future__ import annotations

from collections import deque

# series -> the series it needs first
DEPENDENCIES: dict[str, set[str]] = {
    "localizer": set(),
    "t1_ax": {"localizer"},
    "t2_ax": {"localizer"},
    "t1_sag": {"localizer"},
    "diffusion": {"localizer"},
    "adc_map": {"diffusion"},
    "post_contrast": {"t1_ax", "t2_ax"},
    "report": {"post_contrast", "adc_map"},
}


def topological_order(deps: dict[str, set[str]]) -> list[str] | None:
    indegree = {name: len(reqs) for name, reqs in deps.items()}
    children: dict[str, list[str]] = {name: [] for name in deps}

    for name, reqs in deps.items():
        for req in sorted(reqs):            # sorted: deterministic output
            children[req].append(name)

    ready = deque(sorted(name for name, degree in indegree.items() if degree == 0))
    order: list[str] = []

    while ready:
        node = ready.popleft()
        order.append(node)
        for child in children[node]:
            indegree[child] -= 1
            if indegree[child] == 0:
                ready.append(child)

    # Fewer nodes than the graph: something depends on itself, directly or not.
    return order if len(order) == len(deps) else None


class UnionFind:
    """Disjoint sets with path halving and union by rank."""

    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.rank = [0] * n
        self.count = n

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]   # path halving
            x = self.parent[x]
        return x

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False                  # already one region
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1
        self.count -= 1
        return True


def main() -> None:
    order = topological_order(DEPENDENCIES)
    print("Reconstruction order:", " -> ".join(order) if order else "impossible")

    cyclic = dict(DEPENDENCIES)
    cyclic["localizer"] = {"report"}      # the report now depends on itself
    print("Cycle check:", topological_order(cyclic))

    print("\nMerging adjacent mask tiles:")
    uf = UnionFind(8)
    merges = [(0, 1), (1, 2), (4, 5), (5, 7), (3, 6)]
    for a, b in merges:
        merged = uf.union(a, b)
        print(f"  union({a}, {b}) -> {'merged' if merged else 'already together'}")
    print("Final regions:", uf.count)
    print("Root of tile 2:", uf.find(2), " root of tile 6:", uf.find(6))


if __name__ == "__main__":
    main()
`,
      },
      quiz: [
        {
          q: "Kahn's algorithm leaves 3 of 8 nodes unprocessed. What does that mean?",
          options: [
            "The queue was too small",
            "Those 3 nodes are in a dependency cycle",
            "The graph is a tree",
            "They have no outgoing edges",
          ],
          answer: 1,
          why: "Nodes in a cycle never reach in-degree zero, so they are never enqueued. The leftover set is exactly the cycle (plus anything that depends on it), which is why the length check is both detection and diagnosis.",
        },
        {
          q: "What does union by rank guarantee?",
          options: [
            "That the tree stays balanced by attaching the shorter root under the taller one",
            "That keys are sorted",
            "That every node points directly at the root",
            "That the graph has no cycles",
          ],
          answer: 0,
          why: "Rank bounds tree height, keeping finds cheap. Path compression is the separate trick that flattens existing paths; sorted keys and cycle detection belong to other structures.",
        },
        {
          q: "Which problem is union-find the wrong tool for?",
          options: [
            "Deciding whether two pixels belong to the same lesion",
            "Merging provisional labels after a threshold",
            "Finding the shortest route between two departments",
            "Kruskal's minimum spanning tree",
          ],
          answer: 2,
          why: "Union-find tracks membership, not paths or distances. Shortest routes need BFS or Dijkstra; the other three are classic union-find jobs.",
        },
      ],
      exercise: {
        title: "Merge provisional labels into final regions",
        prompt:
          "A threshold pass produces nine provisional labels, and five pairs of them touch. Merge the touching pairs and report how many real regions remain, with the size of each. This is the step that turns a noisy label image into a lesion count.",
        tasks: [
          "Implement `find` with path halving and `union` with union by rank.",
          "Apply the five merges and print whether each one actually joined two different sets.",
          "Group every tile by its root and print the final region count and each region's size.",
        ],
        starter: String.raw`"""Finish find and union, then count the final regions."""


class UnionFind:
    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.rank = [0] * n
        self.count = n

    def find(self, x: int) -> int:
        # TODO: walk to the root, compressing the path on the way.
        raise NotImplementedError

    def union(self, a: int, b: int) -> bool:
        # TODO: join the two roots, smaller rank under larger.
        raise NotImplementedError


if __name__ == "__main__":
    uf = UnionFind(9)
    for a, b in [(0, 1), (1, 2), (4, 5), (5, 7), (3, 6)]:
        uf.union(a, b)
    print("regions:", uf.count)
`,
        solution: String.raw`"""Exercise solution: merge touching mask labels with union-find."""


class UnionFind:
    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.rank = [0] * n
        self.count = n

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1
        self.count -= 1
        return True


def main() -> None:
    # Nine provisional labels from a threshold pass, some touching.
    uf = UnionFind(9)
    touching = [(0, 1), (1, 2), (4, 5), (5, 7), (3, 6)]
    for a, b in touching:
        uf.union(a, b)

    print("Regions after merging:", uf.count)
    roots: dict[int, int] = {}
    for tile in range(9):
        root = uf.find(tile)
        roots[root] = roots.get(root, 0) + 1
    for root, size in sorted(roots.items()):
        print(f"  region rooted at {root}: size {size}")


if __name__ == "__main__":
    main()
`,
        expected:
          "Regions after merging: 4\n  region rooted at 0: size 3\n  region rooted at 3: size 2\n  region rooted at 4: size 3\n  region rooted at 8: size 1",
      },
      takeaways: [
        "A DAG plus in-degrees gives a valid order in O(V + E); leftover nodes reveal a cycle.",
        "Sort the initial ready queue when you need deterministic output from a valid-but-not-unique order.",
        "Union-find is for membership and merging, not for paths or distances.",
        "Path compression plus union by rank makes each operation effectively O(1), which is why Kruskal and mask merging both rely on it.",
      ],
    },
  ],
  lab: {
    title: "Route the patient and validate the protocol",
    brief:
      "Combine the two algorithms from this module: send a patient from ED to MR and back, then check that the series dependency graph can actually be reconstructed. These are the two questions a radiology worklist asks all day.",
    steps: [
      {
        title: "Run the starter",
        text: "It prints the outbound and return routes with total minutes. Check that the return path exists — if you forget the reverse edges, it will not.",
      },
      {
        title: "Add a blocked corridor",
        text: "Set `WALKS['CT']['MR']` to a very large number and re-run. Confirm the route changes and the total is recomputed, not cached.",
      },
      {
        title: "Validate the protocol",
        text: "Copy `DEPENDENCIES` and `topological_order` from the lesson into the lab. Add a dependency that creates a cycle and print the result: `None` means the worklist should refuse the protocol.",
      },
    ],
    code: {
      filename: "lab_route.py",
      caption: "The routing half is done for you; the protocol check is the part you add.",
      source: String.raw`"""Lab: route a patient from ED to MR and back, then check the series graph."""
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
`,
    },
  },
};
