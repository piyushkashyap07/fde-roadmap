# 338. Counting Bits

- **Pattern:** Bit Manipulation + 1-D DP (`1 + dp[i - offset]`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/counting-bits/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=RyBM56RIWrM)

## Problem Idea

Given integer `n`, return an array `ans` of length `n + 1` where `ans[i]` is the number of `1` bits in `i`—in **`O(n)` time**.

---

## Intuition & Approaches

Track the most recent power of 2 (`offset = 1, 2, 4, 8, ...`). Whenever `offset * 2 == i`, update `offset = i`. Then every number `i` simply repeats `i - offset` with one extra leading bit (`dp[i] = 1 + dp[i - offset]`)—or equivalently `dp[i] = dp[i >> 1] + (i & 1)`!

::: details Optimal Python Solution — Time: O(n), Space: O(1) extra
```python
class Solution:
    def countBits(self, n: int) -> list[int]:
        dp = [0] * (n + 1)
        offset = 1

        for i in range(1, n + 1):
            if offset * 2 == i:
                offset = i
            dp[i] = 1 + dp[i - offset]

        return dp
```
:::
