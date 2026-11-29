# 84. Largest Rectangle in Histogram

- **Pattern:** Monotonic Increasing Stack
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/largest-rectangle-in-histogram/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=zx5Sw9130L0)

## Problem Idea

Given an array `heights` representing histogram bars of width `1`, return the area of the largest rectangle that fits inside the histogram.

---

## Intuition & Approaches

### Optimal: Monotonic Increasing Stack of `(start_index, height)` (`O(n)`)
A rectangle of height `h` can extend rightward until we encounter a **shorter** bar (`heights[i] < h`).
- Maintain `(start, h)` on `stack` in increasing order of `h`.
- When `heights[i] < stack[-1][1]`, pop `(idx, height)` and compute area `height * (i - idx)`. Crucially, the new bar `heights[i]` can also extend **leftward** back to the last popped `idx`, so update `start = idx` before pushing `(start, heights[i])`!
- After the loop, any bars still in `stack` extend all the way to `len(heights)`.

::: details Optimal Python Solution — Time: O(n), Space: O(n)
```python
class Solution:
    def largestRectangleArea(self, heights: list[int]) -> int:
        max_area = 0
        stack: list[tuple[int, int]] = []  # (start_index, height)

        for i, h in enumerate(heights):
            start = i
            while stack and stack[-1][1] > h:
                idx, height = stack.pop()
                max_area = max(max_area, height * (i - idx))
                start = idx
            stack.append((start, h))

        n = len(heights)
        for idx, height in stack:
            max_area = max(max_area, height * (n - idx))

        return max_area
```
:::
