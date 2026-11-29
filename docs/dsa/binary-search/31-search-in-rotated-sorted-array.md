# 33. Search in Rotated Sorted Array

- **Pattern:** Binary Search (Identify Sorted Half)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/search-in-rotated-sorted-array/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=U8XENwh8Oy8)

## Problem Idea

Given an ascending array of distinct integers rotated at an unknown pivot, search for `target` in `O(log n)` time (return `-1` if absent).

---

## Intuition & Approaches

At every `mid`, **at least one half** (`[left, mid]` or `[mid, right]`) is strictly sorted:
- If `nums[left] <= nums[mid]`, the **left half** is sorted: check if `nums[left] <= target < nums[mid]` to go left, else go right.
- Otherwise the **right half** is sorted: check if `nums[mid] < target <= nums[right]` to go right, else go left.

::: details Optimal Python Solution — Time: O(log n), Space: O(1)
```python
class Solution:
    def search(self, nums: list[int], target: int) -> int:
        left, right = 0, len(nums) - 1

        while left <= right:
            mid = (left + right) // 2
            if nums[mid] == target:
                return mid

            if nums[left] <= nums[mid]:
                if nums[left] <= target < nums[mid]:
                    right = mid - 1
                else:
                    left = mid + 1
            else:
                if nums[mid] < target <= nums[right]:
                    left = mid + 1
                else:
                    right = mid - 1

        return -1
```
:::
