"""Cheapest path through a cost map, right and down only."""

COST = [
    [1, 3, 1, 2],
    [1, 5, 1, 3],
    [4, 2, 1, 1],
    [2, 2, 3, 1],
]


def min_path(cost: list[list[int]]) -> tuple[list[list[int]], list[tuple[int, int]]]:
    rows, cols = len(cost), len(cost[0])
    dp = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if r == 0 and c == 0:
                dp[r][c] = cost[r][c]
            elif r == 0:
                dp[r][c] = cost[r][c] + dp[r][c - 1]
            elif c == 0:
                dp[r][c] = cost[r][c] + dp[r - 1][c]
            else:
                dp[r][c] = cost[r][c] + min(dp[r - 1][c], dp[r][c - 1])

    path = [(rows - 1, cols - 1)]
    r, c = rows - 1, cols - 1
    while r > 0 or c > 0:
        if r == 0:
            c -= 1
        elif c == 0:
            r -= 1
        elif dp[r - 1][c] <= dp[r][c - 1]:
            r -= 1
        else:
            c -= 1
        path.append((r, c))
    return dp, list(reversed(path))


if __name__ == "__main__":
    dp, path = min_path(COST)
    print("cost:", dp[-1][-1])
    print("path:", " -> ".join(f"({r},{c})" for r, c in path))
