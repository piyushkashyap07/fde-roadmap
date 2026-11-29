# 875. Koko Eating Bananas

- **Pattern:** Binary Search on Answer Space
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/koko-eating-bananas/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=U2SozAs9RzA)

## Problem Idea

Given banana `piles` and `h` hours (`h >= len(piles)`), find the **minimum** integer eating speed `k` (bananas/hour) so Koko finishes all piles within `h` hours. Each hour she eats from one pile (`ceil(p / k)` hours per pile).

---

## Intuition & Approaches

The eating speed `k` lies between `1` and `max(piles)`. Since total hours needed is **monotonically decreasing** as `k` grows:
- Binary search `k` in `[1, max(piles)]`.
- If `hours(k) <= h`, `k` works—record `best = min(best, k)` and try smaller speeds (`right = k - 1`).
- Otherwise `k` is too slow (`left = k + 1`).

::: details Optimal Python Solution — Time: O(n log max(piles)), Space: O(1)
```python
import math


class Solution:
    def minEatingSpeed(self, piles: list[int], h: int) -> int:
        left, right = 1, max(piles)
        best = right

        while left <= right:
            k = (left + right) // 2
            hours = sum(math.ceil(p / k) for p in piles)

            if hours <= h:
                best = k
                right = k - 1
            else:
                left = k + 1

        return best
```
:::
