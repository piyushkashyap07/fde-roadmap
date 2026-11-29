# 271. Encode and Decode Strings

- **Pattern:** Arrays & Hashing (Length-Prefix Wire Framing)
- **Practice:** [Solve on LeetCode →](https://leetcode.com/problems/encode-and-decode-strings/)
- **Video Walkthrough:** [Watch Python Explanation →](https://www.youtube.com/watch?v=B1k_sxOSgv8)

## Problem Idea

Design `encode(strs)` and `decode(s)` to serialize a list of arbitrary strings (which may contain **any** character, including `#`, commas, spaces, or empty strings) into one string and decode it losslessly.

---

## Intuition & Approaches

### Why Delimiters Alone Fail
Joining with `","` or `"#"` breaks as soon as an input string itself contains `","` or `"#"`.

### Optimal: Length-Prefixed Framing (`f"{len(word)}#{word}"`)
Prefix every string with its exact integer length followed by `#`. When decoding, read digits up to `#` to parse `length`, then slice **exactly** `length` characters—ignoring whatever `#` or special symbols appear inside the payload!

::: details Optimal Python Solution — Time: O(N) total characters, Space: O(N)
```python
class Codec:
    def encode(self, strs: list[str]) -> str:
        return "".join(f"{len(s)}#{s}" for s in strs)

    def decode(self, s: str) -> list[str]:
        res: list[str] = []
        i = 0
        while i < len(s):
            j = s.find("#", i)
            length = int(s[i:j])
            start = j + 1
            res.append(s[start : start + length])
            i = start + length
        return res
```

**FDE Connection:** This is the exact principle behind length-prefixed framing in network protocols and chunking parsers when payloads contain arbitrary untrusted text.
:::
