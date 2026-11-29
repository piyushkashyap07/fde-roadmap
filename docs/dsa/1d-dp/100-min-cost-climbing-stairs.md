# 746. Min Cost Climbing Stairs

- **Pattern:** 1-D DP (Bottom-Up Cost Recurrence)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/min-cost-climbing-stairs/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=ktmzAZWkEZ0)

## Problem Idea

Given `cost[i]` for each step, you can start at index `0` or `1` and climb `1` or `2` steps after paying `cost[i]`. Return the minimum cost to reach past the top (`len(cost)`).

---

## Intuition & Approaches

Append a `0` cost for the top landing (`cost.append(0)`), or compute backwards from `len(cost) - 3` down to `0`:
`cost[i] += min(cost[i + 1], cost[i + 2])`. Return `min(cost[0], cost[1])`.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def minCostClimbingStairs(self, cost: list[int]) -> int:
        prev2, prev1 = cost[0], cost[1]
        for i in range(2, len(cost)):
            curr = cost[i] + min(prev1, prev2)
            prev2, prev1 = prev1, curr
        return min(prev1, prev2)
```
:::
