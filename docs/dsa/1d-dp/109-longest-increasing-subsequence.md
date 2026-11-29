# 300. Longest Increasing Subsequence

- **Pattern:** 1-D DP (`O(n^2)`) / Patience Binary Search (`O(n log n)`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/longest-increasing-subsequence/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=cjWnW0hdF1Y)

## Problem Idea

Given `nums`, return the length of the longest **strictly increasing** subsequence.

---

## Intuition & Approaches

1. **1-D DP (`O(n^2)`):** `dp[i]` = LIS starting at `i` (initialized to `1`). For `j > i`, if `nums[i] < nums[j]`, `dp[i] = max(dp[i], 1 + dp[j])`.
2. **Patience Sorting + `bisect_left` (`O(n log n)`):** Maintain `tails`, where `tails[k]` is the smallest possible ending value of an increasing subsequence of length `k + 1`.

::: details Optimal Python Solution — Time: O(n log n) Patience / O(n^2) DP
```python
from bisect import bisect_left


class Solution:
    def lengthOfLIS(self, nums: list[int]) -> int:
        tails: list[int] = []
        for num in nums:
            idx = bisect_left(tails, num)
            if idx == len(tails):
                tails.append(num)
            else:
                tails[idx] = num
        return len(tails)
```
:::
