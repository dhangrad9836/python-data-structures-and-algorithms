"""A FIFO worklist and a ring buffer for a monitor sample stream.

Run: python worklist_queue.py
"""

from __future__ import annotations

from collections import deque


class Worklist:
    """First in, first out. Both ends are O(1)."""

    def __init__(self) -> None:
        self._queue: deque[str] = deque()

    def add(self, case: str) -> None:
        self._queue.append(case)

    def next_case(self) -> str:
        if not self._queue:
            raise IndexError("worklist is empty")
        return self._queue.popleft()

    def __len__(self) -> int:
        return len(self._queue)

    def snapshot(self) -> list[str]:
        return list(self._queue)


class RingBuffer:
    """Fixed-capacity window over the most recent samples."""

    def __init__(self, capacity: int) -> None:
        if capacity <= 0:
            raise ValueError("capacity must be positive")
        self._samples = [0] * capacity
        self._next = 0
        self._count = 0
        self.overwrites = 0

    def push(self, sample: int) -> None:
        if self._count == len(self._samples):
            self.overwrites += 1
        self._samples[self._next] = sample
        self._next = (self._next + 1) % len(self._samples)
        self._count = min(self._count + 1, len(self._samples))

    def values(self) -> list[int]:
        start = (self._next - self._count) % len(self._samples)
        return [self._samples[(start + i) % len(self._samples)] for i in range(self._count)]


def main() -> None:
    worklist = Worklist()
    for case in ["MR Brain w/o", "CT Chest", "MR Lumbar"]:
        worklist.add(case)

    print("waiting:", worklist.snapshot())
    print("next:", worklist.next_case())
    print("waiting:", worklist.snapshot(), "length:", len(worklist))

    buffer = RingBuffer(5)
    for second in range(7):
        buffer.push(second * 10)
    print("last 5 samples:", buffer.values())
    print("overwrites:", buffer.overwrites)


if __name__ == "__main__":
    main()
