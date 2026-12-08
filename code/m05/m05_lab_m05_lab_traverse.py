"""Lab: the same traversal, twice.

Recursive pre-order is three lines. The iterative version is six, but it can
never blow the call stack, which matters once a study tree is deep enough.
"""

from __future__ import annotations

from typing import Any, Iterator

TREE: dict[str, Any] = {
    "name": "MR-2026-0114",
    "children": [
        {"name": "SER 3", "children": [{"name": "IM0001", "children": []}]},
        {
            "name": "DERIVED",
            "children": [{"name": "ADC", "children": [{"name": "IM0001", "children": []}]}],
        },
    ],
}


def walk_recursive(node: dict[str, Any]) -> Iterator[str]:
    yield node["name"]
    for child in node["children"]:
        yield from walk_recursive(child)


def walk_iterative(node: dict[str, Any]) -> Iterator[str]:
    stack = [node]
    while stack:
        current = stack.pop()
        yield current["name"]
        # Reverse the push order so the leftmost child comes off the stack first.
        for child in reversed(current["children"]):
            stack.append(child)


if __name__ == "__main__":
    recursive_order = list(walk_recursive(TREE))
    iterative_order = list(walk_iterative(TREE))
    print("recursive:", " -> ".join(recursive_order))
    print("iterative:", " -> ".join(iterative_order))
    print("same order:", recursive_order == iterative_order)
