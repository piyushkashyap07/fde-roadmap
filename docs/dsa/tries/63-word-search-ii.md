# 212. Word Search II

- **Pattern:** Trie + Grid Backtracking
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/word-search-ii/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=asbcE9mZz_U)

## Problem Idea

Given an `m x n` grid of letters `board` and a list of strings `words`, return all words from `words` that can be formed by sequentially adjacent (up/down/left/right) cells without reusing a cell within the same word.

---

## Intuition & Approaches

Running `Word Search I` separately for each of 30,000 words repeats grid walks. Instead, insert all `words` into **one Trie**, then run a single DFS from each board cell `(r, c)`—immediately pruning any path whose prefix doesn't exist in the Trie! Store the completed word in a `res` set (or clear `node.word = None` on match) to avoid duplicates.

::: details Optimal Python Solution — Time: O(M * N * 4 * 3^(L-1)), Space: O(total word chars)
```python
class TrieNode:
    def __init__(self) -> None:
        self.children: dict[str, "TrieNode"] = {}
        self.word: str | None = None


class Solution:
    def findWords(self, board: list[list[str]], words: list[str]) -> list[str]:
        root = TrieNode()
        for w in words:
            curr = root
            for ch in w:
                if ch not in curr.children:
                    curr.children[ch] = TrieNode()
                curr = curr.children[ch]
            curr.word = w

        rows, cols = len(board), len(board[0])
        res: list[str] = []

        def dfs(r: int, c: int, node: TrieNode) -> None:
            ch = board[r][c]
            if ch not in node.children:
                return
            nxt = node.children[ch]
            if nxt.word is not None:
                res.append(nxt.word)
                nxt.word = None  # prevent duplicate appends

            board[r][c] = "#"
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < rows and 0 <= nc < cols and board[nr][nc] != "#":
                    dfs(nr, nc, nxt)
            board[r][c] = ch

            # Optional pruning of exhausted leaf nodes for huge word lists
            if not nxt.children:
                del node.children[ch]

        for r in range(rows):
            for c in range(cols):
                dfs(r, c, root)

        return res
```
:::
