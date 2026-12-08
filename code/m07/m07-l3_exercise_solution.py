"""Exercise solution: top-k protocols with a size-k min-heap."""

import heapq


def top_k(counts: dict[str, int], k: int) -> list[tuple[int, str]]:
    heap: list[tuple[int, str]] = []
    for name, n in counts.items():
        if len(heap) < k:
            heapq.heappush(heap, (n, name))
        elif n > heap[0][0]:
            heapq.heapreplace(heap, (n, name))
    return sorted(heap, reverse=True)


def main() -> None:
    counts = {
        "MR BRAIN WO": 41,
        "MR LSPINE": 17,
        "MR ABDOMEN": 23,
        "MR SHOULDER": 9,
        "MR KNEE": 31,
        "MR PELVIS": 12,
    }
    for count, name in top_k(counts, 3):
        print(f"{count:>3}  {name}")


if __name__ == "__main__":
    main()
