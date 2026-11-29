# 25. Reverse Nodes in K-Group

- **Pattern:** Linked List (Group Pointer Rewiring)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/reverse-nodes-in-k-group/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=1UOPsfP85V4)

## Problem Idea

Reverse nodes of a linked list `k` at a time and return the modified list. If fewer than `k` nodes remain at the end, leave them as-is. Solve in **`O(1)` extra space**.

---

## Intuition & Approaches

Use `dummy = ListNode(0, head)` and `group_prev = dummy`:
1. Walk `k` steps from `group_prev` to find `kth` (if fewer than `k` nodes remain, stop!).
2. Let `group_next = kth.next`. Reverse the `k` nodes inside `[group_prev.next .. kth]` by initializing `prev = group_next` and `curr = group_prev.next`.
3. Reconnect `tmp = group_prev.next` (which is now the tail of the reversed group), set `group_prev.next = kth`, and advance `group_prev = tmp`.

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def reverseKGroup(self, head: "ListNode | None", k: int) -> "ListNode | None":
        dummy = ListNode(0, head)
        group_prev = dummy

        while True:
            kth = self._get_kth(group_prev, k)
            if not kth:
                break
            group_next = kth.next

            prev, curr = group_next, group_prev.next
            while curr != group_next:
                nxt = curr.next
                curr.next = prev
                prev = curr
                curr = nxt

            tmp = group_prev.next
            group_prev.next = kth
            group_prev = tmp

        return dummy.next

    def _get_kth(self, curr: "ListNode | None", k: int) -> "ListNode | None":
        while curr and k > 0:
            curr = curr.next
            k -= 1
        return curr
```
:::
