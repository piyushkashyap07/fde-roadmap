# 208. Implement Trie (Prefix Tree)

- **Pattern:** Tries (Prefix Tree)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/implement-trie-prefix-tree/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=oobqoCJlHA0)

## Problem Idea

Implement a `Trie` class with `insert(word)`, `search(word)` (exact match), and `startsWith(prefix)` (prefix match).

---

## Intuition & Approaches

Each `TrieNode` holds `children: dict[str, TrieNode]` and `is_end: bool`.
- `insert`: walk/create child nodes for each character and mark `curr.is_end = True`.
- `search`: walk characters and require `curr.is_end`.
- `startsWith`: walk characters and return `True` if the path exists (regardless of `is_end`).

::: details Optimal Python Solution — Time: O(L) per operation, Space: O(total chars)
```python
class TrieNode:
    def __init__(self) -> None:
        self.children: dict[str, "TrieNode"] = {}
        self.is_end = False


class Trie:
    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                curr.children[ch] = TrieNode()
            curr = curr.children[ch]
        curr.is_end = True

    def search(self, word: str) -> bool:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                return False
            curr = curr.children[ch]
        return curr.is_end

    def startsWith(self, prefix: str) -> bool:
        curr = self.root
        for ch in prefix:
            if ch not in curr.children:
                return False
            curr = curr.children[ch]
        return True
```
:::
