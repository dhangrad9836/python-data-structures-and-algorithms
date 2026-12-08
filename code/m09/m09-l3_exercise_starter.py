"""Starter: cheapest path through a cost map, right and down only."""

COST = [
    [1, 3, 1, 2],
    [1, 5, 1, 3],
    [4, 2, 1, 1],
    [2, 2, 3, 1],
]


def min_path(cost):
    rows, cols = len(cost), len(cost[0])
    dp = [[0] * cols for _ in range(rows)]
    # Fill the table here, then reconstruct the route.
    return dp, []


if __name__ == "__main__":
    dp, path = min_path(COST)
    print("cost:", dp[-1][-1] if dp else "not finished")
    print("path:", path)
