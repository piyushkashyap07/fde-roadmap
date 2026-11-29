# 695. Max Area of Island

- **Pattern:** Graphs (Grid DFS Area Counting)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/max-area-of-island/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=iJGr1OtmH0c)

## Problem Idea

Given a binary `m x n` grid (`1` = land, `0` = water), return the **maximum area** of any island (or `0` if none).

---

## Intuition & Approaches

Run DFS from every unvisited `1` cell, setting `grid[r][c] = 0` immediately on entry and returning `1 + sum(4 neighbors)`. Track `max(best, dfs(r, c))`.

::: details Optimal Python Solution — Time: O(m * n), Space: O(m * n)
```python
class Solution:
    def maxAreaOfIsland(self, grid: list[list[int]]) -> int:
        rows, cols = len(grid), len(grid[0])

        def dfs(r: int, c: int) -> int:
            if r < 0 or r >= rows or c < 0 or c >= cols or grid[r][c] == 0:
                return 0
            grid[r][c] = 0
            return (
                1
                + dfs(r + 1, c)
                + dfs(r - 1, c)
                + dfs(r, c + 1)
                + dfs(r, c - 1)
            )

        best = 0
        for r in range(rows):
            for c in range(cols):
                if grid[r][c] == 1:
                    best = max(best, dfs(r, c))
        return best
```
:::
