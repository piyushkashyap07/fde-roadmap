# 53. Maximum Subarray

- **Pattern:** Greedy (Kadane's Algorithm)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/maximum-subarray/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=5WZl3MMT0Eg)

## Problem Idea

Given an integer array `nums`, find the contiguous non-empty subarray with the **largest sum** and return its sum.

---

## Intuition & Approaches

If a running prefix sum `cur_sum` ever drops **below `0`**, carrying it forward can only hurt future elements—so reset `cur_sum = 0` before adding the next `num` (`cur_sum = max(num, cur_sum + num)`), and track `max_sum`.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def maxSubArray(self, nums: list[int]) -> int:
        best = nums[0]
        cur_sum = 0

        for num in nums:
            if cur_sum < 0:
                cur_sum = 0
            cur_sum += num
            best = max(best, cur_sum)

        return best
```
:::
