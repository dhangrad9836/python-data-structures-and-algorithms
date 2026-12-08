export default {
  id: "m04",
  number: 4,
  title: "Stacks, Queues & Linked Lists",
  tagline:
    "The three structures that decide what happens next: what you undo, who goes first, and what comes after this node.",
  hours: 6,
  theme:
    "A scanner runs on ordering. Undo must reverse, the worklist must be fair, and an urgent case must jump the line. Each of those is one of these three structures with a hospital label on it.",
  prereqs:
    "Module 2 (arrays) and Module 3 (hash tables). You should be comfortable with O(1) versus O(n) per operation.",
  objectives: [
    "Implement a stack from scratch and use one to validate nested DICOM sequences.",
    "Explain why `list.pop(0)` is O(n), use `collections.deque` correctly, and build a fixed-size ring buffer.",
    "Implement a singly linked list with prepend, traversal, in-place reversal and a sorted merge.",
    "Choose between a list, a deque and a linked list for a real workflow, and defend the choice with costs.",
  ],
  lessons: [
    {
      id: "m04-l1",
      title: "Stacks: Undo, Nesting and DICOM Sequences",
      minutes: 30,
      summary:
        "LIFO, the call stack, and the bracket-matching algorithm every parser is built on.",
      body: [
        {
          t: "p",
          text: "You window and level a study, scroll four slices, drop a measurement, then realise it was the wrong level. Three presses of Ctrl+Z must undo the measurement, then the scroll, then the window — exactly the reverse order of what you did. A structure that returns the most recent thing first is a **stack**, and it is the only correct choice for undo.",
        },
        {
          t: "p",
          text: "The operations are `push` (add to the top), `pop` (remove and return the top) and `peek` (look without removing). A Python list already is a stack: `append` and `pop` both work at the end, so both are O(1) amortised. Using index 0 as the top would make every push shift the whole list, which is the O(n) mistake this module keeps warning about.",
        },
        { t: "h", text: "The call stack is the same structure" },
        {
          t: "p",
          text: "Every recursive call pushes a frame holding its arguments, its local variables and the return address; returning pops it. That is why a recursion error is literally a stack overflow: Python stops at around a thousand frames by default (`sys.getrecursionlimit()`), which is plenty for a tree of 200 nodes and nowhere near enough for a directory tree of deep nested sequences. The fix is not a bigger limit; it is an explicit stack you push onto in a `while` loop.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Sequences nest, so parsing needs a stack",
          text: "A DICOM dataset can hold sequences, which hold items, which hold more sequences. Printed as text, that nesting appears as brackets or parentheses. A parser that only counts openers and closers is wrong the moment the nesting is mismatched; it has to remember *which* opener it is still inside.",
        },
        {
          t: "p",
          text: "The validator below walks the text once. On an opener it pushes; on a closer it pops and compares. Three things must hold at the end: no closer ever appears without a matching opener, every popped opener matches the closer's type, and the stack is empty. The middle condition is the one people forget — `([)]` has the right counts and the wrong nesting.",
        },
        {
          t: "note",
          kind: "warn",
          title: "Counting is not parsing",
          text: "`text.count('(') == text.count(')')` passes `)(`. It also passes `([)]`. Counting tells you nothing about order; a stack tells you everything about order. If you remember one thing from this lesson, make it that.",
        },
        {
          t: "code",
          filename: "stack_trace.py",
          caption: "Three undos, in reverse order — and the reason the order cannot be anything else.",
          code: String.raw`actions: list[str] = []
actions.append("window/level")   # push
actions.append("scroll")
actions.append("measure")
while actions:
    print("undo:", actions.pop())   # measure, scroll, window/level`,
        },
        {
          t: "p",
          text: "The full program implements a linked stack as well, because a stack made of nodes makes the O(1) guarantee explicit: no resizing, no shifting, just a pointer to a new top. Then it runs the validator over three printed datasets, one valid and two that fail for different reasons.",
        },
      ],
      code: {
        filename: "dicom_stack.py",
        caption:
          "`mismatched` has equal counts of openers and closers and still fails — that is the whole point.",
        source: String.raw`"""Stacks: a linked stack plus a bracket validator for printed datasets.

Run: python dicom_stack.py
"""

from __future__ import annotations


class Node:
    __slots__ = ("value", "below")

    def __init__(self, value: str) -> None:
        self.value = value
        self.below: Node | None = None


class LinkedStack:
    """LIFO with worst-case O(1) push and pop."""

    def __init__(self) -> None:
        self._top: Node | None = None
        self._size = 0

    def push(self, value: str) -> None:
        node = Node(value)
        node.below = self._top
        self._top = node
        self._size += 1

    def pop(self) -> str:
        if self._top is None:
            raise IndexError("pop from empty stack")
        node = self._top
        self._top = node.below
        self._size -= 1
        return node.value

    def peek(self) -> str:
        if self._top is None:
            raise IndexError("peek from empty stack")
        return self._top.value

    def __len__(self) -> int:
        return self._size


CLOSERS = {")": "(", "]": "[", "}": "{"}


def is_balanced(text: str) -> bool:
    """True if every closer matches the most recent unmatched opener."""
    stack: list[str] = []
    for char in text:
        if char in "([{":
            stack.append(char)
        elif char in CLOSERS:
            if not stack or stack.pop() != CLOSERS[char]:
                return False
    return not stack


def main() -> None:
    undo = LinkedStack()
    for action in ["window/level", "scroll", "measure"]:
        undo.push(action)
    print("stack size:", len(undo))
    print("next undo:", undo.peek())
    print("undo order:", [undo.pop() for _ in range(3)])

    samples = {
        "nested sequence": "(0008,1115) SQ [ (0008,1155) UI 1.2.3 ]",
        "unclosed": "(0008,1115) SQ [ (0008,1155) UI 1.2.3",
        "mismatched": "(0008,1115) SQ [ (0008,1155) )",
    }
    for label, text in samples.items():
        print(f"{label:17} balanced={is_balanced(text)}")


if __name__ == "__main__":
    main()`,
      },
      quiz: [
        {
          q: "Why is a stack the right structure for undo in an image viewer?",
          options: [
            "Because the most recent action is the first one that must be undone",
            "Because undo needs random access to any previous action",
            "Because a stack stores actions in sorted order",
            "Because it uses less memory than a queue",
          ],
          answer: 0,
          why: "Undo reverses time: the last thing done is the first thing removed. That is LIFO, which is exactly what a stack gives. Random access and sorted order are not properties of a stack.",
        },
        {
          q: "Which check correctly rejects the string `([)]`?",
          options: [
            "Counting openers and closers to see whether they are equal",
            "A stack that compares each closer with the most recent unmatched opener",
            "Reversing the string and comparing it with the original",
            "Checking that the string contains at least one pair",
          ],
          answer: 1,
          why: "`([)]` has two openers and two closers, so counting passes it. The stack pops `[` when it meets `)`, sees a mismatch and fails immediately. Nesting is an ordering property, so it needs a structure that remembers order.",
        },
        {
          q: "A recursive parser hits `RecursionError` on a deeply nested dataset. What is the correct fix?",
          options: [
            "Set `sys.setrecursionlimit` to a very large number",
            "Convert the recursion to a loop with an explicit stack",
            "Add a `try/except` around the recursive call",
            "Increase the size of the Python list used for results",
          ],
          answer: 1,
          why: "The C stack is a real, finite resource; raising the Python limit just moves the crash. An explicit stack on the heap grows until memory runs out and makes the nesting depth visible in your own code. Catching the error only hides the unfinished parse.",
        },
      ],
      exercise: {
        title: "Undo and redo with two stacks",
        prompt:
          "A viewer needs redo: after undoing an action, the next redo should reapply it. Implement `UndoRedo` with `do(action)`, `undo()` returning the action undone (or None), and `redo()` returning the action reapplied (or None). A new action clears the redo stack, exactly as every editor behaves.",
        tasks: [
          "Keep two stacks: done and undone.",
          "On `do`, push to done and clear undone.",
          "On `undo`, pop from done, push to undone, return it; on `redo`, the reverse.",
        ],
        starter: String.raw`"""Two stacks, one history."""

from __future__ import annotations


class UndoRedo:
    def __init__(self) -> None:
        self.done: list[str] = []
        self.undone: list[str] = []

    def do(self, action: str) -> None:
        raise NotImplementedError

    def undo(self) -> str | None:
        raise NotImplementedError

    def redo(self) -> str | None:
        raise NotImplementedError


def main() -> None:
    history = UndoRedo()
    history.do("window/level")
    history.do("measure")
    print(history.undo())
    print(history.redo())
    print(history.undo(), history.undo())


if __name__ == "__main__":
    main()`,
        solution: String.raw`"""Undo/redo with two stacks, the way an editor actually does it."""

from __future__ import annotations


class UndoRedo:
    def __init__(self) -> None:
        self.done: list[str] = []
        self.undone: list[str] = []

    def do(self, action: str) -> None:
        self.done.append(action)
        # A new action makes the old redo branch unreachable.
        self.undone.clear()

    def undo(self) -> str | None:
        if not self.done:
            return None
        action = self.done.pop()
        self.undone.append(action)
        return action

    def redo(self) -> str | None:
        if not self.undone:
            return None
        action = self.undone.pop()
        self.done.append(action)
        return action


def main() -> None:
    history = UndoRedo()
    history.do("window/level")
    history.do("measure")
    print("undo:", history.undo())
    print("redo:", history.redo())
    print("undo twice:", history.undo(), history.undo())
    print("redo now:", history.redo())


if __name__ == "__main__":
    main()`,
        expected: "undo: measure\nredo: measure\nundo twice: measure window/level\nredo now: window/level",
      },
      takeaways: [
        "A stack is LIFO; undo, nested parsing and the call stack are the same structure in different clothes.",
        "Python lists make fine stacks because append and pop work at the end, where both are O(1) amortised.",
        "Nesting needs a stack because it is an ordering property; counting brackets cannot detect `([)]`.",
        "Deep recursion is a stack-depth problem, so replace it with an explicit loop rather than raising the limit.",
      ],
    },
    {
      id: "m04-l2",
      title: "Queues and the Worklist",
      minutes: 30,
      summary:
        "FIFO, why `pop(0)` is a trap, and the ring buffer behind every live monitor stream.",
      body: [
        {
          t: "p",
          text: "At 08:00 the worklist has nine cases and one scanner is free. Fairness means first in, first out: the patient who arrived first is scanned first. A **queue** gives exactly that, with `enqueue` at the back and `dequeue` at the front, and it is the structure behind printer jobs, message buffers, BFS and every waiting room you have ever worked in.",
        },
        {
          t: "p",
          text: "The naive Python queue is a list with `pop(0)`. It is also the classic performance bug: removing the first element shifts all n−1 remaining elements one slot left, so every dequeue is O(n) and a day of 400 cases costs 80,000 shifts. `collections.deque` is a doubly linked list of fixed-size blocks, so `append` and `popleft` are both O(1) — the same interface, none of the shifting.",
        },
        {
          t: "table",
          head: ["Operation", "list", "deque"],
          rows: [
            ["add to back", "O(1) amortised", "O(1)"],
            ["remove from front", "O(n)", "O(1)"],
            ["index the middle", "O(1)", "O(n)"],
            ["memory per item", "compact", "higher (block links)"],
          ],
        },
        { t: "h", text: "A ring buffer for a live stream" },
        {
          t: "p",
          text: "A monitor emits one sample per second and the viewer only ever shows the last sixty. Keeping every sample in a list grows without bound; the oldest data is useless and expensive to delete from the front. A **ring buffer** fixes the capacity in advance: an array of sixty slots, a write index that wraps with `% 60`, and a count of how many slots are live. Pushing a sixty-first sample overwrites the oldest one, and the count of overwrites is a useful diagnostic in itself.",
        },
        {
          t: "note",
          kind: "mri",
          title: "Why the overwrite count matters",
          text: "If the consumer of a monitor stream falls behind the producer, a ring buffer silently drops the oldest samples. Recording how many were overwritten turns a silent correctness bug into a number you can alarm on. Real acquisition systems expose exactly this counter.",
        },
        {
          t: "p",
          text: "Queues are also the engine of breadth-first search, which you will meet properly in module 8: visit a node, enqueue its unvisited neighbours, repeat. The order guarantees you reach everything at distance 1 before anything at distance 2, which is why BFS finds the shortest path in an unweighted graph. A stack in the same loop produces depth-first search instead — one line of difference, completely different traversal.",
        },
        {
          t: "p",
          text: "The program builds a FIFO worklist and a five-slot ring buffer, pushes seven samples and prints the last five. Then change the buffer to a list and watch the same logic become O(n) per dequeue — the interface hides the cost, and that is exactly why you have to know what is underneath.",
        },
      ],
      code: {
        filename: "worklist_queue.py",
        caption:
          "Seven pushes into five slots: two overwrites, and the window still reads oldest to newest.",
        source: String.raw`"""A FIFO worklist and a ring buffer for a monitor sample stream.

Run: python worklist_queue.py
"""

from __future__ import annotations

from collections import deque


class Worklist:
    """First in, first out. Both ends are O(1)."""

    def __init__(self) -> None:
        self._queue: deque[str] = deque()

    def add(self, case: str) -> None:
        self._queue.append(case)

    def next_case(self) -> str:
        if not self._queue:
            raise IndexError("worklist is empty")
        return self._queue.popleft()

    def __len__(self) -> int:
        return len(self._queue)

    def snapshot(self) -> list[str]:
        return list(self._queue)


class RingBuffer:
    """Fixed-capacity window over the most recent samples."""

    def __init__(self, capacity: int) -> None:
        if capacity <= 0:
            raise ValueError("capacity must be positive")
        self._samples = [0] * capacity
        self._next = 0
        self._count = 0
        self.overwrites = 0

    def push(self, sample: int) -> None:
        if self._count == len(self._samples):
            self.overwrites += 1
        self._samples[self._next] = sample
        self._next = (self._next + 1) % len(self._samples)
        self._count = min(self._count + 1, len(self._samples))

    def values(self) -> list[int]:
        start = (self._next - self._count) % len(self._samples)
        return [self._samples[(start + i) % len(self._samples)] for i in range(self._count)]


def main() -> None:
    worklist = Worklist()
    for case in ["MR Brain w/o", "CT Chest", "MR Lumbar"]:
        worklist.add(case)

    print("waiting:", worklist.snapshot())
    print("next:", worklist.next_case())
    print("waiting:", worklist.snapshot(), "length:", len(worklist))

    buffer = RingBuffer(5)
    for second in range(7):
        buffer.push(second * 10)
    print("last 5 samples:", buffer.values())
    print("overwrites:", buffer.overwrites)


if __name__ == "__main__":
    main()`,
      },
      quiz: [
        {
          q: "Why is `list.pop(0)` a poor dequeue?",
          options: [
            "It raises IndexError on an empty list",
            "It shifts every remaining element left, so it is O(n)",
            "It reverses the order of the remaining elements",
            "It only works on lists of strings",
          ],
          answer: 1,
          why: "Removing index 0 leaves a hole at the front, so Python moves n−1 elements down by one. `deque.popleft()` unlinks a block instead and is O(1).",
        },
        {
          q: "A ring buffer with capacity 60 receives its 61st sample. What happens?",
          options: [
            "It grows to 61 slots",
            "It raises an OverflowError",
            "It overwrites the oldest sample and advances the write index",
            "It discards the newest sample",
          ],
          answer: 2,
          why: "That is the definition of a ring buffer: fixed memory, wrap-around index, oldest data replaced. Growing would defeat the purpose; dropping the newest would make the live view stale.",
        },
        {
          q: "You replace the queue in BFS with a stack. What traversal do you get?",
          options: [
            "Breadth-first search, but faster",
            "Depth-first search",
            "Dijkstra's algorithm",
            "A topological sort",
          ],
          answer: 1,
          why: "A stack returns the most recently discovered node, so the search plunges down one branch before backtracking: DFS. The graph is the same; the container decides the order.",
        },
      ],
      exercise: {
        title: "Urgent cases, and the cost of cutting the line",
        prompt:
          "Some cases cannot wait for the back of the queue. Add `add_urgent(case)` that inserts immediately after any cases already marked urgent, but ahead of routine ones. Use a list so you can measure the cost: count how many elements must move for each insertion and print the total for a hundred routine cases followed by one urgent case.",
        tasks: [
          "Implement `add_urgent` with a list, inserting at the boundary between urgent and routine cases.",
          "Count element moves explicitly (do not time it) and print the total.",
          "Explain in a comment when this O(n) insertion is acceptable and when you would reach for a heap.",
        ],
        starter: String.raw`"""Urgent insertion into a FIFO worklist, with an explicit move count."""

from __future__ import annotations


class Worklist:
    def __init__(self) -> None:
        self._cases: list[tuple[bool, str]] = []   # (urgent, label)
        self.moves = 0

    def add(self, case: str) -> None:
        self._cases.append((False, case))

    def add_urgent(self, case: str) -> None:
        # TODO: find the insertion point and insert, counting the moves
        raise NotImplementedError

    def snapshot(self) -> list[str]:
        return [label for _, label in self._cases]


def main() -> None:
    worklist = Worklist()
    for n in range(100):
        worklist.add(f"routine-{n:03d}")
    worklist.add_urgent("trauma-001")
    print(worklist.snapshot()[:3])
    print("moves:", worklist.moves)


if __name__ == "__main__":
    main()`,
        solution: String.raw`"""Urgent insertion, with the shifting cost made visible."""

from __future__ import annotations


class Worklist:
    def __init__(self) -> None:
        self._cases: list[tuple[bool, str]] = []   # (urgent, label)
        self.moves = 0

    def add(self, case: str) -> None:
        self._cases.append((False, case))

    def add_urgent(self, case: str) -> None:
        # Walk to the first routine case. Everything after this index has to
        # shift right, which is the O(n) cost a list insert hides from you.
        index = 0
        while index < len(self._cases) and self._cases[index][0]:
            index += 1
        self.moves += len(self._cases) - index
        self._cases.insert(index, (True, case))

    def snapshot(self) -> list[str]:
        return [label for _, label in self._cases]


def main() -> None:
    worklist = Worklist()
    for n in range(100):
        worklist.add(f"routine-{n:03d}")
    worklist.add_urgent("trauma-001")
    print(worklist.snapshot()[:3])
    print("moves:", worklist.moves)

    # A heap would make each insert O(log n) but break strict FIFO among
    # equal priorities. Use it when urgency is a score, not a flag, and
    # when the queue is long enough for O(n) shifting to matter.
    for n in range(3):
        worklist.add_urgent(f"trauma-{n + 2:03d}")
    print("urgent first:", worklist.snapshot()[:5])
    print("total moves:", worklist.moves)


if __name__ == "__main__":
    main()`,
        expected:
          "['trauma-001', 'routine-000', 'routine-001']\nmoves: 100\nurgent first: ['trauma-001', 'trauma-002', 'trauma-003', 'trauma-004', 'routine-000']\ntotal moves: 400",
      },
      takeaways: [
        "FIFO is fairness; use `deque` so both ends are O(1) instead of shifting a list.",
        "A ring buffer bounds memory for a live stream and makes dropped samples countable.",
        "The container decides the traversal: queue → BFS, stack → DFS.",
        "Priority insertion into a list is O(n); a heap gives O(log n) but gives up strict FIFO among ties.",
      ],
    },
    {
      id: "m04-l3",
      title: "Linked Lists: When Pointers Beat Arrays",
      minutes: 35,
      summary:
        "Nodes, prepend, in-place reversal and a sorted merge — plus an honest answer about when to use one.",
      body: [
        {
          t: "p",
          text: "A linked list stores each value in a **node** that also holds a pointer to the next node. There is no contiguous block, no index arithmetic, and no shifting when you insert, because inserting means changing two pointers. The cost is that you cannot jump to element 500: you walk from the head, one `next` at a time.",
        },
        {
          t: "p",
          text: "That trade is exactly why `list.insert(0, x)` is O(n) while `prepend` on a linked list is O(1). A list must slide every element to make room at the front; a linked list allocates one node and points it at the old head. Use the table below as the honest comparison — in Python, the built-in list wins for almost everything because it is contiguous, cache-friendly and implemented in C.",
        },
        {
          t: "table",
          head: ["Operation", "list", "singly linked"],
          rows: [
            ["prepend", "O(n)", "O(1)"],
            ["append (no tail pointer)", "O(1) amortised", "O(n)"],
            ["index / random access", "O(1)", "O(n)"],
            ["search", "O(n)", "O(n)"],
            ["insert after a known node", "O(n)", "O(1)"],
            ["memory per element", "one pointer", "value + pointer + object header"],
          ],
        },
        { t: "h", text: "Reversal is three pointers" },
        {
          t: "p",
          text: "To reverse a list in place you walk it once, and at each node you must save `next` before overwriting it, point the node backwards, then step forward. Get the order wrong and you lose the rest of the list — which is why this exercise appears in interviews: it tests whether you can hold three references in your head and whether you check the empty and single-node cases.",
        },
        {
          t: "p",
          text: "Merging two sorted lists is the other classic. Take a dummy head, compare the two current nodes, splice the smaller one onto the result, advance that list. When one side runs out, attach the remainder in O(1) — the rest of the chain is already sorted. Total O(n + m) time and O(1) extra space, because you reuse the nodes instead of copying values.",
        },
        {
          t: "note",
          kind: "warn",
          title: "You will almost never ship a linked list in Python",
          text: "`list` and `deque` cover the practical cases, and `dict` covers the rest. Linked lists still matter because they are the implementation underneath `deque`, LRU caches, hash-table chains and free lists — and because interviewers use them to see whether you can manipulate pointers without leaking or losing nodes.",
        },
        {
          t: "p",
          text: "The program builds a worklist, prepends a case in O(1), reverses it in place, and merges two sorted chains. Read `reverse` slowly: `following = current.next` is the line that keeps the list alive. Then read `merge_sorted` and notice that it never allocates a node for the data — only the dummy sentinel.",
        },
      ],
      code: {
        filename: "linked_worklist.py",
        caption:
          "`reverse` touches each node once and allocates nothing; `merge_sorted` relinks existing nodes.",
        source: String.raw`"""A singly linked list, in-place reversal, and a sorted merge.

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
    main()`,
      },
      quiz: [
        {
          q: "What does prepending to a singly linked list cost?",
          options: [
            "O(1), because it only changes the new node's next pointer and the head",
            "O(n), because every node must shift",
            "O(log n), because the list is balanced",
            "O(n²), because the old head must be copied",
          ],
          answer: 0,
          why: "A new node points at the current head and the head pointer moves. Inserting at the front of a Python list, by contrast, shifts every element, which is O(n).",
        },
        {
          q: "In the in-place reversal loop, why must you save `current.next` before reassigning it?",
          options: [
            "Because Python requires a temporary variable for attribute writes",
            "Because overwriting it would lose the only reference to the rest of the list",
            "Because it makes the algorithm O(1) instead of O(n)",
            "Because the garbage collector needs a copy",
          ],
          answer: 1,
          why: "Once `current.next` points backwards, nothing in the list points forward any more; without the saved reference the remaining nodes are unreachable and get collected.",
        },
        {
          q: "Given Python's built-in containers, why study linked lists at all?",
          options: [
            "Because linked lists are always faster in Python",
            "Because Python has no other way to store sequences",
            "Because deque, hash-table chains, LRU caches and free lists are built from them, and pointer manipulation is a standard interview test",
            "Because lists cannot hold more than a million items",
          ],
          answer: 2,
          why: "You will rarely hand-roll one in application code, but the structures you rely on are made of them, and manipulating pointers correctly is exactly what those interview questions measure.",
        },
      ],
      exercise: {
        title: "Remove duplicates and detect a cycle",
        prompt:
          "Two linked-list jobs that show up in interviews constantly. Given a sorted linked list, remove duplicate values in one pass without allocating a new list. Then write `has_cycle(head)` using Floyd's slow/fast pointer method: if a fast pointer moving two steps at a time ever meets a slow one moving one step, the list loops.",
        tasks: [
          "Implement `remove_duplicates(head)` for a sorted list, returning the new head.",
          "Implement `has_cycle(head)` with two pointers and O(1) extra space.",
          "Build a small list with a deliberate loop to prove the detector works, and print the result.",
        ],
        starter: String.raw`"""Remove duplicates in a sorted list; detect a cycle with two pointers."""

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
    print(has_cycle(build(["A", "B"])))`,
        solution: String.raw`"""Duplicate removal in one pass, plus Floyd's cycle detector."""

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
    main()`,
        expected: "['A', 'B', 'C']\nFalse\nTrue",
      },
      takeaways: [
        "A node is a value plus a pointer; that buys O(1) prepend and splice and costs random access.",
        "In-place reversal needs three pointers and one saved reference, or you lose the rest of the list.",
        "Merging sorted chains relinks existing nodes in O(n + m) time and O(1) extra space.",
        "In Python, prefer list and deque; know linked lists because they are the machinery underneath and a common interview topic.",
      ],
    },
  ],
  lab: {
    title: "Simulate one hour of a worklist",
    brief:
      "Build a small event simulation: cases arrive, one scanner processes them, waits are recorded. This is the same loop hospitals use to reason about throughput before buying a second scanner.",
    steps: [
      {
        title: "Model the events",
        text: "Use integer minutes from 08:00. Arrivals are a list of (minute, protocol, duration). The scanner is free at minute 0.",
      },
      {
        title: "Use the right structures",
        text: "A deque for waiting cases, a list for completed records. Never call pop(0).",
      },
      {
        title: "Step the clock",
        text: "For each minute: enqueue arrivals, and if the scanner is idle and the queue is non-empty, start the next case. Record wait = start − arrival.",
      },
      {
        title: "Report",
        text: "Print average wait, longest wait and the finish minute. Change one arrival time and explain the change in average wait.",
      },
    ],
    code: {
      filename: "lab_worklist_starter.py",
      caption: "The skeleton runs; the printed average is wrong until you implement the start/completion logic.",
      source: String.raw`"""Lab: one hour of a single-scanner worklist."""

from __future__ import annotations

from collections import deque

# (arrival minute, protocol, duration in minutes)
ARRIVALS = [
    (0, "MR Brain w/o", 25),
    (5, "CT Chest", 15),
    (10, "MR Lumbar", 30),
    (12, "CT Head", 10),
    (30, "MR Knee", 20),
]


def simulate() -> None:
    waiting: deque[tuple[int, str, int]] = deque()
    completed: list[tuple[str, int, int]] = []   # protocol, start, wait
    scanner_free_at = 0
    pending = sorted(ARRIVALS)

    for minute in range(0, 61):
        while pending and pending[0][0] <= minute:
            waiting.append(pending.pop(0))

        # TODO: if scanner_free_at <= minute and waiting is non-empty:
        #   arrival, protocol, duration = waiting.popleft()
        #   completed.append((protocol, minute, minute - arrival))
        #   scanner_free_at = minute + duration
        pass

    waits = [wait for _protocol, _start, wait in completed]
    print("completed:", len(completed))
    print("average wait:", round(sum(waits) / len(waits), 1) if waits else 0)


if __name__ == "__main__":
    simulate()`,
    },
  },
};
