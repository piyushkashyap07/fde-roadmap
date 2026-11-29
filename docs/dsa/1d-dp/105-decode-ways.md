# 91. Decode Ways

- **Pattern:** 1-D DP (1-Digit vs. 2-Digit Decodings)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/decode-ways/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=6aEyTjOwlJU)

## Problem Idea

`'A'..'Z'` map to `"1".."26"`. Given a digit string `s`, return the total number of ways to decode it.

---

## Intuition & Approaches

Scan backward (or forward with `dp[0] = 1`):
- If `s[i] == "0"`, `dp[i] = 0` (cannot start a valid letter).
- Otherwise `ways = dp[i + 1]` (1-digit decode), plus `dp[i + 2]` if `s[i : i + 2]` is between `"10"` and `"26"`.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def numDecodings(self, s: str) -> int:
        next1, next2 = 1, 0  # dp[i+1], dp[i+2]

        for i in range(len(s) - 1, -1, -1):
            if s[i] == "0":
                curr = 0
            else:
                curr = next1
                if i + 1 < len(s) and 10 <= int(s[i : i + 2]) <= 26:
                    curr += next2
            next1, next2 = curr, next1

        return next1
```
:::
