<div align="center">

中文 | [English](./README_en.md)

</div>

## LeetFill

为 LeetCode 代码编辑器提供 **上下文感知的自动补全**，支持 **C++、Java、Python** 三种语言。

### 功能一览

| 功能 | C++ | Java | Python |
|---|---|---|---|
| 容器方法补全（`.push_back`、`.add`、`.append` 等） | ✔ | ✔ | ✔ |
| 算法代码片段（`for`、`while`、`dfs`、`bfs`、`binary_search`） | ✔ | ✔ | ✔ |
| 变量类型追踪（输入 `nums.` 自动识别 `vector` 方法） | ✔ | ✔ | ✔ |
| 函数签名提示（括号内显示参数类型） | ✔ | ✔ | ✔ |
| 鼠标悬停查看类型方法 | ✔ | ✔ | ✔ |
| 中文标点和全角符号错误提示 | ✔ | ✔ | ✔ |

同时支持 **leetcode.com**（英文站）和 **leetcode.cn**（中文站）。

代码中的中文标点和全角符号（如 `，`、`；`、`（`、`）` 和全角空格）会显示红色波浪线。悬停可查看建议的半角写法，修正后提示自动消失。检查会跳过注释和字符串。

Python 会自动识别 LeetCode 函数参数中的 `List[int]`、`list[int]`、`Dict`、`Set`、`Tuple`、`Optional[TreeNode]` 等类型注解，也会从 `[]`、`{}`、集合字面量和 `deque()` 等常见赋值中推断类型。

### Java 21 常用补全

输入相同前缀时，补全列表会优先显示光标前用过的类型名、变量名和方法名。例如，写过 `List<Integer> path;` 后输入 `L`，`List` 会排在尚未用过的 `LinkedHashMap` 前面。注释和字符串中的名称不计入排序。

输入 `new` 后，脚本会根据赋值目标、方法返回值或当前参数的类型推荐构造器。比如输入 `List<Integer> ans = new Arr` 时会推荐 `ArrayList`，按 Tab 后补成 `new ArrayList<>()`，光标停在括号内。如果声明的是 `Deque<Integer>`，同样的 `Arr` 会推荐 `ArrayDeque`。

在赋值、传参和 `return` 时，类型匹配的局部变量和方法参数会优先显示。判断在浏览器本地完成。

输入类名和点号（如 `Arrays.`）可查看静态方法和常量。输入变量名和点号可查看实例成员。脚本能识别数组、嵌套泛型、常见的 `var` 初始化和部分链式调用。

| 输入 | 补全示例 |
|---|---|
| `List<Integer> nums;` 后输入 `nums.` | `getFirst`、`getLast`、`removeLast`、`reversed` |
| `PriorityQueue<int[]> pq;` 后输入 `pq.` | `offer`、`peek`、`poll` |
| `Arrays.` | `sort`、`binarySearch`、`fill`、`copyOfRange` |
| `Integer.` | `MAX_VALUE`、`bitCount`、`numberOfTrailingZeros` |
| `Arrays.stream(nums).`（`nums` 为 `int[]`） | `sum`、`max`、`boxed` |

输入 `(` 时会显示方法签名，输入 `,` 时会高亮下一个参数。例如，声明 `Map<String, Integer> counts` 后输入 `counts.put("a",`，提示会高亮 `Integer value`。提示也支持常见构造器和当前文件中定义的 `dfs` 等辅助方法。

脚本根据参数数量和已识别的类型优先显示匹配的重载。补全和签名提示使用内置的 Java 21 常用 API 词典，不检查代码能否编译。部分复杂表达式可能无法推断类型。

### 安装方法

**方法一：一键安装**

1. 安装浏览器扩展 [Tampermonkey（油猴）](https://www.tampermonkey.net/)
2. 点击 [leetfill.user.js](leetfill.user.js) → 油猴弹出安装窗口 → 点击 **安装**

**方法二：复制粘贴**

1. 打开油猴管理面板 → 点击 **"+（新建脚本）"**
2. 将 [leetfill.user.js](leetfill.user.js) 的全部内容复制粘贴到编辑器中
3. 按 **Ctrl+S** 保存

打开任意 LeetCode 题目页面，输入 `.` 或 `->` 即可看到提示。

> 无需任何配置，打开即生效。

⭐ **如果觉得好用，加个 star 吧，这对我真的很重要！**

---

<p align="center">v1.0.10 · MIT 协议 · <a href="https://github.com/Relilah-Wareen/LeetFill">GitHub</a></p>
