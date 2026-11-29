# 167. Two Sum II — Input Array Is Sorted

- **Pattern:** Two Pointers (Sorted Array Convergence)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=cQ1Oz4ckceM)

## Problem Idea

Given a **1-indexed** array of integers `numbers` already sorted in non-decreasing order, find two numbers adding up to `target` and return `[index1, index2]` using **`O(1)` extra space**.

---

## Intuition & Approaches

### Why Sorted Order Eliminates the Hash Map
With `left = 0` and `right = len(numbers) - 1`:
- If `numbers[left] + numbers[right] > target`, the sum is too large—move `right -= 1` to decrease it.
- If the sum is `< target`, move `left += 1` to increase it.
- Otherwise return `[left + 1, right + 1]` (1-indexed!).

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def twoSum(self, numbers: list[int], target: int) -> list[int]:
        left, right = 0, len(numbers) - 1

        while left < right:
            curr = numbers[left] + numbers[right]
            if curr > target:
                right -= 1
            elif curr < target:
                left += 1
            else:
                return [left + 1, right + 1]

        return []
```
:::
