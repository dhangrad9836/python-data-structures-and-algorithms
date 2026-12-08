"""growth_lab.py  -  count operations instead of staring at a stopwatch.

Run: python growth_lab.py
"""

from __future__ import annotations


def steps_constant(data: list[int]) -> int:
    """Touch the first slice label once, whatever n is."""
    return 1 if data else 0


def steps_linear(data: list[int]) -> int:
    """One unit of work per slice."""
    steps = 0
    for _ in data:
        steps += 1
    return steps


def steps_n_log_n(data: list[int]) -> int:
    """One full pass for every time the remaining width halves."""
    n = len(data)
    steps = 0
    width = n
    while width > 0:
        for _ in range(n):
            steps += 1
        width //= 2
    return steps


def steps_quadratic(data: list[int]) -> int:
    """Every slice against every other slice."""
    steps = 0
    for _ in range(len(data)):
        for _ in range(len(data)):
            steps += 1
    return steps


def projected(n: int) -> dict[str, int]:
    """Closed forms, so the 10,000-slice row does not take an hour to print."""
    return {
        "constant": 1,
        "linear": n,
        "n log n": n * n.bit_length(),
        "quadratic": n * n,
    }


def main() -> None:
    print("Growth of work, not of wall-clock time\n")
    print(f"{'n':>8}  {'O(1)':>10}  {'O(n)':>10}  {'O(n log n)':>12}  {'O(n^2)':>16}")
    for n in (100, 1_000, 4_000, 10_000):
        row = projected(n)
        print(
            f"{n:>8,}  {row['constant']:>10,}  {row['linear']:>10,}"
            f"  {row['n log n']:>12,}  {row['quadratic']:>16,}"
        )

    sample = list(range(8))
    print("\nThe same functions, actually run on 8 slices:")
    print(f"  constant  {steps_constant(sample):>6,}")
    print(f"  linear    {steps_linear(sample):>6,}")
    print(f"  n log n   {steps_n_log_n(sample):>6,}")
    print(f"  quadratic {steps_quadratic(sample):>6,}")

    print("\n16,000,000 steps is already seconds in pure Python.")
    print("At 20,000 slices the same quadratic loop needs 400,000,000 steps.")


if __name__ == "__main__":
    main()
