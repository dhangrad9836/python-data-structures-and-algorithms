"""A singly linked list, in-place reversal, and a sorted merge.

Run: python linked_worklist.py
"""

from __future__ import annotations


class Node:
    __slots__ = ("value", "next")

    def __init__(self, value: str) -> None:
        self.value = value
        self.next: Node | None = None


class LinkedList:
    def __init__(self) -> None:
        self.head: Node | None = None
        self._size = 0

    def prepend(self, value: str) -> None:
        node = Node(value)
        node.next = self.head
        self.head = node
        self._size += 1

    def append(self, value: str) -> None:
        node = Node(value)
        if self.head is None:
            self.head = node
        else:
            tail = self.head
            while tail.next is not None:
                tail = tail.next
            tail.next = node
        self._size += 1

    def reverse(self) -> None:
        previous: Node | None = None
        current = self.head
        while current is not None:
            following = current.next   # save it before overwriting
            current.next = previous
            previous = current
            current = following
        self.head = previous

    def __iter__(self):
        node = self.head
        while node is not None:
            yield node.value
            node = node.next

    def __len__(self) -> int:
        return self._size


def merge_sorted(left: Node | None, right: Node | None) -> Node | None:
    """Splice two sorted chains into one, reusing the nodes."""
    sentinel = Node("")
    tail = sentinel
    while left is not None and right is not None:
        if left.value <= right.value:
            tail.next = left
            left = left.next
        else:
            tail.next = right
            right = right.next
        tail = tail.next
    tail.next = left if left is not None else right
    return sentinel.next


def values(head: Node | None) -> list[str]:
    result: list[str] = []
    while head is not None:
        result.append(head.value)
        head = head.next
    return result


def main() -> None:
    worklist = LinkedList()
    for accessions in ["ACC-5001", "ACC-5002", "ACC-5003"]:
        worklist.append(accessions)
    print("worklist:", list(worklist))

    worklist.prepend("ACC-5000")          # O(1): one pointer change
    print("after prepend:", list(worklist))

    worklist.reverse()
    print("reversed:", list(worklist), "size:", len(worklist))

    urgent = LinkedList()
    for accession in ["ACC-6001", "ACC-6004"]:
        urgent.append(accession)
    routine = LinkedList()
    for accession in ["ACC-6002", "ACC-6003"]:
        routine.append(accession)

    merged = merge_sorted(urgent.head, routine.head)
    print("merged:", values(merged))


if __name__ == "__main__":
    main()
