# 130. Surrounded Regions

- **Pattern:** Graphs (Reverse Border DFS)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/surrounded-regions/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=9z2BunfoZ5Y)

## Problem Idea

Capture all `'O'` regions completely surrounded by `'X'` (flip them to `'X'`). Any `'O'` connected to the **board border** cannot be captured.

---

## Intuition & Approaches

1. Run DFS from every `'O'` on the **4 borders**, temporarily marking safe `'O'` cells as `'T'`.
2. Flip every remaining `'O'` (captured!) to `'X'`.
3. Restore every `'T'` back to `'O'`.

::: details Optimal Python Solution — Time: O(m * n), Space: O(m * n)
```python
class Solution:
    def solve(self, board: list[list[str]]) -> None:
        rows, cols = len(board), len(board[0])

        def mark_safe(r: int, c: int) -> None:
            if r < 0 or r >= rows or c < 0 or c >= cols or board[r][c] != "O":
                return
            board[r][c] = "T"
            mark_safe(r + 1, c)
            mark_safe(r - 1, c)
            mark_safe(r, c + 1)
            mark_safe(r, c - 1)

        for r in range(rows):
            for c in range(cols):
                if board[r][c] == "O" and (r in (0, rows - 1) or c in (0, cols - 1)):
                    mark_safe(r, c)

        for r in range(rows):
            for c in range(cols):
                if board[r][c] == "O":
                    board[r][c] = "X"
                elif board[r][c] == "T":
                    board[r][c] = "O"
```
:::
