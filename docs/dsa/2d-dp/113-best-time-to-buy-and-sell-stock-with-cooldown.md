# 309. Best Time to Buy and Sell Stock with Cooldown

- **Pattern:** 2-D DP (`(index, can_buy)` State Machine)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/best-time-to-buy-and-sell-stock-with-cooldown/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=I7j0F7AHpb8)

## Problem Idea

Maximize profit with unlimited stock transactions, except **after selling you must wait 1 cooldown day** before buying again.

---

## Intuition & Approaches

Track `dfs(i, buying)`:
- If `buying` is `True`: either **buy** (`dfs(i + 1, False) - prices[i]`) or **cooldown** (`dfs(i + 1, True)`).
- If `buying` is `False`: either **sell** (jump to `i + 2` for mandatory 1-day cooldown: `dfs(i + 2, True) + prices[i]`) or **cooldown** (`dfs(i + 1, False)`).

::: details Optimal Python Solution — Time: O(n), Space: O(n) memo / O(1) state-machine
```python
from functools import lru_cache


class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        @lru_cache(None)
        def dfs(i: int, buying: bool) -> int:
            if i >= len(prices):
                return 0
            cooldown = dfs(i + 1, buying)
            if buying:
                buy = dfs(i + 1, False) - prices[i]
                return max(buy, cooldown)
            sell = dfs(i + 2, True) + prices[i]
            return max(sell, cooldown)

        return dfs(0, True)
```
:::
