# 739. Daily Temperatures

- **Pattern:** Monotonic Decreasing Stack
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/daily-temperatures/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=cTBiBSnjO3c)

## Problem Idea

Given an array `temperatures`, return `answer` where `answer[i]` is the number of days you must wait after day `i` to get a warmer temperature (or `0` if none).

---

## Intuition & Approaches

### 1. Brute Force
For each day `i`, scan forward for the first warmer day.
- **Time:** `O(n^2)` · **Space:** `O(1)`

### 2. Optimal: Monotonic Decreasing Stack of `(temp, index)` (`O(n)`)
Keep unresolved colder days on a stack in decreasing temperature order. Whenever today's temperature `t` is warmer than `stack[-1][0]`, pop the previous day `prev_idx` and set `res[prev_idx] = i - prev_idx`. Each day is pushed and popped at most once!

::: details Optimal Python Solution — Time: O(n), Space: O(n)
```python
class Solution:
    def dailyTemperatures(self, temperatures: list[int]) -> list[int]:
        res = [0] * len(temperatures)
        stack: list[tuple[int, int]] = []  # (temp, index)

        for i, temp in enumerate(temperatures):
            while stack and temp > stack[-1][0]:
                _, prev_i = stack.pop()
                res[prev_i] = i - prev_i
            stack.append((temp, i))

        return res
```
:::
