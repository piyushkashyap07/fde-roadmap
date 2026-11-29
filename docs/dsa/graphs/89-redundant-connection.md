# 684. Redundant Connection

- **Pattern:** Graphs (Union-Find / Disjoint Set Union)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/redundant-connection/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=FXWRE67PLL0)

## Problem Idea

A tree of `n` nodes had 1 extra edge added, creating a cycle. Given `edges`, return the edge that can be removed so the graph becomes a tree again (if multiple answers exist, return the one occurring **last** in `edges`).

---

## Intuition & Approaches

Process edges one by one with **Union-Find** (path compression + union by rank):
- If `find(u) == find(v)`, `u` and `v` are **already connected**—so `[u, v]` creates the cycle and is the redundant edge!

::: details Optimal Python Solution — Time: O(V * alpha(V)) ≈ O(V), Space: O(V)
```python
class Solution:
    def findRedundantConnection(self, edges: list[list[int]]) -> list[int]:
        n = len(edges)
        parent = list(range(n + 1))
        rank = [1] * (n + 1)

        def find(x: int) -> int:
            while parent[x] != x:
                parent[x] = parent[parent[x]]  # path compression
                x = parent[x]
            return x

        def union(u: int, v: int) -> bool:
            p1, p2 = find(u), find(v)
            if p1 == p2:
                return False
            if rank[p1] < rank[p2]:
                p1, p2 = p2, p1
            parent[p2] = p1
            rank[p1] += rank[p2]
            return True

        for u, v in edges:
            if not union(u, v):
                return [u, v]
        return []
```
:::
