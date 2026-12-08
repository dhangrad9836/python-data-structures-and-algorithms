"""Two priority queues behind one interface, plus the shift simulation."""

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
