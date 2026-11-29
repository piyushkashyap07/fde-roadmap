# 1.3 Data Structures, Algorithms & Complexity

## Why an FDE Needs This

Big Tech FDE interviews test classic **coding & data-structure rounds** alongside system design. Beyond interviews, knowing Big-O complexity and core data structures saves you in production when an `O(n^2)` nested loop stalls an ETL pipeline, recursion blows the call stack, or a missing queue/heap/cache overloads an upstream API.

---

## Core Topics Checklist

- **Complexity Analysis:** Time complexity (dominant term, sequential vs. nested vs. halving `O(log n)`, amortized `O(1)`), Space complexity (auxiliary space + recursion call stack)
- **Searching & Sorting:** Binary Search, Merge Sort, Quick Sort, Python Timsort (`sorted()`)
- **Recursion & Backtracking:** Base case, call stack frames, choose -> explore -> undo template
- **Linear Structures:** Linked Lists (`Node`, fast/slow pointers), Stacks (`list`), Queues (`collections.deque`), Hash Maps (`dict`/`set` & collision intuition)
- **Trees & Heaps:** Generic/Binary Trees (DFS pre/in/post-order & BFS level-order), Binary Search Trees (BST), Priority Queues / Heaps (`heapq`)
- **Graphs & Dynamic Programming:** Adjacency list (`defaultdict(list)`), BFS vs. DFS + `visited` set, DP (top-down memoization vs. bottom-up tabulation)

---

## 1. Time & Space Complexity Rules

Big-O measures how operations (**Time**) and extra memory (**Space**) scale as input size `n` grows:

1. **Drop constants & smaller terms:** `3n^2 + 10n + 5` -> **`O(n^2)`**.
2. **Sequential blocks add; nested loops multiply:** Two loops one after another = `O(n + m)`; a loop of `m` inside a loop of `n` = `O(n * m)`.
3. **Halving each step = `O(log n)`:** Binary search, balanced BST lookups, and binary heap push/pop.
4. **Count recursion stack in Space Complexity:** A recursive DFS of depth `h` uses **`O(h)` auxiliary space** even if no extra list is allocated.

### Big-O Cheat Sheet for Python Structures

| Operation | `list` | `dict` / `set` | `collections.deque` | `heapq` (Binary Heap) |
| :--- | :---: | :---: | :---: | :---: |
| Index / Key lookup | `O(1)` | `O(1)` avg | `O(n)` mid / `O(1)` ends | `O(1)` peek min (`h[0]`) |
| Append / Push | `O(1)` amortized | `O(1)` avg | `O(1)` | `O(log n)` |
| Pop at end / Pop min | `O(1)` | `O(1)` avg | `O(1)` | `O(log n)` (`heappop`) |
| Insert / Pop at front (`0`) | **`O(n)`** | — | **`O(1)`** | — |
| Membership check (`x in c`) | **`O(n)`** | **`O(1)` avg** | `O(n)` | `O(n)` |
| Sort (`sorted()`) | `O(n log n)` | — | — | `O(n)` `heapify` |

::: warning Common Python Trap
Calling `queue.pop(0)` on a Python `list` shifts every remaining element in memory (`O(n)`). Always use **`collections.deque`** (`popleft()`) for FIFO queues and BFS!
:::

---

## 2. Searching & Sorting Intuition

| Algorithm | Best | Average | Worst | Extra Space | Key Takeaway |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Binary Search** | `O(1)` | `O(log n)` | `O(log n)` | `O(1)` | Requires monotonic/sorted search space |
| **Merge Sort** | `O(n log n)` | `O(n log n)` | `O(n log n)` | `O(n)` | Stable divide-and-conquer; great for linked lists |
| **Quick Sort** | `O(n log n)` | `O(n log n)` | `O(n^2)` | `O(log n)` | Fast in-place average; worst case on bad pivots |
| **Timsort** (`sorted()`) | `O(n)` | `O(n log n)` | `O(n log n)` | `O(n)` | Python built-in (hybrid Merge + Insertion sort) |

