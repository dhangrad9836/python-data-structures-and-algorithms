export default {
  id: "m07",
  number: 7,
  title: "Trees & Heaps: Hierarchy & Priority",
  tagline:
    "Ordered data with a shape you can trust: prior-study lookups, range queries over dates, and a trauma list that always hands you the sickest patient next.",
  hours: 8,
  theme:
    "A PACS prior index is a search tree, the reconstruction queue is a priority queue, and the trauma worklist is a heap with a tie-break rule. Same three shapes, different badges.",
  prereqs:
    "Modules 1–4. You need recursion, Big-O, and the queue you built in module 4 — the heap reuses the idea of a complete tree stored in a flat list.",
  objectives: [
    "Implement a binary search tree with insert, search, in-order traversal and a date-range query.",
    "Explain why an unbalanced BST degrades into a linked list and measure the height that proves it.",
    "Implement AVL rotations and keep insertion logarithmic when the input arrives already sorted.",
    "Build a binary heap from scratch and use it for triage ordering, top-k counts and merging sorted series.",
  ],
  lessons: [
    {
      id: "m07-l1",
      title: "Binary Search Trees: Priors in Date Order",
      minutes: 40,
      summary:
        "The BST invariant, iterative search and insert, in-order traversal, and the range query that justifies the whole structure.",
      body: [
        {
          t: "p",
          text: "A patient has fourteen priors spread over nine years. The front desk asks for “everything from 2023” and the list appears instantly. With fourteen rows, scanning every one would also be instant, so speed is not the reason this lives in a tree. The reason is that the question is asked across millions of studies, and a sorted structure answers it **without touching the rows it does not need**.",
        },
        {
          t: "p",
          text: "A binary search tree is a set of nodes with two rules: every key in the left subtree is smaller than the node's key, and every key in the right subtree is larger. That invariant is the entire data structure. Search, insert, traversal and range queries are all consequences of it.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Why the key is an integer",
          text: "DICOM stores a study date as a `DA` string, `20240318`. Converting it with `int()` is lossless and turns every comparison into one CPU instruction. Accession numbers work the same way. Protocol names do not sort usefully, so they belong in a hash table, not here.",
        },
        {
          t: "h",
          text: "Insert is a search that stops at a hole",
        },
        {
          t: "p",
          text: "To insert, start at the root. If the new date is smaller, go left; if it is larger, go right; if you fall off the tree, that empty spot is where the node belongs. To search, do exactly the same walk and stop when you find the key or fall off. One comparison per level, so the cost is the **height** of the tree, not the number of nodes.",
        },
        {
          t: "table",
          head: ["Operation", "Balanced tree", "Degenerate tree"],
          rows: [
            ["search", "O(log n)", "O(n)"],
            ["insert", "O(log n)", "O(n)"],
            ["in-order traversal", "O(n)", "O(n)"],
            ["date range query", "O(log n + k)", "O(n)"],
          ],
        },
        {
          t: "h",
          text: "In-order traversal gives you the sorted list for free",
        },
        {
          t: "p",
          text: "Visit the left subtree, then the node, then the right subtree, and the keys come out ascending. That is not a coincidence: it is the invariant read aloud. The program does it with an explicit stack instead of recursion, because a deep tree would hit Python's recursion limit around a thousand frames — a real risk for a badly shaped index.",
        },
        {
          t: "h",
          text: "The range query is the point",
        },
        {
          t: "p",
          text: "`between(lo, hi)` walks down from the root and skips whole subtrees. If the current date is below `lo`, nothing on its left can be in range, so the left subtree is never visited. If it is above `hi`, the right subtree is skipped. On a balanced tree a narrow window costs O(log n + k) for k results, instead of O(n) for a full scan.",
        },
        {
          t: "p",
          text: "Every ordered structure is a trade. A sorted Python list plus `bisect` gives O(log n) lookup and O(n) insert, because inserting into the middle shifts every later element. A dict gives O(1) lookup but no order at all. The tree is the only one of the three that answers both “find this date” and “give me the window between these dates” without copying the data.",
        },
        {
          t: "p",
          text: "Duplicates need a policy, not an afterthought. Two studies can share a date, and a real index usually keys on `(date, accession)` or stores a list per node. The demo takes the simplest defensible rule — a later study for the same date replaces the earlier one — but the point is that you must decide and write it down.",
        },
        {
          t: "note",
          kind: "warn",
          title: "Sorted input is the enemy",
          text: "Insert eight dates that arrive in ascending order and every node becomes a right child. The height is 8, the “tree” is a linked list, and every lookup is a linear scan with extra pointer chasing. The program prints exactly that. Lesson 2 is the repair.",
        },
        {
          t: "p",
          text: "The trade-off in one sentence: a BST buys ordered operations and range queries at the cost of a shape you do not control — which is why production indexes use a balanced variant.",
        },
      ],
      code: {
        filename: "bst_studies.py",
        caption:
          "Watch the last two lines: six mixed dates give a height of 4, then eight sorted dates give a height of 8.",
        source: String.raw`"""Binary search tree of a patient's prior studies, keyed by study date.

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
`,
      },
      quiz: [
        {
          q: "A patient's studies are keyed by date. Which operation does the BST make cheap that a plain list does not?",
          options: [
            "Looking up one exact date",
            "Returning every study between two dates without scanning all of them",
            "Storing the protocol text",
            "Counting how many studies exist",
          ],
          answer: 1,
          why: "An exact lookup is O(log n) in a balanced tree but a dict is O(1), so the tree's real advantage is ordered range access with subtree pruning. Counting and storing text are not tree-specific.",
        },
        {
          q: "What does an in-order traversal of a BST print?",
          options: [
            "Keys in insertion order",
            "Keys in ascending order",
            "The root, then the leaves",
            "Keys in descending order",
          ],
          answer: 1,
          why: "Left subtree, node, right subtree visits every smaller key before the node and every larger key after it, so the output is sorted ascending. Descending would be right-node-left.",
        },
        {
          q: "Inserting 1,000 dates that arrive already in ascending order produces what height?",
          options: ["About 10", "About 500", "1,000", "It depends on the hash function"],
          answer: 2,
          why: "Each new key is larger than every existing key, so it becomes the right child of the previous node: a chain of 1,000 nodes. That is why the next lesson adds rebalancing.",
        },
      ],
      exercise: {
        title: "Measure the damage, then fix the build",
        prompt:
          "Add `height` and `count_between` to the skeleton, then compare a tree built from sorted dates with one built from the middle out. The second is the trick behind every balanced tree you will meet: keep the two sides the same size.",
        tasks: [
          "Implement `height(node)` as 0 for `None`, otherwise one plus the taller child.",
          "Implement `count_between(node, lo, hi)` with the three pruning rules: skip left when the date is below `lo`, skip right when it is above `hi`, otherwise count one and recurse both ways.",
          "Build the same eight dates in sorted order and in balanced order, and print both heights.",
        ],
        starter: String.raw`"""Finish height() and count_between(), then print the damage."""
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
`,
        solution: String.raw`"""Exercise solution: measure the height of a BST fed sorted dates."""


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
`,
        expected:
          "Sorted inserts -> height 8\nBalanced inserts -> height 4\nStudies in Q1 2024: 8",
      },
      takeaways: [
        "One invariant — left smaller, right larger — produces search, the sorted walk and the range query.",
        "Cost is the height, not the node count: a balanced tree is O(log n), a sorted insert is a linked list.",
        "In-order traversal is a free sort, but use an explicit stack if the tree can be deep.",
        "A range query is O(log n + k) because whole subtrees can be skipped, which is what a list can never do.",
      ],
    },
    {
      id: "m07-l2",
      title: "Balanced Trees: AVL Rotations",
      minutes: 45,
      summary:
        "Store the height in every node, detect the four imbalance cases, and repair them with constant-time pointer surgery.",
      body: [
        {
          t: "p",
          text: "You inherit a worklist index that inserts accession numbers as the scanner creates them, which means they arrive in ascending order. After 4,000 studies every lookup walks 4,000 nodes, and the console that felt instant at 200 studies now stalls while a tech is repositioning a patient. The structure is correct; its **shape** is the problem.",
        },
        {
          t: "p",
          text: "An AVL tree is a BST with one extra rule: for every node, the heights of its left and right subtrees differ by at most one. Store `height` on each node — one integer — and the rule becomes checkable in O(1) per node. That extra integer is the whole price of a logarithmic guarantee.",
        },
        {
          t: "p",
          text: "The difference `height(left) - height(right)` is the **balance factor**. It is −1, 0 or 1 in a healthy node. After an insert, only the nodes on the path back to the root can have changed height, so we walk that path and fix the first violation we meet.",
        },
        {
          t: "h",
          text: "Four shapes, four fixes",
        },
        {
          t: "table",
          head: ["Case", "Shape after insert", "Repair"],
          rows: [
            ["LL", "too tall on the left, and the new key went left again", "one right rotation at the node"],
            ["RR", "too tall on the right, and the new key went right again", "one left rotation at the node"],
            ["LR", "too tall on the left, but the new key went into the right child", "rotate the left child left, then the node right"],
            ["RL", "too tall on the right, but the new key went into the left child", "rotate the right child right, then the node left"],
          ],
        },
        {
          t: "p",
          text: "A rotation is pointer surgery, not a rebuild. In a right rotation, the left child rises, the old root becomes its right child, and the middle subtree changes parents. Three assignments and two height refreshes. The in-order sequence is unchanged, which is why the BST invariant survives.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Why hospitals pay for worst cases",
          text: "A console that answers in 40 ms for 99% of studies and 4 seconds for the rest is unusable during a contrast injection. Clinical software is judged on its worst shift, not its average one, so a guaranteed O(log n) is worth two extra pointer writes per insert.",
        },
        {
          t: "p",
          text: "Insert is recursive: descend like a normal BST, then on the way back up refresh the height, compute the balance factor and return the possibly-rotated subtree root. The recursion depth is the height, so it stays logarithmic — the one place where recursion is safe here.",
        },
        {
          t: "p",
          text: "Deletion is the same idea with one extra headache: removing a node with two children means promoting its in-order successor, which can change heights on the way back. Both operations stay O(log n). Red-black trees make the same guarantee with fewer rotations and looser balance; databases go further and use B-trees, where one node is a whole disk page and a lookup touches three pages instead of thirty.",
        },
        {
          t: "p",
          text: "A cheap way to trust your own implementation is to assert two things after every insert: the in-order walk is still strictly sorted, and every node's stored height equals one plus the taller child. The first catches a broken rotation, the second catches a forgotten `refresh`. Both are O(n) checks you can run in a test at 4,000 keys and delete afterwards.",
        },
        {
          t: "p",
          text: "It is also worth knowing when not to reach for a tree. If the index is built once and only read afterwards, a sorted list and `bisect` is simpler, smaller and faster: no pointers, no heights, perfect cache behaviour. AVL earns its complexity when inserts and lookups are interleaved, which is exactly the case for a live worklist.",
        },
        {
          t: "p",
          text: "The trade-off in one sentence: AVL buys a hard logarithmic bound with one integer per node and a handful of pointer moves, and it is the right trade whenever lookups must never spike.",
        },
      ],
      code: {
        filename: "avl.py",
        caption:
          "Eight ascending inserts, the exact input that made the plain BST a chain: the height stays at 4.",
        source: String.raw`"""AVL tree: a binary search tree that repairs its own height.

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
`,
      },
      quiz: [
        {
          q: "What does the balance factor of a node measure?",
          options: [
            "The number of children it has",
            "Height of the left subtree minus height of the right subtree",
            "The key minus the parent's key",
            "How many rotations it has had",
          ],
          answer: 1,
          why: "The AVL rule is about subtree heights, so the factor is left height minus right height. It must stay in −1..1. Counting children says nothing about depth.",
        },
        {
          q: "Insert 10, 20, 30 in that order. Which repair applies at the root?",
          options: [
            "Right-right: one left rotation",
            "Left-left: one right rotation",
            "Right-left: rotate the child right, then the node left",
            "No repair; the tree is already valid",
          ],
          answer: 0,
          why: "After 30 the root 10 has balance −2 and the new key went right twice, which is the RR shape. One left rotation makes 20 the root with 10 and 30 as children.",
        },
        {
          q: "Why does the AVL insert recurse rather than loop?",
          options: [
            "Recursion is always faster in Python",
            "Heights and rotations must be applied on the way back up",
            "A loop cannot compare integers",
            "It avoids using extra memory",
          ],
          answer: 1,
          why: "The fix happens after the child subtree has changed, so the parent needs the returned new root. Recursion gives that bottom-up order naturally; the depth is the tree height, which stays logarithmic.",
        },
      ],
      exercise: {
        title: "Delete without breaking the invariant",
        prompt:
          "Deletion is where most AVL implementations die. Add `delete` and handle the three cases: no child, one child, two children. Then rebalance on the way back up — the same four rotations, but chosen from the child's balance factor rather than from the inserted key.",
        tasks: [
          "Handle the leaf case by returning `None`, and the one-child case by returning the surviving child.",
          "For two children, copy the smallest key from the right subtree into the node, then delete that key from the right subtree.",
          "Refresh and rebalance on the way back up, then confirm the invariant still holds and the in-order walk is still sorted.",
        ],
        starter: String.raw`"""Add delete() and keep the height logarithmic."""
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
`,
        solution: String.raw`"""Exercise solution: AVL delete for a leaf and a one-child node."""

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
`,
        expected:
          "After deleting leaf 10: [20, 25, 30, 35, 40, 50, 60, 70]\nAfter deleting 60: [20, 25, 30, 35, 40, 50, 70]\nStill AVL: True height: 4",
      },
      takeaways: [
        "An AVL tree is a BST plus a per-node height and a rule that left and right differ by at most one.",
        "Four imbalance shapes, four rotation recipes; a rotation is O(1) pointer surgery that preserves the in-order sequence.",
        "Rebalancing happens on the way back up the recursion, so the fix is bottom-up.",
        "AVL trades one integer per node and a few writes per insert for a hard O(log n) lookup — worth it when spikes are unacceptable.",
      ],
    },
    {
      id: "m07-l3",
      title: "Heaps and Priority Queues: The Trauma List",
      minutes: 40,
      summary:
        "A complete tree in a flat array, sift-up and sift-down, and the three jobs a heap does better than sorting: next-out, top-k and merge.",
      body: [
        {
          t: "p",
          text: "Saturday night. Four cases are waiting for MR: a suspected cord compression, two routine brains, and a post-op check that the surgeon wants “whenever”. A queue would take them in arrival order, which is clinically wrong. A sorted list would put the most urgent first but cost O(n) to insert and O(n) to re-sort after every arrival. What you want is a structure where **finding the most urgent is O(1)** and **adding or removing one is O(log n)**.",
        },
        {
          t: "p",
          text: "A binary heap is a complete binary tree — every level full except possibly the last, filled left to right — with one rule: every parent is smaller than both children (a min-heap) or larger (a max-heap). Notice what is missing: there is no ordering between siblings. A heap is not sorted and does not pretend to be. It only promises that the root is the extreme value.",
        },
        {
          t: "p",
          text: "Because the tree is complete, it can live in a flat Python list with no pointers at all. The root is index 0. For a node at index `i`, its children are `2i+1` and `2i+2`, and its parent is `(i-1)//2`. That arithmetic is the entire memory layout, and it is why heaps are cache-friendly.",
        },
        {
          t: "table",
          head: ["Operation", "Cost", "Why"],
          rows: [
            ["peek (most urgent)", "O(1)", "it is always index 0"],
            ["push", "O(log n)", "sift up one path to the root"],
            ["pop", "O(log n)", "move last to root, sift down"],
            ["build from n items", "O(n)", "sift down from the middle backwards"],
            ["search for an arbitrary item", "O(n)", "a heap is not a search structure"],
          ],
        },
        {
          t: "h",
          text: "Sift up and sift down",
        },
        {
          t: "p",
          text: "`push` appends the item at the end — keeping the tree complete — then swaps it upward while it is smaller than its parent. At most one swap per level, so O(log n). `pop` saves the root, moves the last item to the root, then swaps it downward with its smaller child until both children are larger. Also O(log n).",
        },
        {
          t: "note",
          kind: "mri",
          title: "Ties need a rule",
          text: "Two “urgent” cases are not interchangeable. Real worklists break ties by arrival time, and in Python you get that for free by pushing `(urgency, arrival_number, accession)` tuples: tuples compare left to right, so urgency wins and arrival decides the tie. No custom comparator, no extra class.",
        },
        {
          t: "h",
          text: "Three jobs a heap does better than a sort",
        },
        {
          t: "ol",
          items: [
            "**Next-out scheduling.** You never need the full order, only the minimum at each step. Sorting 5,000 arrivals costs O(n log n) up front; a heap costs O(log n) per case actually scanned.",
            "**Top-k.** To find the three busiest protocols out of 400, keep a min-heap of size 3. Every candidate larger than the root replaces it: O(n log k) time and O(k) memory, instead of sorting everything.",
            "**Merging k sorted series.** `heapq.merge` keeps one cursor per series in a heap of size k, so the next smallest of all of them is always O(log k) away.",
          ],
        },
        {
          t: "p",
          text: "Building a heap from an existing list is cheaper than pushing n items one at a time: start at the last parent and sift down every node, and the total work is O(n), not O(n log n). The intuition is that most nodes are near the bottom and sink at most one level. Python's `heapq.heapify` does exactly this, which is why loading 5,000 arrivals is not the expensive part of the night.",
        },
        {
          t: "p",
          text: "Python ships `heapq`, which is a min-heap over a plain list with C-speed sift loops. Use it in production; build one by hand once so the indices stop being magic. For a max-heap, negate the numbers or push `(-priority, item)`.",
        },
        {
          t: "note",
          kind: "warn",
          title: "Do not iterate a heap expecting order",
          text: "`for item in heap` walks the underlying list, which is heap-ordered, not sorted. If you need every item in order, pop them all (O(n log n)) or call `sorted(heap)`. Confusing the two is a classic interview bug.",
        },
        {
          t: "p",
          text: "The trade-off in one sentence: a heap gives you the extreme element in constant time and cheap updates, but it gives up global order — use it when “who is next” matters more than “show me everything sorted”.",
        },
      ],
      code: {
        filename: "triage_heap.py",
        caption:
          "The two urgency-1 cases leave in arrival order, then the rest by urgency — the tie-break is just tuple comparison.",
        source: String.raw`"""A hand-built binary min-heap driving the trauma worklist.

Lower urgency number means more urgent. Ties break by arrival order, which
is exactly what pushing (urgency, arrival, name) tuples gives you: Python
compares tuples left to right, so the heap never needs a custom comparator.
"""

from __future__ import annotations

import heapq


class MinHeap:
    """Array-backed binary heap. Children of i live at 2i+1 and 2i+2."""

    def __init__(self) -> None:
        self.data: list[tuple[int, int, str]] = []

    def __len__(self) -> int:
        return len(self.data)

    def peek(self) -> tuple[int, int, str]:
        return self.data[0]

    def push(self, item: tuple[int, int, str]) -> None:
        self.data.append(item)
        self._sift_up(len(self.data) - 1)

    def pop(self) -> tuple[int, int, str]:
        root = self.data[0]
        last = self.data.pop()
        if self.data:                 # one survivor must be pushed down
            self.data[0] = last
            self._sift_down(0)
        return root

    def _sift_up(self, i: int) -> None:
        while i > 0:
            parent = (i - 1) // 2
            if self.data[parent] <= self.data[i]:
                break
            self.data[parent], self.data[i] = self.data[i], self.data[parent]
            i = parent

    def _sift_down(self, i: int) -> None:
        n = len(self.data)
        while True:
            smallest = i
            left, right = 2 * i + 1, 2 * i + 2
            if left < n and self.data[left] < self.data[smallest]:
                smallest = left
            if right < n and self.data[right] < self.data[smallest]:
                smallest = right
            if smallest == i:
                return
            self.data[i], self.data[smallest] = self.data[smallest], self.data[i]
            i = smallest


def top_k(counts: dict[str, int], k: int) -> list[tuple[int, str]]:
    """K largest counts using a heap of size k: O(n log k), not O(n log n)."""
    heap: list[tuple[int, str]] = []
    for name, n in counts.items():
        if len(heap) < k:
            heapq.heappush(heap, (n, name))
        elif n > heap[0][0]:
            heapq.heapreplace(heap, (n, name))
    return sorted(heap, reverse=True)


def main() -> None:
    arrivals = [
        ("MR-2201", 3),
        ("MR-2202", 1),
        ("MR-2203", 4),
        ("MR-2204", 1),
        ("MR-2205", 2),
    ]

    queue = MinHeap()
    for arrived, (name, urgency) in enumerate(arrivals):
        queue.push((urgency, arrived, name))

    print("Triage order:")
    while len(queue):
        urgency, arrived, name = queue.pop()
        print(f"  urgency {urgency}  arrived {arrived}  {name}")

    counts = {
        "MR BRAIN WO": 41,
        "MR LSPINE": 17,
        "MR ABDOMEN": 23,
        "MR SHOULDER": 9,
        "MR KNEE": 31,
    }
    print("\nTop 3 protocols:", top_k(counts, 3))

    a, b, c = [1, 4, 9], [2, 3, 10], [0, 7]
    print("Merged series:", list(heapq.merge(a, b, c)))


if __name__ == "__main__":
    main()
`,
      },
      quiz: [
        {
          q: "Where does the smallest element of a min-heap live?",
          options: ["In the last array slot", "At index 0", "In a leaf chosen at random", "Anywhere; you must search for it"],
          answer: 1,
          why: "The heap property is parent <= children, so the root is the global minimum and it is stored at index 0. That is why peek is O(1) and searching for any other value is O(n).",
        },
        {
          q: "You need the three busiest protocols out of 400 counts. What is the cheapest approach?",
          options: [
            "Sort all 400 counts and take the first three",
            "Keep a min-heap of size 3 and replace the root when a bigger count appears",
            "Keep a max-heap of all 400 counts",
            "Scan the dictionary three times",
          ],
          answer: 1,
          why: "A size-3 heap gives O(n log 3) time and O(3) memory. Sorting is O(n log n); a max-heap of everything also stores and orders far more than needed.",
        },
        {
          q: "Why is a heap stored in a flat list rather than with left/right pointers?",
          options: [
            "Python lists are the only container heaps allow",
            "Because the tree is complete, indices give the parent and children arithmetically",
            "Pointers are slower to type",
            "To keep the heap sorted",
          ],
          answer: 1,
          why: "A complete tree has no gaps, so position implies structure: children of i are 2i+1 and 2i+2. No pointers, better cache behaviour, and the heap is never sorted.",
        },
      ],
      exercise: {
        title: "Top-k without sorting everything",
        prompt:
          "The quality team wants the three busiest protocols from a year of counts. Implement `top_k` with a min-heap that never holds more than k items, then explain why its memory does not grow with the number of protocols.",
        tasks: [
          "Push the first k counts into a heap of `(count, name)` tuples.",
          "For every later protocol, compare against the heap root and replace it only when it is larger.",
          "Return the heap sorted descending and print the top three.",
        ],
        starter: String.raw`"""Implement top_k with a heap of size k."""
import heapq


def top_k(counts: dict[str, int], k: int) -> list[tuple[int, str]]:
    heap: list[tuple[int, str]] = []
    for name, n in counts.items():
        # TODO: push while the heap has room, otherwise replace the smallest.
        pass
    return sorted(heap, reverse=True)


if __name__ == "__main__":
    counts = {"MR BRAIN WO": 41, "MR LSPINE": 17, "MR ABDOMEN": 23, "MR KNEE": 31}
    for count, name in top_k(counts, 2):
        print(count, name)
`,
        solution: String.raw`"""Exercise solution: top-k protocols with a size-k min-heap."""

import heapq


def top_k(counts: dict[str, int], k: int) -> list[tuple[int, str]]:
    heap: list[tuple[int, str]] = []
    for name, n in counts.items():
        if len(heap) < k:
            heapq.heappush(heap, (n, name))
        elif n > heap[0][0]:
            heapq.heapreplace(heap, (n, name))
    return sorted(heap, reverse=True)


def main() -> None:
    counts = {
        "MR BRAIN WO": 41,
        "MR LSPINE": 17,
        "MR ABDOMEN": 23,
        "MR SHOULDER": 9,
        "MR KNEE": 31,
        "MR PELVIS": 12,
    }
    for count, name in top_k(counts, 3):
        print(f"{count:>3}  {name}")


if __name__ == "__main__":
    main()
`,
        expected: " 41  MR BRAIN WO\n 31  MR KNEE\n 23  MR ABDOMEN",
      },
      takeaways: [
        "A heap promises only that the root is extreme; it is not sorted and cannot search arbitrary items.",
        "Array indices replace pointers because a complete tree has no gaps: children of i are 2i+1 and 2i+2.",
        "Push and pop are O(log n) along one path; building from n items by sifting down is O(n).",
        "Top-k with a size-k heap and merging k sorted series are the two places heaps beat sorting outright.",
      ],
    },
  ],
  lab: {
    title: "Build the scanner triage queue",
    brief:
      "Turn a five-case arrival list into a scanner order that respects urgency and arrival time, then extend it with a top-k report. This is the same shape as the queue you built in module 4, with a priority rule bolted on.",
    steps: [
      {
        title: "Run the starter",
        text: "It pushes `(urgency, arrival, name)` tuples into `heapq` and prints the order. Confirm that the two urgency-1 cases come out in arrival order, not alphabetical order.",
      },
      {
        title: "Break the tie-break",
        text: "Remove the arrival number from the tuple and run it again. Python will compare names next, which is clinically meaningless — that is what a missing tie-break looks like.",
      },
      {
        title: "Swap in your own heap",
        text: "Replace `heapq` with the `MinHeap` class from the lesson and confirm the output is identical. Then add a `top_k` call for the three most urgent cases and print both reports.",
      },
    ],
    code: {
      filename: "lab_triage.py",
      caption: "The starter already works; your job is to prove you understand why the tuple order matters.",
      source: String.raw`"""Lab: order the trauma list and measure what a heap buys you."""
import heapq

CASES = [("MR-301", 3), ("MR-302", 1), ("MR-303", 4), ("MR-304", 1), ("MR-305", 2)]


def triage(cases):
    """Return (urgency, arrival, name) in the order the scanner should call them."""
    heap = []
    for arrived, (name, urgency) in enumerate(cases):
        heapq.heappush(heap, (urgency, arrived, name))
    return [heapq.heappop(heap) for _ in range(len(heap))]


if __name__ == "__main__":
    for urgency, arrived, name in triage(CASES):
        print(f"urgency {urgency}  arrived {arrived}  {name}")
`,
    },
  },
};
