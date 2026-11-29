# 1143. Longest Common Subsequence

- **Pattern:** 2-D DP (Two-String Matching Grid)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/longest-common-subsequence/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=Ua0GhsJSlWM)

## Problem Idea

Given strings `text1` and `text2`, return the length of their **longest common subsequence** (characters in relative order, not necessarily contiguous).

---

## Intuition & Approaches

Define `dp[i][j]` = LCS of `text1[i:]` and `text2[j:]` (padded with an extra row/col of `0`s):
- If `text1[i] == text2[j]`: `1 + dp[i + 1][j + 1]` (diagonal!).
- Else: `max(dp[i + 1][j], dp[i][j + 1])`.

::: details Optimal Python Solution — Time: O(m * n), Space: O(m * n)
```python
class Solution:
    def longestCommonSubsequence(self, text1: str, text2: str) -> int:
        m, n = len(text1), len(text2)
        dp = [[0] * (n + 1) for _ in range(m + 1)]

        for i in range(m - 1, -1, -1):
            for j in range(n - 1, -1, -1):
                if text1[i] == text2[j]:
                    dp[i][j] = 1 + dp[i + 1][j + 1]
                else:
                    dp[i][j] = max(dp[i + 1][j], dp[i][j + 1])

        return dp[0][0]
```
:::
