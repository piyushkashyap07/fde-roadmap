# 139. Word Break

- **Pattern:** 1-D DP (Prefix / Suffix Segmentation)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/word-break/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=Sx9NNgInc3A)

## Problem Idea

Given string `s` and `wordDict`, return `True` if `s` can be segmented into a space-separated sequence of one or more dictionary words (words may be reused).

---

## Intuition & Approaches

Let `dp[i]` mean `s[i:]` can be segmented validly (`dp[len(s)] = True`).
Working backwards from `len(s) - 1` down to `0`, check each word `w` in `wordDict`: if `s[i : i + len(w)] == w` and `dp[i + len(w)]` is `True`, set `dp[i] = True` and `break`.

::: details Optimal Python Solution — Time: O(n * m * k), Space: O(n)
```python
class Solution:
    def wordBreak(self, s: str, wordDict: list[str]) -> bool:
        dp = [False] * (len(s) + 1)
        dp[len(s)] = True

        for i in range(len(s) - 1, -1, -1):
            for w in wordDict:
                if i + len(w) <= len(s) and s[i : i + len(w)] == w and dp[i + len(w)]:
                    dp[i] = True
                    break

        return dp[0]
```
:::
