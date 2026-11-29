# 494. Target Sum

- **Pattern:** 2-D DP (`(index, running_total)` Memoization / Tabulation)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/target-sum/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=g0npyaQtAQM)

## Problem Idea

Assign `+` or `-` before each integer in `nums`. Return how many ways the expression evaluates to `target`.

---

## Intuition & Approaches

Memoize `(i, total)` via `@lru_cache(None)` (or a `dict` counting ways at each step):
At index `i`, branch to `dfs(i + 1, total + nums[i]) + dfs(i + 1, total - nums[i])`.

::: details Optimal Python Solution — Time: O(n * sum(nums)), Space: O(n * sum(nums))
```python
from collections import defaultdict


class Solution:
    def findTargetSumWays(self, nums: list[int], target: int) -> int:
        dp: dict[int, int] = {0: 1}
        for num in nums:
            next_dp: dict[int, int] = defaultdict(int)
            for total, cnt in dp.items():
                next_dp[total + num] += cnt
                next_dp[total - num] += cnt
            dp = next_dp
        return dp.get(target, 0)
```
:::
