# 778. Swim in Rising Water

- **Pattern:** Advanced Graphs (Modified Dijkstra / Minimax Path)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/swim-in-rising-water/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=amvrKlMLuGY)

## Problem Idea

In an `n x n` elevation grid, at time `t` you can swim across any cell with `grid[r][c] <= t`. Return the **minimum time `t`** required to reach `(n - 1, n - 1)` starting from `(0, 0)`.

---

## Intuition & Approaches

Instead of minimizing the *sum* of edge weights, Dijkstra here minimizes the **maximum elevation encountered along the path**! Push `(max(curr_time, grid[nr][nc]), nr, nc)` onto a min-heap starting with `(grid[0][0], 0, 0)`. The first time `(n - 1, n - 1)` is popped, return its `t`.

::: details Optimal Python Solution — Time: O(n^2 log n), Space: O(n^2)
```python
import heapq


class Solution:
    def swimInWater(self, grid: list[list[int]]) -> int:
        n = len(grid)
        visited = {(0, 0)}
        min_heap: list[tuple[int, int, int]] = [(grid[0][0], 0, 0)]

        while min_heap:
            t, r, c = heapq.heappop(min_heap)
            if r == n - 1 and c == n - 1:
                return t

            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < n and 0 <= nc < n and (nr, nc) not in visited:
                    visited.add((nr, nc))
                    heapq.heappush(min_heap, (max(t, grid[nr][nc]), nr, nc))

        return -1
```
:::
