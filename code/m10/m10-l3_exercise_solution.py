"""Prefix counting and a cache hit-rate report."""

PHRASES = ["AX T2", "AX T1", "AX T2 FS", "SAG T2", "SAG T1 post", "COR T2"]


class TrieNode:
    def __init__(self):
        self.children = {}
        self.phrase = None


class Trie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, phrase):
        node = self.root
        for ch in phrase.lower():
            node = node.children.setdefault(ch, TrieNode())
        node.phrase = phrase

    def _count(self, node) -> int:
        total = 1 if node.phrase is not None else 0
        for child in node.children.values():
            total += self._count(child)
        return total

    def count(self, prefix: str) -> int:
        node = self.root
        for ch in prefix.lower():
            if ch not in node.children:
                return 0
            node = node.children[ch]
        return self._count(node)


class LRUCache:
    def __init__(self, capacity: int) -> None:
        self.capacity = capacity
        self.values: dict[str, str] = {}
        self.hits = 0
        self.misses = 0

    def get(self, key: str) -> str | None:
        if key in self.values:
            self.hits += 1
            self.values[key] = self.values.pop(key)   # move to the MRU end
            return self.values[key]
        self.misses += 1
        return None

    def put(self, key: str, value: str) -> None:
        self.values.pop(key, None)
        self.values[key] = value
        if len(self.values) > self.capacity:
            oldest = next(iter(self.values))
            del self.values[oldest]

    def report(self) -> str:
        total = self.hits + self.misses
        rate = round(self.hits / total, 2) if total else 0.0
        return f"hits={self.hits} misses={self.misses} rate={rate}"


if __name__ == "__main__":
    trie = Trie()
    for p in PHRASES:
        trie.insert(p)
    print("AX T count:", trie.count("AX T"))
    print("SAG count:", trie.count("SAG"))

    cache = LRUCache(2)
    cache.put("T2 AX", "a")
    cache.put("T1 AX", "b")
    cache.get("T2 AX")
    cache.put("T2 SAG", "c")
    cache.get("T1 AX")
    print(cache.report())
