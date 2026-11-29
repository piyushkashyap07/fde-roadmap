# 97. Interleaving String

- **Pattern:** 2-D DP (`s1[i:]` & `s2[j:]` Forming `s3[i+j:]`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/interleaving-string/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=3Rw3p9LrgvE)

## Problem Idea

Given `s1`, `s2`, and `s3`, return `True` if `s3` is formed by an interleaving of `s1` and `s2` preserving relative order inside both strings.

---

## Intuition & Approaches

First check `len(s1) + len(s2) == len(s3)`.
Let `dp[i][j]` indicate whether `s1[i:]` and `s2[j:]` can form `s3[i + j:]` (`dp[m][n] = True`):
- If `i < m` and `s1[i] == s3[i + j]` and `dp[i + 1][j]` → `True`.
- If `j < n` and `s2[j] == s3[i + j]` and `dp[i][j + 1]` → `True`.

::: details Optimal Python Solution — Time: O(m * n), Space: O(m * n)
```python
class Solution:
    def isInterleave(self, s1: str, s2: str, s3: str) -> bool:
        m, n = len(s1), len(s2)
        if m + n != len(s3):
            return False

        dp = [[False] * (n + 1) for _ in range(m + 1)]
        dp[m][n] = True

        for i in range(m, -1, -1):
            for j in range(n, -1, -1):
                if i < m and s1[i] == s3[i + j] and dp[i + 1][j]:
                    dp[i][j] = True
                elif j < n and s2[j] == s3[i + j] and dp[i][j + 1]:
                    dp[i][j] = True

        return dp[0][0]
```
:::
