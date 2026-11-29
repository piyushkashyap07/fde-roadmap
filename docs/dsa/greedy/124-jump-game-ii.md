# 45. Jump Game II

- **Pattern:** Greedy (1-D BFS Level Window `[l, r]`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/jump-game-ii/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=dJ7sWiOoK7g)

## Problem Idea

Assuming you can always reach the last index, return the **minimum number of jumps** needed to reach `len(nums) - 1` from index `0`.

---

## Intuition & Approaches

Track the current jump's reachable range `[l, r]`. Scan every `i` inside `[l, r]` to compute the furthest next landing `farthest = max(i + nums[i])`. Then shift the window to `[r + 1, farthest]` and increment `jumps += 1` until `r >= len(nums) - 1`.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def jump(self, nums: list[int]) -> int:
        jumps = 0
        l = r = 0

        while r < len(nums) - 1:
            farthest = 0
            for i in range(l, r + 1):
                farthest = max(farthest, i + nums[i])
            l = r + 1
            r = farthest
            jumps += 1

        return jumps
```
:::
