# 48. Rotate Image

- **Pattern:** Math & Geometry (4-Way Layer Rotation / Transpose + Reverse)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/rotate-image/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=fMSJSS7eO1w)

## Problem Idea

Rotate an `n x n` 2D matrix **90 degrees clockwise in-place** (`O(1)` extra space).

---

## Intuition & Approaches

1. **Layer-by-layer 4-way swap:** Maintain `[l, r]` (and `top = l, bottom = r`), rotating each ring's 4 corners in reverse order so you only need one `top_left` temporary variable.
2. **Transpose + Reverse Rows:** Swap `matrix[i][j]` with `matrix[j][i]`, then reverse every row.

::: details Optimal Python Solution — Time: O(n^2), Space: O(1)
```python
class Solution:
    def rotate(self, matrix: list[list[int]]) -> None:
        left, right = 0, len(matrix) - 1

        while left < right:
            for i in range(right - left):
                top, bottom = left, right
                top_left = matrix[top][left + i]
                matrix[top][left + i] = matrix[bottom - i][left]
                matrix[bottom - i][left] = matrix[bottom][right - i]
                matrix[bottom][right - i] = matrix[top + i][right]
                matrix[top + i][right] = top_left
            left += 1
            right -= 1
```
:::
