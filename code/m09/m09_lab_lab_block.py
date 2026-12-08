"""Lab: fill a 90-minute scanner block with the best add-on studies.

The greedy baseline is deliberately simplistic. Replace it with the
0/1 knapsack from lesson 2 and compare the totals.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class AddOn:
    name: str
    minutes: int
    score: int


ADD_ONS = [
    AddOn("MR brain w/ + w/o", 40, 55),
    AddOn("MR lumbar spine", 30, 48),
    AddOn("MR knee w/o", 25, 40),
    AddOn("MR shoulder arthrogram", 40, 62),
    AddOn("MR liver with contrast", 45, 70),
    AddOn("MR wrist w/o", 20, 30),
]
BLOCK_MINUTES = 90


def greedy_by_density(items: list[AddOn], capacity: int) -> tuple[list[AddOn], int]:
    """Highest score per minute first: quick, and not always optimal."""
    chosen: list[AddOn] = []
    used = 0
    for item in sorted(items, key=lambda i: i.score / i.minutes, reverse=True):
        if used + item.minutes <= capacity:
            chosen.append(item)
            used += item.minutes
    return chosen, used


if __name__ == "__main__":
    chosen, used = greedy_by_density(ADD_ONS, BLOCK_MINUTES)
    print("greedy baseline")
    for item in chosen:
        print(f"  {item.name:<26} {item.minutes:>3} min  score {item.score}")
    print(f"  used {used}/{BLOCK_MINUTES} min, score {sum(i.score for i in chosen)}")
    print()
    print("replace this with the 0/1 knapsack, then compare")
