# 134. Gas Station

- **Pattern:** Greedy (Total Gas Check + Tank Reset)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/gas-station/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=lJwbPZGo05A)

## Problem Idea

Along a circular route with `gas[i]` fuel and `cost[i]` to reach station `i + 1`, find the unique starting station index that lets you complete the full loop, or `-1`.

---

## Intuition & Approaches

1. If `sum(gas) < sum(cost)`, no circuit is possible → return `-1`.
2. Otherwise a valid start **definitely** exists! Walk `0..n-1` tracking `tank += gas[i] - cost[i]`. Whenever `tank < 0`, none of the stations from `start..i` can be the valid start—reset `tank = 0` and set `start = i + 1`.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def canCompleteCircuit(self, gas: list[int], cost: list[int]) -> int:
        if sum(gas) < sum(cost):
            return -1

        total = 0
        start = 0
        for i in range(len(gas)):
            total += gas[i] - cost[i]
            if total < 0:
                total = 0
                start = i + 1

        return start
```
:::
