"""Exercise solution: measure the height of a BST fed sorted dates."""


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
    if node is None:
        return 0
    return 1 + max(height(node.left), height(node.right))


def count_between(node: Node | None, lo: int, hi: int) -> int:
    if node is None:
        return 0
    if node.date < lo:                 # whole left side is too old
        return count_between(node.right, lo, hi)
    if node.date > hi:                 # whole right side is too new
        return count_between(node.left, lo, hi)
    return 1 + count_between(node.left, lo, hi) + count_between(node.right, lo, hi)


def main() -> None:
    dates = [20240101, 20240102, 20240103, 20240104, 20240105, 20240106, 20240107, 20240108]

    sorted_root = None
    for d in dates:
        sorted_root = insert(sorted_root, d)
    print("Sorted inserts -> height", height(sorted_root))

    # A balanced build: insert the middle first, then recurse on the halves.
    def build(lo: int, hi: int) -> Node | None:
        if lo > hi:
            return None
        mid = (lo + hi) // 2
        node = Node(dates[mid])
        node.left = build(lo, mid - 1)
        node.right = build(mid + 1, hi)
        return node

    balanced_root = build(0, len(dates) - 1)
    print("Balanced inserts -> height", height(balanced_root))
    print("Studies in Q1 2024:", count_between(sorted_root, 20240101, 20240331))


if __name__ == "__main__":
    main()
