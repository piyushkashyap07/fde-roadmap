# 743. Network Delay Time

- **Pattern:** Advanced Graphs (Dijkstra's Shortest Path)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/network-delay-time/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=EaphyqKU4PQ)

## Problem Idea

Given directed weighted edges `times = [[u, v, w], ...]`, `n` nodes (`1..n`), and starting node `k`, return how long it takes for **all** `n` nodes to receive a signal from `k` (or `-1` if unreachable).

---

## Intuition & Approaches

Run **Dijkstra's algorithm** from `k` using a min-heap `(time_so_far, node)`. The **last** newly finalized node's time (`t`) gives the total network delay, provided `len(visited) == n`.

::: details Optimal Python Solution — Time: O(E log V), Space: O(V + E)
```python
from collections import defaultdict
import heapq


class Solution:
    def networkDelayTime(self, times: list[list[int]], n: int, k: int) -> int:
        adj: dict[int, list[tuple[int, int]]] = defaultdict(list)
        for u, v, w in times:
            adj[u].append((v, w))

        min_heap: list[tuple[int, int]] = [(0, k)]
        visited: set[int] = set()
        max_time = 0

        while min_heap:
            t, node = heapq.heappop(min_heap)
            if node in visited:
                continue
            visited.add(node)
            max_time = t

            for nei, w in adj[node]:
                if nei not in visited:
                    heapq.heappush(min_heap, (t + w, nei))

        return max_time if len(visited) == n else -1
```
:::
