# 704. Binary Search

- **Pattern:** Binary Search (Classic Halving)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/binary-search/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=s4DPM8ct1pI)

## Problem Idea

Given a sorted array of distinct integers `nums` and a `target`, return `target`'s index in `O(log n)` time, or `-1` if not found.

---

## Intuition & Approaches

Maintain `[left, right]` inclusive bounds. Compute `mid = left + (right - left) // 2` (safe against integer overflow in fixed-width languages). Compare `nums[mid]` with `target` and discard half the search space each iteration.

::: details Optimal Python Solution — Time: O(log n), Space: O(1)
```python
class Solution:
    def search(self, nums: list[int], target: int) -> int:
        left, right = 0, len(nums) - 1

        while left <= right:
            mid = left + (right - left) // 2
            if nums[mid] > target:
                right = mid - 1
            elif nums[mid] < target:
                left = mid + 1
            else:
                return mid

        return -1
```
:::
