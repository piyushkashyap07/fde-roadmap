# 235. Lowest Common Ancestor of a Binary Search Tree

- **Pattern:** BST Property Split
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/lowest-common-ancestor-of-a-binary-search-tree/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=gs2LMfuOR9k)

## Problem Idea

Given a **Binary Search Tree** and two nodes `p` and `q`, find their Lowest Common Ancestor (LCA).

---

## Intuition & Approaches

Use the BST ordering invariant iteratively in `O(1)` space:
- If both `p.val` and `q.val` are **greater** than `curr.val`, the LCA must lie in `curr.right`.
- If both are **less** than `curr.val`, the LCA must lie in `curr.left`.
- Otherwise, `p` and `q` split across `curr` (or one equals `curr`)—so `curr` is the LCA!

::: details Optimal Python Solution — Time: O(h), Space: O(1)
```python
class Solution:
    def lowestCommonAncestor(
        self, root: "TreeNode", p: "TreeNode", q: "TreeNode"
    ) -> "TreeNode":
        curr = root
        while curr:
            if p.val > curr.val and q.val > curr.val:
                curr = curr.right
            elif p.val < curr.val and q.val < curr.val:
                curr = curr.left
            else:
                return curr
        return root
```
:::
