# 102. Binary Tree Level Order Traversal

- **Pattern:** Trees (BFS Queue `collections.deque`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/binary-tree-level-order-traversal/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=6ZnyEApgFYg)

## Problem Idea

Return the level-by-level (left to right) node values of a binary tree as `list[list[int]]`.

---

## Intuition & Approaches

Standard BFS with `collections.deque`. Snapshot `level_size = len(q)` at the start of each outer loop iteration so you process **exactly one level** before appending `level` to `res`.

::: details Optimal Python Solution — Time: O(n), Space: O(n)
```python
from collections import deque


class Solution:
    def levelOrder(self, root: "TreeNode | None") -> list[list[int]]:
        if not root:
            return []

        res: list[list[int]] = []
        q: deque["TreeNode"] = deque([root])

        while q:
            level: list[int] = []
            for _ in range(len(q)):
                node = q.popleft()
                level.append(node.val)
                if node.left:
                    q.append(node.left)
                if node.right:
                    q.append(node.right)
            res.append(level)

        return res
```
:::
