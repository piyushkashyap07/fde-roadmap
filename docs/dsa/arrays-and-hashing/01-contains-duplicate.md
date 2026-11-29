# 217. Contains Duplicate

- **Pattern:** Arrays & Hashing (`set`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/contains-duplicate/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=3OamzN90kPg)

## Problem Idea

Given an integer array `nums`, return `True` if any value appears at least twice in the array, and `False` if every element is distinct.

---

## Intuition & Approaches

### 1. Brute Force (Nested Loops)
Compare every pair `(i, j)` with `i < j`.
- **Time:** $O(n^2)$ · **Space:** $O(1)$
- Too slow on large inputs (`n = 10^5`).

### 2. Sorting
Sort `nums` first, then check adjacent elements `nums[i] == nums[i - 1]`.
- **Time:** $O(n \log n)$ · **Space:** $O(1)$ or $O(n)$ depending on sort implementation.
- Good when memory is strictly constrained.

### 3. Optimal: Hash Set (`set`)
Maintain a `seen` set while iterating once. If `num` is already in `seen`, return `True` immediately; otherwise add it.

::: details Optimal Python Solution ($O(n)$ Time, $O(n)$ Space)
```python
class Solution:
    def containsDuplicate(self, nums: list[int]) -> bool:
        seen: set[int] = set()
        for num in nums:
            if num in seen:
                return True
            seen.add(num)
        return False
```

**Why early return beats `len(set(nums)) != len(nums)`:** Both are $O(n)$ worst-case, but the loop with an early `return True` short-circuits immediately when a duplicate appears near the start of a huge stream.
:::
