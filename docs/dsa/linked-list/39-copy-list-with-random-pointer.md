# 138. Copy List with Random Pointer

- **Pattern:** Linked List + Hash Map (`old_node -> copy_node`)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/copy-list-with-random-pointer/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=5Y2EiZST97Y)

## Problem Idea

Deep-copy a linked list where each node has both a `next` pointer and a `random` pointer (pointing to any node or `None`).

---

## Intuition & Approaches

Because `random` can point forward to nodes not yet created, do **two clean passes** with `old_to_copy = {None: None}`:
1. Pass 1: Create every `Node(curr.val)` clone and store `old_to_copy[curr] = copy`.
2. Pass 2: Wire `copy.next = old_to_copy[curr.next]` and `copy.random = old_to_copy[curr.random]`.

::: details Optimal Python Solution — Time: O(n), Space: O(n)
```python
class Solution:
    def copyRandomList(self, head: "Node | None") -> "Node | None":
        old_to_copy: dict["Node | None", "Node | None"] = {None: None}

        curr = head
        while curr:
            old_to_copy[curr] = Node(curr.val)
            curr = curr.next

        curr = head
        while curr:
            copy = old_to_copy[curr]
            copy.next = old_to_copy[curr.next]
            copy.random = old_to_copy[curr.random]
            curr = curr.next

        return old_to_copy[head]
```
:::
