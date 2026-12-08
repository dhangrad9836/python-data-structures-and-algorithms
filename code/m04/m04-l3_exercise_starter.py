"""Remove duplicates in a sorted list; detect a cycle with two pointers."""

from __future__ import annotations


class Node:
    __slots__ = ("value", "next")

    def __init__(self, value: str) -> None:
        self.value = value
        self.next: Node | None = None


def remove_duplicates(head: Node | None) -> Node | None:
    # TODO: walk once, skip nodes whose value equals the previous one
    raise NotImplementedError


def has_cycle(head: Node | None) -> bool:
    # TODO: slow moves one step, fast moves two
    raise NotImplementedError


def build(values: list[str]) -> Node | None:
    head = None
    for value in reversed(values):
        node = Node(value)
        node.next = head
        head = node
    return head


def values(head: Node | None) -> list[str]:
    result = []
    while head is not None:
        result.append(head.value)
        head = head.next
    return result


if __name__ == "__main__":
    print(values(remove_duplicates(build(["A", "A", "B", "C", "C"]))))
    print(has_cycle(build(["A", "B"])))
