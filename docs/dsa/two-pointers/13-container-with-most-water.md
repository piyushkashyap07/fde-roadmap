# 11. Container With Most Water

- **Pattern:** Two Pointers (Greedy Height Shrinking)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/container-with-most-water/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=UuiTKBwPgAo)

## Problem Idea

Given an array `height` of vertical lines, pick two lines `(left, right)` that together with the x-axis hold the **maximum area of water**: `(right - left) * min(height[left], height[right])`.

---

## Intuition & Approaches

### 1. Brute Force
Test every pair `(i, j)`.
- **Time:** `O(n^2)` · **Space:** `O(1)`

### 2. Optimal: Start Widest & Move the Shorter Wall (`O(n)`)
Start with maximum width (`left = 0`, `right = len(height) - 1`). As the pointers move inward, width strictly shrinks—so the **only** way to get a larger area is to find a **taller limiting wall**. Always move the pointer at the shorter height (`height[left] < height[right]`).

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def maxArea(self, height: list[int]) -> int:
        left, right = 0, len(height) - 1
        best = 0

        while left < right:
            area = (right - left) * min(height[left], height[right])
            best = max(best, area)
            if height[left] < height[right]:
                left += 1
            else:
                right -= 1

        return best
```
:::
