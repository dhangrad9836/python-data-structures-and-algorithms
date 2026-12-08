"""Starter: add prefix counting and a cache report."""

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

    def count(self, prefix):
        # Return how many phrases begin with prefix.
        return 0


class LRUCache:
    def __init__(self, capacity):
        self.capacity = capacity
        self.values = {}
        self.hits = 0
        self.misses = 0

    def get(self, key):
        if key in self.values:
            self.hits += 1
            self.values[key] = self.values.pop(key)
            return self.values[key]
        self.misses += 1
        return None

    def put(self, key, value):
        self.values.pop(key, None)
        self.values[key] = value
        if len(self.values) > self.capacity:
            oldest = next(iter(self.values))
            del self.values[oldest]

    def report(self):
        # Return a one-line string: hits, misses, rate.
        return "report not implemented"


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
