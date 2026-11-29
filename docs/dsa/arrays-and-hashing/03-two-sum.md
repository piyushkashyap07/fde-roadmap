# 1. Two Sum

- **Pattern:** Arrays & Hashing (`dict` complement lookup)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/two-sum/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=KLlXCFG5TnA)

## Problem Idea

Given an array of integers `nums` and an integer `target`, return the **indices** of the two numbers such that they add up to `target`. Exactly one valid answer exists, and you cannot use the same element twice.

---

## Intuition & Approaches

### 1. Brute Force
Check every pair `(i, j)` where `i < j` to see if `nums[i] + nums[j] == target`.
- **Time:** $O(n^2)$ · **Space:** $O(1)$

### 2. Optimal: One-Pass Hash Map (`dict`)
As you visit each number `num` at index `i`, you already know the exact partner you need: `complement = target - num`.
Instead of scanning the rest of the array for `complement`, check a hash map `{value: index}` of numbers seen *so far* in **$O(1)$ average time**.

::: details Optimal Python Solution ($O(n)$ Time, $O(n)$ Space)
```python
class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        seen: dict[int, int] = {}
        for i, num in enumerate(nums):
            complement = target - num
            if complement in seen:
                return [seen[complement], i]
            seen[num] = i
        return []
```

**Interview Tip:** Checking `complement in seen` *before* inserting `seen[num] = i` naturally prevents using the same index twice (for example, `target = 6` with `nums = [3, 2, 4]`).
:::
