# 1.3 Data Structures, Algorithms & Complexity

## Why an FDE Needs This

Big Tech FDE interviews test classic **coding & data-structure rounds** alongside system design. Beyond interviews, knowing Big-O complexity saves you in production when an $O(n^2)$ nested loop over customer records stalls a pipeline or a missing queue/cache overloads an external API.

---

## Core Topics Checklist

- **Complexity Analysis:** Big-O notation, Time complexity, Space complexity (auxiliary vs. input space)
- **Linear Structures:** Arrays/lists, strings, hash maps (`dict`), `set`, stacks, queues (`collections.deque`), linked lists
- **Hierarchical & Algorithmic Basics:** Binary trees, sorting & searching (binary search, merge/quick sort intuition)

---

## Big-O Cheat Sheet for Python Developers

| Operation | `list` | `dict` / `set` | `collections.deque` |
| :--- | :---: | :---: | :---: |
| Index / Key lookup | $O(1)$ | $O(1)$ avg | $O(n)$ middle / $O(1)$ ends |
| Append to end | $O(1)$ amortized | $O(1)$ avg | $O(1)$ |
| Insert / Pop at front (`0`) | **$O(n)$** | — | **$O(1)$** |
| Membership check (`x in c`) | **$O(n)$** | **$O(1)$ avg** | $O(n)$ |
| Sort (`sorted()`) | $O(n \log n)$ | — | — |

::: warning Common Python Trap
Calling `queue.pop(0)` on a Python `list` shifts every remaining element in memory ($O(n)$). Always use **`collections.deque`** (`popleft()`) for FIFO queues and BFS!
:::

---

## Visual: Choosing the Right Pattern Fast

```mermaid
flowchart TD
    Q["Coding Problem"] --> Lookup{"Need fast O(1) lookup\nor deduplication?"}
    Lookup -- Yes --> Hash["Use dict / set"]
    Lookup -- No --> Order{"Need LIFO undo/brackets\nor FIFO BFS?"}
    Order -- LIFO --> Stack["Use list as Stack"]
    Order -- FIFO --> Queue["Use collections.deque"]
    Order -- No --> Sorted{"Sorted input or\nmonotonic search space?"}
    Sorted -- Yes --> BS["Binary Search / Two Pointers"]
    Sorted -- No --> Sub["Contiguous subarray\nor substring?"]
    Sub -- Yes --> SW["Sliding Window"]
```

---

## Practice Next in the DSA Question Bank

Once you've reviewed Big-O and these core structures, start solving real interview problems pattern-by-pattern:

- **[Arrays & Hashing (9 Problems) →](/dsa/arrays-and-hashing/)** (Start with *Contains Duplicate* & *Two Sum*)
- **[Stack (7 Problems) →](/dsa/stack/)** (Start with *Valid Parentheses*)
- **[Linked List & Cache Design (11 Problems) →](/dsa/linked-list/)** (Including *LRU Cache*)
