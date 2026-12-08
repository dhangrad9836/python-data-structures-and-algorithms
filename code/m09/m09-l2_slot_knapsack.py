"""Fill a fixed scanner block with the highest-priority add-on studies."""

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

TEACHING = [AddOn("A", 2, 3), AddOn("B", 3, 4), AddOn("C", 4, 5)]


def build_table(items: list[AddOn], capacity: int) -> list[list[int]]:
    """dp[i][w] = best score using the first i items within w minutes."""
    dp = [[0] * (capacity + 1) for _ in range(len(items) + 1)]
    for i in range(1, len(items) + 1):
        item = items[i - 1]
        for w in range(capacity + 1):
            dp[i][w] = dp[i - 1][w]                      # leave it out
            if item.minutes <= w:                        # or take it
                take = item.score + dp[i - 1][w - item.minutes]
                dp[i][w] = max(dp[i][w], take)
    return dp


def trace_choice(items: list[AddOn], dp: list[list[int]], capacity: int) -> list[AddOn]:
    """Walk back up the table: a changed value means the item was taken."""
    chosen: list[AddOn] = []
    w = capacity
    for i in range(len(items), 0, -1):
        if dp[i][w] != dp[i - 1][w]:
            chosen.append(items[i - 1])
            w -= items[i - 1].minutes
    return list(reversed(chosen))


def knapsack(items: list[AddOn], capacity: int) -> tuple[int, list[AddOn]]:
    dp = build_table(items, capacity)
    return dp[-1][capacity], trace_choice(items, dp, capacity)


def knapsack_one_row(items: list[AddOn], capacity: int) -> int:
    """Same value with O(W) memory: weights descend so each item is used once."""
    best = [0] * (capacity + 1)
    for item in items:
        for w in range(capacity, item.minutes - 1, -1):
            best[w] = max(best[w], item.score + best[w - item.minutes])
    return best[capacity]


def print_table(items: list[AddOn], dp: list[list[int]], capacity: int) -> None:
    print("     " + "".join(f"{w:>4}" for w in range(capacity + 1)))
    print(f"  -  " + "".join(f"{v:>4}" for v in dp[0]))
    for i, item in enumerate(items, start=1):
        label = f"{item.name[:2]}{item.minutes:>2}m"
        print(f" {label:<4}" + "".join(f"{v:>4}" for v in dp[i]))


if __name__ == "__main__":
    print("Teaching table, capacity 6 minutes")
    print_table(TEACHING, build_table(TEACHING, 6), 6)

    score, chosen = knapsack(ADD_ONS, BLOCK_MINUTES)
    print()
    print(f"Block: {BLOCK_MINUTES} minutes")
    for item in chosen:
        print(f"  {item.name:<26} {item.minutes:>3} min  score {item.score}")
    minutes = sum(i.minutes for i in chosen)
    print(f"  chosen {len(chosen)} studies, {minutes} min, score {score}")
    print("one-row total:", knapsack_one_row(ADD_ONS, BLOCK_MINUTES))
