"""Implement top_k with a heap of size k."""
import heapq


def top_k(counts: dict[str, int], k: int) -> list[tuple[int, str]]:
    heap: list[tuple[int, str]] = []
    for name, n in counts.items():
        # TODO: push while the heap has room, otherwise replace the smallest.
        pass
    return sorted(heap, reverse=True)


if __name__ == "__main__":
    counts = {"MR BRAIN WO": 41, "MR LSPINE": 17, "MR ABDOMEN": 23, "MR KNEE": 31}
    for count, name in top_k(counts, 2):
        print(count, name)
