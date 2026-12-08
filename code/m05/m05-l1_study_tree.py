"""Walk a study tree and total it up, recursively.

A study folder holds series folders, a series folder holds instances, and
derived reconstructions can add folders of their own. The shape is a tree, so
the natural code is a function that calls itself once per child.
"""

from __future__ import annotations

from typing import Any, Iterator

# A miniature PACS export. Only leaves carry "bytes", which makes the base case
# obvious: an instance is the thing you can actually count.
STUDY: dict[str, Any] = {
    "name": "MR-2026-0114",
    "kind": "study",
    "children": [
        {
            "name": "SER 3 - AX T2",
            "kind": "series",
            "children": [
                {"name": "IM0001", "kind": "instance", "bytes": 524_288, "children": []},
                {"name": "IM0002", "kind": "instance", "bytes": 524_288, "children": []},
                {"name": "IM0003", "kind": "instance", "bytes": 524_288, "children": []},
            ],
        },
        {
            "name": "SER 4 - AX DWI",
            "kind": "series",
            "children": [
                {"name": "IM0001", "kind": "instance", "bytes": 393_216, "children": []},
                {"name": "IM0002", "kind": "instance", "bytes": 393_216, "children": []},
            ],
        },
        {
            "name": "DERIVED",
            "kind": "folder",
            "children": [
                {
                    "name": "SER 90 - ADC MAP",
                    "kind": "series",
                    "children": [
                        {"name": "IM0001", "kind": "instance", "bytes": 131_072, "children": []},
                    ],
                }
            ],
        },
    ],
}


def summarise(node: dict[str, Any]) -> tuple[int, int]:
    """Return (instances, bytes) for a node and everything beneath it."""
    if node["kind"] == "instance":
        # Base case: a leaf answers for itself and nothing else.
        return 1, node["bytes"]

    instances = 0
    total_bytes = 0
    for child in node["children"]:
        child_instances, child_bytes = summarise(child)
        instances += child_instances
        total_bytes += child_bytes
    return instances, total_bytes


def walk(node: dict[str, Any], depth: int = 0) -> Iterator[tuple[dict[str, Any], int]]:
    """Pre-order traversal: the node, then each child, recursively."""
    yield node, depth
    for child in node["children"]:
        yield from walk(child, depth + 1)


def count_kind(node: dict[str, Any], kind: str) -> int:
    """Count nodes of one kind anywhere in the tree."""
    here = 1 if node["kind"] == kind else 0
    return here + sum(count_kind(child, kind) for child in node["children"])


def print_tree(node: dict[str, Any], depth: int = 0) -> None:
    indent = "  " * depth
    label = f"{node['name']}  [{node['kind']}]"
    if node["kind"] == "instance":
        label += f"  {node['bytes'] // 1024} KB"
    print(indent + label)
    for child in node["children"]:
        print_tree(child, depth + 1)


if __name__ == "__main__":
    print_tree(STUDY)
    instances, total_bytes = summarise(STUDY)
    deepest = max(depth for _, depth in walk(STUDY)) + 1
    print()
    print(f"series:    {count_kind(STUDY, 'series')}")
    print(f"instances: {instances}")
    print(f"bytes:     {total_bytes:,} ({total_bytes / 1024 / 1024:.2f} MiB)")
    print(f"nesting:   {deepest} levels")
