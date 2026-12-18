<div align="center">

[中文](./README.md) | English

</div>

## LeetFill

Tampermonkey userscript that adds **context-aware autocompletion** to LeetCode's code editor for **C++, Java, and Python**.

### What it does

| Feature | C++ | Java | Python |
|---|---|---|---|
| Container methods (`.push_back`, `.add`, `.append`...) | ✔ | ✔ | ✔ |
| Algorithm snippets (`for`, `while`, `dfs`, `bfs`, `binary_search`) | ✔ | ✔ | ✔ |
| Variable type tracking (`vector<int> nums; nums.` → vector methods) | ✔ | ✔ | ✔ |
| Function signature hints (parameter types inside parentheses) | ✔ | ✔ | ✔ |
| Hover to see type methods | ✔ | ✔ | ✔ |
| Chinese punctuation and full-width symbol errors | ✔ | ✔ | ✔ |

Supports both **leetcode.com** and **leetcode.cn**.

The editor underlines Chinese punctuation and full-width symbols such as `，`, `；`, `（`, `）`, and full-width spaces in red. Hover to see the suggested half-width replacement. The underline disappears after you fix the character. Comments and strings are skipped.

Python recognizes LeetCode parameter annotations such as `List[int]`, `list[int]`, `Dict`, `Set`, `Tuple`, and `Optional[TreeNode]`. It also infers common assignments including `[]`, `{}`, set literals, and `deque()`.

### Java 21 completions

Among suggestions with the same prefix, LeetFill favors types, variables and methods used before the cursor. For example, after `List<Integer> path;`, typing `L` puts `List` ahead of an unused `LinkedHashMap`. Names in comments and strings don't count.

After `new`, LeetFill suggests constructors based on the assignment target, method return type or current argument. For example, type `List<Integer> ans = new Arr` and press Tab to complete `new ArrayList<>()` with the cursor inside the parentheses. For a `Deque<Integer>`, the same `Arr` prefix suggests `ArrayDeque`.

In assignments, arguments and `return` statements, local variables and parameters with matching types appear first. All suggestions are computed locally in the browser.

Type a class name followed by a dot (e.g. `Arrays.`) for static methods and constants. Type a variable name followed by a dot for instance members. LeetFill recognizes arrays, nested generics, common `var` initializers and some chained calls.

| Input | Example suggestions |
|---|---|
| `nums.` after `List<Integer> nums;` | `getFirst`, `getLast`, `removeLast`, `reversed` |
| `pq.` after `PriorityQueue<int[]> pq;` | `offer`, `peek`, `poll` |
| `Arrays.` | `sort`, `binarySearch`, `fill`, `copyOfRange` |
| `Integer.` | `MAX_VALUE`, `bitCount`, `numberOfTrailingZeros` |
| `Arrays.stream(nums).` for an `int[]` | `sum`, `max`, `boxed` |

Type `(` to see a method signature and `,` to highlight the next parameter. For example, after declaring `Map<String, Integer> counts`, typing `counts.put("a",` highlights `Integer value`. Hints also cover common constructors and helper methods such as `dfs` declared in the current file.

LeetFill ranks overloads by argument count and inferred types. Completions and signatures use a built-in selection of Java 21 APIs. LeetFill does not check compilation and may miss types in complex expressions.

### Install

**Method 1 — Click to install**

1. Install the [Tampermonkey](https://www.tampermonkey.net/) browser extension
2. Click [leetfill.user.js](leetfill.user.js) → Tampermonkey will pop up an install dialog → click **Install**

**Method 2 — Copy & paste**

1. Open Tampermonkey dashboard → click **"+ (Create script)"**
2. Copy all content from [leetfill.user.js](leetfill.user.js) and paste into the editor
3. Press **Ctrl+S** to save

Open any LeetCode problem page, type `.` or `->` to see suggestions.

> No configuration needed.

⭐ **If you find LeetFill helpful, a star would mean a lot!**

---

<p align="center">v1.0.10 · MIT License · <a href="https://github.com/Relilah-Wareen/LeetFill">GitHub</a></p>
