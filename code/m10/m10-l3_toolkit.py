"""Bit flags, a trie and an LRU cache: three tools you will meet in real code."""

FAT_SAT = 1 << 0
FS = 1 << 1
MTC = 1 << 2
EPI = 1 << 3
FLAGS = [("fat sat", FAT_SAT), ("FS", FS), ("MTC", MTC), ("EPI", EPI)]


def describe(mask: int) -> list[str]:
    """Every option whose bit is set in the mask."""
    return [name for name, bit in FLAGS if mask & bit]


def xor_unpaired(slice_numbers: list[int]) -> int:
    """Every slice appears twice except one; equal pairs cancel under XOR."""
    acc = 0
    for n in slice_numbers:
        acc ^= n
    return acc


class TrieNode:
    __slots__ = ("children", "phrase")

    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.phrase: str | None = None


class Trie:
    """Protocol autocomplete: walk the prefix, then collect what is below it."""

    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, phrase: str) -> None:
        node = self.root
        for ch in phrase.lower():
            node = node.children.setdefault(ch, TrieNode())
        node.phrase = phrase

    def _collect(self, node: TrieNode, out: list[str], limit: int) -> None:
        if len(out) >= limit:
            return
        if node.phrase is not None:
            out.append(node.phrase)
        for ch in sorted(node.children):
            self._collect(node.children[ch], out, limit)

    def complete(self, prefix: str, limit: int = 4) -> list[str]:
        node = self.root
        for ch in prefix.lower():
            if ch not in node.children:
                return []
            node = node.children[ch]
        out: list[str] = []
        self._collect(node, out, limit)
        return out


class _Node:
    __slots__ = ("key", "value", "prev", "next")

    def __init__(self, key: str = "", value: str = "") -> None:
        self.key = key
        self.value = value
        self.prev: _Node | None = None
        self.next: _Node | None = None


class LRUCache:
    """Dict for lookup, doubly linked list for recency. Both O(1)."""

    def __init__(self, capacity: int) -> None:
        self.capacity = capacity
        self.nodes: dict[str, _Node] = {}
        self.head = _Node()                 # most recently used side
        self.tail = _Node()                 # least recently used side
        self.head.next = self.tail
        self.tail.prev = self.head
        self.hits = 0
        self.misses = 0

    def _unlink(self, node: _Node) -> None:
        node.prev.next = node.next
        node.next.prev = node.prev

    def _push_front(self, node: _Node) -> None:
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node

    def get(self, key: str) -> str | None:
        node = self.nodes.get(key)
        if node is None:
            self.misses += 1
            return None
        self.hits += 1
        self._unlink(node)
        self._push_front(node)              # a hit makes it most recent
        return node.value

    def put(self, key: str, value: str) -> None:
        node = self.nodes.get(key)
        if node is not None:
            node.value = value
            self._unlink(node)
            self._push_front(node)
            return
        node = _Node(key, value)
        self.nodes[key] = node
        self._push_front(node)
        if len(self.nodes) > self.capacity:
            lru = self.tail.prev             # just before the sentinel
            self._unlink(lru)
            del self.nodes[lru.key]

    def hit_rate(self) -> float:
        total = self.hits + self.misses
        return round(self.hits / total, 2) if total else 0.0


if __name__ == "__main__":
    options = FAT_SAT | FS | EPI
    print("options:", options, "=", describe(options))
    print("MTC on?", bool(options & MTC))
    print("unpaired slice:", xor_unpaired([11, 4, 7, 4, 9, 11, 7]))

    trie = Trie()
    for phrase in ["AX T2", "AX T1", "AX T2 FS", "SAG T2", "SAG T1 post", "COR T2"]:
        trie.insert(phrase)
    print("AX T ->", trie.complete("AX T"))
    print("SAG  ->", trie.complete("SAG"))
    print("COR T1 ->", trie.complete("COR T1"))

    cache = LRUCache(2)
    cache.put("T2 AX", "recon-a")
    cache.put("T1 AX", "recon-b")
    print("get T2 AX:", cache.get("T2 AX"))
    cache.put("T2 SAG", "recon-c")       # evicts T1 AX, the least recent
    print("get T1 AX:", cache.get("T1 AX"))
    print("get T2 SAG:", cache.get("T2 SAG"))
    print(f"hits={cache.hits} misses={cache.misses} rate={cache.hit_rate()}")
