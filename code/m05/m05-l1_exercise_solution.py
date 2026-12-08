"""Exercise: iterative walk of the same tree."""

from __future__ import annotations

from typing import Any, Iterator

TREE: dict[str, Any] = {
    "name": "STUDY",
    "children": [
        {"name": "T2", "children": [{"name": "IM1", "children": []}, {"name": "IM2", "children": []}]},
        {"name": "DWI", "children": [{"name": "IM1", "children": []}]},
        {"name": "ADC", "children": []},
    ],
}


def walk_recursive(node: dict[str, Any]) -> Iterator[str]:
    yield node["name"]
    for child in node["children"]:
        yield from walk_recursive(child)


def walk_iterative(root: dict[str, Any]) -> Iterator[str]:
    stack = [root]
    while stack:
        node = stack.pop()
        yield node["name"]
        # Push children so the first child is popped first.
        for child in reversed(node["children"]):
            stack.append(child)


if __name__ == "__main__":
    print("recursive:", list(walk_recursive(TREE)))
    print("iterative:", list(walk_iterative(TREE)))
    print("match:", list(walk_recursive(TREE)) == list(walk_iterative(TREE)))
