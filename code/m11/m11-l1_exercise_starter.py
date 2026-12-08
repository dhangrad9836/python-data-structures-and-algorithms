"""Your competency map. Fill in the TODO sections."""

from __future__ import annotations

CLINICAL_TO_ENGINEERING: dict[str, list[str]] = {
    "worklist triage": ["priority queues", "scheduling", "latency reasoning"],
    "pacs query/retrieve": ["hash indexes", "caching", "failure handling"],
    # TODO: add two more clinical activities you have actually done.
}

EVIDENCE: dict[str, str] = {
    "priority queues": "Module 7 - binary heap and heapq",
    # TODO: add evidence for every competency above.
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
    report(["worklist triage", "pacs query/retrieve"])
