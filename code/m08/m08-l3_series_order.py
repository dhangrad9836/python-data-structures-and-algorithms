"""Build order for a protocol's series, plus union-find for mask regions.

Kahn's algorithm answers "what can I reconstruct now?" and detects the
impossible case: a dependency cycle, which a scanner worklist must reject.
"""

from __future__ import annotations

from collections import deque

# series -> the series it needs first
DEPENDENCIES: dict[str, set[str]] = {
    "localizer": set(),
    "t1_ax": {"localizer"},
    "t2_ax": {"localizer"},
    "t1_sag": {"localizer"},
    "diffusion": {"localizer"},
    "adc_map": {"diffusion"},
    "post_contrast": {"t1_ax", "t2_ax"},
    "report": {"post_contrast", "adc_map"},
}


def topological_order(deps: dict[str, set[str]]) -> list[str] | None:
    indegree = {name: len(reqs) for name, reqs in deps.items()}
    children: dict[str, list[str]] = {name: [] for name in deps}

    for name, reqs in deps.items():
        for req in sorted(reqs):            # sorted: deterministic output
            children[req].append(name)

    ready = deque(sorted(name for name, degree in indegree.items() if degree == 0))
    order: list[str] = []

    while ready:
        node = ready.popleft()
        order.append(node)
        for child in children[node]:
            indegree[child] -= 1
            if indegree[child] == 0:
                ready.append(child)

    # Fewer nodes than the graph: something depends on itself, directly or not.
    return order if len(order) == len(deps) else None


class UnionFind:
    """Disjoint sets with path halving and union by rank."""

    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.rank = [0] * n
        self.count = n

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]   # path halving
            x = self.parent[x]
        return x

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False                  # already one region
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1
        self.count -= 1
        return True


def main() -> None:
    order = topological_order(DEPENDENCIES)
    print("Reconstruction order:", " -> ".join(order) if order else "impossible")

    cyclic = dict(DEPENDENCIES)
    cyclic["localizer"] = {"report"}      # the report now depends on itself
    print("Cycle check:", topological_order(cyclic))

    print("\nMerging adjacent mask tiles:")
    uf = UnionFind(8)
    merges = [(0, 1), (1, 2), (4, 5), (5, 7), (3, 6)]
    for a, b in merges:
        merged = uf.union(a, b)
        print(f"  union({a}, {b}) -> {'merged' if merged else 'already together'}")
    print("Final regions:", uf.count)
    print("Root of tile 2:", uf.find(2), " root of tile 6:", uf.find(6))


if __name__ == "__main__":
    main()
