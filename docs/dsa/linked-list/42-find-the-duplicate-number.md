# 287. Find the Duplicate Number

- **Pattern:** Linked List Cycle Detection on Array Indices (Floyd's Algorithm)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/find-the-duplicate-number/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=wjYnzkAhcNk)

## Problem Idea

Given an array `nums` containing `n + 1` integers where each integer is in `[1, n]`, find the single repeated number **without modifying `nums`** and using only **`O(1)` extra space**.

---

## Intuition & Approaches

Treat each value `nums[i]` as a pointer to index `nums[i]`. Because values are `1..n` (never `0`), index `0` is guaranteed to sit outside the cycle, and the duplicate value creates the exact **cycle entrance**!
1. Phase 1: Move `slow = nums[slow]` and `fast = nums[nums[fast]]` until `slow == fast`.
2. Phase 2: Start `slow2 = 0` and advance `slow = nums[slow]` and `slow2 = nums[slow2]` by 1 step each until `slow == slow2`—their meeting point is the duplicate number.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def findDuplicate(self, nums: list[int]) -> int:
        slow = fast = 0
        while True:
            slow = nums[slow]
            fast = nums[nums[fast]]
            if slow == fast:
                break

        slow2 = 0
        while True:
            slow = nums[slow]
            slow2 = nums[slow2]
            if slow == slow2:
                return slow
```
:::
