# 62. Unique Paths

- **Pattern:** 2-D DP (Space-Optimized Rolling Row)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/unique-paths/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=IlEsdxuD4lY)

## Problem Idea

A robot starts at `(0, 0)` on an `m x n` grid and can only move **down** or **right**. How many unique paths reach `(m - 1, n - 1)`?

---

## Intuition & Approaches

`paths(r, c) = paths(r + 1, c) + paths(r, c + 1)`, with the bottom row and rightmost column equal to `1`. Keep just **one 1-D row** `row = [1] * n` and update right-to-left `m - 1` times in `O(n)` space!

::: details Optimal Python Solution — Time: O(m * n), Space: O(n)
```python
class Solution:
    def uniquePaths(self, m: int, n: int) -> int:
        row = [1] * n
        for _ in range(m - 1):
            for c in range(n - 2, -1, -1):
                row[c] += row[c + 1]
        return row[0]
```
:::
