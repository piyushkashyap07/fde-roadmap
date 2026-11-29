# 42. Trapping Rain Water

- **Pattern:** Two Pointers (Running `left_max` & `right_max`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/trapping-rain-water/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=ZI2z5pq0TqA)

## Problem Idea

Given `height` representing an elevation map where the width of each bar is `1`, compute how much water can be trapped after raining.

---

## Intuition & Approaches

At any index `i`, water trapped above `i` is `min(max_left[i], max_right[i]) - height[i]`.

### 1. Prefix / Suffix Max Arrays
Precompute `max_left` and `max_right` arrays.
- **Time:** `O(n)` · **Space:** `O(n)`

### 2. Optimal: Two Pointers (`O(1)` Space)
Maintain `left_max = height[left]` and `right_max = height[right]`.
If `left_max < right_max`, the bottleneck at `left + 1` is **guaranteed** to be `left_max` (since `right_max` is already taller than `left_max`!), so advance `left += 1`, update `left_max`, and add `left_max - height[left]`. Otherwise do the mirror on `right`.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def trap(self, height: list[int]) -> int:
        if not height:
            return 0

        left, right = 0, len(height) - 1
        left_max, right_max = height[left], height[right]
        water = 0

        while left < right:
            if left_max < right_max:
                left += 1
                left_max = max(left_max, height[left])
                water += left_max - height[left]
            else:
                right -= 1
                right_max = max(right_max, height[right])
                water += right_max - height[right]

        return water
```
:::
