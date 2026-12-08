"""Four array patterns that answer four questions about a shift."""

from collections import deque


def merge_series(a: list[int], b: list[int]) -> list[int]:
    """Two pointers: merge two sorted lists in O(len(a) + len(b))."""
    out: list[int] = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i])
            i += 1
        else:
            out.append(b[j])
            j += 1
    out.extend(a[i:])
    out.extend(b[j:])
    return out


def dedupe(values: list[int]) -> list[int]:
    """Write index: remove duplicates in place, no second list."""
    write = 0
    for read in range(len(values)):
        if read == 0 or values[read] != values[write - 1]:
            values[write] = values[read]
            write += 1
    del values[write:]
    return values


def prefix_sums(values: list[float]) -> list[float]:
    out = [0.0]
    for v in values:
        out.append(out[-1] + v)
    return out


def range_sum(prefix: list[float], lo: int, hi: int) -> float:
    """Inclusive lo..hi, in constant time."""
    return prefix[hi + 1] - prefix[lo]


def apply_adjustments(hours: int, changes: list[tuple[int, int, float]]) -> list[float]:
    """Difference array: each inclusive range update costs O(1)."""
    diff = [0.0] * (hours + 1)
    for lo, hi, delta in changes:
        diff[lo] += delta
        diff[hi + 1] -= delta
    out: list[float] = []
    running = 0.0
    for i in range(hours):
        running += diff[i]
        out.append(round(running, 2))
    return out


def window_max(values: list[int], k: int) -> list[int]:
    """Monotonic deque of indices: O(n) for the whole sweep."""
    dq: deque[int] = deque()
    out: list[int] = []
    for i, v in enumerate(values):
        while dq and values[dq[-1]] <= v:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(values[dq[0]])
    return out


if __name__ == "__main__":
    print("merged:", merge_series([7, 12, 18, 25], [9, 15, 21]))
    print("deduped:", dedupe([1042, 1042, 1043, 1045, 1045, 1045, 1048]))

    dose = [1.2, 0.8, 1.5, 0.0, 2.1, 1.4, 0.6, 1.0]
    prefix = prefix_sums(dose)
    print("prefix:", [round(v, 1) for v in prefix])
    print("dose 2..5:", round(range_sum(prefix, 2, 5), 2))

    print("adjustments:", apply_adjustments(8, [(2, 4, 1.5), (5, 7, -0.5)]))
    print("window max k=3:", window_max([3, 1, 4, 1, 5, 9, 2, 6], 3))
