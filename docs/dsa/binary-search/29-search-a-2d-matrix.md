# 74. Search a 2D Matrix

- **Pattern:** Binary Search (2-Pass Row + Column Search)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/search-a-2d-matrix/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=Ber2pi2C0j0)

## Problem Idea

Search for `target` in an `m x n` matrix where each row is sorted left-to-right and the first element of each row is greater than the last element of the previous row, in `O(log(m * n))` time.

---

## Intuition & Approaches

### Optimal: Binary Search the Candidate Row, Then Binary Search Inside That Row
1. Binary search vertically (`top..bottom`) to find the only row where `matrix[row][0] <= target <= matrix[row][-1]`.
2. If no such row exists, return `False`.
3. Binary search horizontally across that single row (`O(log m + log n) = O(log(m * n))`).

::: details Optimal Python Solution — Time: O(log(m * n)), Space: O(1)
```python
class Solution:
    def searchMatrix(self, matrix: list[list[int]], target: int) -> bool:
        rows, cols = len(matrix), len(matrix[0])
        top, bottom = 0, rows - 1

        while top <= bottom:
            row = (top + bottom) // 2
            if target > matrix[row][-1]:
                top = row + 1
            elif target < matrix[row][0]:
                bottom = row - 1
            else:
                break
        else:
            return False

        row = (top + bottom) // 2
        left, right = 0, cols - 1
        while left <= right:
            mid = (left + right) // 2
            if target > matrix[row][mid]:
                left = mid + 1
            elif target < matrix[row][mid]:
                right = mid - 1
            else:
                return True

        return False
```
:::
