# 332. Reconstruct Itinerary

- **Pattern:** Advanced Graphs (Hierholzer's Eulerian Path)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/reconstruct-itinerary/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=ZyB_gQ8vqGA)

## Problem Idea

Given airline `tickets = [[from, to], ...]`, reconstruct the itinerary starting at `"JFK"` that uses **every ticket exactly once**. If multiple valid itineraries exist, return the **lexicographically smallest** one.

---

## Intuition & Approaches

Backtracking every edge choice can hit `O(E^d)` dead-end retries. **Hierholzer's algorithm** solves it in `O(E log E)`:
- Sort each airport's outgoing destinations in **reverse** lexical order so `.pop()` gives the smallest destination in `O(1)`.
- Walk greedily until an airport has no remaining outgoing edges—that dead-end airport **must** go at the end of the postorder route! Reverse the postorder route at the end.

::: details Optimal Python Solution — Time: O(E log E), Space: O(V + E)
```python
from collections import defaultdict


class Solution:
    def findItinerary(self, tickets: list[list[str]]) -> list[str]:
        adj: dict[str, list[str]] = defaultdict(list)
        for src, dst in sorted(tickets, reverse=True):
            adj[src].append(dst)

        route: list[str] = []

        def dfs(airport: str) -> None:
            while adj[airport]:
                dfs(adj[airport].pop())
            route.append(airport)

        dfs("JFK")
        return route[::-1]
```
:::
