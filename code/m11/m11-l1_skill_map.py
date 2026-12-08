"""Translate clinical tasks into engineering competencies with evidence."""

from __future__ import annotations

# One clinical activity can support several competencies. Keep the list honest:
# only claim a skill you can demonstrate in code.
CLINICAL_TO_ENGINEERING: dict[str, list[str]] = {
    "worklist triage": ["priority queues", "scheduling", "latency reasoning"],
    "protocol selection": ["decision tables", "domain modelling", "validation"],
    "pacs query/retrieve": ["hash indexes", "caching", "failure handling"],
    "image quality review": ["statistical summaries", "test design", "edge cases"],
    "dose documentation": ["data aggregation", "auditability", "reporting"],
    "teaching students": ["technical communication", "code review", "documentation"],
}

# Where in this course the evidence lives. A claim without evidence is noise.
EVIDENCE: dict[str, str] = {
    "priority queues": "Module 7 - binary heap and heapq",
    "scheduling": "Module 10 - interval scheduling",
    "latency reasoning": "Module 1 - counting operations",
    "hash indexes": "Module 3 - patient index",
    "caching": "Module 3 - lru_cache, Module 10 - LRU",
    "failure handling": "Module 4 - ring buffer overwrite",
    "statistical summaries": "Module 10 - Welford streaming stats",
    "test design": "Capstone 3 - assertions and round trips",
    "data aggregation": "Module 3 - frequency maps",
    "auditability": "Module 9 - DP traceback",
    "technical communication": "Every capstone README",
    "domain modelling": "Capstone 1 - dataclasses",
    "validation": "Module 2 - window clipping",
    "edge cases": "Every exercise",
    "decision tables": "Module 10 - greedy counterexample",
    "reporting": "Capstone 3 - pipeline report",
    "documentation": "code/README.md",
    "code review": "Module 11 - tests as specification",
}


def competencies(tasks: list[str]) -> dict[str, set[str]]:
    """Map each task to the competencies it can support."""
    found: dict[str, set[str]] = {}
    for task in tasks:
        key = task.strip().lower()
        for skill in CLINICAL_TO_ENGINEERING.get(key, []):
            found.setdefault(skill, set()).add(key)
    return found


def report(tasks: list[str]) -> None:
    found = competencies(tasks)
    if not found:
        print("No matches. Use the exact task names from CLINICAL_TO_ENGINEERING.")
        return

    width = max(len(s) for s in found)
    print(f"{'competency'.ljust(width)}  evidence")
    print("-" * (width + 42))
    for skill in sorted(found, key=lambda s: (-len(found[s]), s)):
        evidence = EVIDENCE.get(skill, "add a project that proves it")
        print(f"{skill.ljust(width)}  {evidence}")


if __name__ == "__main__":
    my_tasks = [
        "worklist triage",
        "pacs query/retrieve",
        "image quality review",
        "teaching students",
    ]
    report(my_tasks)
