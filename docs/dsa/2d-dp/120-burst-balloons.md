# 312. Burst Balloons

- **Pattern:** 2-D Interval DP (`last balloon burst` in `[l, r]`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/burst-balloons/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=VFskby7lUbw)

## Problem Idea

Given `nums` of balloon values (padded with `1` on both ends), bursting balloon `i` earns `nums[left] * nums[i] * nums[right]` coins from its remaining neighbors. Return the **maximum coins** collectible.

---

## Intuition & Approaches

If you pick which balloon to burst *first*, the left and right subarrays become coupled. **Flip the perspective:** pick which balloon `i` in `[l, r]` is burst **last**!
When `i` is burst last inside `(l - 1, r + 1)`, its neighbors are fixed (`nums[l - 1]` and `nums[r + 1]`), and the left `[l, i - 1]` and right `[i + 1, r]` subproblems become completely independent!

::: details Optimal Python Solution — Time: O(n^3), Space: O(n^2)
```python
from functools import lru_cache


class Solution:
    def maxCoins(self, nums: list[int]) -> int:
        arr = [1] + nums + [1]

        @lru_cache(None)
        def dfs(l: int, r: int) -> int:
            if l > r:
                return 0
            best = 0
            for i in range(l, r + 1):
                coins = arr[l - 1] * arr[i] * arr[r + 1]
                coins += dfs(l, i - 1) + dfs(i + 1, r)
                best = max(best, coins)
            return best

        return dfs(1, len(arr) - 2)
```
:::
