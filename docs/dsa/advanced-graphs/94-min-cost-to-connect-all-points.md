# 1584. Min Cost to Connect All Points

- **Pattern:** Advanced Graphs (Prim's Minimum Spanning Tree)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/min-cost-to-connect-all-points/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=f7JOBJIC-NA)

## Problem Idea

Given `points` on a 2D plane where connecting two points costs their Manhattan distance `|xi - xj| + |yi - yj|`, return the minimum total cost to connect all points into one tree (MST).

---

## Intuition & Approaches

Run **Prim's MST** using a min-heap starting from node `0`:
1. Maintain `visited: set[int]` and `min_heap = [(0, 0)]` (`(cost, node)`).
2. Pop the cheapest `(cost, node)`; if `node in visited`, skip.
3. Add `cost` to `total`, mark `node` visited, and push `(dist(node, nei), nei)` for every unvisited neighbor until `len(visited) == n`.

::: details Optimal Python Solution — Time: O(n^2 log n), Space: O(n^2)
```python
import heapq


class Solution:
    def minCostConnectPoints(self, points: list[list[int]]) -> int:
        n = len(points)
        visited: set[int] = set()
        min_heap: list[tuple[int, int]] = [(0, 0)]  # (cost, point_idx)
        total_cost = 0

        while len(visited) < n:
            cost, u = heapq.heappop(min_heap)
            if u in visited:
                continue
            visited.add(u)
            total_cost += cost

            x1, y1 = points[u]
            for v in range(n):
                if v not in visited:
                    x2, y2 = points[v]
                    dist = abs(x1 - x2) + abs(y1 - y2)
                    heapq.heappush(min_heap, (dist, v))

        return total_cost
```
:::
