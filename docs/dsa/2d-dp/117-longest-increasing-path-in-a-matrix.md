# 329. Longest Increasing Path in a Matrix

- **Pattern:** 2-D DP (Grid DFS + Memoization)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/longest-increasing-path-in-a-matrix/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=wCc_nd-GiEc)

## Problem Idea

Given an `m x n` integer `matrix`, return the length of the longest **strictly increasing** path (moving up, down, left, or right).

---

## Intuition & Approaches

Because paths must be **strictly increasing**, cycles are impossible—no `visited` set is needed!
Memoize `dfs(r, c, prev_val)` (keyed by `(r, c)`):
- If out of bounds or `matrix[r][c] <= prev_val`, return `0`.
- Otherwise return `1 + max(dfs(nr, nc, matrix[r][c]) for 4 neighbors)` and cache it in `dp[(r, c)]`.

::: details Optimal Python Solution — Time: O(m * n), Space: O(m * n)
```python
class Solution:
    def longestIncreasingPath(self, matrix: list[list[int]]) -> int:
        rows, cols = len(matrix), len(matrix[0])
        dp: dict[tuple[int, int], int] = {}

        def dfs(r: int, c: int, prev_val: int) -> int:
            if r < 0 or r >= rows or c < 0 or c >= cols or matrix[r][c] <= prev_val:
                return 0
            if (r, c) in dp:
                return dp[(r, c)]

            val = matrix[r][c]
            best = 1 + max(
                dfs(r + 1, c, val),
                dfs(r - 1, c, val),
                dfs(r, c + 1, val),
                dfs(r, c - 1, val),
            )
            dp[(r, c)] = best
            return best

        return max(dfs(r, c, -1) for r in range(rows) for c in range(cols))
```
:::
