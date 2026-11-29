# 73. Set Matrix Zeroes

- **Pattern:** Math & Geometry (In-Place First Row/Col Flag Markers)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/set-matrix-zeroes/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=T41rL0L3Pnw)

## Problem Idea

If any cell in an `m x n` `matrix` is `0`, set its entire row and column to `0` **in-place** (`O(1)` extra memory).

---

## Intuition & Approaches

Use **row `0`** and **column `0`** themselves as the marker arrays, plus a single boolean `row_zero = False` to track whether row `0` originally held a `0` (since `matrix[0][0]` cannot represent both row 0 and col 0 independently):
1. First pass: record zeroes into `matrix[0][c] = 0` and `matrix[r][0] = 0` (or `row_zero = True` when `r == 0`).
2. Second pass: zero inner cells `(1..rows-1, 1..cols-1)` using those markers.
3. Finally, zero column `0` if `matrix[0][0] == 0`, and zero row `0` if `row_zero` is `True`.

::: details Optimal Python Solution — Time: O(m * n), Space: O(1)
```python
class Solution:
    def setZeroes(self, matrix: list[list[int]]) -> None:
        rows, cols = len(matrix), len(matrix[0])
        row_zero = False

        for r in range(rows):
            for c in range(cols):
                if matrix[r][c] == 0:
                    matrix[0][c] = 0
                    if r > 0:
                        matrix[r][0] = 0
                    else:
                        row_zero = True

        for r in range(1, rows):
            for c in range(1, cols):
                if matrix[0][c] == 0 or matrix[r][0] == 0:
                    matrix[r][c] = 0

        if matrix[0][0] == 0:
            for r in range(rows):
                matrix[r][0] = 0

        if row_zero:
            for c in range(cols):
                matrix[0][c] = 0
```
:::
