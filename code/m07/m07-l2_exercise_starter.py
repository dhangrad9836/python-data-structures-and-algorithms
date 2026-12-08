"""Add delete() and keep the height logarithmic."""
from __future__ import annotations


class Node:
    __slots__ = ("key", "height", "left", "right")

    def __init__(self, key: int) -> None:
        self.key = key
        self.height = 1
        self.left: Node | None = None
        self.right: Node | None = None


def height(node: Node | None) -> int:
    return node.height if node else 0


def refresh(node: Node) -> None:
    node.height = 1 + max(height(node.left), height(node.right))


def rotate_left(x: Node) -> Node:
    y = x.right
    x.right = y.left
    y.left = x
    refresh(x)
    refresh(y)
    return y


def rotate_right(y: Node) -> Node:
    x = y.left
    y.left = x.right
    x.right = y
    refresh(y)
    refresh(x)
    return x


def rebalance(node: Node) -> Node:
    refresh(node)
    if height(node.left) - height(node.right) > 1:
        if height(node.left.left) < height(node.left.right):
            node.left = rotate_left(node.left)
        return rotate_right(node)
    if height(node.right) - height(node.left) > 1:
        if height(node.right.right) < height(node.right.left):
            node.right = rotate_right(node.right)
        return rotate_left(node)
    return node


def insert(node: Node | None, key: int) -> Node:
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = insert(node.left, key)
    else:
        node.right = insert(node.right, key)
    return rebalance(node)


def delete(node: Node | None, key: int) -> Node | None:
    # TODO: three cases, then rebalance on the way back up.
    raise NotImplementedError


if __name__ == "__main__":
    root = None
    for k in [40, 20, 60, 10, 30, 50, 70]:
        root = insert(root, k)
    root = delete(root, 10)
    print("root after delete:", root.key)
