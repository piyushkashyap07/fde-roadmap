# 2. Add Two Numbers

- **Pattern:** Linked List (Digit-by-Digit Carry Addition)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/add-two-numbers/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=wgFPrzTjm7s)

## Problem Idea

Two non-empty linked lists represent two non-negative integers in **reverse digit order**. Add the two numbers and return the sum as a linked list.

---

## Intuition & Approaches

Since digits are already stored least-significant-first, walk both lists together with a `carry = 0` variable. Keep looping `while l1 or l2 or carry` so unequal lengths and a final leftover carry (e.g., `5 + 5 = 10`) are handled automatically!

::: details Optimal Python Solution — Time: O(max(m, n)), Space: O(max(m, n)) output
```python
class Solution:
    def addTwoNumbers(
        self, l1: "ListNode | None", l2: "ListNode | None"
    ) -> "ListNode | None":
        dummy = ListNode()
        curr = dummy
        carry = 0

        while l1 or l2 or carry:
            v1 = l1.val if l1 else 0
            v2 = l2.val if l2 else 0
            total = v1 + v2 + carry

            carry = total // 10
            curr.next = ListNode(total % 10)

            curr = curr.next
            l1 = l1.next if l1 else None
            l2 = l2.next if l2 else None

        return dummy.next
```
:::
