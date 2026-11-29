# 98. Validate Binary Search Tree

- **Pattern:** BST (Valid `(low, high)` Range Propagation)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/validate-binary-search-tree/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=s6ATEkipzow)

## Problem Idea

Determine if a binary tree is a valid Binary Search Tree: *every* node in the left subtree must be `< node.val`, and *every* node in the right subtree must be `> node.val`.

---

## Intuition & Approaches

Checking only `node.left.val < node.val < node.right.val` is **wrong**—a right-child's left descendant could still violate an ancestor's bound!
Instead pass `(low, high)` bounds down DFS:
- Going left narrows the upper bound: `(low, node.val)`.
- Going right narrows the lower bound: `(node.val, high)`.

::: details Optimal Python Solution — Time: O(n), Space: O(h)
```python
class Solution:
    def isValidBST(self, root: "TreeNode | None") -> bool:
        def valid(node: "TreeNode | None", low: float, high: float) -> bool:
            if not node:
                return True
            if not (low < node.val < high):
                return False
            return valid(node.left, low, node.val) and valid(node.right, node.val, high)

        return valid(root, float("-inf"), float("inf"))
```
:::
