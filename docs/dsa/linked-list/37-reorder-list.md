# 143. Reorder List

- **Pattern:** Linked List (Find Middle + Reverse Second Half + Interleave)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/reorder-list/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=S5bfdUTrKLM)

## Problem Idea

Reorder `L0 → L1 → ... → Ln-1 → Ln` in-place to `L0 → Ln → L1 → Ln-1 → ...` without modifying node values.

---

## Intuition & Approaches

Combine three classic linked-list primitives in `O(1)` extra space:
1. **Find middle** using `slow, fast` pointers (`slow` lands at end of first half).
2. **Split & reverse** the second half (`second = slow.next; slow.next = None`).
3. **Merge alternatingly** (`first` and reversed `second`).

::: details Optimal Python Solution — Time: O(n), Space: O(1)
```python
class Solution:
    def reorderList(self, head: "ListNode | None") -> None:
        if not head:
            return

        # 1. Find middle
        slow, fast = head, head.next
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next

        # 2. Reverse second half
        second = slow.next
        slow.next = None
        prev = None
        while second:
            nxt = second.next
            second.next = prev
            prev = second
            second = nxt

        # 3. Interleave two halves
        first, second = head, prev
        while second:
            tmp1, tmp2 = first.next, second.next
            first.next = second
            second.next = tmp1
            first, second = tmp1, tmp2
```
:::
