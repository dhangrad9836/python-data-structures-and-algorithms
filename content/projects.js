/**
 * The three capstone projects. `code/` and `projects/` are generated from this
 * file, so the site and the runnable programs can never drift apart.
 */
export const PROJECTS = [
  {
    id: "01_study_workflow",
    number: 1,
    title: "Study Workflow Simulator",
    tagline:
      "Simulate a six-hour MRI shift with two scanners, three triage levels and a priority queue you build yourself — then prove it behaves exactly like Python's heapq.",
    difficulty: "Core",
    hours: 12,
    stack: ["dataclasses", "binary heap", "Dijkstra", "simulation"],
    practicing: [
      "Implement a binary min-heap from scratch, including sift-up and sift-down.",
      "Model a real triage rule as a comparable priority key: urgency first, arrival second.",
      "Run a discrete-event simulation without an event library.",
      "Route transport between departments with BFS and Dijkstra, and reconstruct the path.",
      "Summarise waiting times and scanner utilisation with defensible statistics.",
      "Cross-check two implementations against each other instead of trusting one.",
    ],
    brief: [
      {
        t: "p",
        text: "Every department already runs a scheduler: the modality worklist. Studies arrive at unpredictable times, some are STAT, some are routine, and the two scanners are not interchangeable in practice. This project rebuilds that scheduler in Python so you can change the rules and watch the queue react.",
      },
      {
        t: "p",
        text: "The core is a **binary min-heap you write yourself**. Python's `heapq` is excellent, but it hides the two operations that make a heap fast: sift-up on insert and sift-down on removal. You implement both, then run the identical simulation through `heapq` and assert the two timelines match element for element.",
      },
      {
        t: "note",
        kind: "mri",
        title: "Why urgency alone is not a priority key",
        text: "Two STAT knees arriving at 08:10 and 08:40 must be scanned in arrival order, or the list becomes unfair and the techs stop trusting it. The key is the tuple `(urgency, arrival, uid)` — the third field exists only to break ties deterministically.",
      },
      {
        t: "h",
        text: "What the program does",
      },
      {
        t: "ul",
        items: [
          "Generates 18 studies across a six-hour shift from a seeded random generator, so every run is identical.",
          "Dispatches waiting studies to whichever scanner is idle, highest priority first.",
          "Records start, end, wait and turnaround for every study, then reports mean and maximum wait, per-scanner utilisation and STAT breaches.",
          "Computes the fastest transport route from the emergency department to MRI using Dijkstra, and the fewest-stops route using BFS.",
        ],
      },
      {
        t: "table",
        head: ["File", "Responsibility"],
        rows: [
          ["`models.py`", "Frozen `Study`, mutable `Scanner`, completed `Scan`, `Urgency` enum."],
          ["`scheduler.py`", "`BinaryHeap`, a `heapq` wrapper, `simulate()`, `summarise()`."],
          ["`routing.py`", "Department graph, BFS path, Dijkstra path with reconstruction."],
          ["`main.py`", "Builds the shift, runs both schedulers, prints the timeline and statistics."],
        ],
      },
      {
        t: "p",
        text: "Modules exercised: 01 (complexity), 04 (queues), 07 (heaps), 08 (graphs). The simulation loop is deliberately small — the interesting decisions are all in the priority key and the dispatch rule.",
      },
    ],
    milestones: [
      {
        title: "Model the domain",
        text: "Write `models.py` first. Freeze `Study` so a study cannot mutate while it waits, and give it a `priority` property returning a tuple. Run a tiny script that creates two studies and compares their priorities.",
      },
      {
        title: "Build the heap",
        text: "Implement `BinaryHeap` with a Python list. Print the internal list after every push and pop for five studies; if the array does not satisfy `parent <= child`, the bug is in sift-up or sift-down.",
      },
      {
        title: "Simulate the shift",
        text: "Write the dispatch loop. The loop must terminate when no studies are pending and the heap is empty. Advance `now` to the next arrival or the next scanner release, never by one minute at a time.",
      },
      {
        title: "Add routing",
        text: "Build the undirected department graph and implement BFS and Dijkstra. Reconstruct the path by walking the predecessor map backwards, then reverse it.",
      },
      {
        title: "Prove the heap correct",
        text: "Run the shift through both implementations and assert the timelines are identical. A mismatch almost always means your tie-breaking differs from the tuple order.",
      },
    ],
    files: [
      {
        name: "models.py",
        note: "The domain layer. Notice how `priority` turns a triage policy into a sortable tuple — that is the whole trick.",
        code: String.raw`"""Domain objects for the study workflow simulator.

A study arrives, waits, is scanned, and is reported. Keeping those as small
dataclasses means the scheduler never has to know about dictionaries.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum


class Urgency(IntEnum):
    """Lower value means the patient is seen sooner."""

    STAT = 0
    URGENT = 1
    ROUTINE = 2


@dataclass(frozen=True)
class Study:
    """One request for scanner time."""

    study_uid: str
    patient_id: str
    protocol: str
    urgency: Urgency
    arrival_min: int
    duration_min: int

    @property
    def priority(self) -> tuple[int, int, str]:
        """Triage key: urgency, then first-come-first-served.

        The UID is the final tie-breaker. Without it two studies with the same
        urgency and arrival would compare through dataclass field order, which
        is stable but accidental. Being explicit is cheaper than debugging.
        """
        return (int(self.urgency), self.arrival_min, self.study_uid)


@dataclass
class Scanner:
    """A single magnet and the time it becomes free."""

    name: str
    free_at: int = 0
    busy_min: int = 0

    def is_idle(self, now: int) -> bool:
        return self.free_at <= now


@dataclass
class Scan:
    """A completed study, with the numbers the report needs."""

    study: Study
    scanner: str
    start_min: int
    end_min: int

    @property
    def wait_min(self) -> int:
        return self.start_min - self.study.arrival_min

    @property
    def turnaround_min(self) -> int:
        return self.end_min - self.study.arrival_min
`,
      },
      {
        name: "scheduler.py",
        note: "The heap and the dispatch loop. `HeapqQueue` exposes the same three methods so `simulate` can be tested against both.",
        code: String.raw`"""Two priority queues behind one interface, plus the shift simulation."""

from __future__ import annotations

import heapq

from models import Scan, Scanner, Study, Urgency


class BinaryHeap:
    """A min-heap over Study.priority, written from scratch.

    The array is a complete binary tree: children of index i live at 2i+1 and
    2i+2. Push appends and sifts up; pop moves the last leaf to the root and
    sifts down. Both are O(log n) because the tree height is log2(n).
    """

    def __init__(self) -> None:
        self._items: list[tuple[tuple[int, int, str], Study]] = []

    def __len__(self) -> int:
        return len(self._items)

    def push(self, study: Study) -> None:
        self._items.append((study.priority, study))
        self._sift_up(len(self._items) - 1)

    def pop(self) -> Study:
        if not self._items:
            raise IndexError("pop from an empty heap")
        study = self._items[0][1]
        last = self._items.pop()
        if self._items:
            self._items[0] = last
            self._sift_down(0)
        return study

    def peek(self) -> Study:
        if not self._items:
            raise IndexError("peek at an empty heap")
        return self._items[0][1]

    def _sift_up(self, index: int) -> None:
        while index > 0:
            parent = (index - 1) // 2
            if self._items[index][0] >= self._items[parent][0]:
                return
            self._items[index], self._items[parent] = self._items[parent], self._items[index]
            index = parent

    def _sift_down(self, index: int) -> None:
        size = len(self._items)
        while True:
            smallest = index
            left = 2 * index + 1
            right = left + 1
            if left < size and self._items[left][0] < self._items[smallest][0]:
                smallest = left
            if right < size and self._items[right][0] < self._items[smallest][0]:
                smallest = right
            if smallest == index:
                return
            self._items[index], self._items[smallest] = self._items[smallest], self._items[index]
            index = smallest


class HeapqQueue:
    """The same interface, backed by the standard library."""

    def __init__(self) -> None:
        self._items: list[tuple[tuple[int, int, str], Study]] = []

    def __len__(self) -> int:
        return len(self._items)

    def push(self, study: Study) -> None:
        heapq.heappush(self._items, (study.priority, study))

    def pop(self) -> Study:
        return heapq.heappop(self._items)[1]


def simulate(studies: list[Study], scanner_names: list[str], queue_cls=BinaryHeap) -> list[Scan]:
    """Run the shift and return completed scans in completion order.

    Time only ever jumps to the next interesting instant: an arrival or a
    scanner coming free. That keeps the loop bounded by events rather than by
    minutes, which matters when a shift is 8 hours and a study is 45 minutes.
    """
    waiting = queue_cls()
    scanners = {name: Scanner(name) for name in scanner_names}
    pending = sorted(studies, key=lambda s: (s.arrival_min, s.study_uid))

    scans: list[Scan] = []
    index = 0
    now = 0

    while index < len(pending) or len(waiting) > 0:
        while index < len(pending) and pending[index].arrival_min <= now:
            waiting.push(pending[index])
            index += 1

        # Dispatch as many waiting studies as there are idle scanners.
        while len(waiting) > 0:
            idle = [s for s in scanners.values() if s.is_idle(now)]
            if not idle:
                break
            scanner = min(idle, key=lambda s: (s.free_at, s.name))
            study = waiting.pop()
            scans.append(Scan(study, scanner.name, now, now + study.duration_min))
            scanner.free_at = now + study.duration_min
            scanner.busy_min += study.duration_min

        upcoming = [s.free_at for s in scanners.values() if s.free_at > now]
        if index < len(pending):
            upcoming.append(pending[index].arrival_min)

        if not upcoming:
            break
        now = min(upcoming)

    return scans


def summarise(scans: list[Scan], scanner_names: list[str], horizon: int) -> dict:
    """Waiting-time and utilisation statistics for one shift."""
    waits = [s.wait_min for s in scans]
    busy = {name: 0 for name in scanner_names}
    by_urgency: dict[str, list[int]] = {}

    for scan in scans:
        busy[scan.scanner] += scan.study.duration_min
        by_urgency.setdefault(scan.study.urgency.name, []).append(scan.wait_min)

    return {
        "count": len(scans),
        "mean_wait": sum(waits) / len(waits) if waits else 0.0,
        "max_wait": max(waits) if waits else 0,
        "mean_turnaround": (
            sum(s.turnaround_min for s in scans) / len(scans) if scans else 0.0
        ),
        "utilisation": {
            name: (busy[name] / horizon * 100.0 if horizon else 0.0) for name in scanner_names
        },
        "mean_wait_by_urgency": {
            name: sum(values) / len(values) for name, values in sorted(by_urgency.items())
        },
        "stat_breaches": sum(
            1 for s in scans if s.study.urgency is Urgency.STAT and s.wait_min > 10
        ),
    }
`,
      },
      {
        name: "routing.py",
        note: "BFS answers fewest stops; Dijkstra answers fewest minutes. They disagree on purpose, and that is worth seeing.",
        code: String.raw`"""Transport routing between departments.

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
`,
      },
      {
        name: "main.py",
        note: "Run it with `python projects/01_study_workflow/main.py`. Everything is seeded, so your output should match the walkthrough exactly.",
        code: String.raw`"""Run one deterministic six-hour shift and report what happened."""

from __future__ import annotations

import random

from models import Study, Urgency
from routing import DEPARTMENTS, bfs_path, fastest_path
from scheduler import BinaryHeap, HeapqQueue, simulate, summarise

PROTOCOLS: list[tuple[str, int]] = [
    ("MR Brain w/o contrast", 25),
    ("MR Lumbar Spine", 30),
    ("MR Knee", 20),
    ("MR Abdomen", 35),
    ("MR Shoulder", 22),
    ("MR Pelvis", 32),
]

# A weighted pool: most work is routine, but STAT cases do arrive.
URGENCY_POOL = [Urgency.STAT] * 2 + [Urgency.URGENT] * 5 + [Urgency.ROUTINE] * 13


def build_shift(rng: random.Random, count: int = 18) -> list[Study]:
    """Eighteen studies arriving over roughly six hours."""
    studies: list[Study] = []
    minute = 0
    for n in range(count):
        minute += rng.randint(6, 22)
        protocol, duration = PROTOCOLS[rng.randrange(len(PROTOCOLS))]
        urgency = URGENCY_POOL[rng.randrange(len(URGENCY_POOL))]
        studies.append(
            Study(
                study_uid=f"1.2.826.0.1.3680043.10.214.{n:04d}",
                patient_id=f"P{n:04d}",
                protocol=protocol,
                urgency=urgency,
                arrival_min=minute,
                duration_min=duration,
            )
        )
    return studies


def print_timeline(scans: list) -> None:
    print(f"{'start':>5}  {'end':>4}  {'scanner':<7} {'urgency':<8} {'wait':>4}  protocol")
    print("-" * 68)
    for scan in sorted(scans, key=lambda s: (s.start_min, s.scanner)):
        print(
            f"{scan.start_min:>5}  {scan.end_min:>4}  {scan.scanner:<7} "
            f"{scan.study.urgency.name:<8} {scan.wait_min:>4}  {scan.study.protocol}"
        )


def main() -> None:
    print("STUDY WORKFLOW SIMULATOR - one shift, two scanners")
    print("Rules: STAT < URGENT < ROUTINE, then first-come-first-served.\n")

    studies = build_shift(random.Random(214))
    scanners = ["MR-1", "MR-2"]
    heap_scans = simulate(studies, scanners, BinaryHeap)
    std_scans = simulate(studies, scanners, HeapqQueue)

    key = lambda s: (s.study.study_uid, s.scanner, s.start_min, s.end_min)
    agree = [key(s) for s in heap_scans] == [key(s) for s in std_scans]

    print_timeline(heap_scans)

    horizon = max(scan.end_min for scan in heap_scans)
    stats = summarise(heap_scans, scanners, horizon)

    print(f"\nFrom-scratch heap and heapq agree: {agree}")
    print("\nShift statistics")
    print(f"  studies scanned          {stats['count']}")
    print(f"  shift length             {horizon} min")
    print(f"  mean wait                {stats['mean_wait']:.1f} min")
    print(f"  max wait                 {stats['max_wait']} min")
    print(f"  mean turnaround          {stats['mean_turnaround']:.1f} min")
    for name in scanners:
        print(f"  {name} utilisation         {stats['utilisation'][name]:.1f}%")
    print(f"  STAT breaches (>10 min)  {stats['stat_breaches']}")
    readable = ", ".join(
        f"{name} {value:.1f} min"
        for name, value in stats["mean_wait_by_urgency"].items()
    )
    print(f"  mean wait by urgency     {readable}")

    print("\nTransport")
    hops = bfs_path(DEPARTMENTS, "ED", "PACS") or []
    path, minutes = fastest_path(DEPARTMENTS, "ED", "PACS")
    moves = len(hops) - 1
    print(f"  fewest corridors  {' -> '.join(hops)}  ({moves} move{'s' if moves != 1 else ''})")
    print(f"  fastest route     {' -> '.join(path)}  ({minutes} min)")


if __name__ == "__main__":
    main()
`,
      },
    ],
    stretch: [
      "Add a third scanner that can only do brains and measure how utilisation of the other two changes.",
      "Allow a study to be pre-empted when a STAT case arrives, then report how many routine studies were interrupted.",
      "Replace the fixed protocol durations with a triangular distribution and run 1,000 seeded shifts to report a 95% wait-time band.",
      "Add a second queue per scanner for patients who need a specific coil, and compare the two scheduling policies.",
    ],
    showcase: [
      "Rename it `mri-workflow-sim` on GitHub and write a README that shows the timeline output as a code block.",
      "Add a `--csv` flag that writes the timeline to a file, so you can open it in a spreadsheet and screenshot the chart.",
      "Write three tests with `unittest`: heap ordering, identical timelines across both queues, and a single-study shift.",
      "In interviews, describe the priority key decision and the discrete-event loop — those are the two sentences that prove you built it.",
    ],
  },

  {
    id: "02_study_index",
    number: 2,
    title: "Study Index & Search CLI",
    tagline:
      "Build the index behind a PACS worklist: 2,000 synthetic studies, a hash map, a binary search tree for date ranges, and an inverted index over report text.",
    difficulty: "Core",
    hours: 10,
    stack: ["hash maps", "BST", "bisect", "inverted index", "CLI"],
    practicing: [
      "Choose between a dict, a sorted list and a BST for the same query, with numbers.",
      "Implement a binary search tree that answers range queries and prunes whole subtrees.",
      "Serialise and parse a pipe-delimited metadata format without losing fields.",
      "Build an inverted index and answer multi-word AND queries.",
      "Verify two data structures agree with brute force before trusting either.",
      "Report index build cost and query cost separately.",
    ],
    brief: [
      {
        t: "p",
        text: "A worklist is a search problem. The tech types a patient ID, or a date range, or the word *infarct*, and expects an answer before the next patient is on the table. This capstone builds the three structures a real viewer uses for those three questions, over a synthetic dataset of 2,000 studies.",
      },
      {
        t: "h",
        text: "The three queries, three structures",
      },
      {
        t: "table",
        head: ["Query", "Structure", "Cost"],
        rows: [
          ["All studies for patient `P0042`", "hash map: patient → list", "O(1) average lookup, O(k) to return k studies"],
          ["Every study between two dates", "binary search tree keyed by `(date, uid)`", "O(log n + k) with subtree pruning"],
          ["Reports containing *infarct* and *basal*", "inverted index: word → set of UIDs", "O(sum of posting list sizes), then a set intersection"],
        ],
      },
      {
        t: "p",
        text: "The program also keeps a plain sorted list and answers the same date range with `bisect`, then asserts that the BST, the sorted list and a brute-force scan all return the same studies. Agreeing with brute force is the only proof that matters at this size.",
      },
      {
        t: "note",
        kind: "mri",
        title: "Why dates are not timestamps here",
        text: "ISO dates (`2024-03-07`) sort correctly as strings, which means the same comparison works in Python, in SQL and in a filename. Do not reach for a datetime object when a lexicographically sortable string will do — and never mix the two in one key.",
      },
      {
        t: "p",
        text: "Modules exercised: 02 (strings), 03 (hash maps), 05 (binary search), 06 (sorting), 07 (BSTs). The CLI is deliberately non-interactive so it runs the same way in a terminal, in CI and in a screenshot for your README.",
      },
    ],
    milestones: [
      {
        title: "Make the data",
        text: "Write `dicomlite.py` and generate 2,000 studies from a fixed seed. Print the first three lines and check the field count by eye before writing any index.",
      },
      {
        title: "Round-trip the format",
        text: "Serialise all 2,000 studies, parse them back, and assert the lists are equal. If that assertion fails, stop: every later bug would be a data bug.",
      },
      {
        title: "Add the hash index",
        text: "Build `by_patient` and `by_uid` in one pass. Query a patient you know exists and print the count before adding any other structure.",
      },
      {
        title: "Add the BST",
        text: "Insert `(study_date, study_uid)` keys, then implement `range_query` with pruning: skip the left subtree when the node date is below the low bound, skip the right when it is above the high bound.",
      },
      {
        title: "Add search and prove agreement",
        text: "Build the inverted index, answer a two-word query, then assert BST == bisect == brute force for three different ranges, including an empty range.",
      },
    ],
    files: [
      {
        name: "dicomlite.py",
        note: "A deliberately boring text format: seven pipe-delimited fields. Boring formats are easy to verify, which is the point.",
        code: String.raw`"""Synthetic studies and a pipe-delimited serialiser.

Real DICOM is binary with nested sequences. This course keeps the metadata that
matters in a flat format so the indexing algorithms stay visible.
"""

from __future__ import annotations

import random
from dataclasses import dataclass
from datetime import date, timedelta

FIELDS = ("study_uid", "patient_id", "modality", "protocol", "study_date", "series", "report")

PROTOCOLS: list[tuple[str, str, int, str]] = [
    (
        "MR Brain w/o contrast",
        "MR",
        5,
        "Axial T1 T2 FLAIR and DWI. No acute infarct. Mild small vessel ischaemic change.",
    ),
    (
        "MR Lumbar Spine",
        "MR",
        4,
        "Sagittal T1 and T2. Disc bulge at L4-L5 contacting the traversing nerve root.",
    ),
    (
        "MR Knee",
        "MR",
        3,
        "Coronal and sagittal PD fat-sat. Suspected tear of the posterior horn of the medial meniscus.",
    ),
    (
        "CT Head",
        "CT",
        2,
        "Non-contrast CT. No haemorrhage. Chronic lacunar infarct in the left basal ganglia.",
    ),
    (
        "CT Chest",
        "CT",
        3,
        "Pulmonary embolism protocol. No filling defect in the main pulmonary arteries.",
    ),
    (
        "MR Abdomen",
        "MR",
        6,
        "Liver and biliary tree. Simple cyst in segment six. No biliary dilatation.",
    ),
]


@dataclass(frozen=True)
class Study:
    study_uid: str
    patient_id: str
    modality: str
    protocol: str
    study_date: str
    series: int
    report: str


def generate_studies(count: int = 2000, patients: int = 320, seed: int = 2024) -> list[Study]:
    """Deterministic synthetic worklist spanning roughly thirteen months."""
    rng = random.Random(seed)
    start = date(2024, 1, 1)
    studies: list[Study] = []
    for n in range(count):
        protocol, modality, series, report = PROTOCOLS[rng.randrange(len(PROTOCOLS))]
        studies.append(
            Study(
                study_uid=f"1.2.826.0.1.3680043.10.214.{n:06d}",
                patient_id=f"P{rng.randrange(patients):04d}",
                modality=modality,
                protocol=protocol,
                study_date=(start + timedelta(days=rng.randrange(400))).isoformat(),
                series=series,
                report=report,
            )
        )
    return studies


def to_line(study: Study) -> str:
    """Serialise one study. Reports contain no pipes, so splitting is safe."""
    return "|".join(
        [
            study.study_uid,
            study.patient_id,
            study.modality,
            study.protocol,
            study.study_date,
            str(study.series),
            study.report,
        ]
    )


def from_line(line: str) -> Study:
    parts = line.split("|")
    if len(parts) != len(FIELDS):
        raise ValueError(f"expected {len(FIELDS)} fields, got {len(parts)}")
    uid, patient, modality, protocol, study_date, series, report = parts
    return Study(uid, patient, modality, protocol, study_date, int(series), report)
`,
      },
      {
        name: "index.py",
        note: "Three structures, one class. The `finish()` split exists so the build cost is explicit: adds are cheap, sorting once is not.",
        code: String.raw`"""Hash index, date BST, sorted list and inverted index over report text."""

from __future__ import annotations

import re
from bisect import bisect_left, bisect_right

from dicomlite import Study

STOPWORDS = {"a", "an", "and", "at", "in", "no", "of", "the", "to", "with"}


def tokens(text: str) -> list[str]:
    """Lowercase word tokens, minus the words that carry no query signal."""
    return [w for w in re.findall(r"[a-z]+", text.lower()) if w not in STOPWORDS]


class BSTNode:
    __slots__ = ("key", "study", "left", "right")

    def __init__(self, key: tuple[str, str], study: Study) -> None:
        self.key = key
        self.study = study
        self.left: BSTNode | None = None
        self.right: BSTNode | None = None


class DateBST:
    """Ordered by (study_date, study_uid); range queries prune subtrees."""

    def __init__(self) -> None:
        self.root: BSTNode | None = None
        self.nodes_created = 0
        self.nodes_visited = 0

    def insert(self, study: Study) -> None:
        node = BSTNode((study.study_date, study.study_uid), study)
        self.nodes_created += 1
        if self.root is None:
            self.root = node
            return
        current = self.root
        while True:
            if node.key < current.key:
                if current.left is None:
                    current.left = node
                    return
                current = current.left
            else:
                if current.right is None:
                    current.right = node
                    return
                current = current.right

    def range_query(self, low: str, high: str) -> list[Study]:
        """All studies with low <= study_date <= high, in date order."""
        found: list[Study] = []

        def walk(node: BSTNode | None) -> None:
            if node is None:
                return
            self.nodes_visited += 1
            if node.key[0] >= low:
                walk(node.left)
            if low <= node.key[0] <= high:
                found.append(node.study)
            if node.key[0] <= high:
                walk(node.right)

        walk(self.root)
        return sorted(found, key=lambda s: (s.study_date, s.study_uid))


class StudyIndex:
    """Everything the CLI needs, built in one pass plus one sort."""

    def __init__(self) -> None:
        self.by_patient: dict[str, list[Study]] = {}
        self.by_uid: dict[str, Study] = {}
        self.by_date = DateBST()
        self._studies: list[Study] = []
        self._keys: list[tuple[str, str]] = []
        self._postings: dict[str, set[str]] = {}
        self.term_count = 0

    def add(self, study: Study) -> None:
        self.by_uid[study.study_uid] = study
        self.by_patient.setdefault(study.patient_id, []).append(study)
        self._studies.append(study)
        self.by_date.insert(study)

    def finish(self) -> None:
        """Sort once for bisect and build the inverted index."""
        self._studies.sort(key=lambda s: (s.study_date, s.study_uid))
        self._keys = [(s.study_date, s.study_uid) for s in self._studies]
        for study in self._studies:
            for term in tokens(study.report):
                self._postings.setdefault(term, set()).add(study.study_uid)
        self.term_count = len(self._postings)

    def patient_studies(self, patient_id: str) -> list[Study]:
        studies = self.by_patient.get(patient_id, [])
        return sorted(studies, key=lambda s: (s.study_date, s.study_uid))

    def date_range_bisect(self, low: str, high: str) -> list[Study]:
        start = bisect_left(self._keys, (low, ""))
        stop = bisect_right(self._keys, (high, "\uffff"))
        return self._studies[start:stop]

    def date_range_brute(self, low: str, high: str) -> list[Study]:
        return [s for s in self._studies if low <= s.study_date <= high]

    def search(self, text: str) -> list[Study]:
        """AND query: every token must appear in the report."""
        terms = tokens(text)
        if not terms:
            return []
        posting = [self._postings.get(term, set()) for term in terms]
        uids = set.intersection(*posting)
        return [self.by_uid[uid] for uid in sorted(uids)]

    def busiest_patients(self, limit: int = 5) -> list[tuple[str, int]]:
        ranked = [(-len(studies), patient) for patient, studies in self.by_patient.items()]
        ranked.sort()
        return [(patient, -count) for count, patient in ranked[:limit]]
`,
      },
      {
        name: "main.py",
        note: "Five queries, three cross-checks. Counts are printed instead of timings so the output is reproducible on any machine.",
        code: String.raw`"""Build the index and answer five realistic worklist queries."""

from __future__ import annotations

from dicomlite import Study, from_line, generate_studies, to_line
from index import StudyIndex

LOW, HIGH = "2024-03-01", "2024-03-31"


def build_index(studies: list[Study]) -> StudyIndex:
    index = StudyIndex()
    for study in studies:
        index.add(study)
    index.finish()
    return index


def main() -> None:
    print("STUDY INDEX - synthetic worklist search")
    print("=" * 60)

    studies = generate_studies()
    lines = "\n".join(to_line(study) for study in studies)
    parsed = [from_line(line) for line in lines.splitlines()]
    assert parsed == studies, "serialise/parse round trip lost data"

    index = build_index(studies)
    protocols = sorted({study.protocol for study in studies})

    print(f"studies            {len(studies):,}")
    print(f"lines round-tripped {len(parsed):,}  (verified equal)")
    print(f"patients           {len(index.by_patient):,}")
    print(f"protocols          {len(protocols)}")
    print(f"report terms       {index.term_count:,}")
    print(f"BST nodes          {index.by_date.nodes_created:,}")

    patient, count = index.busiest_patients(1)[0]
    studies_for_patient = index.patient_studies(patient)
    print(f"\nQ1  every study for the busiest patient ({patient}, {count} studies)")
    for study in studies_for_patient[:3]:
        print(f"    {study.study_date}  {study.modality}  {study.protocol}")

    uid = studies[0].study_uid
    found = index.by_uid[uid]
    print(f"\nQ2  UID lookup {uid}")
    print(f"    {found.patient_id}  {found.study_date}  {found.protocol}")

    bst_hits = index.by_date.range_query(LOW, HIGH)
    bisect_hits = index.date_range_bisect(LOW, HIGH)
    brute_hits = index.date_range_brute(LOW, HIGH)
    assert bst_hits == bisect_hits == brute_hits, "range queries disagree"
    print(f"\nQ3  studies in {LOW} .. {HIGH}")
    print(f"    {len(bst_hits):,} studies  (BST == bisect == brute force)")
    print(f"    BST nodes visited: {index.by_date.nodes_visited:,}")

    hits = index.search("infarct basal")
    print(f"\nQ4  reports containing 'infarct' AND 'basal'")
    print(f"    {len(hits)} studies")
    for study in hits[:2]:
        print(f"    {study.study_date}  {study.patient_id}  {study.protocol}")

    print("\nQ5  busiest patients")
    for patient_id, total in index.busiest_patients(5):
        print(f"    {patient_id}  {total} studies")

    empty = index.by_date.range_query("2030-01-01", "2030-01-02")
    assert empty == []
    print("\nEdge case: empty date range returns 0 studies, no exception.")


if __name__ == "__main__":
    main()
`,
      },
    ],
    stretch: [
      "Add a `--query` flag so the CLI accepts `python main.py --patient P0042` instead of always running the demo.",
      "Replace the BST with a B-tree of order 8 and compare nodes visited for the same range query.",
      "Add fuzzy search: allow one edit of Levenshtein distance and reuse your module 9 code.",
      "Persist the index to disk with `json` or `sqlite3` and measure cold-start build time against loading it.",
    ],
    showcase: [
      "Screenshot the five-query output and put it at the top of the repository README.",
      "Write a paragraph comparing the three structures, with the node-visit numbers your program printed.",
      "Add a `data/` folder with a 50-study sample file so a reviewer can run the project without generating anything.",
      "Explain in an interview why a hash map cannot answer the date range query — that answer separates memorisers from builders.",
    ],
  },

  {
    id: "03_slice_pipeline",
    number: 3,
    title: "Slice Pipeline Analyzer",
    tagline:
      "Take a synthetic 12-bit MR slice all the way through: integral-image ROI statistics, window/level, run-length compression, connected-component lesion labelling and streaming statistics.",
    difficulty: "Stretch",
    hours: 14,
    stack: ["2D arrays", "prefix sums", "BFS", "union-find", "RLE"],
    practicing: [
      "Store a 2D image as a list of lists and reason about row and column indexing.",
      "Build an integral image and answer region-of-interest sums in constant time.",
      "Label connected components twice — BFS and union-find — and prove they agree.",
      "Compute area, bounding box, mean intensity and perimeter per region.",
      "Compress a slice with run-length encoding and verify a lossless round trip.",
      "Track a mean and standard deviation in one pass with Welford's algorithm.",
    ],
    brief: [
      {
        t: "p",
        text: "This is the closest project to the work you already do. A slice arrives as a matrix of intensities, gets windowed for display, gets measured, and gets compressed for transport. Each of those steps has a data structure behind it, and each one is a place where a naive implementation quietly becomes unusable at 512×512×200.",
      },
      {
        t: "h",
        text: "The pipeline",
      },
      {
        t: "ol",
        items: [
          "**Phantom.** A deterministic 64×64, 12-bit slice: background gradient, two round lesions, one ventricular ring.",
          "**Integral image.** A `(h+1) × (w+1)` prefix-sum table, so any rectangular ROI sum is four array reads instead of a nested loop.",
          "**Window/level.** A linear map from 0–4095 to 0–255, with the number of display levels actually used reported.",
          "**Connected components.** Threshold the slice, label regions with BFS, then label again with union-find and assert both agree.",
          "**Region statistics.** Area, bounding box, mean intensity and perimeter per component.",
          "**Compression.** Run-length encode the flattened slice, decode it, and assert the round trip is lossless.",
          "**Streaming statistics.** One pass with Welford's algorithm for mean and standard deviation, no second pass and no `statistics` module.",
        ],
      },
      {
        t: "note",
        kind: "mri",
        title: "Why an integral image is worth the memory",
        text: "A radiologist drags an ROI across the image and expects the mean to update live. Recomputing a 200×200 ROI per mouse move is 40,000 additions; the integral image makes it four. One extra matrix buys interactive measurement.",
      },
      {
        t: "p",
        text: "The phantom is synthetic and small so the numbers are checkable by hand. The structures scale unchanged: a 512×512 slice is the same code with a bigger constant, and a 200-slice volume is the same code inside a loop.",
      },
      {
        t: "p",
        text: "Modules exercised: 02 (2D arrays, prefix sums), 08 (BFS, union-find), 06 (histograms), 10 (streaming statistics). This is the project to show if you want to work in imaging informatics.",
      },
    ],
    milestones: [
      {
        title: "Draw the phantom",
        text: "Build the matrix with plain loops, then print it as characters (`.` for background, `#` for a lesion) to confirm the shapes are where you think they are.",
      },
      {
        title: "Measure a rectangle",
        text: "Implement `integral_image` and `roi_sum`, then check one ROI against a nested-loop sum. Assert equality before using the fast path anywhere else.",
      },
      {
        title: "Window and histogram",
        text: "Map the slice to 8-bit display values and bucket intensities into 16 bins. The histogram should show three clear peaks: background, ring, lesions.",
      },
      {
        title: "Label the lesions",
        text: "Threshold at 800, label with BFS using a deque, then implement the union-find version. Both must return the same number of components and the same areas.",
      },
      {
        title: "Compress and stream",
        text: "RLE-encode the flattened slice, decode it, assert equality, then compute mean and standard deviation in one pass and compare with a two-pass calculation.",
      },
    ],
    files: [
      {
        name: "phantom.py",
        note: "Everything is a formula, not a random image, so your output matches the walkthrough exactly.",
        code: String.raw`"""A deterministic 12-bit MR-like phantom.

Two lesions and one ventricular ring over a mild gradient, with a tiny
deterministic ripple so the histogram is not three perfect spikes.
"""

from __future__ import annotations

SIZE = 64
MAX_INTENSITY = 4095

LESIONS = [
    {"cx": 20, "cy": 22, "r": 6, "value": 1850, "name": "left frontal lesion"},
    {"cx": 48, "cy": 18, "r": 4, "value": 2750, "name": "right frontal lesion"},
]

RING = {"cx": 33, "cy": 33, "inner": 7, "outer": 10, "value": 900, "name": "ventricular ring"}


def build_phantom(size: int = SIZE) -> list[list[int]]:
    """Row-major matrix: image[y][x], y increasing downwards."""
    image: list[list[int]] = []
    for y in range(size):
        row: list[int] = []
        for x in range(size):
            value = 120 + (x * 3 + y * 2) // 4
            value += (x * 7 + y * 11) % 9
            row.append(value)
        image.append(row)

    for y in range(size):
        for x in range(size):
            distance = ((x - RING["cx"]) ** 2 + (y - RING["cy"]) ** 2) ** 0.5
            if RING["inner"] <= distance <= RING["outer"]:
                image[y][x] = RING["value"]
            for lesion in LESIONS:
                if (x - lesion["cx"]) ** 2 + (y - lesion["cy"]) ** 2 <= lesion["r"] ** 2:
                    image[y][x] = lesion["value"]
    return image


def metadata() -> dict[str, str]:
    """The header fields a tech would glance at before trusting the pixels."""
    return {
        "modality": "MR",
        "sequence": "AX T2",
        "tr_ms": "4000",
        "te_ms": "92",
        "slice_thickness_mm": "3.0",
        "matrix": f"{SIZE}x{SIZE}",
        "bit_depth": "12",
    }


def as_text(image: list[list[int]], threshold: int = 800) -> list[str]:
    """A quick visual check: one character per pixel."""
    return ["".join("#" if value >= threshold else "." for value in row) for row in image]
`,
      },
      {
        name: "imageops.py",
        note: "The integral image is the important function. Read the four corners of `roi_sum` until the arithmetic makes sense.",
        code: String.raw`"""Prefix sums, window/level, histograms and run-length coding."""

from __future__ import annotations

MAX_INTENSITY = 4095


def integral_image(image: list[list[int]]) -> list[list[int]]:
    """(h+1) x (w+1) table where cell (y, x) is the sum above and left of it."""
    height = len(image)
    width = len(image[0]) if height else 0
    table = [[0] * (width + 1) for _ in range(height + 1)]
    for y in range(1, height + 1):
        row_sum = 0
        for x in range(1, width + 1):
            row_sum += image[y - 1][x - 1]
            table[y][x] = table[y - 1][x] + row_sum
    return table


def roi_sum(table: list[list[int]], x0: int, y0: int, x1: int, y1: int) -> int:
    """Inclusive rectangle sum in O(1) once the integral image exists."""
    return table[y1 + 1][x1 + 1] - table[y0][x1 + 1] - table[y1 + 1][x0] + table[y0][x0]


def window_level(
    image: list[list[int]], center: int = 1200, width: int = 1600
) -> list[list[int]]:
    """Linear map to 0..255. Values outside the window clip, as on a console."""
    low = center - width // 2
    high = center + width // 2
    result: list[list[int]] = []
    for row in image:
        mapped: list[int] = []
        for value in row:
            scaled = int((value - low) * 255 / max(1, high - low))
            mapped.append(max(0, min(255, scaled)))
        result.append(mapped)
    return result


def histogram(image: list[list[int]], bins: int = 16) -> list[int]:
    """Counts per equal-width bin across the full 12-bit range."""
    counts = [0] * bins
    step = (MAX_INTENSITY + 1) // bins
    for row in image:
        for value in row:
            counts[min(bins - 1, value // step)] += 1
    return counts


def flatten(image: list[list[int]]) -> list[int]:
    return [value for row in image for value in row]


def rle_encode(values: list[int]) -> list[tuple[int, int]]:
    """(value, run length) pairs, scanning once."""
    if not values:
        return []
    runs: list[tuple[int, int]] = []
    current = values[0]
    length = 1
    for value in values[1:]:
        if value == current:
            length += 1
        else:
            runs.append((current, length))
            current = value
            length = 1
    runs.append((current, length))
    return runs


def rle_decode(runs: list[tuple[int, int]]) -> list[int]:
    return [value for value, length in runs for _ in range(length)]
`,
      },
      {
        name: "regions.py",
        note: "Two labellings of the same mask. When two independent implementations agree on 113 pixels, you can trust the number.",
        code: String.raw`"""Connected components: BFS labelling and a union-find version."""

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
`,
      },
      {
        name: "main.py",
        note: "The full report. Note the three assertions — they are the difference between a demo and a tool.",
        code: String.raw`"""Analyse one synthetic slice: ROI, lesions, compression, statistics."""

from __future__ import annotations

import math

from imageops import flatten, histogram, integral_image, roi_sum, rle_decode, rle_encode, window_level
from phantom import as_text, build_phantom, metadata
from regions import component_stats, label_components, label_components_union_find, make_mask


def welford(values: list[int]) -> tuple[float, float]:
    """Mean and population standard deviation in a single pass."""
    count = 0
    mean = 0.0
    m2 = 0.0
    for value in values:
        count += 1
        delta = value - mean
        mean += delta / count
        m2 += delta * (value - mean)
    return mean, math.sqrt(m2 / count) if count else 0.0


def main() -> None:
    image = build_phantom()
    height = len(image)
    width = len(image[0])

    header = metadata()
    print("SLICE PIPELINE ANALYZER")
    print("=" * 62)
    print(
        f"{header['modality']} {header['sequence']} | matrix {header['matrix']} | "
        f"TR {header['tr_ms']} ms | TE {header['te_ms']} ms | "
        f"{header['slice_thickness_mm']} mm | {header['bit_depth']}-bit"
    )

    print("\nPhantom (threshold 800)")
    for line in as_text(image):
        print("  " + line)

    table = integral_image(image)
    x0, y0, x1, y1 = 16, 18, 27, 28
    total = roi_sum(table, x0, y0, x1, y1)
    area = (x1 - x0 + 1) * (y1 - y0 + 1)
    print(f"\nROI x {x0}-{x1}, y {y0}-{y1}: sum {total:,}, mean {total / area:.1f}")

    slow_total = sum(image[y][x] for y in range(y0, y1 + 1) for x in range(x0, x1 + 1))
    assert slow_total == total, "integral image disagrees with the nested loop"
    print("Integral image matches the nested loop: True")

    display = window_level(image)
    levels_used = len({value for row in display for value in row})
    print(f"Window/level 1200/1600 -> {levels_used} distinct display values")

    counts = histogram(image)
    peak = max(range(len(counts)), key=lambda i: counts[i])
    print("\nHistogram (16 bins of 256)")
    for i, count in enumerate(counts):
        bar = "#" * (count * 40 // max(counts))
        print(f"  {i * 256:>4}-{i * 256 + 255:>4}  {count:>5}  {bar}")
    print(f"  dominant bin: {peak * 256}-{peak * 256 + 255}")

    mask = make_mask(image, 800)
    labels, count_bfs = label_components(mask)
    other_labels, count_uf = label_components_union_find(mask)
    assert count_bfs == count_uf, "BFS and union-find disagree on component count"

    print(f"\nBright structures (threshold >= 800): {count_bfs} components")
    print(f"  {'id':>2}  {'area':>4}  {'bbox':<16} {'mean':>8}  {'perimeter':>9}")
    for label in range(1, count_bfs + 1):
        stats = component_stats(labels, label, image)
        bx0, by0, bx1, by1 = stats["bbox"]
        box = f"({bx0},{by0})-({bx1},{by1})"
        print(
            f"  {label:>2}  {stats['area']:>4}  {box:<16} "
            f"{stats['mean']:>8.1f}  {stats['perimeter']:>9}"
        )

    same = sorted(s["area"] for s in (component_stats(labels, i, image) for i in range(1, count_bfs + 1)))
    other = sorted(
        s["area"] for s in (component_stats(other_labels, i, image) for i in range(1, count_uf + 1))
    )
    print(f"  BFS and union-find areas agree: {same == other}")

    flat = flatten(image)
    runs = rle_encode(flat)
    assert rle_decode(runs) == flat, "RLE round trip lost pixels"
    intensity_ratio = len(flat) / len(runs)

    mask_flat = [1 if value >= 800 else 0 for value in flat]
    mask_runs = rle_encode(mask_flat)
    assert rle_decode(mask_runs) == mask_flat, "mask RLE round trip lost pixels"
    mask_ratio = len(mask_flat) / len(mask_runs)

    print(f"\nRLE on intensities: {len(flat):,} -> {len(runs):,} runs ({intensity_ratio:.1f}:1)")
    print(f"RLE on binary mask: {len(flat):,} -> {len(mask_runs):,} runs ({mask_ratio:.1f}:1)")
    print("Both round trips lossless: True")

    mean, std = welford(flat)
    print(f"Streaming mean {mean:.1f}, standard deviation {std:.1f}  ({len(flat):,} pixels)")

    print(f"\nSlice size: {width}x{height} = {width * height:,} pixels")


if __name__ == "__main__":
    main()
`,
      },
    ],
    stretch: [
      "Add 8-connectivity as an option and report how the lesion count changes on a noisy phantom.",
      "Implement Otsu's threshold selection instead of hard-coding 800, using the histogram you already built.",
      "Extend the pipeline to a volume of 20 slices and report the total lesion volume in cubic millimetres.",
      "Write the RLE output as a real file, then reload and decode it, asserting the bytes round-trip.",
    ],
    showcase: [
      "Render the phantom as ASCII in your README — it costs nothing and makes the project readable at a glance.",
      "Explain the integral-image arithmetic with a four-corner diagram; that is the part interviewers probe.",
      "Add a `results.txt` produced by the program so reviewers can see the report without running Python.",
      "This is the project to lead with for imaging informatics roles: it touches pixels, DICOM vocabulary and real algorithms.",
    ],
  },
];
