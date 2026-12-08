"""Count monotone paths across a phantom grid: naive recursion vs memo."""

calls_naive = 0
calls_memo = 0


def paths_naive(rows: int, cols: int) -> int:
    """Paths from top-left to bottom-right, moving only down or right."""
    global calls_naive
    calls_naive += 1
    if rows == 1 or cols == 1:
        return 1
    return paths_naive(rows - 1, cols) + paths_naive(rows, cols - 1)


def paths_memo(rows: int, cols: int, memo: dict[tuple[int, int], int] | None = None) -> int:
    """Same count, but each (rows, cols) answer is computed once."""
    global calls_memo
    calls_memo += 1
    if memo is None:
        memo = {}
    if rows == 1 or cols == 1:
        return 1
    key = (rows, cols)
    if key in memo:
        return memo[key]
    memo[key] = paths_memo(rows - 1, cols, memo) + paths_memo(rows, cols - 1, memo)
    return memo[key]


if __name__ == "__main__":
    print(f"{'grid':>6} {'paths':>8} {'naive':>8} {'memo':>7}")
    for size in (3, 5, 8, 10):
        calls_naive = 0
        calls_memo = 0
        answer = paths_naive(size, size)
        assert paths_memo(size, size) == answer
        print(f"{size:>3}x{size:<2} {answer:>8,} {calls_naive:>8,} {calls_memo:>7,}")
