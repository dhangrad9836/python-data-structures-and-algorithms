"""Two stacks, one history."""

from __future__ import annotations


class UndoRedo:
    def __init__(self) -> None:
        self.done: list[str] = []
        self.undone: list[str] = []

    def do(self, action: str) -> None:
        raise NotImplementedError

    def undo(self) -> str | None:
        raise NotImplementedError

    def redo(self) -> str | None:
        raise NotImplementedError


def main() -> None:
    history = UndoRedo()
    history.do("window/level")
    history.do("measure")
    print(history.undo())
    print(history.redo())
    print(history.undo(), history.undo())


if __name__ == "__main__":
    main()
