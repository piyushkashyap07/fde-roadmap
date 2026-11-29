# 153. Find Minimum in Rotated Sorted Array

- **Pattern:** Binary Search (Pivot Detection)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/find-minimum-in-rotated-sorted-array/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=nIVW4P8b1VA)

## Problem Idea

Given a rotated ascending array of unique elements, find the minimum element in `O(log n)` time.

---

## Intuition & Approaches

- If the current window `[left, right]` is already sorted (`nums[left] < nums[right]`), `nums[left]` is the minimum—update `best` and break!
- Otherwise check `mid`: update `best = min(best, nums[mid])`. If `nums[mid] >= nums[left]`, `mid` sits in the left rotated portion (all larger values), so search **right** (`left = mid + 1`); else search **left** (`right = mid - 1`).

::: details Optimal Python Solution — Time: O(log n), Space: O(1)
```python
class Solution:
    def findMin(self, nums: list[int]) -> int:
        best = nums[0]
        left, right = 0, len(nums) - 1

        while left <= right:
            if nums[left] < nums[right]:
                best = min(best, nums[left])
                break

            mid = (left + right) // 2
            best = min(best, nums[mid])
            if nums[mid] >= nums[left]:
                left = mid + 1
            else:
                right = mid - 1

        return best
```
:::
