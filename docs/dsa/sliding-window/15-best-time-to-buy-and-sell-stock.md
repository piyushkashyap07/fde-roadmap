# 121. Best Time to Buy and Sell Stock

- **Pattern:** Sliding Window (Buy Low / Sell High)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/best-time-to-buy-and-sell-stock/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=1pkOgXD63yU)

## Problem Idea

Given an array `prices` where `prices[i]` is the stock price on day `i`, find the maximum profit from **one** buy followed later by **one** sell. Return `0` if no profit is possible.

---

## Intuition & Approaches

### 1. Brute Force
Check every `(buy_day, sell_day)` pair with `buy_day < sell_day`.
- **Time:** `O(n^2)` · **Space:** `O(1)`

### 2. Optimal: Sliding Window / Track Running Minimum (`O(n)`)
Keep `left` as the lowest buy day seen so far and advance `right` day-by-day.
- If `prices[left] < prices[right]`, compute `profit = prices[right] - prices[left]` and update `max_profit`.
- Otherwise (`prices[right] <= prices[left]`), we found a cheaper buy day—jump `left = right`!

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        left = 0
        best = 0

        for right in range(1, len(prices)):
            if prices[left] < prices[right]:
                best = max(best, prices[right] - prices[left])
            else:
                left = right

        return best
```
:::
