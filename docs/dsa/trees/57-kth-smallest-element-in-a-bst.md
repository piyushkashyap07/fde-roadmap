# 230. Kth Smallest Element in a BST

- **Pattern:** BST (Iterative Inorder Traversal)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/kth-smallest-element-in-a-bst/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=5LUXSvjmGCw)

## Problem Idea

Given the `root` of a BST and an integer `k` (1-indexed), return the `k`-th smallest value in the tree.

---

## Intuition & Approaches

An **inorder traversal** (`left → node → right`) visits BST values in sorted ascending order. Using an explicit stack lets us stop immediately on the `k`-th pop without traversing the entire tree!

::: details Optimal Python Solution — Time: O(h + k), Space: O(h)
```python
class Solution:
    def kthSmallest(self, root: "TreeNode | None", k: int) -> int:
        stack: list["TreeNode"] = []
        curr = root

        while curr or stack:
            while curr:
                stack.append(curr)
                curr = curr.left
            curr = stack.pop()
            k -= 1
            if k == 0:
                return curr.val
            curr = curr.right

        return -1
```
:::
