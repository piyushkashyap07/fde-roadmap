# 253. Meeting Rooms II

- **Pattern:** Intervals (Sweep-Line / Two-Pointer Start vs. End)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/meeting-rooms-ii/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=FdzJmTCVyJU)

## Problem Idea

Given meeting time intervals `[[start, end], ...]`, return the **minimum number of conference rooms** required (maximum overlapping meetings at any instant).

---

## Intuition & Approaches

Sort `starts = sorted(i[0] for i in intervals)` and `ends = sorted(i[1] for i in intervals)` independently!
Walk `s` and `e` pointers:
- Whenever `starts[s] < ends[e]`, a new meeting starts before the earliest running meeting ends → `count += 1; s += 1`.
- Otherwise a room frees up (`count -= 1; e += 1`).
Track `max(best, count)`.

::: details Optimal Python Solution — Time: O(n log n), Space: O(n)
```python
class Solution:
    def minMeetingRooms(self, intervals: list[list[int]]) -> int:
        starts = sorted(i[0] for i in intervals)
        ends = sorted(i[1] for i in intervals)

        best = count = 0
        s = e = 0
        while s < len(starts):
            if starts[s] < ends[e]:
                s += 1
                count += 1
            else:
                e += 1
                count -= 1
            best = max(best, count)

        return best
```
:::
