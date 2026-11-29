# 133. Clone Graph

- **Pattern:** Graphs (DFS + `old_to_new` Hash Map)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/clone-graph/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=mQeF6bN8hMk)

## Problem Idea

Return a **deep copy** of a connected undirected graph where each `Node` has `val` and `neighbors: list[Node]`.

---

## Intuition & Approaches

Because graphs can contain cycles, keep a map `old_to_new: dict[Node, Node]`.
When visiting `node`:
- If `node in old_to_new`, immediately return `old_to_new[node]` (breaks cycles!).
- Otherwise create `copy = Node(node.val)`, save `old_to_new[node] = copy` **before** recursing on `node.neighbors`, and append cloned neighbors.

::: details Optimal Python Solution — Time: O(V + E), Space: O(V)
```python
class Solution:
    def cloneGraph(self, node: "Node | None") -> "Node | None":
        if not node:
            return None

        old_to_new: dict["Node", "Node"] = {}

        def dfs(curr: "Node") -> "Node":
            if curr in old_to_new:
                return old_to_new[curr]

            copy = Node(curr.val)
            old_to_new[curr] = copy
            for nei in curr.neighbors:
                copy.neighbors.append(dfs(nei))
            return copy

        return dfs(node)
```
:::
