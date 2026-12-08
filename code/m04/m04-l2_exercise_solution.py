"""Urgent insertion, with the shifting cost made visible."""

from __future__ import annotations


class Worklist:
    def __init__(self) -> None:
        self._cases: list[tuple[bool, str]] = []   # (urgent, label)
        self.moves = 0

    def add(self, case: str) -> None:
        self._cases.append((False, case))

    def add_urgent(self, case: str) -> None:
        # Walk to the first routine case. Everything after this index has to
        # shift right, which is the O(n) cost a list insert hides from you.
        index = 0
        while index < len(self._cases) and self._cases[index][0]:
            index += 1
        self.moves += len(self._cases) - index
        self._cases.insert(index, (True, case))

    def snapshot(self) -> list[str]:
        return [label for _, label in self._cases]


def main() -> None:
    worklist = Worklist()
    for n in range(100):
        worklist.add(f"routine-{n:03d}")
    worklist.add_urgent("trauma-001")
    print(worklist.snapshot()[:3])
    print("moves:", worklist.moves)

    # A heap would make each insert O(log n) but break strict FIFO among
    # equal priorities. Use it when urgency is a score, not a flag, and
    # when the queue is long enough for O(n) shifting to matter.
    for n in range(3):
        worklist.add_urgent(f"trauma-{n + 2:03d}")
    print("urgent first:", worklist.snapshot()[:5])
    print("total moves:", worklist.moves)


if __name__ == "__main__":
    main()
