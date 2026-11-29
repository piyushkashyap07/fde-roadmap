# 268. Missing Number

- **Pattern:** Bit Manipulation (XOR Cancellation / Gauss Sum)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/missing-number/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=WnPLSRLSANE)

## Problem Idea

Given an array `nums` of `n` distinct numbers taken from `[0, n]`, find the **one number** missing from the range in `O(n)` time and `O(1)` space.

---

## Intuition & Approaches

1. **XOR Trick:** Start `res = len(nums)`, then for every `i, num` do `res ^= i ^ num`. Every present number cancels with its index, leaving the missing number!
2. **Sum Trick:** `res += i - num` starting from `len(nums)` (avoids overflow even in 32-bit languages).

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def missingNumber(self, nums: list[int]) -> int:
        res = len(nums)
        for i, num in enumerate(nums):
            res ^= i ^ num
        return res
```
:::
