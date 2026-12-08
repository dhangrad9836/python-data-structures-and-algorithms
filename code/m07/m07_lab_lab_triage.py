"""Lab: order the trauma list and measure what a heap buys you."""
import heapq

CASES = [("MR-301", 3), ("MR-302", 1), ("MR-303", 4), ("MR-304", 1), ("MR-305", 2)]


def triage(cases):
    """Return (urgency, arrival, name) in the order the scanner should call them."""
    heap = []
    for arrived, (name, urgency) in enumerate(cases):
        heapq.heappush(heap, (urgency, arrived, name))
    return [heapq.heappop(heap) for _ in range(len(heap))]


if __name__ == "__main__":
    for urgency, arrived, name in triage(CASES):
        print(f"urgency {urgency}  arrived {arrived}  {name}")
