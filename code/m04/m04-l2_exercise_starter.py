"""Urgent insertion into a FIFO worklist, with an explicit move count."""

from __future__ import annotations


class Worklist:
    def __init__(self) -> None:
        self._cases: list[tuple[bool, str]] = []   # (urgent, label)
        self.moves = 0

    def add(self, case: str) -> None:
        self._cases.append((False, case))

    def add_urgent(self, case: str) -> None:
        # TODO: find the insertion point and insert, counting the moves
        raise NotImplementedError

    def snapshot(self) -> list[str]:
        return [label for _, label in self._cases]


def main() -> None:
    worklist = Worklist()
    for n in range(100):
        worklist.add(f"routine-{n:03d}")
    worklist.add_urgent("trauma-001")
    print(worklist.snapshot()[:3])
    print("moves:", worklist.moves)


if __name__ == "__main__":
    main()
