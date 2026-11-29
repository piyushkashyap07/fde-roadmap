# 105. Construct Binary Tree from Preorder and Inorder Traversal

- **Pattern:** Trees (Preorder Root + Inorder Subtree Partition)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=ihj4IQGZ2zc)

## Problem Idea

Given `preorder` and `inorder` traversal arrays of a binary tree with unique values, reconstruct and return the binary tree.

---

## Intuition & Approaches

- `preorder[0]` is always the **root** of the current subtree.
- Locate that root's index `mid` in `inorder` (in `O(1)` via a prebuilt `{val: index}` map).
- Everything to the left of `mid` in `inorder` belongs to `root.left` (count = `mid - in_left`); everything to the right belongs to `root.right`.

::: details Optimal Python Solution — Time: O(n), Space: O(n)
```python
class Solution:
    def buildTree(self, preorder: list[int], inorder: list[int]) -> "TreeNode | None":
        in_index = {val: idx for idx, val in enumerate(inorder)}
        pre_idx = 0

        def helper(left: int, right: int) -> "TreeNode | None":
            nonlocal pre_idx
            if left > right:
                return None

            root_val = preorder[pre_idx]
            pre_idx += 1
            root = TreeNode(root_val)
            mid = in_index[root_val]

            root.left = helper(left, mid - 1)
            root.right = helper(mid + 1, right)
            return root

        return helper(0, len(inorder) - 1)
```
:::
