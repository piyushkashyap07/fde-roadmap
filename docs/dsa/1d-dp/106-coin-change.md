# 322. Coin Change

- **Pattern:** 1-D DP (Unbounded Knapsack Min Coins)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/coin-change/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=H9bfqozjoqs)

## Problem Idea

Given coin denominations `coins` and `amount`, return the **fewest number of coins** needed to make `amount` (or `-1` if impossible).

---

## Intuition & Approaches

Greedy fails on coins like `[1, 3, 4]` for `amount = 6` (`4+1+1 = 3` coins vs. optimal `3+3 = 2` coins).
Instead, compute `dp[a]` = minimum coins for sum `a`:
- `dp[0] = 0`, all others initialized to `amount + 1`.
- For `a` from `1..amount`, for each coin `c <= a`: `dp[a] = min(dp[a], 1 + dp[a - c])`.

::: details Optimal Python Solution — Time: O(amount * len(coins)), Space: O(amount)
```python
class Solution:
    def coinChange(self, coins: list[int], amount: int) -> int:
        dp = [amount + 1] * (amount + 1)
        dp[0] = 0

        for a in range(1, amount + 1):
            for c in coins:
                if a - c >= 0:
                    dp[a] = min(dp[a], 1 + dp[a - c])

        return dp[amount] if dp[amount] != amount + 1 else -1
```
:::
