# 104. Maximum Depth of Binary Tree

- **Pattern:** Trees (DFS / BFS)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/maximum-depth-of-binary-tree/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=hTM3phVI6YQ)

## Problem Idea

Return the maximum number of nodes along the longest path from the `root` down to a leaf node.

---

## Intuition & Approaches

1. **Recursive DFS:** `1 + max(maxDepth(root.left), maxDepth(root.right))` (base case `0` for `None`).
2. **Iterative BFS:** Count levels with a `deque`.
3. **Iterative DFS:** Track `(node, depth)` on an explicit stack.

::: details Optimal Python Solution — Time: O(n), Space: O(h)
```python
class Solution:
    def maxDepth(self, root: "TreeNode | None") -> int:
        if not root:
            return 0
        return 1 + max(self.maxDepth(root.left), self.maxDepth(root.right))
```
:::
