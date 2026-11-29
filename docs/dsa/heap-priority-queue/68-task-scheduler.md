# 621. Task Scheduler

- **Pattern:** Max-Heap + Cooldown Queue (`deque`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/task-scheduler/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=s8p8ukTyA2I)

## Problem Idea

Given CPU `tasks` (`'A'..'Z'`) and cooldown `n`, identical tasks must be separated by at least `n` intervals. Return the minimum total intervals needed to finish all tasks.

---

## Intuition & Approaches

Always schedule the **most frequent available task** first (greedy via a max-heap of remaining counts):
1. Pop `cnt` from `max_heap`, decrement by 1, and if `cnt > 0`, push `(cnt, time + n)` into a cooldown `deque`.
2. At each tick `time += 1`, if `q` is non-empty and `q[0][1] == time`, move that task back into `max_heap`.

::: details Optimal Python Solution — Time: O(total_tasks * log 26) = O(total_tasks), Space: O(1)
```python
from collections import Counter, deque
import heapq


class Solution:
    def leastInterval(self, tasks: list[str], n: int) -> int:
        max_heap = [-cnt for cnt in Counter(tasks).values()]
        heapq.heapify(max_heap)

        time = 0
        cooldown: deque[tuple[int, int]] = deque()  # (remaining_neg_cnt, ready_time)

        while max_heap or cooldown:
            time += 1
            if max_heap:
                cnt = 1 + heapq.heappop(max_heap)  # decrement magnitude
                if cnt < 0:
                    cooldown.append((cnt, time + n))
            elif cooldown:
                # Fast-forward idle gap directly to next ready task
                time = cooldown[0][1]

            if cooldown and cooldown[0][1] == time:
                heapq.heappush(max_heap, cooldown.popleft()[0])

        return time
```
:::
