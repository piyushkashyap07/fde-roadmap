# 199. Binary Tree Right Side View

- **Pattern:** Trees (BFS Level Last Element)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/binary-tree-right-side-view/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=d4zLyf32e3I)

## Problem Idea

Imagine standing on the right side of a binary tree. Return the values of the nodes visible from top to bottom.

---

## Intuition & Approaches

Run level-order BFS left-to-right. On every level, the **last non-null node popped** (`right_side`) is the rightmost node visible at that depth.

::: details Optimal Python Solution — Time: O(n), Space: O(n)
```python
from collections import deque


class Solution:
    def rightSideView(self, root: "TreeNode | None") -> list[int]:
        if not root:
            return []

        res: list[int] = []
        q: deque["TreeNode"] = deque([root])

        while q:
            right_val = 0
            for _ in range(len(q)):
                node = q.popleft()
                right_val = node.val
                if node.left:
                    q.append(node.left)
                if node.right:
                    q.append(node.right)
            res.append(right_val)

        return res
```
:::
