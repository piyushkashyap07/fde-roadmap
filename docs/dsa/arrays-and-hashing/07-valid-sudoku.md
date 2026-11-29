# 36. Valid Sudoku

- **Pattern:** Arrays & Hashing (Row / Col / 3x3 Box Sets)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/valid-sudoku/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=TjFXEUCMqI8)

## Problem Idea

Determine if a partially filled `9 x 9` Sudoku board is valid: no repeated digits `1–9` in any row, any column, or any of the nine `3 x 3` sub-boxes (ignoring `.` empty cells).

---

## Intuition & Approaches

### Optimal: Hash Sets Indexed by Row, Column, and `(r // 3, c // 3)` Box
Maintain three `defaultdict(set)` maps: `rows[r]`, `cols[c]`, and `boxes[(r // 3, c // 3)]`. Integer division by `3` maps every cell `(r, c)` directly to its `3 x 3` sub-grid coordinate `(0..2, 0..2)`.

::: details Optimal Python Solution — Time: O(1) fixed 9x9 / O(N^2), Space: O(1) fixed 9x9
```python
from collections import defaultdict


class Solution:
    def isValidSudoku(self, board: list[list[str]]) -> bool:
        rows: dict[int, set[str]] = defaultdict(set)
        cols: dict[int, set[str]] = defaultdict(set)
        boxes: dict[tuple[int, int], set[str]] = defaultdict(set)

        for r in range(9):
            for c in range(9):
                val = board[r][c]
                if val == ".":
                    continue
                box_key = (r // 3, c // 3)
                if val in rows[r] or val in cols[c] or val in boxes[box_key]:
                    return False
                rows[r].add(val)
                cols[c].add(val)
                boxes[box_key].add(val)

        return True
```
:::
