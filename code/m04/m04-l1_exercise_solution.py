"""Undo/redo with two stacks, the way an editor actually does it."""

from __future__ import annotations


class UndoRedo:
    def __init__(self) -> None:
        self.done: list[str] = []
        self.undone: list[str] = []

    def do(self, action: str) -> None:
        self.done.append(action)
        # A new action makes the old redo branch unreachable.
        self.undone.clear()

    def undo(self) -> str | None:
        if not self.done:
            return None
        action = self.done.pop()
        self.undone.append(action)
        return action

    def redo(self) -> str | None:
        if not self.undone:
            return None
        action = self.undone.pop()
        self.done.append(action)
        return action


def main() -> None:
    history = UndoRedo()
    history.do("window/level")
    history.do("measure")
    print("undo:", history.undo())
    print("redo:", history.redo())
    print("undo twice:", history.undo(), history.undo())
    print("redo now:", history.redo())


if __name__ == "__main__":
    main()
