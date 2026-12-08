"""Finish height() and count_between(), then print the damage."""
from __future__ import annotations


class Node:
    def __init__(self, date: int) -> None:
        self.date = date
        self.left: Node | None = None
        self.right: Node | None = None


def insert(node: Node | None, date: int) -> Node:
    if node is None:
        return Node(date)
    if date < node.date:
        node.left = insert(node.left, date)
    else:
        node.right = insert(node.right, date)
    return node


def height(node: Node | None) -> int:
    # TODO: 0 for None, otherwise 1 + the taller child.
    raise NotImplementedError


def count_between(node: Node | None, lo: int, hi: int) -> int:
    # TODO: prune the side that cannot contain the window.
    raise NotImplementedError


if __name__ == "__main__":
    root = None
    for day in [20240101, 20240102, 20240103, 20240104]:
        root = insert(root, day)
    print("height:", height(root))
    print("in 2024:", count_between(root, 20240101, 20241231))
