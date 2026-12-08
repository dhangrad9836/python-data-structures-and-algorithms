"""A finished competency map with two extra clinical activities."""

from __future__ import annotations

CLINICAL_TO_ENGINEERING: dict[str, list[str]] = {
    "worklist triage": ["priority queues", "scheduling", "latency reasoning"],
    "protocol selection": ["decision tables", "domain modelling", "validation"],
    "pacs query/retrieve": ["hash indexes", "caching", "failure handling"],
    "image quality review": ["statistical summaries", "test design", "edge cases"],
    "contrast timing": ["state machines", "scheduling", "validation"],
    "equipment fault triage": ["failure handling", "logging", "debugging"],
}

EVIDENCE: dict[str, str] = {
    "priority queues": "Module 7 - binary heap and heapq",
    "scheduling": "Module 10 - interval scheduling",
    "latency reasoning": "Module 1 - counting operations",
    "hash indexes": "Module 3 - patient index",
    "caching": "Module 3 - lru_cache, Module 10 - LRU",
    "failure handling": "Module 4 - ring buffer overwrite",
    "statistical summaries": "Module 10 - Welford streaming stats",
    "test design": "Capstone 3 - assertions and round trips",
    "edge cases": "Every exercise",
    "decision tables": "Module 10 - greedy counterexample",
    "domain modelling": "Capstone 1 - dataclasses",
    "validation": "Module 2 - window clipping",
    "state machines": "Module 8 - topological order",
    "logging": "Module 11 - test output",
    "debugging": "Module 1 - benchmark harness",
}


def competencies(tasks: list[str]) -> dict[str, set[str]]:
    found: dict[str, set[str]] = {}
    for task in tasks:
        for skill in CLINICAL_TO_ENGINEERING.get(task.strip().lower(), []):
            found.setdefault(skill, set()).add(task.strip().lower())
    return found


def report(tasks: list[str]) -> None:
    found = competencies(tasks)
    width = max((len(s) for s in found), default=10)
    print(f"{'competency'.ljust(width)}  evidence")
    print("-" * (width + 42))
    for skill in sorted(found, key=lambda s: (-len(found[s]), s)):
        print(f"{skill.ljust(width)}  {EVIDENCE.get(skill, 'MISSING')}")


if __name__ == "__main__":
    my_tasks = [
        "worklist triage",
        "pacs query/retrieve",
        "contrast timing",
        "equipment fault triage",
        "protocol selection",
        "image quality review",
    ]
    report(my_tasks)
