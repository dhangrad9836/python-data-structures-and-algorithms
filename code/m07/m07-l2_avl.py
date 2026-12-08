"""AVL tree: a binary search tree that repairs its own height.

Each node stores the height of its subtree, so one integer tells us whether
the two sides differ by more than one. When they do, one of four rotations
restores the invariant with a constant number of pointer moves.
"""

from __future__ import annotations


class Node:
    __slots__ = ("key", "height", "left", "right")

    def __init__(self, key: int) -> None:
        self.key = key
        self.height = 1
        self.left: Node | None = None
        self.right: Node | None = None


def height(node: Node | None) -> int:
    return node.height if node is not None else 0


def refresh(node: Node) -> None:
    node.height = 1 + max(height(node.left), height(node.right))


def balance(node: Node) -> int:
    return height(node.left) - height(node.right)


def rotate_right(y: Node) -> Node:
    """Left-left case: the left child rises, y becomes its right child."""
    x = y.left
    assert x is not None
    y.left = x.right
    x.right = y
    refresh(y)        # refresh the lower node first, or the heights lie
    refresh(x)
    return x


def rotate_left(x: Node) -> Node:
    """Right-right case, mirrored."""
    y = x.right
    assert y is not None
    x.right = y.left
    y.left = x
    refresh(x)
    refresh(y)
    return y


def insert(node: Node | None, key: int) -> Node:
    if node is None:
        return Node(key)

    if key < node.key:
        node.left = insert(node.left, key)
    elif key > node.key:
        node.right = insert(node.right, key)
    else:
        return node                      # this index has no duplicates

    refresh(node)
    bf = balance(node)

    if bf > 1 and key < node.left.key:          # left-left
        return rotate_right(node)
    if bf < -1 and key > node.right.key:        # right-right
        return rotate_left(node)
    if bf > 1 and key > node.left.key:          # left-right
        node.left = rotate_left(node.left)
        return rotate_right(node)
    if bf < -1 and key < node.right.key:        # right-left
        node.right = rotate_right(node.right)
        return rotate_left(node)
    return node


def in_order(node: Node | None) -> list[int]:
    if node is None:
        return []
    return in_order(node.left) + [node.key] + in_order(node.right)


def is_balanced(node: Node | None) -> bool:
    if node is None:
        return True
    if abs(balance(node)) > 1:
        return False
    return is_balanced(node.left) and is_balanced(node.right)


def main() -> None:
    root: Node | None = None
    print("Inserting keys in ascending order, the worst case for a plain BST:")
    for key in range(1, 9):
        root = insert(root, key)
        print(f"  after {key}: height {height(root)}")

    assert root is not None
    print("\nIn-order:", in_order(root))
    print("Root:", root.key)
    print("Balance factor at root:", balance(root))
    print("Invariant holds:", is_balanced(root))


if __name__ == "__main__":
    main()
