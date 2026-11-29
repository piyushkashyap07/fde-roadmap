# 4. Median of Two Sorted Arrays

- **Pattern:** Binary Search on Partition Size
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/median-of-two-sorted-arrays/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=q6IEA26hvXc)

## Problem Idea

Given two sorted arrays `nums1` and `nums2` of sizes `m` and `n`, return the median of the combined sorted array in **`O(log(min(m, n)))`** time.

---

## Intuition & Approaches

Rather than merging (`O(m + n)`), binary search how many elements `i` to take from the **smaller** array `A` for the left half of the combined array (`half = (m + n) // 2`), which fixes `j = half - i` elements from `B`.
A partition is valid when every left-side value `<=` every right-side value:
`A_left <= B_right` **and** `B_left <= A_right` (using `-inf` / `+inf` sentinels for out-of-bounds edges).

::: details Optimal Python Solution — Time: O(log(min(m, n))), Space: O(1)
```python
class Solution:
    def findMedianSortedArrays(self, nums1: list[int], nums2: list[int]) -> float:
        A, B = nums1, nums2
        if len(B) < len(A):
            A, B = B, A

        total = len(A) + len(B)
        half = total // 2
        left, right = 0, len(A) - 1

        while True:
            i = (left + right) // 2
            j = half - i - 2  # A[0..i] + B[0..j] has `half` elements

            a_left = A[i] if i >= 0 else float("-inf")
            a_right = A[i + 1] if (i + 1) < len(A) else float("inf")
            b_left = B[j] if j >= 0 else float("-inf")
            b_right = B[j + 1] if (j + 1) < len(B) else float("inf")

            if a_left <= b_right and b_left <= a_right:
                if total % 2:
                    return float(min(a_right, b_right))
                return (max(a_left, b_left) + min(a_right, b_right)) / 2
            elif a_left > b_right:
                right = i - 1
            else:
                left = i + 1
```
:::
