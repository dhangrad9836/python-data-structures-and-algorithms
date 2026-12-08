"""Exercise solution: AVL delete for a leaf and a one-child node."""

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


def balance(node: Node) -> int:
    return height(node.left) - height(node.right)


def rotate_right(y: Node) -> Node:
    x = y.left
    assert x is not None
    y.left = x.right
    x.right = y
    refresh(y)
    refresh(x)
    return x


def rotate_left(x: Node) -> Node:
    y = x.right
    assert y is not None
    x.right = y.left
    y.left = x
    refresh(x)
    refresh(y)
    return y


def rebalance(node: Node) -> Node:
    refresh(node)
    if balance(node) > 1:
        if balance(node.left) < 0:
            node.left = rotate_left(node.left)
        return rotate_right(node)
    if balance(node) < -1:
        if balance(node.right) > 0:
            node.right = rotate_right(node.right)
        return rotate_left(node)
    return node


def insert(node: Node | None, key: int) -> Node:
    if node is None:
        return Node(key)
    if key < node.key:
        node.left = insert(node.left, key)
    elif key > node.key:
        node.right = insert(node.right, key)
    else:
        return node
    return rebalance(node)


def smallest(node: Node) -> Node:
    while node.left is not None:
        node = node.left
    return node


def delete(node: Node | None, key: int) -> Node | None:
    if node is None:
        return None
    if key < node.key:
        node.left = delete(node.left, key)
    elif key > node.key:
        node.right = delete(node.right, key)
    else:
        if node.left is None:          # leaf or one child on the right
            return node.right
        if node.right is None:         # one child on the left
            return node.left
        successor = smallest(node.right)   # two children: steal the successor
        node.key = successor.key
        node.right = delete(node.right, successor.key)
    return rebalance(node)


def in_order(node: Node | None) -> list[int]:
    if node is None:
        return []
    return in_order(node.left) + [node.key] + in_order(node.right)


def height_ok(node: Node | None) -> bool:
    if node is None:
        return True
    if abs(balance(node)) > 1:
        return False
    return height_ok(node.left) and height_ok(node.right)


def main() -> None:
    root: Node | None = None
    for key in [40, 20, 60, 10, 30, 50, 70, 25, 35]:
        root = insert(root, key)

    root = delete(root, 10)        # leaf
    print("After deleting leaf 10:", in_order(root))
    root = delete(root, 60)        # node with one child (70)
    print("After deleting 60:", in_order(root))
    print("Still AVL:", height_ok(root), "height:", height(root))


if __name__ == "__main__":
    main()
