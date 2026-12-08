"""Rewrite the recursive walk as an explicit stack."""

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
        # TODO: push the children so the first child is visited first


if __name__ == "__main__":
    print("recursive:", list(walk_recursive(TREE)))
    print("iterative:", list(walk_iterative(TREE)))
    print("match:", list(walk_recursive(TREE)) == list(walk_iterative(TREE)))
