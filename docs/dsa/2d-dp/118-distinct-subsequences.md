# 115. Distinct Subsequences

- **Pattern:** 2-D DP (Two-String Subsequence Counting)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/distinct-subsequences/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=-RDzMJ33nx8)

## Problem Idea

Given strings `s` and `t`, return the number of **distinct subsequences** of `s` that equal `t`.

---

## Intuition & Approaches

Define `dfs(i, j)` = number of ways `s[i:]` forms `t[j:]`:
- Base cases: if `j == len(t)` → `1` (matched all of `t`!). If `i == len(s)` → `0`.
- If `s[i] == t[j]`: we can either **match** (`dfs(i + 1, j + 1)`) OR **skip `s[i]`** (`dfs(i + 1, j)`).
- Else: only skip `s[i]` (`dfs(i + 1, j)`).

::: details Optimal Python Solution — Time: O(m * n), Space: O(m * n)
```python
from functools import lru_cache


class Solution:
    def numDistinct(self, s: str, t: str) -> int:
        @lru_cache(None)
        def dfs(i: int, j: int) -> int:
            if j == len(t):
                return 1
            if i == len(s):
                return 0
            ways = dfs(i + 1, j)
            if s[i] == t[j]:
                ways += dfs(i + 1, j + 1)
            return ways

        return dfs(0, 0)
```
:::
