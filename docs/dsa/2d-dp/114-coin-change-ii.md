# 518. Coin Change II

- **Pattern:** 2-D DP (Unbounded Knapsack — Combinations Count)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/coin-change-ii/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=Mjy4hd2xgrs)

## Problem Idea

Given `amount` and `coins`, return the number of **unique combinations** that make up `amount` (infinite supply of each coin).

---

## Intuition & Approaches

To count combinations (not permutations!), iterate **coins in the outer loop** and **amounts `a` from `c..amount` in the inner loop**:
`dp[a] += dp[a - c]` (`dp[0] = 1`). Processing one coin denomination at a time guarantees coin order never duplicates!

::: details Optimal Python Solution — Time: O(len(coins) * amount), Space: O(amount)
```python
class Solution:
    def change(self, amount: int, coins: list[int]) -> int:
        dp = [0] * (amount + 1)
        dp[0] = 1

        for c in coins:
            for a in range(c, amount + 1):
                dp[a] += dp[a - c]

        return dp[amount]
```
:::
