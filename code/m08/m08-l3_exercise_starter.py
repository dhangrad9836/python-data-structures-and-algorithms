"""Finish find and union, then count the final regions."""


class UnionFind:
    def __init__(self, n: int) -> None:
        self.parent = list(range(n))
        self.rank = [0] * n
        self.count = n

    def find(self, x: int) -> int:
        # TODO: walk to the root, compressing the path on the way.
        raise NotImplementedError

    def union(self, a: int, b: int) -> bool:
        # TODO: join the two roots, smaller rank under larger.
        raise NotImplementedError


if __name__ == "__main__":
    uf = UnionFind(9)
    for a, b in [(0, 1), (1, 2), (4, 5), (5, 7), (3, 6)]:
        uf.union(a, b)
    print("regions:", uf.count)
