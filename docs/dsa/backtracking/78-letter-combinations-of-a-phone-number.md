# 17. Letter Combinations of a Phone Number

- **Pattern:** Backtracking (Digit-to-Letters Cartesian Product)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/letter-combinations-of-a-phone-number/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=0snEunUacZY)

## Problem Idea

Given a string containing digits `2–9`, return all possible letter combinations the number could represent on a telephone keypad.

---

## Intuition & Approaches

Map each digit `'2'..'9'` to its letters. At digit index `i`, loop over every letter mapped to `digits[i]`, append to `cur`, and recurse to `i + 1`. Return `[]` immediately if `digits == ""`.

::: details Optimal Python Solution — Time: O(n * 4^n), Space: O(n)
```python
class Solution:
    def letterCombinations(self, digits: str) -> list[str]:
        if not digits:
            return []

        keypad = {
            "2": "abc",
            "3": "def",
            "4": "ghi",
            "5": "jkl",
            "6": "mno",
            "7": "pqrs",
            "8": "tuv",
            "9": "wxyz",
        }
        res: list[str] = []

        def backtrack(i: int, curr: list[str]) -> None:
            if i == len(digits):
                res.append("".join(curr))
                return
            for ch in keypad[digits[i]]:
                curr.append(ch)
                backtrack(i + 1, curr)
                curr.pop()

        backtrack(0, [])
        return res
```
:::
