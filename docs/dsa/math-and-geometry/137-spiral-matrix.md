# 54. Spiral Matrix

- **Pattern:** Math & Geometry (Shrinking `top/bottom/left/right` Boundaries)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/spiral-matrix/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=BJnMZNwUk1M)

## Problem Idea

Given an `m x n` `matrix`, return all elements of the matrix in **clockwise spiral order**.

---

## Intuition & Approaches

Keep 4 exclusive-end boundaries `left = 0, right = cols` and `top = 0, bottom = rows`:
1. Traverse top row (`left..right-1`), then `top += 1`.
2. Traverse right col (`top..bottom-1`), then `right -= 1`.
3. **Check `if not (left < right and top < bottom): break`** (prevents double-counting on single-row/single-column matrices!).
4. Traverse bottom row (`right-1..left`), then `bottom -= 1`.
5. Traverse left col (`bottom-1..top`), then `left += 1`.

::: details Optimal Python Solution — Time: O(m * n), Space: O(1) extra
```python
class Solution:
    def spiralOrder(self, matrix: list[list[int]]) -> list[int]:
        res: list[int] = []
        left, right = 0, len(matrix[0])
        top, bottom = 0, len(matrix)

        while left < right and top < bottom:
            for c in range(left, right):
                res.append(matrix[top][c])
            top += 1

            for r in range(top, bottom):
                res.append(matrix[r][right - 1])
            right -= 1

            if not (left < right and top < bottom):
                break

            for c in range(right - 1, left - 1, -1):
                res.append(matrix[bottom - 1][c])
            bottom -= 1

            for r in range(bottom - 1, top - 1, -1):
                res.append(matrix[r][left])
            left += 1

        return res
```
:::
