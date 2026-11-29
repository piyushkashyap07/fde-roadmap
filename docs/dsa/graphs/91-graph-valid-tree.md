# 261. Graph Valid Tree

- **Pattern:** Graphs (DFS Cycle + Connectivity Check)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/graph-valid-tree/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=bXsUuownnoQ)

## Problem Idea

Given `n` nodes (`0..n-1`) and undirected `edges`, return `True` if these edges form a valid tree.

---

## Intuition & Approaches

An undirected graph is a valid tree iff:
1. It has **no cycles** (`len(edges) == n - 1` or DFS passing `prev` parent never hits an already-visited non-parent neighbor).
2. All `n` nodes are **connected** (`len(visited) == n`).

::: details Optimal Python Solution — Time: O(V + E), Space: O(V + E)
```python
class Solution:
    def validTree(self, n: int, edges: list[list[int]]) -> bool:
        if len(edges) != n - 1:
            return False

        adj: dict[int, list[int]] = {i: [] for i in range(n)}
        for u, v in edges:
            adj[u].append(v)
            adj[v].append(u)

        visited: set[int] = set()

        def dfs(node: int, prev: int) -> bool:
            if node in visited:
                return False
            visited.add(node)
            for nei in adj[node]:
                if nei == prev:
                    continue
                if not dfs(nei, node):
                    return False
            return True

        return dfs(0, -1) and len(visited) == n
```
:::
