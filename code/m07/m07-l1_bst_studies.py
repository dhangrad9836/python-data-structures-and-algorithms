"""Binary search tree of a patient's prior studies, keyed by study date.

Dates are integers (YYYYMMDD) so every comparison is one integer compare,
and a date-range query can prune whole subtrees instead of scanning a list.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass
class Study:
    date: int          # YYYYMMDD
    accession: str
    protocol: str


class Node:
    def __init__(self, study: Study) -> None:
        self.study = study
        self.left: Node | None = None
        self.right: Node | None = None


class StudyBST:
    def __init__(self) -> None:
        self.root: Node | None = None
        self.size = 0

    def insert(self, study: Study) -> None:
        """Iterative insert: a deep tree cannot blow the recursion limit."""
        if self.root is None:
            self.root = Node(study)
            self.size += 1
            return
        node = self.root
        while True:
            if study.date < node.study.date:
                if node.left is None:
                    node.left = Node(study)
                    self.size += 1
                    return
                node = node.left
            elif study.date > node.study.date:
                if node.right is None:
                    node.right = Node(study)
                    self.size += 1
                    return
                node = node.right
            else:
                # Same patient, same day: keep the newer accession in place.
                node.study = study
                return

    def search(self, date: int) -> Study | None:
        node = self.root
        while node is not None:
            if date == node.study.date:
                return node.study
            node = node.left if date < node.study.date else node.right
        return None

    def in_order(self) -> list[Study]:
        """Iterative in-order walk: oldest study first, no recursion limit."""
        out: list[Study] = []
        stack: list[Node] = []
        node = self.root
        while node is not None or stack:
            while node is not None:
                stack.append(node)
                node = node.left
            node = stack.pop()
            out.append(node.study)
            node = node.right
        return out

    def between(self, lo: int, hi: int) -> list[Study]:
        """Every study with lo <= date <= hi, in date order.

        The pruning is the whole point: a subtree whose dates all sit
        outside the window is never visited, so a narrow range on a
        balanced tree costs O(log n + k).
        """
        out: list[Study] = []

        def walk(node: Node | None) -> None:
            if node is None:
                return
            if node.study.date > lo:
                walk(node.left)
            if lo <= node.study.date <= hi:
                out.append(node.study)
            if node.study.date < hi:
                walk(node.right)

        walk(self.root)
        return out

    def height(self) -> int:
        def h(node: Node | None) -> int:
            if node is None:
                return 0
            return 1 + max(h(node.left), h(node.right))

        return h(self.root)


def main() -> None:
    bst = StudyBST()
    rows = [
        Study(20240115, "ACC-1042", "MR BRAIN WO"),
        Study(20230822, "ACC-0987", "MR LSPINE"),
        Study(20240603, "ACC-1101", "MR BRAIN WO/WO CONTRAST"),
        Study(20221130, "ACC-0704", "MR SHOULDER"),
        Study(20240318, "ACC-1077", "MR ABDOMEN"),
        Study(20211207, "ACC-0512", "MR BRAIN"),
    ]
    for study in rows:
        bst.insert(study)

    print("In-order, oldest first:")
    for s in bst.in_order():
        print(f"  {s.date}  {s.accession:<10} {s.protocol}")

    found = bst.search(20240318)
    print("\nLookup 20240318:", found.accession if found else "none")
    print("Lookup 20250101:", bst.search(20250101))

    print("\nStudies in 2024:")
    for s in bst.between(20240101, 20241231):
        print(f"  {s.accession} on {s.date}")

    print(f"\nHeight with {bst.size} studies: {bst.height()}")

    # The failure mode: dates that arrive already sorted.
    ladder = StudyBST()
    for i, day in enumerate(range(20240101, 20240109)):
        ladder.insert(Study(day, f"ACC-{2000 + i}", "MR BRAIN WO"))
    print(f"Height after 8 sorted dates: {ladder.height()} (a linked list would be 8)")


if __name__ == "__main__":
    main()
