# 543. Diameter of Binary Tree

- **Pattern:** Trees (Bottom-Up Postorder Height + Global Max)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/diameter-of-binary-tree/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=bkxqA8Rfv04)

## Problem Idea

Return the **diameter** (number of edges on the longest path between *any* two nodes in the tree—the path may or may not pass through `root`).

---

## Intuition & Approaches

Recomputing heights from every node takes `O(n^2)`. Instead, do a single **bottom-up DFS** that returns the node's `height` (`1 + max(left_h, right_h)`), while updating `best = max(best, left_h + right_h)` at every node in `O(n)` total!

::: details Optimal Python Solution — Time: O(n), Space: O(h)
```python
class Solution:
    def diameterOfBinaryTree(self, root: "TreeNode | None") -> int:
        best = 0

        def height(node: "TreeNode | None") -> int:
            nonlocal best
            if not node:
                return 0
            left_h = height(node.left)
            right_h = height(node.right)
            best = max(best, left_h + right_h)
            return 1 + max(left_h, right_h)

        height(root)
        return best
```
:::
