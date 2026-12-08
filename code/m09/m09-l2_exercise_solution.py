"""Reserve a required study, fill the rest, and report the totals."""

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


def knapsack(items: list[AddOn], capacity: int) -> tuple[int, list[AddOn]]:
    dp = [[0] * (capacity + 1) for _ in range(len(items) + 1)]
    for i in range(1, len(items) + 1):
        item = items[i - 1]
        for w in range(capacity + 1):
            dp[i][w] = dp[i - 1][w]
            if item.minutes <= w:
                dp[i][w] = max(dp[i][w], item.score + dp[i - 1][w - item.minutes])
    chosen: list[AddOn] = []
    w = capacity
    for i in range(len(items), 0, -1):
        if dp[i][w] != dp[i - 1][w]:
            chosen.append(items[i - 1])
            w -= items[i - 1].minutes
    return dp[-1][capacity], list(reversed(chosen))


if __name__ == "__main__":
    required = next(i for i in ADD_ONS if i.name.startswith("MR liver"))
    others = [i for i in ADD_ONS if i is not required]
    rest_score, rest = knapsack(others, BLOCK_MINUTES - required.minutes)

    final = [required] + rest
    minutes = sum(i.minutes for i in final)
    score = required.score + rest_score
    for item in final:
        print(f"  {item.name:<26} {item.minutes:>3} min  score {item.score}")
    print(f"  total {len(final)} studies, {minutes} min, score {score}")
