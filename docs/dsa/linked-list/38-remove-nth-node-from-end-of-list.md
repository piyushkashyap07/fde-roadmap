# 19. Remove Nth Node From End of List

- **Pattern:** Linked List (Dummy Node + `n`-Gap Two Pointers)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/remove-nth-node-from-end-of-list/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=XVuQxVej6y8)

## Problem Idea

Remove the `n`-th node from the **end** of a linked list in **one pass** and return the head.

---

## Intuition & Approaches

Attach `dummy = ListNode(0, head)` so even removing the head (`n == length`) works identically.
Advance `right = head` by `n` steps, starting `left = dummy`. Then advance both together until `right` reaches `None`—`left` now sits right **before** the target node (`left.next = left.next.next`).

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def removeNthFromEnd(self, head: "ListNode | None", n: int) -> "ListNode | None":
        dummy = ListNode(0, head)
        left, right = dummy, head

        for _ in range(n):
            right = right.next

        while right:
            left = left.next
            right = right.next

        left.next = left.next.next
        return dummy.next
```
:::
