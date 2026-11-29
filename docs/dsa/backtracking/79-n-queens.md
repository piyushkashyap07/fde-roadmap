# 51. N-Queens

- **Pattern:** Backtracking (`col`, `r + c`, `r - c` Diagonal Sets)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/n-queens/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=Ph95IHmRp5M)

## Problem Idea

Place `n` queens on an `n x n` chessboard such that no two queens attack each other (no shared row, column, or diagonal). Return all distinct board configurations.

---

## Intuition & Approaches

Place **one queen per row** (`r = 0..n-1`), which guarantees no shared rows. Track attacked columns and both diagonals in `O(1)` using three sets:
- `cols`: `c`
- Positive diagonal (`/`): `r + c` is constant
- Negative diagonal (`\`): `r - c` is constant

::: details Optimal Python Solution — Time: O(n!), Space: O(n^2) board state
```python
class Solution:
    def solveNQueens(self, n: int) -> list[list[str]]:
        cols: set[int] = set()
        pos_diag: set[int] = set()  # r + c
        neg_diag: set[int] = set()  # r - c

        board = [["."] * n for _ in range(n)]
        res: list[list[str]] = []

        def backtrack(r: int) -> None:
            if r == n:
                res.append(["".join(row) for row in board])
                return

            for c in range(n):
                if c in cols or (r + c) in pos_diag or (r - c) in neg_diag:
                    continue

                cols.add(c)
                pos_diag.add(r + c)
                neg_diag.add(r - c)
                board[r][c] = "Q"

                backtrack(r + 1)

                cols.remove(c)
                pos_diag.remove(r + c)
                neg_diag.remove(r - c)
                board[r][c] = "."

        backtrack(0)
        return res
```
:::
