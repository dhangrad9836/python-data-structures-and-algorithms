"""Starter: count monotone paths across a phantom grid."""

calls_naive = 0


def paths_naive(rows: int, cols: int) -> int:
    """Paths from top-left to bottom-right, moving only down or right."""
    global calls_naive
    calls_naive += 1
    if rows == 1 or cols == 1:
        return 1
    return paths_naive(rows - 1, cols) + paths_naive(rows, cols - 1)


# Add paths_memo(rows, cols, memo) below. It must return the same number
# and count its own calls in calls_memo.


if __name__ == "__main__":
    for size in (3, 5, 8, 10):
        calls_naive = 0
        answer = paths_naive(size, size)
        print(f"{size}x{size}: {answer} paths, {calls_naive} naive calls")
