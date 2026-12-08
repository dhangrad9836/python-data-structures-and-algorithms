"""Duplicate removal in one pass, plus Floyd's cycle detector."""

from __future__ import annotations


class Node:
    __slots__ = ("value", "next")

    def __init__(self, value: str) -> None:
        self.value = value
        self.next: Node | None = None


def remove_duplicates(head: Node | None) -> Node | None:
    current = head
    while current is not None and current.next is not None:
        if current.value == current.next.value:
            current.next = current.next.next   # unlink the duplicate
        else:
            current = current.next             # only advance on a new value
    return head


def has_cycle(head: Node | None) -> bool:
    slow = head
    fast = head
    while fast is not None and fast.next is not None:
        slow = slow.next            # type: ignore[union-attr]
        fast = fast.next.next
        if slow is fast:            # identity, not equality
            return True
    return False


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


def main() -> None:
    print(values(remove_duplicates(build(["A", "A", "B", "C", "C"]))))
    print(has_cycle(build(["A", "B"])))

    looped = build(["A", "B", "C"])
    assert looped is not None and looped.next is not None
    tail = looped
    while tail.next is not None:
        tail = tail.next
    tail.next = looped            # close the loop
    print(has_cycle(looped))


if __name__ == "__main__":
    main()
