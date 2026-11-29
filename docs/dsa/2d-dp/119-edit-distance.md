# 72. Edit Distance

- **Pattern:** 2-D DP (Insert / Delete / Replace Operations)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/edit-distance/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=XYi2-LPrwm4)

## Problem Idea

Given `word1` and `word2`, return the minimum number of operations (**insert**, **delete**, or **replace** a character) required to convert `word1` into `word2`.

---

## Intuition & Approaches

Let `dp[i][j]` be the min edit distance between `word1[i:]` and `word2[j:]`:
- Bottom edge (`i == m`): `n - j` inserts; right edge (`j == n`): `m - i` deletes.
- If `word1[i] == word2[j]`: `dp[i][j] = dp[i + 1][j + 1]` (cost `0`).
- Else: `1 + min(dp[i][j + 1], dp[i + 1][j], dp[i + 1][j + 1])` (insert, delete, replace).

::: details Optimal Python Solution — Time: O(m * n), Space: O(m * n)
```python
class Solution:
    def minDistance(self, word1: str, word2: str) -> int:
        m, n = len(word1), len(word2)
        dp = [[0] * (n + 1) for _ in range(m + 1)]

        for i in range(m + 1):
            dp[i][n] = m - i
        for j in range(n + 1):
            dp[m][j] = n - j

        for i in range(m - 1, -1, -1):
            for j in range(n - 1, -1, -1):
                if word1[i] == word2[j]:
                    dp[i][j] = dp[i + 1][j + 1]
                else:
                    dp[i][j] = 1 + min(dp[i][j + 1], dp[i + 1][j], dp[i + 1][j + 1])

        return dp[0][0]
```
:::
