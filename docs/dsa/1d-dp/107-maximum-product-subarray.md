# 152. Maximum Product Subarray

- **Pattern:** 1-D DP (Track Both `cur_max` and `cur_min`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/maximum-product-subarray/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=lXVy6YWFcRM)

## Problem Idea

Find the contiguous non-empty subarray within `nums` (which may contain negative numbers and zeros) that has the **largest product**.

---

## Intuition & Approaches

Because multiplying by a **negative number flips sign** (turning the most negative product into the largest positive!), track **both** `cur_max` and `cur_min` ending at the current element:
- At `n`, candidates are `(n, n * cur_max, n * cur_min)`.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def maxProduct(self, nums: list[int]) -> int:
        best = max(nums)
        cur_min = cur_max = 1

        for n in nums:
            tmp = n * cur_max
            cur_max = max(n, tmp, n * cur_min)
            cur_min = min(n, tmp, n * cur_min)
            best = max(best, cur_max)

        return best
```
:::
