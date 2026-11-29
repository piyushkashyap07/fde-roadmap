# 323. Number of Connected Components in an Undirected Graph

- **Pattern:** Graphs (Union-Find Component Counting)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/number-of-connected-components-in-an-undirected-graph/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=8f1XPm4WOUc)

## Problem Idea

Given `n` nodes (`0..n-1`) and undirected `edges`, return the number of connected components in the graph.

---

## Intuition & Approaches

Start with `components = n` separate components. For each edge `[u, v]`, call `union(u, v)`:
- Whenever two previously separate components merge (`union` returns `True`), decrement `components -= 1`!

::: details Optimal Python Solution — Time: O(V + E * alpha(V)), Space: O(V)
```python
class Solution:
    def countComponents(self, n: int, edges: list[list[int]]) -> int:
        parent = list(range(n))
        rank = [1] * n

        def find(x: int) -> int:
            while parent[x] != x:
                parent[x] = parent[parent[x]]
                x = parent[x]
            return x

        def union(u: int, v: int) -> int:
            p1, p2 = find(u), find(v)
            if p1 == p2:
                return 0
            if rank[p1] < rank[p2]:
                p1, p2 = p2, p1
            parent[p2] = p1
            rank[p1] += rank[p2]
            return 1

        components = n
        for u, v in edges:
            components -= union(u, v)
        return components
```
:::
