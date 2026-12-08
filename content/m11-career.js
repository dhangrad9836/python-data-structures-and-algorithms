export default {
  id: "m11",
  number: 11,
  title: "From Technologist to Developer",
  tagline:
    "Turning ten years of clinical judgement into engineering evidence: the portfolio, the interview, and the first twelve months of a new career.",
  hours: 4,
  theme:
    "The person who can explain why a worklist stalls at 09:15 is rare in a software interview, and valuable on an imaging team.",
  prereqs: "Modules 1–10 and at least one capstone. This module is about the transition, not new algorithms.",
  objectives: [
    "Translate clinical responsibilities into engineering competencies with concrete evidence.",
    "Prepare for the four stages of a developer interview using the patterns from this course.",
    "Publish a repository you can defend line by line, and plan the next twelve months of learning."
  ],
  lessons: [
    {
      id: "m11-l1",
      title: "What Your Radiology Background Is Worth",
      minutes: 35,
      summary: "A translation table from clinical work to engineering value, and the resume bullets that follow from it.",
      body: [
        {
          t: "p",
          text: "Most career-change advice is generic: learn to code, build a portfolio, apply widely. It misses the thing you actually have. You know how a department behaves when the worklist breaks at 08:00, which studies get escalated, why a radiologist rejects a series, and what a technologist does when the scanner throws a protocol error mid-acquisition. Engineers who work in imaging spend years acquiring that context second-hand.",
        },
        {
          t: "p",
          text: "That does not make you a developer yet. It makes you a developer with a domain, which is a much better starting position — but only if you can prove the engineering half in code. The translation is the work of this module.",
        },
        { t: "h", text: "The translation table" },
        {
          t: "p",
          text: "Hiring managers cannot evaluate “I know MRI”. They can evaluate “I built an index over 2,000 synthetic studies that answers a date-range query in under a millisecond, and here is the test that proves it.” Every clinical strength has an engineering counterpart. Name it, then attach evidence.",
        },
        {
          t: "table",
          head: ["What you already do", "The engineering competency", "Where you proved it"],
          rows: [
            [
              "Triage a worklist when three patients arrive at once",
              "Priority queues, scheduling, latency reasoning",
              "Module 7 heap, Module 10 interval scheduler, Capstone 1",
            ],
            [
              "Find a prior study in PACS under time pressure",
              "Hash indexes, caching, query design",
              "Module 3 patient index, Capstone 2",
            ],
            [
              "Explain image quality to a student",
              "Technical communication, code review, documentation",
              "Every README and every capstone explanation",
            ],
            [
              "Notice that a protocol change doubled reconstruction time",
              "Benchmarking, complexity analysis, measurement discipline",
              "Module 1 benchmark harness",
            ],
            [
              "Reconcile dose records across scanners",
              "Data aggregation, auditability, SQL-shaped thinking",
              "Module 3 frequency maps, Module 9 tabulation",
            ],
            [
              "Work inside a regulated clinical workflow",
              "Requirements, validation, edge cases, failure modes",
              "Every exercise that asks what breaks at scale",
            ],
          ],
        },
        {
          t: "note",
          kind: "mri",
          title: "The sentence that lands in an interview",
          text: "“I spent years watching a worklist behave badly under load, so when I built one I instrumented wait times first.” That is a senior-sounding sentence, and it is true. It only works if you actually built and instrumented the thing.",
        },
        { t: "h", text: "Resume bullets that survive scrutiny" },
        {
          t: "p",
          text: "A bullet has three parts: what you built, the mechanism that made it non-trivial, and a number or outcome. Never write a bullet you cannot expand into five minutes of explanation.",
        },
        {
          t: "ul",
          items: [
            "**Weak:** “Built a Python project using data structures.” — true of everyone, proves nothing.",
            "**Better:** “Built a study-index CLI in Python that indexes 2,000 synthetic DICOM-style records and resolves patient, UID and date-range queries.”",
            "**Strong:** “Built a study-index CLI that answers date-range queries over 2,000 records in 0.4 ms using a BST plus a hash index, with tests asserting parity against brute force.”",
          ],
        },
        {
          t: "p",
          text: "The strong version works because it contains a mechanism (“BST plus a hash index”), a measurement (“0.4 ms”), and a correctness claim (“tests asserting parity”). All three are in Capstone 2. You are not inventing anything; you are describing it precisely.",
        },
        { t: "h", text: "Which jobs to aim at first" },
        {
          t: "p",
          text: "Your fastest route is not “any junior developer role”. It is a role where the domain is an asset: imaging informatics, PACS integration, clinical data engineering, health-tech backend, medical-device software verification, or application support that grows into engineering. Internal moves are common and underrated — imaging departments, hospital IT and device vendors all hire people who already understand the workflow.",
        },
        {
          t: "note",
          kind: "warn",
          title: "No shortcuts, no guarantees",
          text: "Nobody can promise that a course or a portfolio gets you hired; hiring markets differ by city, year and luck. What you can control is the evidence: working code, tests, clear writing, and the ability to explain trade-offs. That is what this module builds.",
        },
        { t: "h", text: "What still has to be learned" },
        {
          t: "p",
          text: "This course gives you the layer underneath everything: structures, cost, correctness. A working developer also needs SQL, HTTP and JSON, Git, testing habits, the command line, and enough operating-system knowledge to debug a file permission or a port conflict. Module 12 does not exist; the plan in lesson 3 covers it.",
        },
      ],
      code: {
        filename: "skill_map.py",
        caption: "Run it with your own task list. The output is a draft competency map, not a finished resume.",
        source: String.raw`"""Translate clinical tasks into engineering competencies with evidence."""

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
    report(my_tasks)`,
      },
      quiz: [
        {
          q: "What makes a portfolio bullet credible to an engineer reading it?",
          options: [
            "A mechanism, a measurement, and a correctness claim",
            "Adjectives like “passionate” and “detail-oriented”",
            "The number of tutorials completed",
            "A long list of technologies without context",
          ],
          answer: 0,
          why: "Engineers look for how it works, how you know it works, and what it cost. A bullet with a mechanism, a number and a test is checkable; adjectives are not.",
        },
        {
          q: "Why is a health-tech role often an easier first step than a generic junior role?",
          options: [
            "Your domain knowledge is scarce there and counts as relevant experience",
            "Health-tech pays more than every other sector",
            "The algorithms are simpler than in other industries",
            "Nobody else applies for those jobs",
          ],
          answer: 0,
          why: "Domain context is the differentiator you already own. The pay claim, the difficulty claim and the applicant claim are all guesses, and none of them is a reason.",
        },
        {
          q: "Which is the honest way to describe a capstone on your resume?",
          options: [
            "The mechanism, the measured behaviour, and the test that checks it",
            "“Production-grade system” even though it is a local script",
            "The exact line count of the project",
            "A list of every Python module you imported",
          ],
          answer: 0,
          why: "Overclaiming collapses in the first technical question. Precise description of a small system is far more convincing than vague description of a big one.",
        },
      ],
      exercise: {
        title: "Build your own competency map",
        prompt:
          "Replace the sample task list with six things you actually did on shift last month, using the exact keys in CLINICAL_TO_ENGINEERING. Then extend the map with one activity that is missing from the table — for example “contrast timing” or “equipment fault triage” — and give it two competencies and one piece of course evidence.",
        tasks: [
          "Add at least one new clinical activity, with two engineering competencies.",
          "Add an EVIDENCE entry for every new competency, pointing at a module or capstone.",
          "Print the competencies sorted by how many tasks support them, then alphabetically, so your strongest evidence appears first.",
        ],
        starter: String.raw`"""Your competency map. Fill in the TODO sections."""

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
    report(["worklist triage", "pacs query/retrieve"])`,
        solution: String.raw`"""A finished competency map with two extra clinical activities."""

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
    report(my_tasks)`,
        expected:
          "competency          evidence\n--------------------------------------------\nvalidation          Module 2 - window clipping\nscheduling          Module 10 - interval scheduling\nfailure handling    Module 4 - ring buffer overwrite\n...\n(every competency from all six tasks, each with evidence)",
      },
      takeaways: [
        "Your domain is leverage only when it is backed by code you can explain.",
        "A strong bullet names the mechanism, the measurement and the test.",
        "Aim first at roles where imaging knowledge is scarce, including internal moves.",
        "Never claim a competency you cannot demonstrate in a repository.",
      ],
    },
    {
      id: "m11-l2",
      title: "Interview Patterns and the Eight-Week Drill",
      minutes: 40,
      summary: "The twelve patterns that cover most technical screens, and how to practise them without burning out.",
      body: [
        {
          t: "p",
          text: "A developer interview is not an exam on this course. It is a sample of how you think under mild pressure, with someone watching. The good news: the sample is drawn from a small set of patterns, and you have already implemented every one of them.",
        },
        { t: "h", text: "The four stages" },
        {
          t: "ol",
          items: [
            "**Recruiter screen.** Motivation, timeline, salary range, right to work. Have a two-sentence story ready: clinical background, engineering evidence, why this role.",
            "**Technical screen or take-home.** One or two problems, usually 45 minutes. Talking while coding matters more than finishing.",
            "**Onsite or loop.** Several rounds: coding, debugging, a design discussion, and behavioural questions with a hiring manager.",
            "**Team fit.** Less formal, still evaluated. Ask about on-call, code review culture and how decisions get made.",
          ],
        },
        {
          t: "p",
          text: "In health-tech, expect at least one question about messy data, privacy, or a workflow constraint. That is your home turf. Do not oversell clinical knowledge into engineering claims you cannot support; instead, say what the constraint is and how you modelled it.",
        },
        { t: "h", text: "Twelve patterns, twelve modules" },
        {
          t: "table",
          head: ["Pattern", "Signal in the problem", "You learned it"],
          rows: [
            ["Hash map", "“find a pair”, “count”, “duplicate”, “first seen”", "Module 3"],
            ["Two pointers", "sorted input, pair sum, dedupe in place", "Module 10"],
            ["Sliding window", "longest/shortest subarray with a condition", "Module 2, 10"],
            ["Prefix sums", "many range-sum queries", "Module 2"],
            ["Stack", "nesting, matching, undo, monotonic lookback", "Module 4"],
            ["Queue / BFS", "shortest unweighted path, level order", "Module 4, 8"],
            ["DFS / backtracking", "components, permutations, exhaustive search", "Module 8"],
            ["Binary search", "sorted data or a monotone predicate", "Module 5"],
            ["Heap / top-k", "k largest, merge k lists, scheduling", "Module 7"],
            ["Intervals", "overlap, merge, max non-overlapping set", "Module 10"],
            ["Dynamic programming", "count ways, min cost, overlapping subproblems", "Module 9"],
            ["Union-find / graph order", "connectivity, dependencies, cycles", "Module 8"],
          ],
        },
        {
          t: "note",
          kind: "tip",
          title: "Name the pattern out loud",
          text: "“This looks like a sliding-window problem because the condition is monotone as the window grows.” Saying it is not showing off; it is how interviewers follow your reasoning, and it buys you thinking time without silence.",
        },
        { t: "h", text: "The six-step loop for any problem" },
        {
          t: "ol",
          items: [
            "**Restate** the problem in one sentence and confirm the input/output.",
            "**Example** a small case by hand, including an edge case: empty, one element, duplicates, negative numbers.",
            "**Brute force** aloud, with its complexity. A working slow answer beats a broken clever one.",
            "**Optimise** by naming the waste: repeated work suggests a hash map or cache; sorted input suggests two pointers or binary search; a range of possibilities suggests binary search on the answer.",
            "**Code** in small pieces, naming variables after the domain, not `a` and `b`.",
            "**Test** by tracing one case and stating the complexity of what you wrote.",
          ],
        },
        {
          t: "p",
          text: "Practice this loop on paper first. The failure mode in interviews is not ignorance; it is jumping to code, getting stuck, and going silent. The loop gives you something to say at every moment.",
        },
        { t: "h", text: "Behavioural questions, answered from the scanner" },
        {
          t: "p",
          text: "Use STAR — situation, task, action, result — and choose stories that show engineering-adjacent judgement. A scanner failure during a full list, a disagreement with a radiologist about protocol, a student who was about to make a safety error: these are real, specific, and they demonstrate calm under pressure. Keep each answer under two minutes and end with what you changed afterwards.",
        },
        {
          t: "note",
          kind: "warn",
          title: "Do not memorise solutions",
          text: "Interviewers change the constraints precisely to see whether you understand the idea. Memorised code breaks at the first variation, and it is obvious. Memorise the pattern and the questions you ask, not the answer.",
        },
        { t: "h", text: "The eight-week drill" },
        {
          t: "p",
          text: "Three problems a week, one hour each, is 24 problems and roughly the right dose alongside a full-time job. Rotate patterns, and re-solve one old problem each week from a blank file. Spaced repetition beats volume: the same problem at day 1, day 3 and day 21 is worth more than three new problems you never revisit.",
        },
        {
          t: "p",
          text: "Record yourself explaining one solution a week, out loud, in five minutes. Watching it back is uncomfortable and effective. You will hear the filler, the silence and the moment you skipped the complexity analysis.",
        },
      ],
      code: {
        filename: "drill_plan.py",
        caption: "A deterministic eight-week plan with review dates. Change START to your own Monday.",
        source: String.raw`"""Build an eight-week interview drill plan with spaced reviews."""

from __future__ import annotations

from datetime import date, timedelta

START = date(2027, 1, 4)  # a Monday; set this to your own start date

# (pattern, module, difficulty 1-3). Three problems a week, rotating.
PATTERNS: list[tuple[str, str, int]] = [
    ("hash map", "m03", 1),
    ("two pointers", "m10", 1),
    ("sliding window", "m02", 2),
    ("prefix sums", "m02", 1),
    ("stack", "m04", 2),
    ("binary search", "m05", 2),
    ("heap / top-k", "m07", 2),
    ("intervals", "m10", 2),
    ("BFS / DFS", "m08", 2),
    ("dynamic programming", "m09", 3),
    ("union-find", "m08", 3),
    ("graph shortest path", "m08", 3),
]

REVIEW_OFFSETS = (0, 2, 7, 21)  # days after first study


def build_plan(start: date, patterns: list[tuple[str, str, int]]) -> dict[date, list[str]]:
    """Assign three new patterns per week for four weeks, plus reviews."""
    plan: dict[date, list[str]] = {}
    for week in range(4):
        for slot in range(3):
            index = week * 3 + slot
            if index >= len(patterns):
                break
            name, module, level = patterns[index]
            first = start + timedelta(days=week * 7 + slot)
            for offset in REVIEW_OFFSETS:
                day = first + timedelta(days=offset)
                stars = "*" * level
                plan.setdefault(day, []).append(f"{name} ({module}, {stars})")
    return plan


def print_plan(plan: dict[date, list[str]]) -> None:
    print(f"{'date':<12} {'day':<4} work")
    print("-" * 62)
    for day in sorted(plan):
        tasks = "; ".join(plan[day])
        print(f"{day.isoformat():<12} {day.strftime('%a'):<4} {tasks}")
    total = sum(len(v) for v in plan.values())
    print("-" * 62)
    print(f"{total} sessions over {len(plan)} days. Re-solve, do not re-read.")


if __name__ == "__main__":
    print_plan(build_plan(START, PATTERNS))`,
      },
      quiz: [
        {
          q: "You are stuck on a problem for two minutes. What should you do?",
          options: [
            "State the brute force and its complexity, then look for repeated work",
            "Keep silent until you find the optimal solution",
            "Ask the interviewer for the answer",
            "Start typing and hope it works out",
          ],
          answer: 0,
          why: "The brute force gives you a correct baseline and something to say. Naming the waste is exactly how you find the optimisation, and it demonstrates structured thinking.",
        },
        {
          q: "Why is spaced review more effective than solving many new problems?",
          options: [
            "Retrieval after a delay strengthens memory more than immediate repetition",
            "New problems are always easier than old ones",
            "Reviewing takes less electricity",
            "Interviewers ask the same problem twice",
          ],
          answer: 0,
          why: "The testing effect: recalling a solution from scratch after forgetting part of it is what builds durable memory. Volume without retrieval fades.",
        },
        {
          q: "What should a behavioural answer about a scanner failure emphasise?",
          options: [
            "The specific action you took and what you changed afterwards",
            "How stressful the day was",
            "That the failure was someone else’s fault",
            "Technical detail with no outcome",
          ],
          answer: 0,
          why: "STAR answers land on the action and the result. Blame and atmosphere are not evidence of judgement; a concrete change is.",
        },
      ],
      exercise: {
        title: "Make the drill plan yours",
        prompt:
          "The sample plan is deliberately generic. Change the pattern list to the six you are weakest at (repeat your weakest twice), add a difficulty-based rule so level-3 patterns get an extra review at day 45, and print a summary count per pattern.",
        tasks: [
          "Add an optional extra review for level-3 patterns on day 45.",
          "Print a second section: pattern name, module, number of sessions.",
          "Assert that every pattern appears at least twice, and exit with a clear message if not.",
        ],
        starter: String.raw`"""Extend the drill planner. TODO: extra review and summary."""

from __future__ import annotations

from datetime import date, timedelta

START = date(2027, 1, 4)
PATTERNS = [("hash map", "m03", 1), ("dynamic programming", "m09", 3)]
REVIEW_OFFSETS = (0, 2, 7, 21)


def build_plan(start, patterns):
    plan = {}
    for week in range(4):
        for slot in range(3):
            index = week * 3 + slot
            if index >= len(patterns):
                break
            name, module, level = patterns[index]
            first = start + timedelta(days=week * 7 + slot)
            for offset in REVIEW_OFFSETS:
                plan.setdefault(first + timedelta(days=offset), []).append(name)
    return plan


if __name__ == "__main__":
    print(build_plan(START, PATTERNS))`,
        solution: String.raw`"""A drill planner with an extra review for hard patterns and a summary."""

from __future__ import annotations

from collections import Counter
from datetime import date, timedelta

START = date(2027, 1, 4)
PATTERNS: list[tuple[str, str, int]] = [
    ("hash map", "m03", 1),
    ("two pointers", "m10", 1),
    ("sliding window", "m02", 2),
    ("binary search", "m05", 2),
    ("dynamic programming", "m09", 3),
    ("graph shortest path", "m08", 3),
]
REVIEW_OFFSETS = (0, 2, 7, 21)
HARD_EXTRA = 45


def build_plan(start: date, patterns: list[tuple[str, str, int]]) -> dict[date, list[str]]:
    plan: dict[date, list[str]] = {}
    for week in range(4):
        for slot in range(3):
            index = week * 3 + slot
            if index >= len(patterns):
                break
            name, module, level = patterns[index]
            first = start + timedelta(days=week * 7 + slot)
            offsets = REVIEW_OFFSETS + ((HARD_EXTRA,) if level == 3 else ())
            for offset in offsets:
                plan.setdefault(first + timedelta(days=offset), []).append(name)
    return plan


def summarize(plan: dict[date, list[str]], patterns: list[tuple[str, str, int]]) -> None:
    counts = Counter(name for day in plan.values() for name in day)
    print(f"\n{'pattern':<22}{'module':<8}sessions")
    print("-" * 40)
    for name, module, _level in patterns:
        print(f"{name:<22}{module:<8}{counts[name]}")
    missing = [name for name, _m, _l in patterns if counts[name] < 2]
    assert not missing, f"each pattern needs at least 2 sessions: {missing}"


def print_plan(plan: dict[date, list[str]]) -> None:
    print(f"{'date':<12} {'day':<4} work")
    print("-" * 62)
    for day in sorted(plan):
        print(f"{day.isoformat():<12} {day.strftime('%a'):<4} {'; '.join(plan[day])}")


if __name__ == "__main__":
    plan = build_plan(START, PATTERNS)
    print_plan(plan)
    summarize(plan, PATTERNS)`,
        expected:
          "date         day  work\n--------------------------------------------------------------\n2027-01-04   Mon  hash map\n...\npattern               module  sessions\n----------------------------------------\nhash map              m03     4",
      },
      takeaways: [
        "Interviews sample your process, so practise narrating the process.",
        "Twelve patterns cover most screens, and all twelve are in this course.",
        "Brute force first, then name the waste — that is the optimisation.",
        "Spaced review of old problems beats a pile of new ones.",
      ],
    },
    {
      id: "m11-l3",
      title: "Ship It: Git, Tests and the Next Twelve Months",
      minutes: 40,
      summary: "Publish a repository you can defend, test it like an engineer, and plan the year after this course.",
      body: [
        {
          t: "p",
          text: "A project that only runs on your laptop is a hobby. The same project with a README, tests and a clean commit history is evidence. The gap between those two states is a weekend, and it is the highest-return weekend in this entire course.",
        },
        { t: "h", text: "Git in five ideas" },
        {
          t: "ul",
          items: [
            "**The working directory** is your folder. Git does not track it automatically; it tracks what you commit.",
            "**Staging** is choosing what goes into the next snapshot: `git add file.py`.",
            "**A commit** is an immutable snapshot with a message: `git commit -m \"Add study index\"`.",
            "**A branch** is a movable label on commits. `main` is just a branch.",
            "**A remote** is a copy somewhere else: `git push origin main`.",
          ],
        },
        {
          t: "code",
          filename: "first-push.sh",
          caption: "The commands you will type hundreds of times. Run them once per project.",
          code: `git init
printf ".venv/\\n__pycache__/\\n*.pyc\\n.DS_Store\\n" > .gitignore
git add .
git commit -m "Initial commit: study index CLI"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main`,
        },
        {
          t: "note",
          kind: "warn",
          title: "Commit the source, not the junk",
          text: "Never commit `.venv/`, `__pycache__/`, patient data, or anything you do not have permission to publish. In health contexts, that last one is not a style issue: de-identify before anything leaves your machine, and use synthetic data like the capstones do.",
        },
        { t: "h", text: "A README that answers four questions" },
        {
          t: "ol",
          items: [
            "What does this do, in one sentence a non-specialist understands?",
            "How do I run it, exactly, on a fresh machine?",
            "What is the interesting engineering decision inside it?",
            "How is it tested, and what does the output look like?",
          ],
        },
        {
          t: "p",
          text: "A screenshot or a pasted terminal transcript answers the last question better than a paragraph. Recruiters skim; engineers read the run instructions and the tests.",
        },
        { t: "h", text: "Tests are how you prove it works" },
        {
          t: "p",
          text: "You do not need a testing framework beyond `unittest`, which ships with Python. Three kinds of test earn their keep: the happy path, the boundary (empty input, one item, maximum), and the failure you actually hit while building. A test is also the clearest documentation of what a function promises.",
        },
        {
          t: "p",
          text: "Run them with `python -m unittest discover -v`. Put them in `tests/` and name files `test_*.py`. When a bug appears, write the failing test first, watch it fail, then fix it. That habit alone will make your code look professional.",
        },
        { t: "h", text: "Publish this site" },
        {
          t: "p",
          text: "The repository you are reading is already a GitHub Pages site: push it, set **Settings → Pages → Source** to GitHub Actions, and the workflow deploys it. Then change the course to your own: add a notes page, rename the modules, link your capstones from the home page. A personalised fork is a better portfolio piece than a pristine copy, because it proves you can navigate the code.",
        },
        { t: "h", text: "The next twelve months" },
        {
          t: "table",
          head: ["Quarter", "Focus", "Deliverable"],
          rows: [
            ["Q1", "SQL and relational thinking", "Query a real (public, de-identified) dataset; write joins and aggregates."],
            ["Q2", "HTTP, JSON and one small web app", "A local API that serves your study index, with tests."],
            ["Q3", "Systems basics: files, processes, ports, logs", "Debug a deliberately broken service; write a runbook."],
            ["Q4", "Specialise: DICOM, HL7/FHIR or clinical data", "One domain project, written up for a non-engineer."],
          ],
        },
        {
          t: "p",
          text: "Keep one rule for the year: one commit a week, however small. Momentum is easier to maintain than to rebuild. And write about what you build — a short post per project forces clarity and gives interviewers something to read before they meet you.",
        },
        {
          t: "note",
          kind: "tip",
          title: "Apply before you feel ready",
          text: "Interviewing is a skill practised in public. Apply to roles you are roughly 60% qualified for, treat the first three as training, and ask for specific feedback after every rejection. The market is noisy; your job is to increase the number of honest attempts.",
        },
      ],
      code: {
        filename: "test_worklist.py",
        caption: "Five tests, three kinds: happy path, boundary, and the failure that bit you.",
        source: String.raw`"""Tests for a tiny priority worklist. Run: python -m unittest -v"""

from __future__ import annotations

import unittest
from collections import deque


class Worklist:
    """FIFO worklist where urgent cases jump to the front."""

    def __init__(self) -> None:
        self._items: deque[str] = deque()

    def add(self, accession: str, urgent: bool = False) -> None:
        if urgent:
            self._items.appendleft(accession)
        else:
            self._items.append(accession)

    def next(self) -> str:
        if not self._items:
            raise IndexError("worklist is empty")
        return self._items.popleft()

    def __len__(self) -> int:
        return len(self._items)


class TestWorklist(unittest.TestCase):
    def test_fifo_for_routine_cases(self) -> None:
        wl = Worklist()
        wl.add("A-1")
        wl.add("A-2")
        self.assertEqual(wl.next(), "A-1")
        self.assertEqual(wl.next(), "A-2")

    def test_urgent_jumps_the_queue(self) -> None:
        wl = Worklist()
        wl.add("A-1")
        wl.add("A-2")
        wl.add("A-3", urgent=True)
        self.assertEqual(wl.next(), "A-3")

    def test_urgent_cases_keep_lifo_order(self) -> None:
        wl = Worklist()
        wl.add("A-1", urgent=True)
        wl.add("A-2", urgent=True)
        self.assertEqual(wl.next(), "A-2")  # newest urgent first

    def test_empty_pop_raises(self) -> None:
        with self.assertRaises(IndexError):
            Worklist().next()

    def test_len_tracks_adds_and_pops(self) -> None:
        wl = Worklist()
        wl.add("A-1")
        wl.add("A-2")
        wl.next()
        self.assertEqual(len(wl), 1)


if __name__ == "__main__":
    unittest.main(verbosity=2)`,
      },
      quiz: [
        {
          q: "What belongs in a repository README?",
          options: [
            "What it does, how to run it, the key design decision, and how it is tested",
            "A full copy of the source code",
            "Only the author’s name and a licence",
            "A list of every library in the Python standard library",
          ],
          answer: 0,
          why: "A reader needs to run it and judge it within two minutes. Those four questions are exactly what they ask.",
        },
        {
          q: "Which test earns its keep first?",
          options: [
            "The boundary case that broke your code while building it",
            "A test for a getter that returns an attribute",
            "A test that always passes",
            "A performance benchmark on a laptop",
          ],
          answer: 0,
          why: "Tests are valuable when they encode a real promise or a real past failure. Trivial and always-green tests add maintenance without information.",
        },
        {
          q: "What is the safest policy for clinical data in a portfolio?",
          options: [
            "Never publish it; use synthetic or properly de-identified data",
            "Publish it if you remove the patient name",
            "Publish it if the repository is private for now",
            "Publish a sample of ten records as a demo",
          ],
          answer: 0,
          why: "De-identification is easy to get wrong and re-identification is a real risk. Synthetic data, like this course uses, gives you the same engineering exercise with none of the exposure.",
        },
      ],
      exercise: {
        title: "Test the ring buffer",
        prompt:
          "The Worklist tests cover a queue. Write a second test class for a fixed-size ring buffer that stores the last N monitor samples, overwriting the oldest. Test the happy path, the wrap-around boundary, and the overwrite behaviour.",
        tasks: [
          "Implement `RingBuffer` with `push(value)`, `values()` in arrival order, and `overwritten` count.",
          "Write at least four tests, including one that wraps more than once.",
          "Run `python -m unittest -v` and make every test pass.",
        ],
        starter: String.raw`"""Add tests for a ring buffer. Run: python -m unittest -v"""

from __future__ import annotations

import unittest


class RingBuffer:
    def __init__(self, capacity: int) -> None:
        if capacity <= 0:
            raise ValueError("capacity must be positive")
        self.capacity = capacity
        self._data: list[float] = []
        self.overwritten = 0

    def push(self, value: float) -> None:
        if len(self._data) == self.capacity:
            self._data.pop(0)
            self.overwritten += 1
        self._data.append(value)

    def values(self) -> list[float]:
        return list(self._data)


class TestRingBuffer(unittest.TestCase):
    def test_stores_until_full(self) -> None:
        rb = RingBuffer(3)
        rb.push(1.0)
        rb.push(2.0)
        self.assertEqual(rb.values(), [1.0, 2.0])

    # TODO: boundary test at exactly capacity
    # TODO: overwrite test
    # TODO: wrap-around test


if __name__ == "__main__":
    unittest.main(verbosity=2)`,
        solution: String.raw`"""Complete tests for the ring buffer. Run: python -m unittest -v"""

from __future__ import annotations

import unittest


class RingBuffer:
    def __init__(self, capacity: int) -> None:
        if capacity <= 0:
            raise ValueError("capacity must be positive")
        self.capacity = capacity
        self._data: list[float] = []
        self.overwritten = 0

    def push(self, value: float) -> None:
        if len(self._data) == self.capacity:
            self._data.pop(0)
            self.overwritten += 1
        self._data.append(value)

    def values(self) -> list[float]:
        return list(self._data)


class TestRingBuffer(unittest.TestCase):
    def test_stores_until_full(self) -> None:
        rb = RingBuffer(3)
        rb.push(1.0)
        rb.push(2.0)
        self.assertEqual(rb.values(), [1.0, 2.0])
        self.assertEqual(rb.overwritten, 0)

    def test_exactly_capacity_does_not_overwrite(self) -> None:
        rb = RingBuffer(2)
        rb.push(1.0)
        rb.push(2.0)
        self.assertEqual(rb.values(), [1.0, 2.0])
        self.assertEqual(rb.overwritten, 0)

    def test_oldest_is_dropped_on_overflow(self) -> None:
        rb = RingBuffer(2)
        rb.push(1.0)
        rb.push(2.0)
        rb.push(3.0)
        self.assertEqual(rb.values(), [2.0, 3.0])
        self.assertEqual(rb.overwritten, 1)

    def test_wraps_more_than_once(self) -> None:
        rb = RingBuffer(3)
        for value in range(10):
            rb.push(float(value))
        self.assertEqual(rb.values(), [7.0, 8.0, 9.0])
        self.assertEqual(rb.overwritten, 7)

    def test_zero_capacity_is_rejected(self) -> None:
        with self.assertRaises(ValueError):
            RingBuffer(0)


if __name__ == "__main__":
    unittest.main(verbosity=2)`,
        expected: "Ran 5 tests in 0.000s\n\nOK",
      },
      takeaways: [
        "A README, tests and a clean history turn a script into evidence.",
        "Commit source only; never commit environments, caches or clinical data.",
        "Write a failing test before fixing a bug, every time.",
        "One commit a week for a year beats one heroic month.",
      ],
    },
  ],
  lab: {
    title: "Publish your first capstone",
    brief:
      "Take Capstone 2 and turn it into a repository that a stranger can run in under two minutes. This lab is deliberately not about code volume — it is about the packaging that makes code credible.",
    steps: [
      {
        title: "Clean the folder",
        text: "Move the capstone into its own repository with a .gitignore for .venv/, __pycache__/ and *.pyc. Confirm `git status` shows no junk.",
      },
      {
        title: "Write the README",
        text: "One-sentence description, exact run command, the design decision you are proudest of, and a pasted transcript of the output.",
      },
      {
        title: "Add three tests",
        text: "Happy path, boundary, and one real bug you hit. Run `python -m unittest discover -v` and paste the summary into the README.",
      },
      {
        title: "Push and pin",
        text: "Push to GitHub, pin the repository on your profile, and add the link to your CV. Then write five sentences about it for your next interview.",
      },
    ],
  },
};
