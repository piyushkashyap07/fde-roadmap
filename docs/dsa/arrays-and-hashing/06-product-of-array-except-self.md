# 238. Product of Array Except Self

- **Pattern:** Arrays & Hashing (Prefix & Postfix Products)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/product-of-array-except-self/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=bNvIQI2wAjk)

## Problem Idea

Given an integer array `nums`, return an array `res` where `res[i]` equals the product of all elements of `nums` except `nums[i]`—in **`O(n)` time** and **without using division**.

---

## Intuition & Approaches

### 1. Separate Prefix and Postfix Arrays
`res[i] = prefix_product(0..i-1) * postfix_product(i+1..n-1)`.
- **Time:** `O(n)` · **Space:** `O(n)` extra arrays.

### 2. Optimal: Two Passes Directly in Output Array (`O(1)` Extra Space)
1. Forward pass: store the running **prefix** product before index `i` inside `res[i]`.
2. Backward pass: maintain a scalar `postfix = 1`, multiply `res[i] *= postfix`, then update `postfix *= nums[i]`.

::: details Optimal Python Solution — Time: O(n), Space: O(1) extra
```python
class Solution:
    def productExceptSelf(self, nums: list[int]) -> list[int]:
        res = [1] * len(nums)

        prefix = 1
        for i, num in enumerate(nums):
            res[i] = prefix
            prefix *= num

        postfix = 1
        for i in range(len(nums) - 1, -1, -1):
            res[i] *= postfix
            postfix *= nums[i]

        return res
```
:::
