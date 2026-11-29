# 211. Design Add and Search Words Data Structure

- **Pattern:** Tries + Backtracking for `.` Wildcards
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/design-add-and-search-words-data-structure/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=BTf05gs_8iU)

## Problem Idea

Support `addWord(word)` and `search(word)` where `word` in `search` may contain `'.'` wildcards that match **any** single letter.

---

## Intuition & Approaches

Insert into a standard Trie. During `search`, use DFS:
- For normal letters `ch`, follow `curr.children[ch]` iteratively.
- When `ch == "."`, branch recursively across **all** `child` nodes in `curr.children.values()` and return `True` if any branch matches.

::: details Optimal Python Solution — Time: O(L) insert, O(26^dots * L) worst-case search
```python
class TrieNode:
    def __init__(self) -> None:
        self.children: dict[str, "TrieNode"] = {}
        self.is_word = False


class WordDictionary:
    def __init__(self) -> None:
        self.root = TrieNode()

    def addWord(self, word: str) -> None:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                curr.children[ch] = TrieNode()
            curr = curr.children[ch]
        curr.is_word = True

    def search(self, word: str) -> bool:
        def dfs(idx: int, node: TrieNode) -> bool:
            curr = node
            for i in range(idx, len(word)):
                ch = word[i]
                if ch == ".":
                    return any(dfs(i + 1, child) for child in curr.children.values())
                if ch not in curr.children:
                    return False
                curr = curr.children[ch]
            return curr.is_word

        return dfs(0, self.root)
```
:::
