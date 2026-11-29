# 252. Meeting Rooms

- **Pattern:** Intervals (Sort & Adjacent Overlap Check)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/meeting-rooms/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=PaJxqZVPhbg)

## Problem Idea

Given an array of meeting time intervals `[[start, end], ...]`, determine if one person could attend **all** meetings (i.e., no two meetings overlap).

---

## Intuition & Approaches

Sort intervals by `start` time (`intervals.sort()`). Check every adjacent pair `(i - 1, i)`: if `intervals[i][0] < intervals[i - 1][1]`, return `False`. Otherwise return `True`.

::: details Optimal Python Solution — Time: O(n log n), Space: O(1) extra
```python
class Solution:
    def canAttendMeetings(self, intervals: list[list[int]]) -> bool:
        intervals.sort(key=lambda x: x[0])
        for i in range(1, len(intervals)):
            if intervals[i][0] < intervals[i - 1][1]:
                return False
        return True
```
:::
