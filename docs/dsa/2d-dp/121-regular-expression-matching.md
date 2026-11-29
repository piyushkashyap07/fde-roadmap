# 10. Regular Expression Matching

- **Pattern:** 2-D DP (`(i, j)` Matching with `.` and `*`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/regular-expression-matching/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=HAA8mgxlov8)

## Problem Idea

Implement regex matching for string `s` and pattern `p` supporting `'.'` (matches any single character) and `'*'` (matches zero or more of the **preceding** element). Must match the **entire** string `s`.

---

## Intuition & Approaches

Memoize `dfs(i, j)` (`s[i:]` matches `p[j:]`):
- Check `match = i < len(s) and (s[i] == p[j] or p[j] == ".")`.
- **Look ahead for `'*'` (`j + 1 < len(p) and p[j + 1] == "*"`):**
  1. Use `*` **0 times**: `dfs(i, j + 2)`
  2. Use `*` **1+ times** (only if `match`): `dfs(i + 1, j)`
- Otherwise require `match and dfs(i + 1, j + 1)`.

::: details Optimal Python Solution — Time: O(m * n), Space: O(m * n)
```python
from functools import lru_cache


class Solution:
    def isMatch(self, s: str, p: str) -> bool:
        @lru_cache(None)
        def dfs(i: int, j: int) -> bool:
            if i >= len(s) and j >= len(p):
                return True
            if j >= len(p):
                return False

            match = i < len(s) and (s[i] == p[j] or p[j] == ".")
            if j + 1 < len(p) and p[j + 1] == "*":
                return dfs(i, j + 2) or (match and dfs(i + 1, j))
            if match:
                return dfs(i + 1, j + 1)
            return False

        return dfs(0, 0)
```
:::
