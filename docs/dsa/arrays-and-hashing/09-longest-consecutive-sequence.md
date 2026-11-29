# 128. Longest Consecutive Sequence

- **Pattern:** Arrays & Hashing (`set` sequence-start detection)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/longest-consecutive-sequence/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=P6RZZMu_maU)

## Problem Idea

Given an unsorted array of integers `nums`, return the length of the longest consecutive elements sequence in **`O(n)` time**.

---

## Intuition & Approaches

### 1. Sorting
Sort `nums` and count consecutive runs (skipping duplicates).
- **Time:** `O(n log n)` — violates the `O(n)` requirement.

### 2. Optimal: Hash Set (`num - 1 not in num_set`)
Put all numbers in a `set`. A number `num` is the **start of a consecutive sequence** if and only if `num - 1` is **not** in the set. Only start counting forward (`num + 1`, `num + 2`, ...) from sequence starts! Each number is visited at most twice overall.

::: details Optimal Python Solution — Time: O(n), Space: O(n)
```python
class Solution:
    def longestConsecutive(self, nums: list[int]) -> int:
        num_set = set(nums)
        best = 0

        for num in num_set:
            if (num - 1) not in num_set:
                length = 1
                while (num + length) in num_set:
                    length += 1
                best = max(best, length)

        return best
```

**Why iterating over `num_set` matters:** Iterating over `num_set` instead of `nums` avoids redundant checks if `nums` has many duplicate start values.
:::
