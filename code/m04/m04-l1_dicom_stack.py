"""Stacks: a linked stack plus a bracket validator for printed datasets.

Run: python dicom_stack.py
"""

from __future__ import annotations


class Node:
    __slots__ = ("value", "below")

    def __init__(self, value: str) -> None:
        self.value = value
        self.below: Node | None = None


class LinkedStack:
    """LIFO with worst-case O(1) push and pop."""

    def __init__(self) -> None:
        self._top: Node | None = None
        self._size = 0

    def push(self, value: str) -> None:
        node = Node(value)
        node.below = self._top
        self._top = node
        self._size += 1

    def pop(self) -> str:
        if self._top is None:
            raise IndexError("pop from empty stack")
        node = self._top
        self._top = node.below
        self._size -= 1
        return node.value

    def peek(self) -> str:
        if self._top is None:
            raise IndexError("peek from empty stack")
        return self._top.value

    def __len__(self) -> int:
        return self._size


CLOSERS = {")": "(", "]": "[", "}": "{"}


def is_balanced(text: str) -> bool:
    """True if every closer matches the most recent unmatched opener."""
    stack: list[str] = []
    for char in text:
        if char in "([{":
            stack.append(char)
        elif char in CLOSERS:
            if not stack or stack.pop() != CLOSERS[char]:
                return False
    return not stack


def main() -> None:
    undo = LinkedStack()
    for action in ["window/level", "scroll", "measure"]:
        undo.push(action)
    print("stack size:", len(undo))
    print("next undo:", undo.peek())
    print("undo order:", [undo.pop() for _ in range(3)])

    samples = {
        "nested sequence": "(0008,1115) SQ [ (0008,1155) UI 1.2.3 ]",
        "unclosed": "(0008,1115) SQ [ (0008,1155) UI 1.2.3",
        "mismatched": "(0008,1115) SQ [ (0008,1155) )",
    }
    for label, text in samples.items():
        print(f"{label:17} balanced={is_balanced(text)}")


if __name__ == "__main__":
    main()
