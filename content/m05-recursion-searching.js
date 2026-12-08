export default {
  id: "m05",
  number: 5,
  title: "Recursion & Searching",
  tagline:
    "A study is a tree, the audit log is already sorted, and the median slice is one order statistic — three facts that turn slow scans into instant answers.",
  hours: 6,
  theme:
    "Every export you have opened is a recursive tree, and every audit question about it is a search over data that was already in order.",
  prereqs:
    "Module 01 (growth rates) and Module 04 (the stack you built by hand). If the explicit-stack version of a walk still feels mysterious, re-read that lesson first.",
  objectives: [
    "Trace a recursive function by drawing its call stack, frame by frame.",
    "Walk a study → series → instance tree recursively and with an explicit stack.",
    "Use binary search and the bisect module on sorted clinical data without an off-by-one bug.",
    "Choose quickselect over sorting when you only need one order statistic.",
    "Explain the precondition and worst case of each technique out loud."
  ],
  lessons: [
    {
      id: "m05-l1",
      title: "Recursion: The Call Stack Is a Data Structure",
      minutes: 35,
      summary:
        "Base case, recursive case, and the frames piling up behind them — taught on a real study tree.",
      body: [
        {
          t: "p",
          text: "The export lands at 02:15. One folder for the study, three for the acquired series, and one more nested under `DERIVED` because the scanner wrote an ADC map after reconstruction. Before you push it to the archive you want two numbers: how many instances, and how many bytes. A flat list cannot describe this data. The data branches, and you do not know how many branches there are until you open the folder.",
        },
        {
          t: "p",
          text: "That shape is a **tree**, and the natural code for a tree is a function that calls itself on each child. Recursion is not a trick for short code. It is the correct way to express a computation whose input contains smaller inputs of the same kind.",
        },
        { t: "h", text: "Base case, recursive case, progress" },
        {
          t: "p",
          text: "Every correct recursive function has the same three parts, and leaving any one out produces the classic failures. The **base case** is the smallest input, answered directly with no further calls. The **recursive case** solves the problem by asking the same question about a smaller piece. **Progress** means every call moves strictly closer to a base case.",
        },
        {
          t: "ul",
          items: [
            "An instance has no children, so it returns `(1, bytes)`. That is the base case, and it is the only place a number is actually produced.",
            "A folder has children, so it returns the sum of what each child returns. That is the recursive case.",
            "The tree is finite, so each call is strictly further down. That is progress. Delete the base case and Python raises `RecursionError` instead of returning.",
          ],
        },
        {
          t: "note",
          kind: "mri",
          title: "A study really is a tree",
          text: "DICOM models this explicitly: a study contains series, a series contains instances, and sequences inside the header can nest again. Every viewer you have used is running some version of the walk in this lesson.",
        },
        { t: "h", text: "What the machine does while you sleep" },
        {
          t: "p",
          text: "Each call gets a **stack frame**: the arguments, the local variables, and the place to return to. Frames pile up until a base case starts returning, then unwind. That is why recursion uses memory proportional to depth, and why Python stops you at around a thousand frames with `sys.getrecursionlimit()`. Raising that limit with `sys.setrecursionlimit(100_000)` usually trades a clean exception for a crashed interpreter, because the C stack underneath is still finite.",
        },
        {
          t: "note",
          kind: "warn",
          title: "Recursion is a shape, not a speed guarantee",
          text: "Naive Fibonacci calls itself twice per level and takes exponential time. The tree walk here calls each node exactly once, so it is O(n). Same keyword, wildly different cost — always count the calls, not the `def`s.",
        },
        {
          t: "p",
          text: "Debugging recursion is mostly about making the invisible visible. Add a `depth` parameter and print `\"  \" * depth + node[\"name\"]` on entry: the output is the tree, which is the mental model you were missing. In VS Code, break inside the recursive call and open the call-stack pane — each frame shows the arguments at that level, and stepping out unwinds exactly one level. If you cannot say which call is currently on top, you are guessing at the bug.",
        },
        { t: "h", text: "When a loop reads better" },
        {
          t: "p",
          text: "You built a stack in module 4 for exactly this reason. Any recursive walk can be rewritten with an explicit list: pop a node, visit it, push its children in reverse so the leftmost comes off first. You get the same pre-order sequence with no call-stack limit and a `stack` variable you can print when something goes wrong.",
        },
        {
          t: "p",
          text: "The trade-off to say out loud: recursion is shorter and matches the shape of the data, while an explicit stack is bounded and easier to debug — use recursion for trees you know are shallow, and the loop when depth is attacker-controlled or the tree is a filesystem.",
        },
      ],
      code: {
        filename: "study_tree.py",
        caption:
          "The summariser is nine lines. `count_kind` reuses the same three-part shape, which is how you know the pattern has sunk in.",
        source: String.raw`"""Walk a study tree and total it up, recursively.

A study folder holds series folders, a series folder holds instances, and
derived reconstructions can add folders of their own. The shape is a tree, so
the natural code is a function that calls itself once per child.
"""

from __future__ import annotations

from typing import Any, Iterator

# A miniature PACS export. Only leaves carry "bytes", which makes the base case
# obvious: an instance is the thing you can actually count.
STUDY: dict[str, Any] = {
    "name": "MR-2026-0114",
    "kind": "study",
    "children": [
        {
            "name": "SER 3 - AX T2",
            "kind": "series",
            "children": [
                {"name": "IM0001", "kind": "instance", "bytes": 524_288, "children": []},
                {"name": "IM0002", "kind": "instance", "bytes": 524_288, "children": []},
                {"name": "IM0003", "kind": "instance", "bytes": 524_288, "children": []},
            ],
        },
        {
            "name": "SER 4 - AX DWI",
            "kind": "series",
            "children": [
                {"name": "IM0001", "kind": "instance", "bytes": 393_216, "children": []},
                {"name": "IM0002", "kind": "instance", "bytes": 393_216, "children": []},
            ],
        },
        {
            "name": "DERIVED",
            "kind": "folder",
            "children": [
                {
                    "name": "SER 90 - ADC MAP",
                    "kind": "series",
                    "children": [
                        {"name": "IM0001", "kind": "instance", "bytes": 131_072, "children": []},
                    ],
                }
            ],
        },
    ],
}


def summarise(node: dict[str, Any]) -> tuple[int, int]:
    """Return (instances, bytes) for a node and everything beneath it."""
    if node["kind"] == "instance":
        # Base case: a leaf answers for itself and nothing else.
        return 1, node["bytes"]

    instances = 0
    total_bytes = 0
    for child in node["children"]:
        child_instances, child_bytes = summarise(child)
        instances += child_instances
        total_bytes += child_bytes
    return instances, total_bytes


def walk(node: dict[str, Any], depth: int = 0) -> Iterator[tuple[dict[str, Any], int]]:
    """Pre-order traversal: the node, then each child, recursively."""
    yield node, depth
    for child in node["children"]:
        yield from walk(child, depth + 1)


def count_kind(node: dict[str, Any], kind: str) -> int:
    """Count nodes of one kind anywhere in the tree."""
    here = 1 if node["kind"] == kind else 0
    return here + sum(count_kind(child, kind) for child in node["children"])


def print_tree(node: dict[str, Any], depth: int = 0) -> None:
    indent = "  " * depth
    label = f"{node['name']}  [{node['kind']}]"
    if node["kind"] == "instance":
        label += f"  {node['bytes'] // 1024} KB"
    print(indent + label)
    for child in node["children"]:
        print_tree(child, depth + 1)


if __name__ == "__main__":
    print_tree(STUDY)
    instances, total_bytes = summarise(STUDY)
    deepest = max(depth for _, depth in walk(STUDY)) + 1
    print()
    print(f"series:    {count_kind(STUDY, 'series')}")
    print(f"instances: {instances}")
    print(f"bytes:     {total_bytes:,} ({total_bytes / 1024 / 1024:.2f} MiB)")
    print(f"nesting:   {deepest} levels")`,
      },
      quiz: [
        {
          q: "What happens if `summarise` is called on a folder whose `children` list is empty, but the instance check is removed?",
          options: [
            "It returns (0, 0) and the tree walk works",
            "It recurses on itself forever, because the loop body never runs and no base case is reached",
            "It raises `TypeError` immediately",
            "It returns the folder's `bytes` key",
          ],
          answer: 1,
          why: "With no children the loop does nothing, so the function returns (0, 0) only if it had a base case. Without one, the call for that folder never terminates in a meaningful way — the pattern depends on the leaf check, not on the loop being non-empty. Empty folders are exactly why the base case must be explicit.",
        },
        {
          q: "Why does the iterative walk push `reversed(node['children'])` instead of the children in order?",
          options: [
            "Because lists must be traversed backwards in Python",
            "Because a stack is LIFO, so the last pushed child is visited first; reversing restores left-to-right order",
            "Because `reversed` is faster than a forward loop",
            "Because the recursion already visited them",
          ],
          answer: 1,
          why: "A stack removes the most recently pushed item. Pushing right-to-left means the leftmost child is on top, so the output matches the recursive pre-order walk. Forget the reversal and you get the same nodes in mirror order.",
        },
        {
          q: "A tree has 4,000 instances and a maximum nesting depth of 6. Which implementation is safer?",
          options: [
            "Recursion, because 4,000 calls is under the default limit",
            "Either is fine, because depth is what matters, and 6 frames is nothing",
            "The iterative version, because recursion is always slower",
            "Neither: 4,000 instances requires a database",
          ],
          answer: 1,
          why: "Call-stack use tracks depth, not node count. Six levels of recursion is trivial. Recursion becomes dangerous when depth grows with the data, such as a linked list or a degenerate tree with thousands of levels.",
        },
      ],
      exercise: {
        title: "Rewrite the walk with an explicit stack",
        prompt:
          "The study tree below is small enough to check by eye. Implement `walk_iterative` so it produces exactly the same order as `walk_recursive`, then print both lists and confirm they match. This is the same rewrite you would do in production when a tree can nest deeper than Python's limit.",
        tasks: [
          "Start with `stack = [root]` and loop while the stack is not empty.",
          "Pop a node, yield its name, then push its children so the first child is popped first.",
          "Assert that the two orders are equal before you trust the rewrite.",
        ],
        starter: String.raw`"""Rewrite the recursive walk as an explicit stack."""

from __future__ import annotations

from typing import Any, Iterator

TREE: dict[str, Any] = {
    "name": "STUDY",
    "children": [
        {"name": "T2", "children": [{"name": "IM1", "children": []}, {"name": "IM2", "children": []}]},
        {"name": "DWI", "children": [{"name": "IM1", "children": []}]},
        {"name": "ADC", "children": []},
    ],
}


def walk_recursive(node: dict[str, Any]) -> Iterator[str]:
    yield node["name"]
    for child in node["children"]:
        yield from walk_recursive(child)


def walk_iterative(root: dict[str, Any]) -> Iterator[str]:
    stack = [root]
    while stack:
        node = stack.pop()
        yield node["name"]
        # TODO: push the children so the first child is visited first


if __name__ == "__main__":
    print("recursive:", list(walk_recursive(TREE)))
    print("iterative:", list(walk_iterative(TREE)))
    print("match:", list(walk_recursive(TREE)) == list(walk_iterative(TREE)))`,
        solution: String.raw`"""Exercise: iterative walk of the same tree."""

from __future__ import annotations

from typing import Any, Iterator

TREE: dict[str, Any] = {
    "name": "STUDY",
    "children": [
        {"name": "T2", "children": [{"name": "IM1", "children": []}, {"name": "IM2", "children": []}]},
        {"name": "DWI", "children": [{"name": "IM1", "children": []}]},
        {"name": "ADC", "children": []},
    ],
}


def walk_recursive(node: dict[str, Any]) -> Iterator[str]:
    yield node["name"]
    for child in node["children"]:
        yield from walk_recursive(child)


def walk_iterative(root: dict[str, Any]) -> Iterator[str]:
    stack = [root]
    while stack:
        node = stack.pop()
        yield node["name"]
        # Push children so the first child is popped first.
        for child in reversed(node["children"]):
            stack.append(child)


if __name__ == "__main__":
    print("recursive:", list(walk_recursive(TREE)))
    print("iterative:", list(walk_iterative(TREE)))
    print("match:", list(walk_recursive(TREE)) == list(walk_iterative(TREE)))`,
        expected: `recursive: ['STUDY', 'T2', 'IM1', 'IM2', 'DWI', 'IM1', 'ADC']
iterative: ['STUDY', 'T2', 'IM1', 'IM2', 'DWI', 'IM1', 'ADC']
match: True`,
      },
      takeaways: [
        "A recursive function needs a base case, a smaller subproblem, and progress toward the base case.",
        "Call-stack memory grows with depth, not with the number of nodes.",
        "Any tree walk can become a loop with an explicit stack, at the cost of a few more lines.",
        "Recursion is a description of the data, not a performance optimisation.",
      ],
    },

    {
      id: "m05-l2",
      title: "Binary Search: Halving the Dose Table",
      minutes: 35,
      summary:
        "The precondition, the invariant, and the version of binary search that solves for a number you do not have.",
      body: [
        {
          t: "p",
          text: "It is 07:42 and the injector log has to be reconciled before handover. You need the first recorded dose at or after 07:42, and then how many entries fall between 07:30 and 08:30. The log is an append-only list, so it is already in time order. Scanning all 10 entries is instant; scanning 40,000 entries several times a day, from a script, is not.",
        },
        {
          t: "p",
          text: "Binary search answers “where does this value belong?” by looking at the middle and throwing away half. Its cost is O(log n): a million sorted entries take twenty probes, not a million. But it has a hard precondition — the data must be sorted on the same key you search — and a hard failure mode: a subtle off-by-one leaves you with an answer that looks plausible and is silently wrong.",
        },
        { t: "h", text: "The invariant is the whole algorithm" },
        {
          t: "p",
          text: "Keep two indices, `low` and `high`, with the invariant that the answer lies in `[low, high]`. Compute `mid`, compare, then move one boundary so the invariant survives. The loop ends when the range is empty. If you cannot state the invariant in one sentence, you cannot debug the boundary conditions.",
        },
        {
          t: "table",
          head: ["Question", "Call", "Returns"],
          rows: [
            ["First index with value ≥ x", "`bisect_left(a, x)`", "Insertion point on the left"],
            ["First index with value > x", "`bisect_right(a, x)`", "Insertion point on the right"],
            ["Is x present?", "`x in a` (on a sorted list)", "Boolean, still O(log n) via bisect"],
            ["Count values in [lo, hi]", "`bisect_right - bisect_left`", "Integer count"],
          ],
        },
        {
          t: "p",
          text: "The classic bug is not in the comparison, it is in the bound. Writing `while low <= high` and then returning `low` gives the right insertion point; mixing the two conventions gives an answer that is off by one only when the key is absent. Pick one convention, write it in a comment, and test the four cases that break naive implementations: the first element, the last element, a value smaller than everything, and a value larger than everything.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Sorted by construction",
          text: "An append-only audit log, a worklist ordered by start time, and a dose table keyed by weight band all arrive sorted for free. That is the cheapest possible precondition: you never pay the O(n log n) sort, so binary search is pure profit.",
        },
        { t: "h", text: "Searching for an answer, not a value" },
        {
          t: "p",
          text: "The more useful form asks a yes/no question about a candidate and finds the smallest candidate where the answer flips. “Can k scanners clear 34 studies in a 450-minute block?” is monotone: if 3 scanners work, 4 also work. So binary search over k, testing feasibility at each midpoint. This is how you solve scheduling, capacity and threshold problems without a formula.",
        },
        {
          t: "note",
          kind: "tip",
          title: "Use the library until you can write it",
          text: "`bisect_left` and `bisect_right` are C-fast and battle-tested. Write the loop by hand once so you understand it, then use `bisect` in real code unless you need a custom predicate.",
        },
        {
          t: "p",
          text: "When the data is not sorted, you have a choice: sort once and search many times, or scan every time. Sorting costs O(n log n) up front; m searches cost m·log n afterwards. If m is large, sort. If you search once, a linear scan may genuinely be faster, because it touches memory in order and needs no setup.",
        },
        {
          t: "p",
          text: "The trade-off to say out loud: binary search is O(log n) but only on sorted data — and it is the algorithm most likely to be correct in your head and wrong at the boundary, so test it at the first element, the last, and one past the end.",
        },
      ],
      code: {
        filename: "dose_search.py",
        caption:
          "Two tuple bisects replace a key list, and the scanner count is a binary search over the answer rather than the data.",
        source: String.raw`"""Two binary searches against the morning's contrast dose audit log.

The log is append-only, so it is already sorted by time. That single fact is
what buys us O(log n) lookups; without it, binary search is meaningless.
"""

from __future__ import annotations

from bisect import bisect_left, bisect_right

# (minutes since 07:00, recorded volume in mL). Sorted by construction.
DOSE_LOG: list[tuple[int, float]] = [
    (5, 9.0),
    (12, 12.0),
    (27, 9.0),
    (41, 15.0),
    (58, 12.0),
    (73, 9.0),
    (86, 18.0),
    (94, 12.0),
    (110, 9.0),
    (121, 15.0),
]


def clock(minute: int) -> str:
    """Turn 'minutes since 07:00' into a wall clock string."""
    return f"{7 + minute // 60:02d}:{minute % 60:02d}"


def first_at_or_after(log: list[tuple[int, float]], minute: int) -> tuple[int, float] | None:
    """Find the first entry whose time is >= minute, in O(log n).

    Searching tuples directly avoids building a separate key list on every
    call: (minute, -inf) sorts before any real entry at that same minute.
    """
    index = bisect_left(log, (minute, float("-inf")))
    return log[index] if index < len(log) else None


def doses_between(
    log: list[tuple[int, float]], start: int, end: int
) -> tuple[int, float]:
    """Count entries in [start, end] with two bisects, never scanning the log."""
    left = bisect_left(log, (start, float("-inf")))
    right = bisect_right(log, (end, float("inf")))
    window = log[left:right]
    return len(window), sum(volume for _, volume in window)


def scanners_needed(studies: int, minutes_each: int, block_minutes: int) -> int:
    """Smallest number of scanners that clears the list inside the block.

    Binary search on the *answer*: the predicate "k scanners are enough" is
    monotone (if 3 work, 4 also work), so we can halve the candidate range.
    """
    def enough(k: int) -> bool:
        waves = -(-studies // k)  # ceiling division without floats
        return waves * minutes_each <= block_minutes

    low, high = 1, studies
    while low < high:
        mid = (low + high) // 2
        if enough(mid):
            high = mid
        else:
            low = mid + 1
    return low


if __name__ == "__main__":
    print(f"log: {len(DOSE_LOG)} entries, {sum(v for _, v in DOSE_LOG):.1f} mL")

    hit = first_at_or_after(DOSE_LOG, 42)
    if hit is not None:
        minute, volume = hit
        print(f"first dose at or after 07:42 -> {clock(minute)}, {volume:.1f} mL")

    count, total = doses_between(DOSE_LOG, 30, 90)
    print(f"doses between 07:30 and 08:30 -> {count} entries, {total:.1f} mL")

    k = scanners_needed(34, 22, 450)
    print(f"scanners for 34 studies at 22 min in a 450 min block: {k}")`,
      },
      quiz: [
        {
          q: "What does `bisect_left(log, (42, float('-inf')))` give you on the log in the lesson?",
          options: [
            "The index of the entry at exactly 07:42",
            "The index of the first entry at or after 07:42, which is 58",
            "The number of entries before 07:42",
            "An error, because tuples cannot be bisected",
          ],
          answer: 1,
          why: "`bisect_left` returns the insertion point for the key, which is the first position whose value is not less than the key. Because the key sorts before any real (42, volume) pair, it lands on the first entry with minute ≥ 42, which is 58. It is also the count of entries before that point, but the value you then read is the entry.",
        },
        {
          q: "Why is it valid to binary search the number of scanners?",
          options: [
            "Because the number of scanners is small",
            "Because feasibility is monotone: if k scanners are enough, any larger k is also enough",
            "Because the studies are sorted",
            "Because binary search works on any integer",
          ],
          answer: 1,
          why: "Binary search on the answer needs a monotone predicate, not sorted data. Adding scanners cannot make the schedule worse, so the yes/no answer flips exactly once as k grows, and the first yes is the minimum.",
        },
        {
          q: "You must answer one lookup in an unsorted 10,000-row table. What is the honest cost comparison?",
          options: [
            "Binary search after sorting is always faster",
            "A linear scan is O(n); sorting then binary searching is O(n log n) + O(log n), so for a single query the scan wins",
            "Both are O(1)",
            "The scan is impossible without sorting",
          ],
          answer: 1,
          why: "Sorting to enable one search costs more than the search saves. Sort when you will query repeatedly; scan once when you will not. This is the kind of sentence an interviewer wants to hear before you write code.",
        },
      ],
      exercise: {
        title: "Answer an audit window with two bisects",
        prompt:
          "The QA lead wants two questions answered from the same dose log: the first entry at or after a given minute, and the count plus total volume inside a time window. Implement both with `bisect`, not with a loop over the list, so the cost stays logarithmic when the log grows to a year of shifts.",
        tasks: [
          "Return `(minute, volume)` for the first entry at or after the requested minute, or `None` if there is none.",
          "Count the entries in an inclusive `[start, end]` window and sum their volumes.",
          "Check the edge cases: a minute before the first entry, after the last, and exactly on an entry.",
        ],
        starter: String.raw`"""Fill in the two bisect-based queries."""

from __future__ import annotations

from bisect import bisect_left, bisect_right

DOSE_LOG: list[tuple[int, float]] = [
    (5, 9.0), (12, 12.0), (27, 9.0), (41, 15.0), (58, 12.0),
    (73, 9.0), (86, 18.0), (94, 12.0), (110, 9.0), (121, 15.0),
]


def first_at_or_after(minute: int) -> tuple[int, float] | None:
    index = 0  # TODO: replace with a bisect
    return DOSE_LOG[index] if index < len(DOSE_LOG) else None


def count_between(start: int, end: int) -> tuple[int, float]:
    left, right = 0, 0  # TODO: two bisects
    window = DOSE_LOG[left:right]
    return len(window), sum(v for _, v in window)


if __name__ == "__main__":
    print("first after 07:42:", first_at_or_after(42))
    print("window 07:20-08:00:", count_between(20, 60))
    print("window 09:00-10:00:", count_between(120, 180))`,
        solution: String.raw`"""Exercise: first-at-or-after and a window count with bisect."""

from __future__ import annotations

from bisect import bisect_left, bisect_right

DOSE_LOG: list[tuple[int, float]] = [
    (5, 9.0), (12, 12.0), (27, 9.0), (41, 15.0), (58, 12.0),
    (73, 9.0), (86, 18.0), (94, 12.0), (110, 9.0), (121, 15.0),
]


def first_at_or_after(minute: int) -> tuple[int, float] | None:
    index = bisect_left(DOSE_LOG, (minute, float("-inf")))
    return DOSE_LOG[index] if index < len(DOSE_LOG) else None


def count_between(start: int, end: int) -> tuple[int, float]:
    left = bisect_left(DOSE_LOG, (start, float("-inf")))
    right = bisect_right(DOSE_LOG, (end, float("inf")))
    window = DOSE_LOG[left:right]
    return len(window), sum(v for _, v in window)


if __name__ == "__main__":
    print("first after 07:42:", first_at_or_after(42))
    print("window 07:20-08:00:", count_between(20, 60))
    print("window 09:00-10:00:", count_between(120, 180))`,
        expected: `first after 07:42: (58, 12.0)
window 07:20-08:00: (3, 36.0)
window 09:00-10:00: (1, 15.0)`,
      },
      takeaways: [
        "Binary search needs sorted data and a loop invariant you can state in one sentence.",
        "`bisect_left` and `bisect_right` differ only in how they treat equal keys; that difference is your window count.",
        "Searching the answer works whenever the feasibility test is monotone.",
        "One search on unsorted data is usually a linear scan; sort only when you will query repeatedly.",
      ],
    },

    {
      id: "m05-l3",
      title: "Divide and Conquer: Quickselect and the Median Slice",
      minutes: 40,
      summary:
        "Find the median intensity of an ROI in linear time by partitioning and throwing half the data away.",
      body: [
        {
          t: "p",
          text: "A 512×512 slice is 262,144 pixels. You want the median intensity inside an ROI, because the mean is dragged around by a bright vessel or a metal artefact. `sorted(pixels)[len(pixels) // 2]` is correct, takes a few hundredths of a second, and allocates a second copy of the whole ROI. On one slice that is fine. In a loop over 400 slices, per exam, it is wasteful — and it computes far more order than you asked for.",
        },
        {
          t: "p",
          text: "The **selection problem** asks for the k-th smallest value and nothing else. Quickselect solves it in expected O(n) by reusing the partition step from quicksort: choose a pivot, move smaller values to its left and larger to its right, then recurse into only the side that can contain position k.",
        },
        { t: "h", text: "Partition is the primitive" },
        {
          t: "p",
          text: "Lomuto's partition takes the pivot out of the way, walks the rest once, and swaps every smaller element into a growing prefix. When it finishes, the pivot sits at its final sorted position. If that position is k, you are done. If it is less than k, the answer is to the right; if more, to the left. Each step discards a chunk of the array permanently.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Why the median, not the mean",
          text: "A median filter is standard for impulse noise: a single dead or hot pixel cannot drag the median the way it drags the mean. That robustness is exactly why the median is the statistic you compute on a noisy ROI.",
        },
        { t: "h", text: "Why randomise the pivot" },
        {
          t: "p",
          text: "A fixed pivot has an adversarial worst case. Pick the first element, feed it an already sorted array, and every partition removes exactly one element: O(n²), the same as bubble sort with extra steps. Choosing a random index makes the bad case astronomically unlikely for any fixed input, and gives expected O(n) with a small constant. Recording the seed keeps the demo reproducible; in production, do not seed from a constant.",
        },
        {
          t: "table",
          head: ["Approach", "Average", "Worst", "Extra space", "When to use"],
          rows: [
            ["Sort then index", "O(n log n)", "O(n log n)", "O(n)", "You need many order statistics"],
            ["Quickselect", "O(n)", "O(n²)", "O(1) in place", "One rank, large array"],
            ["Heap of size k", "O(n log k)", "O(n log k)", "O(k)", "Small k, streaming data"],
          ],
        },
        {
          t: "p",
          text: "Decide early which index the 90th percentile means. With 4,096 pixels, `int(4096 * 0.90)` is 3,686 and `ceil` is 3,687, and the two can land on different intensities when the histogram has a gap there. There is no universal convention; what matters is that the number you print, the number in the report and the number in the test all use the same rule.",
        },
        {
          t: "p",
          text: "There is a size threshold hiding in this lesson. For a 3-wide window, comparing three values directly is faster than any partition loop, which is why real median filters special-case small windows. Quickselect starts to pay when the window is large — a 15×15 neighbourhood is 225 pixels, and a 2D filter calls the selection once per pixel. Measure before you generalise, and keep the simple path for the common case.",
        },
        {
          t: "p",
          text: "Notice that quickselect mutates the list it is given. That is a feature when you own the buffer and a bug when you do not — pass a copy, as the program does, or document the mutation loudly. The same partition routine is the heart of quicksort in the next module, which is why this lesson comes first.",
        },
        {
          t: "p",
          text: "The trade-off to say out loud: quickselect gives one order statistic in expected linear time and constant extra space, but it is not stable, it mutates, and its worst case is quadratic — which is why production code picks a random or median-of-three pivot.",
        },
      ],
      code: {
        filename: "quickselect.py",
        caption:
          "Median and p90 from the same 4,096-pixel phantom, then a check against the fully sorted list so you can trust the fast path.",
        source: String.raw`"""Quickselect: the median of an ROI without sorting the ROI.

A 64x64 phantom is a good stand-in for a real ROI: deterministic, easy to
inspect, and large enough that the difference between O(n log n) and O(n)
shows up in the pass count.
"""

from __future__ import annotations

import random


def phantom(size: int = 64) -> list[list[int]]:
    """A deterministic disc phantom with a textured background."""
    rows: list[list[int]] = []
    for y in range(size):
        row: list[int] = []
        for x in range(size):
            radius = ((x - size / 2) ** 2 + (y - size / 2) ** 2) ** 0.5
            value = 3000 - int(radius * 40) if radius < 28 else 120
            value += (x * 7 + y * 13) % 97  # fixed texture, no randomness
            row.append(max(0, min(4095, value)))
        rows.append(row)
    return rows


def quickselect(values: list[int], k: int, rng: random.Random) -> int:
    """Return the k-th smallest value (0-based), partitioning in place.

    Average O(n): each partition throws away roughly half the remaining range,
    so the work is n + n/2 + n/4 + ... = 2n. Worst case O(n^2) if the pivot is
    always the smallest or largest value, which is why we pick at random.
    """
    low, high = 0, len(values) - 1
    while True:
        pivot_index = rng.randint(low, high)
        values[low], values[pivot_index] = values[pivot_index], values[low]
        pivot = values[low]

        store = low + 1
        for i in range(low + 1, high + 1):
            if values[i] < pivot:
                values[i], values[store] = values[store], values[i]
                store += 1
        values[low], values[store - 1] = values[store - 1], values[low]
        pivot_position = store - 1

        if pivot_position == k:
            return values[pivot_position]
        if pivot_position < k:
            low = pivot_position + 1
        else:
            high = pivot_position - 1


def main() -> None:
    rows = phantom()
    flat = [value for row in rows for value in row]
    rng = random.Random(7)  # fixed seed keeps the demo reproducible

    median = quickselect(flat[:], len(flat) // 2, rng)
    p90 = quickselect(flat[:], int(len(flat) * 0.90), rng)

    ordered = sorted(flat)
    print(f"pixels:   {len(flat)}")
    print(f"min/max:  {min(flat)} / {max(flat)}")
    print(f"median:   {median}")
    print(f"p90:      {p90}")
    print(f"agrees with sorted(): {median == ordered[len(flat) // 2]} and {p90 == ordered[int(len(flat) * 0.90)]}")


if __name__ == "__main__":
    main()`,
      },
      quiz: [
        {
          q: "Why does quickselect only recurse into one side of the partition?",
          options: [
            "Because the other side is already sorted",
            "Because the k-th smallest value must lie on one side, and the pivot's final position tells you which",
            "Because recursion into both sides would be incorrect",
            "Because Python limits recursion depth",
          ],
          answer: 1,
          why: "After partitioning, everything left of the pivot is smaller and everything right is larger, and the pivot is at its final sorted index. Comparing that index with k discards one side entirely — that discard is where the linear expected time comes from.",
        },
        {
          q: "What is the worst case for quickselect with a fixed first-element pivot?",
          options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
          answer: 2,
          why: "On sorted input the first element is always the minimum, so each partition removes one element and costs O(n), giving O(n²). Randomising the pivot makes this case vanishingly unlikely rather than impossible.",
        },
        {
          q: "You need the 3 largest intensities from a stream you cannot store. Which structure fits best?",
          options: [
            "Quickselect on the stream",
            "A heap of size 3",
            "Counting sort",
            "Binary search",
          ],
          answer: 1,
          why: "A size-k heap keeps the best k in O(n log k) time and O(k) memory, and it works one element at a time. Quickselect needs random access to the whole array, which a stream does not give you.",
        },
      ],
      exercise: {
        title: "A median filter row without sorting",
        prompt:
          "A single hot pixel should not survive a median filter. Implement `median_filter` for a row of intensities using `kth_smallest`, then compare it against a version built with `sorted()`. Both must agree; only one is allowed to sort.",
        tasks: [
          "Copy the window before partitioning so the caller's row is never mutated.",
          "Clamp the window at the edges: index 0 uses two values, the last index uses two values.",
          "Prove equivalence by printing both filtered rows and a boolean.",
        ],
        starter: String.raw`"""Median filter a row with quickselect."""

from __future__ import annotations

import random

ROW = [120, 3000, 2800, 110, 2950, 3010, 90, 2880, 2990, 100, 3050, 95]


def kth_smallest(values: list[int], k: int, rng: random.Random) -> int:
    a = values[:]
    # TODO: partition in place until position k holds the answer
    return sorted(a)[k]


def median_filter(row: list[int], rng: random.Random) -> list[int]:
    out: list[int] = []
    for i in range(len(row)):
        window = row[max(0, i - 1) : i + 2]
        out.append(0)  # TODO: median of the window
    return out


if __name__ == "__main__":
    rng = random.Random(11)
    print("filtered:", median_filter(ROW, rng))`,
        solution: String.raw`"""Exercise: a 3-wide median filter powered by quickselect."""

from __future__ import annotations

import random

ROW = [120, 3000, 2800, 110, 2950, 3010, 90, 2880, 2990, 100, 3050, 95]


def kth_smallest(values: list[int], k: int, rng: random.Random) -> int:
    a = values[:]  # work on a copy; the caller's data must not change
    low, high = 0, len(a) - 1
    while True:
        pivot_index = rng.randint(low, high)
        a[low], a[pivot_index] = a[pivot_index], a[low]
        pivot = a[low]
        store = low + 1
        for i in range(low + 1, high + 1):
            if a[i] < pivot:
                a[i], a[store] = a[store], a[i]
                store += 1
        a[low], a[store - 1] = a[store - 1], a[low]
        position = store - 1
        if position == k:
            return a[position]
        if position < k:
            low = position + 1
        else:
            high = position - 1


def median_filter(row: list[int], rng: random.Random) -> list[int]:
    out: list[int] = []
    for i in range(len(row)):
        window = row[max(0, i - 1) : i + 2]  # clamp at the edges
        out.append(kth_smallest(window, len(window) // 2, rng))
    return out


def median_filter_sorted(row: list[int]) -> list[int]:
    out: list[int] = []
    for i in range(len(row)):
        window = sorted(row[max(0, i - 1) : i + 2])
        out.append(window[len(window) // 2])
    return out


if __name__ == "__main__":
    rng = random.Random(11)
    filtered = median_filter(ROW, rng)
    print("input:   ", ROW)
    print("filtered:", filtered)
    print("matches sorted-based filter:", filtered == median_filter_sorted(ROW))`,
        expected: `input:    [120, 3000, 2800, 110, 2950, 3010, 90, 2880, 2990, 100, 3050, 95]
filtered: [3000, 2800, 2800, 2800, 2950, 2950, 2880, 2880, 2880, 2990, 100, 3050]
matches sorted-based filter: True`,
      },
      takeaways: [
        "Selection is easier than sorting: you only need the side of the partition that contains k.",
        "Quickselect is expected O(n) but worst-case O(n²), so randomise the pivot.",
        "It mutates in place — copy the buffer when the caller still needs the original.",
        "For small k, or for data you cannot store, a size-k heap beats quickselect.",
      ],
    },
  ],
  lab: {
    title: "Traverse one tree two ways",
    brief:
      "Prove to yourself that the recursive and iterative walks are the same algorithm wearing different clothes. Then make them disagree on purpose by removing the reversal, and explain the order you get.",
    steps: [
      {
        title: "Run the lab as written",
        text: "Both lines should print the same node order and `same order: True`.",
      },
      {
        title: "Remove the reversal",
        text: "Delete `reversed(...)` and run again. The iterative order mirrors the recursive one. Write one sentence explaining why, using the word LIFO.",
      },
      {
        title: "Add a depth limit",
        text: "Change `walk_recursive` to raise a `RecursionError` at depth 4 and confirm the iterative version still finishes. That difference is the whole argument for explicit stacks.",
      },
    ],
    code: {
      filename: "m05_lab_traverse.py",
      caption: "Two walks, one order. The interesting part is the one line that makes them agree.",
      source: String.raw`"""Lab: the same traversal, twice.

Recursive pre-order is three lines. The iterative version is six, but it can
never blow the call stack, which matters once a study tree is deep enough.
"""

from __future__ import annotations

from typing import Any, Iterator

TREE: dict[str, Any] = {
    "name": "MR-2026-0114",
    "children": [
        {"name": "SER 3", "children": [{"name": "IM0001", "children": []}]},
        {
            "name": "DERIVED",
            "children": [{"name": "ADC", "children": [{"name": "IM0001", "children": []}]}],
        },
    ],
}


def walk_recursive(node: dict[str, Any]) -> Iterator[str]:
    yield node["name"]
    for child in node["children"]:
        yield from walk_recursive(child)


def walk_iterative(node: dict[str, Any]) -> Iterator[str]:
    stack = [node]
    while stack:
        current = stack.pop()
        yield current["name"]
        # Reverse the push order so the leftmost child comes off the stack first.
        for child in reversed(current["children"]):
            stack.append(child)


if __name__ == "__main__":
    recursive_order = list(walk_recursive(TREE))
    iterative_order = list(walk_iterative(TREE))
    print("recursive:", " -> ".join(recursive_order))
    print("iterative:", " -> ".join(iterative_order))
    print("same order:", recursive_order == iterative_order)`,
    },
  },
};
