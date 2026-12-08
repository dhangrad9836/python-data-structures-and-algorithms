"""Starter: reserve a required study, then fill the rest of the block."""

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


def knapsack(items, capacity):
    """Copy the table version from the lesson, or import your own file."""
    return 0, []


if __name__ == "__main__":
    required = next(i for i in ADD_ONS if i.name.startswith("MR liver"))
    others = [i for i in ADD_ONS if i is not required]
    score, chosen = knapsack(others, BLOCK_MINUTES - required.minutes)
    print("required:", required.name)
    print("best rest:", [i.name for i in chosen], score)
