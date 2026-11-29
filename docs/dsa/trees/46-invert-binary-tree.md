# 226. Invert Binary Tree

- **Pattern:** Trees (Recursive DFS Swap)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/invert-binary-tree/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=OnSn2XEQ4MY)

## Problem Idea

Given the `root` of a binary tree, mirror/invert the tree by swapping every node's `left` and `right` children, and return `root`.

---

## Intuition & Approaches

Base case: if `root is None`, return `None`. Swap `root.left, root.right = root.right, root.left`, then recursively invert `root.left` and `root.right`.

::: details Optimal Python Solution — Time: O(n), Space: O(h) recursion stack
```python
class Solution:
    def invertTree(self, root: "TreeNode | None") -> "TreeNode | None":
        if not root:
            return None

        root.left, root.right = root.right, root.left
        self.invertTree(root.left)
        self.invertTree(root.right)
        return root
```
:::
