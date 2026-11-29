# Operating Systems (CS Core)

## Why an FDE Needs This

When a Docker container gets `OOMKilled`, Python threads deadlock around a shared cache, FastAPI workers starve under synchronous I/O, or a database VM slows down from heavy disk swap (**thrashing**), the root cause is an Operating System mechanic. Every backend & FDE interview tests OS fundamentals directly.

---

## Core Topics Checklist

- **OS Architecture:** Types of OS, OS components, **System Calls** (user mode vs. kernel mode), boot sequence, 32-bit vs. 64-bit, storage hierarchy (registers -> L1/L2/L3 cache -> RAM -> NVMe SSD)
- **Processes & Threads:** Process Creation & **PCB**, 5/7 Process States, **Context Switching**, schedulers (long/medium/short-term), **Orphan vs. Zombie** processes, multitasking vs. multithreading
- **CPU Scheduling:** FCFS (+ Convoy Effect), SJF / SRTF, Priority Scheduling (+ aging against starvation), Round Robin (quantum trade-off), Multi-Level Queue & MLFQ
- **Concurrency & Synchronization:** Critical Section & Race Conditions, Mutex vs. Condition Variables vs. Semaphores, classic problems (**Producer–Consumer**, **Reader–Writer**, **Dining Philosophers**)
- **Deadlocks:** **4 Necessary (Coffman) Conditions**, Prevention, Avoidance (Banker's Algorithm), Detection & Recovery
- **Memory Management:** Contiguous allocation & internal/external fragmentation, free-space management, **Paging** (Page Table + **TLB**), Segmentation, **Virtual Memory & Page Faults**, Page Replacement (**LRU**), **Thrashing**

---

## 1. Processes, Threads, States & Context Switching

- **Process:** An independent program in execution with its own **isolated virtual address space**, file descriptors, and **PCB (Process Control Block)** (PID, registers, program counter, memory map).
- **Thread:** The smallest unit of CPU execution **inside** a process. Threads share code, heap memory, and open files, while each thread keeps its own **stack and registers**.

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Ready: Admitted to RAM
    Ready --> Running: Scheduler dispatch
    Running --> Ready: Time quantum expired / Preempted
    Running --> Waiting: I/O or Lock wait
    Waiting --> Ready: I/O complete / Lock signaled
    Running --> Terminated: exit()
```

### Key Process Mechanics

- **System Call:** Controlled trap from **User Mode -> Kernel Mode** (`read()`, `fork()`, `exec()`, `mmap()`) so applications cannot touch hardware directly.
- **Context Switching:** Saving the current process/thread's CPU state (registers, PC) into its PCB and restoring the next one's—pure overhead, so overly tiny time slices hurt throughput.
- **Zombie Process:** Child finished `exit()`, but stays in the process table because parent hasn't called `wait()` yet (wastes PIDs).
- **Orphan Process:** Parent terminated before the child; `init`/PID 1 adopts and reaps the child.

---

## 2. CPU Scheduling Algorithms

| Algorithm | Preemptive? | Key Strength | Major Pitfall |
| :--- | :---: | :--- | :--- |
| **FCFS** | No | Simple, starvation-free | **Convoy Effect** (short jobs stuck behind long CPU burst) |
| **SJF / SRTF** | No / Yes | Minimizes average waiting time | Needs burst prediction; long jobs can **starve** |
| **Priority** | Either | Respects critical tasks | Starvation of low-priority tasks (fix via **aging**) |
| **Round Robin** | Yes | Fair response time for interactive apps | Quantum too small = high context-switch overhead; too large = degrades to FCFS |
| **MLFQ** | Yes | Balances interactive I/O and batch jobs dynamically | Complex tuning (boost priority periodically to prevent starvation) |

---

## 3. Concurrency, Synchronization & Classic Problems

When two threads run `balance += 1` concurrently without synchronization, both can read `100` and write `101`—a **Race Condition** inside a **Critical Section**.

- **Mutex (Mutual Exclusion Lock):** Binary ownership lock—only the thread that acquired the mutex may release it. Best for protecting shared state (`threading.Lock`).
- **Semaphore (`counting` / `binary`):** Signaling counter (`wait()` / `signal()`). A counting semaphore limits concurrent access to `K` resources (e.g., max 5 DB connections).
- **Condition Variable:** Lets threads sleep without busy-waiting until a condition becomes true (`wait()` + `notify()`), always paired with a mutex (Wait inside a `while` loop, not `if`, to guard against spurious wakeups!).

### Classic Synchronization Problems

1. **Producer–Consumer (Bounded Buffer):** Uses mutex + `not_full` / `not_empty` semaphores or condition variables (basis of thread-safe queues & logging buffers).
2. **Reader–Writer:** Allows unlimited concurrent readers, but gives writers exclusive access (preventing writer starvation via queued fairness).
3. **Dining Philosophers:** Models circular resource contention (fix deadlock by enforcing **lock ordering**—always pick up the lower-numbered fork first).

---

## 4. Deadlocks (4 Necessary Conditions & Handling)

A **deadlock** occurs when threads wait forever in a cycle. All **4 Coffman conditions** must hold simultaneously:

1. **Mutual Exclusion:** Resource cannot be shared simultaneously.
2. **Hold and Wait:** Thread holds one resource while waiting for another.
3. **No Preemption:** OS won't forcibly rip resources away from a holding thread.
4. **Circular Wait:** Cycle `T1 -> T2 -> ... -> T1` in the wait-for graph.

**How Systems Handle Deadlock:**
- **Prevention (break 1 condition):** Most practical rule in backend code -> **Total Lock Ordering** breaks Circular Wait cleanly.
- **Avoidance:** **Banker's Algorithm** only grants allocations that leave the system in a safe sequence (high runtime overhead).
- **Detection & Recovery / Ostrich Algorithm:** Periodic cycle check + kill/abort one victim transaction (used by PostgreSQL!) vs. rebooting/restarting rare deadlocks.

---

## 5. Virtual Memory, Paging, TLB, Page Replacement & Thrashing

Modern OSes give each process a private contiguous **Virtual Address Space** divided into fixed-size **Pages** (commonly 4 KB), mapped onto physical RAM **Frames** via a **Page Table**:

- **Internal vs. External Fragmentation:** Contiguous variable partitions suffer *external* fragmentation (tiny unusable holes between blocks). Fixed-size **Paging** eliminates external fragmentation cleanly.
- **TLB (Translation Lookaside Buffer):** Small ultra-fast hardware cache storing recent `Virtual Page -> Physical Frame` translations so every memory read doesn't require two RAM lookups.
- **Page Fault:** Accessing a valid virtual page currently swapped out on disk triggers an OS trap to load the page from SSD into RAM.
- **Page Replacement (when RAM is full):** Evict a frame using **LRU (Least Recently Used)** or Clock approximation (note **Belady's Anomaly**: in FIFO, adding more frames can counter-intuitively increase page faults!).
- **Thrashing:** System has too few frames per active process, spending >90% of time swapping pages in and out of disk instead of running instructions (`Working Set` doesn't fit in RAM).

---

## Practice Questions

### Q1. Two Python worker functions acquire `lock_a` then `lock_b` in one code path, and `lock_b` then `lock_a` in another. How does this cause deadlock, and what is the cleanest fix?
::: details Show Answer
Thread 1 grabs `lock_a` while Thread 2 grabs `lock_b`; each then blocks waiting for the other (**Circular Wait + Hold and Wait**). Fix it by enforcing **global lock ordering**—every code path acquires `lock_a` before `lock_b` (or sorts lock IDs before locking), breaking Circular Wait.
:::

### Q2. Why can a 32-bit OS address at most ~4 GB of RAM directly, and why does Virtual Memory let a machine with 8 GB physical RAM run processes totaling 12 GB?
::: details Show Answer
`2^32` distinct byte addresses equal 4 GB. With **Virtual Memory + Paging**, only the actively used **working set** of pages needs to live in physical RAM frames at once; cold pages reside in swap/disk or remain unallocated until touched via page faults.
:::

### Q3. What is the difference between a Zombie process and an Orphan process in Linux, and why do containers care about PID 1 reaping?
::: details Show Answer
A **zombie** has finished executing (`exit()`), but its exit status wasn't read via `wait()` by its parent; an **orphan** is still running after its parent died. Inside Docker containers, if your Python entrypoint runs as PID 1 and ignores `SIGCHLD` reaping when spawning subprocesses, zombies accumulate until the container hits PID limits.
:::

---

**Next:** [DBMS Internals & Scaling →](/system-design/dbms-internals)
