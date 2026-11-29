# 79. Word Search

- **Pattern:** Backtracking on 2D Grid
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/word-search/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=pfiQ_PS1g8E)

## Problem Idea

Given an `m x n` grid of characters `board` and a string `word`, return `True` if `word` exists along adjacent horizontal/vertical cells without reusing any cell.

---

## Intuition & Approaches

From each cell `(r, c)`, run DFS matching `word[i]`:
- Temporarily mark `board[r][c] = "#"` (in-place visited marker—zero extra `set` overhead!) and restore it to `saved` when backtracking.
- *(Speed tip: if `word` starts with a rarer character from the end than the front, reversing `word` cuts search branching significantly!)*

::: details Optimal Python Solution — Time: O(m * n * 4^len(word)), Space: O(len(word))
```python
class Solution:
    def exist(self, board: list[list[str]], word: str) -> bool:
        rows, cols = len(board), len(board[0])

        def dfs(r: int, c: int, i: int) -> bool:
            if i == len(word):
                return True
            if (
                r < 0
                or r >= rows
                or c < 0
                or c >= cols
                or board[r][c] != word[i]
            ):
                return False

            saved = board[r][c]
            board[r][c] = "#"
            found = (
                dfs(r + 1, c, i + 1)
                or dfs(r - 1, c, i + 1)
                or dfs(r, c + 1, i + 1)
                or dfs(r, c - 1, i + 1)
            )
            board[r][c] = saved
            return found

        for r in range(rows):
            for c in range(cols):
                if dfs(r, c, 0):
                    return True
        return False
```
:::