```python
def binary_search(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
```

---

## 3. Recursion & Backtracking Template

Every recursive function needs a **base case** (prevents infinite recursion / `RecursionError`) and a **smaller subproblem**. Backtracking adds an **undo** step after exploring a branch:

```python
def subsets(nums: list[int]) -> list[list[int]]:
    res, path = [], []

    def backtrack(idx: int) -> None:
        if idx == len(nums):
            res.append(path.copy())
            return
        # Choice 1: pick nums[idx]
        path.append(nums[idx])
        backtrack(idx + 1)
        path.pop()  # undo before exploring next branch
        # Choice 2: skip nums[idx]
        backtrack(idx + 1)

    backtrack(0)
    return res
```

---

## 4. Core Implementations: Linked List, Stack, Queue & Hash Map

### Linked List (`Node` + Two Pointers)

Arrays store items contiguously in memory; Linked Lists chain independent `Node` objects via `.next` pointers—giving `O(1)` head insertion/deletion but `O(n)` random access:

```python
class ListNode:
    def __init__(self, val: int = 0, next_node: "ListNode | None" = None) -> None:
        self.val = val
        self.next = next_node


def reverse_list(head: ListNode | None) -> ListNode | None:
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev, curr = curr, nxt
    return prev
```

### Stack (LIFO) & Queue (FIFO)

- **Stack (`list`):** `.append()` + `.pop()` for balanced brackets, undo logs, and iterative DFS (`O(1)`).
- **Queue (`collections.deque`):** `.append()` + `.popleft()` for task scheduling, rate limiters, and BFS (`O(1)`).
- **Hash Maps (`dict` / `set`):** Compute a hash index into an array of buckets for `O(1)` average lookup/insert; handle hash collisions cleanly under the hood (note: Python `dict` keys must be hashable/immutable, like `str`, `int`, or `tuple`).

---

## 5. Trees, BSTs, Priority Queues & Graphs

### Binary Tree & BST Traversals

In a **Binary Search Tree (BST)**, every node satisfies `left subtree < node.val < right subtree`, so **Inorder DFS** visits keys in sorted ascending order:

```python
from collections import deque


class TreeNode:
    def __init__(self, val: int = 0, left: "TreeNode | None" = None, right: "TreeNode | None" = None):
        self.val, self.left, self.right = val, left, right


def inorder(root: TreeNode | None) -> list[int]:
    if not root:
        return []
    return inorder(root.left) + [root.val] + inorder(root.right)


def level_order(root: TreeNode | None) -> list[list[int]]:
    if not root:
        return []
    q, out = deque([root]), []
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left:
                q.append(node.left)
            if node.right:
                q.append(node.right)
        out.append(level)
    return out
```

### Priority Queue / Heap (`heapq`)

Python's `heapq` provides a **min-heap** on top of a standard `list` (`O(log n)` push/pop, `O(1)` min peek). Negate numbers (`-x`) when you need a **max-heap**:

```python
import heapq

# Maintain top 3 largest scores in O(n log k) time
scores = [45, 92, 67, 88, 99, 54]
min_heap: list[int] = []
for s in scores:
    heapq.heappush(min_heap, s)
    if len(min_heap) > 3:
        heapq.heappop(min_heap)  # drops smallest; keeps [88, 92, 99]
```

### Graphs: Adjacency List + BFS Shortest Unweighted Path

Always track a **`visited` `set`** in graphs so cycles never cause infinite loops:

```python
from collections import deque


def bfs_shortest_hops(adj: dict[str, list[str]], start: str, goal: str) -> int:
    q = deque([(start, 0)])
    visited = {start}
    while q:
        node, dist = q.popleft()
        if node == goal:
            return dist
        for nxt in adj.get(node, []):
            if nxt not in visited:
                visited.add(nxt)
                q.append((nxt, dist + 1))
    return -1
```

