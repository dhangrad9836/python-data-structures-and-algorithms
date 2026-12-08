"""A hand-built binary min-heap driving the trauma worklist.

Lower urgency number means more urgent. Ties break by arrival order, which
is exactly what pushing (urgency, arrival, name) tuples gives you: Python
compares tuples left to right, so the heap never needs a custom comparator.
"""

from __future__ import annotations

import heapq


class MinHeap:
    """Array-backed binary heap. Children of i live at 2i+1 and 2i+2."""

    def __init__(self) -> None:
        self.data: list[tuple[int, int, str]] = []

    def __len__(self) -> int:
        return len(self.data)

    def peek(self) -> tuple[int, int, str]:
        return self.data[0]

    def push(self, item: tuple[int, int, str]) -> None:
        self.data.append(item)
        self._sift_up(len(self.data) - 1)

    def pop(self) -> tuple[int, int, str]:
        root = self.data[0]
        last = self.data.pop()
        if self.data:                 # one survivor must be pushed down
            self.data[0] = last
            self._sift_down(0)
        return root

    def _sift_up(self, i: int) -> None:
        while i > 0:
            parent = (i - 1) // 2
            if self.data[parent] <= self.data[i]:
                break
            self.data[parent], self.data[i] = self.data[i], self.data[parent]
            i = parent

    def _sift_down(self, i: int) -> None:
        n = len(self.data)
        while True:
            smallest = i
            left, right = 2 * i + 1, 2 * i + 2
            if left < n and self.data[left] < self.data[smallest]:
                smallest = left
            if right < n and self.data[right] < self.data[smallest]:
                smallest = right
            if smallest == i:
                return
            self.data[i], self.data[smallest] = self.data[smallest], self.data[i]
            i = smallest


def top_k(counts: dict[str, int], k: int) -> list[tuple[int, str]]:
    """K largest counts using a heap of size k: O(n log k), not O(n log n)."""
    heap: list[tuple[int, str]] = []
    for name, n in counts.items():
        if len(heap) < k:
            heapq.heappush(heap, (n, name))
        elif n > heap[0][0]:
            heapq.heapreplace(heap, (n, name))
    return sorted(heap, reverse=True)


def main() -> None:
    arrivals = [
        ("MR-2201", 3),
        ("MR-2202", 1),
        ("MR-2203", 4),
        ("MR-2204", 1),
        ("MR-2205", 2),
    ]

    queue = MinHeap()
    for arrived, (name, urgency) in enumerate(arrivals):
        queue.push((urgency, arrived, name))

    print("Triage order:")
    while len(queue):
        urgency, arrived, name = queue.pop()
        print(f"  urgency {urgency}  arrived {arrived}  {name}")

    counts = {
        "MR BRAIN WO": 41,
        "MR LSPINE": 17,
        "MR ABDOMEN": 23,
        "MR SHOULDER": 9,
        "MR KNEE": 31,
    }
    print("\nTop 3 protocols:", top_k(counts, 3))

    a, b, c = [1, 4, 9], [2, 3, 10], [0, 7]
    print("Merged series:", list(heapq.merge(a, b, c)))


if __name__ == "__main__":
    main()
