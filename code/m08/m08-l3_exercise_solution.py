"""Exercise solution: merge touching mask labels with union-find."""


class UnionFind:
    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.rank = [0] * n
        self.count = n

    def find(self, x: int) -> int:
        while self.parent[x] != x:
            self.parent[x] = self.parent[self.parent[x]]
            x = self.parent[x]
        return x

    def union(self, a: int, b: int) -> bool:
        ra, rb = self.find(a), self.find(b)
        if ra == rb:
            return False
        if self.rank[ra] < self.rank[rb]:
            ra, rb = rb, ra
        self.parent[rb] = ra
        if self.rank[ra] == self.rank[rb]:
            self.rank[ra] += 1
        self.count -= 1
        return True


def main() -> None:
    # Nine provisional labels from a threshold pass, some touching.
    uf = UnionFind(9)
    touching = [(0, 1), (1, 2), (4, 5), (5, 7), (3, 6)]
    for a, b in touching:
        uf.union(a, b)

    print("Regions after merging:", uf.count)
    roots: dict[int, int] = {}
    for tile in range(9):
        root = uf.find(tile)
        roots[root] = roots.get(root, 0) + 1
    for root, size in sorted(roots.items()):
        print(f"  region rooted at {root}: size {size}")


if __name__ == "__main__":
    main()