---

## 6. Dynamic Programming: Memoization vs. Tabulation

Use DP when a problem has **overlapping subproblems** and **optimal substructure**:
- **Top-Down (Memoization):** Write natural recursion and cache results (`dict` or `@lru_cache`).
- **Bottom-Up (Tabulation):** Fill a DP array iteratively from smallest base cases up (eliminates recursion stack overhead).

```python
def climb_stairs(n: int) -> int:
    # Bottom-up O(n) time, O(1) space
    if n <= 2:
        return n
    a, b = 1, 2
    for _ in range(3, n + 1):
        a, b = b, a + b
    return b
```

---

## Visual: Choosing the Right Pattern Fast

```mermaid
flowchart TD
    Q["Coding Problem"] --> Lookup{"Need fast O(1) lookup\nor deduplication?"}
    Lookup -- Yes --> Hash["Use dict / set"]
    Lookup -- No --> Order{"Need LIFO undo/brackets,\nFIFO BFS, or Top-K?"}
    Order -- LIFO --> Stack["Use list as Stack"]
    Order -- FIFO --> Queue["Use collections.deque"]
    Order -- Top-K --> Heap["Use heapq (Priority Queue)"]
    Order -- No --> Sorted{"Sorted input or\nmonotonic search space?"}
    Sorted -- Yes --> BS["Binary Search / Two Pointers"]
    Sorted -- No --> Choice{"Overlapping subproblems\nor explore all paths?"}
    Choice -- Paths --> BT["Backtracking / Graph DFS"]
    Choice -- Optimal value --> DP["Dynamic Programming"]
```

---

## Practice Next in the 150-Problem DSA Question Bank

Put each concept into practice pattern-by-pattern in the **[DSA Question Bank →](/dsa/)**:

- **[Arrays & Hashing (9 Problems) →](/dsa/arrays-and-hashing/)**
- **[Two Pointers (5 Problems) →](/dsa/two-pointers/)** & **[Sliding Window (6 Problems) →](/dsa/sliding-window/)**
- **[Stack (7 Problems) →](/dsa/stack/)** & **[Binary Search (7 Problems) →](/dsa/binary-search/)**
- **[Linked List (11 Problems) →](/dsa/linked-list/)** & **[Trees & BST (15 Problems) →](/dsa/trees/)**
- **[Heap / Priority Queue (7 Problems) →](/dsa/heap-priority-queue/)** & **[Backtracking (9 Problems) →](/dsa/backtracking/)**
- **[Graphs (13 Problems) →](/dsa/graphs/)** & **[1D Dynamic Programming (12 Problems) →](/dsa/1d-dp/)**

---

## Practice Questions

### Q1. Why is `heapq` (`O(n log k)`) better than `sorted(items)[-k:]` (`O(n log n)`) when finding the top 5 logs out of 10 million entries?
::: details Show Answer
Sorting all 10 million entries uses `O(n log n)` time and `O(n)` memory to hold every entry. Maintaining a size-`k` min-heap processes one log at a time in **`O(k)` memory** and `O(n log k)` time—crucial for streaming ingestion and large RAG/reranking pipelines.
:::

### Q2. In a Graph traversal, why do we add `nxt` to `visited` right when pushing it onto the BFS `deque` rather than waiting until `popleft()`?
::: details Show Answer
If you mark nodes visited only when popping, multiple neighbors already in the queue can enqueue the **same node repeatedly**, exploding queue size and runtime in dense graphs. Marking `visited.add(nxt)` upon enqueue guarantees each node is queued at most once (`O(V + E)`).
:::

---

**Next:** [Phase 1 Overview & Project →](/roadmap/phase-01-foundations/) | [Phase 2 — Backend & Databases →](/roadmap/phase-02-backend-apis-databases/)
