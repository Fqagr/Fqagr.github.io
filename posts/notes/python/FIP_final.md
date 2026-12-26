---
title: FIP 期末复习讲义
date: 2026-12-26
category: notes
subject: python
summary: FIP 复习讲义
---



按周阅读知识点，手推关键变量的变化。考前可用速查表定位算法，再对照代码复核边界条件和返回值。

代码按周阅读。主课件、研讨课和阅读材料有多种写法时，优先采用主课件中的函数名、参数和返回值。部分片段依赖本节前面的定义，同名版本分开运行。标有「补充」的写法用于扩展练习或补全骨架。W10 需要 NumPy，绘图示例另需 Matplotlib。

## 按题意选算法

|看到什么|先考虑什么|写之前先确认|
|---|---|---|
|逐个读到结束标志|W1 累加、计数、最值|空输入，标志是否计入|
|整数解、因子|W2 枚举、减治|边界能否取等，能否推导最后一维|
|连续方程、近似值|W2–3 二分、牛顿、弦截|区间、导数、精度|
|查找、去重、频数|W4–5 二分或哈希|有序性，重复值，是否保留下标|
|重复子问题、跨区间计数|W6–7 记忆化、归并|规模缩小，跨段贡献|
|最近未匹配、先到先服务|W8 栈、队列|空结构，取哪一端|
|固定容量、窗口最值、动态最小|W9 环形队列、单调队列、堆|过期规则，优先级并列|
|一批点、特征或图像|W10 向量化|每个轴的含义|
|层级、顺序、编码|W11–12 遍历、BST、哈夫曼|空树，树高，是否需要全局有序|
|所有方案、路径、区域|W13 DFS、回溯、BFS|访问标记要不要撤销|
|网络成本或距离|W14 Prim、Dijkstra|总造价还是单源，是否有负边|
|逐项变换、筛选、汇总|W15 推导式、map、filter、reduce|需要列表还是一次性迭代器|
|超大文件、并发任务|W15 生成器、进程池、线程|受内存、计算还是等待时间限制|
|文件读写、异常、参数传递、统计|W16 JSON、LEGB、zip、Counter|数据类型、作用域、异常发生位置|

## 易错点速查

|读代码时先确认|判断依据|
|---|---|
|W2–3 一轮结束后哪些值变了|质因数除尽再换因子。弦截法每轮重算两个函数值。大数加法在末位后仍要处理进位|
|W5 两数之和的字典存什么|存补数就查当前值，存原值就查补数。两种都先查再存|
|W7、W11 是否要接住返回值|区间归并改原数组。递归插入返回子树根。BST 类方法更新 self.root|
|W9、W12 哪个结构先取谁|普通队列取最早，单调队列取窗口极值，堆取最小键。多个有序流可用 heapq.merge(*runs) 惰性归并|
|W10 哪个轴保留下来|每行一个用户，按行求模长保留 (m, 1)，按列标准化保留 (k,) 或 (1, k)|
|W11、W13 递归时传什么|验证 BST 要把祖先限制传下去，枚举路径要在返回时撤销选择|

## 周目录

- [[#W1 计算|W1 计算]]
- [[#W2 枚举与减治|W2 枚举与减治]]
- [[#W3 迭代与模拟|W3 迭代与模拟]]
- [[#W4 序列与查找|W4 序列与查找]]
- [[#W5 哈希|W5 哈希]]
- [[#W6 递归|W6 递归]]
- [[#W7 分治算法|W7 分治算法]]
- [[#W8 简单线性数据结构|W8 简单线性数据结构]]
- [[#W9 复杂线性数据结构|W9 复杂线性数据结构]]
- [[#W10 向量与矩阵|W10 向量与矩阵]]
- [[#W11 树及其遍历|W11 树及其遍历]]
- [[#W12 树的应用|W12 树的应用]]
- [[#W13 搜索与回溯|W13 搜索与回溯]]
- [[#W14 图算法|W14 图算法]]
- [[#W15 函数式与并行|W15 函数式与并行]]
- [[#W16 异常与数据|W16 异常与数据]]

## W1 计算

核心问题：如何把一个实际问题拆成输入、处理、输出？

### 1. IPO

IPO 是 Input、Process、Output 的缩写。写题时先问三个问题：要读什么数据？要做什么计算？要输出什么格式？以温度转换为例：输入摄氏温度，处理公式 `F = C * 9 / 5 + 32`，输出华氏温度。以圆面积为例：输入半径，处理 `area = pi * r ** 2`，输出面积。

### 2. 输入与输出

`print` 用来输出，`input` 用来读入一行。`input` 的返回值永远是字符串，即使你输入的是数字，所以算术前必须转换。

```python
print("Hello World!")
print(1, 2, 3, sep="-")
print(1, end=" ")
print(2)

a = input()
print(type(a))  # <class 'str'>
n = int(input())
r = float(input())
```

一行读多个数用 `split` 和 `map`。

```python
hour, minute = map(int, input().split())
```

`split` 默认按空白切，`map(int, ...)` 会把每个片段转成整数，最后解包给左边变量。如果输入只有两段，左边的变量也必须正好两个。

### 3. 变量与赋值

变量是给值起的名字。赋值语句先把右边表达式算出来，再绑定到左边名字。同一名字可以先后指向不同类型的值，这叫动态类型。

```python
x = 6
x = "hello"
total = 0
total += x  # 等价 total = total + x
```

变量名必须以字母或下划线开头，后面可以用字母、数字、下划线。变量名区分大小写，不能用 Python 关键字，也不要覆盖内置函数名，例如 `max`、`sum`、`print`。

### 4. 运算符与表达式

常见算术运算符：`+`、`-`、`*`、`/`、`//`、`%`、`**`。

```python
print(10 / 3)   # 3.3333333333333335
print(10 // 3)  # 3
print(10 % 3)   # 1
print(2 ** 10)  # 1024
```

`/` 是浮点除法，`//` 是整数除法，`%` 是余数。温度转换这种需要小数结果的题必须用 `/`，不要误用 `//`。

关系运算符返回布尔值：`==`、`!=`、`>`、`<`、`>=`、`<=`。条件里判断相等要用 `==`，赋值用 `=`。

### 5. 单一 if

W1 只讲单分支 `if`。缩进决定哪些语句属于这个分支。

```python
n = int(input())
if n % 7 == 0:
    print("是 7 的倍数")
```

### 6. while True 与 break

`while True` 会一直循环，直到遇到 `break`。哨兵值通常不应计入结果，所以 `break` 要写在处理数据之前。

```python
total = 0
count = 0
while True:
    x = int(input())
    if x == -1:
        break
    total += x
    count += 1
if count > 0:
    print(total / count)
```

常用循环模式：累加、计数、找最值、分档统计。

```python
max_val = None
while True:
    x = int(input())
    if x == 0:
        break
    if max_val is None or x > max_val:
        max_val = x
print(max_val)
```

```python
positive = negative = 0
while True:
    x = int(input())
    if x == 0:
        break
    if x > 0:
        positive += 1
    if x < 0:
        negative += 1
print(positive, negative)
```

### 7. 格式化输出

`f-string` 用花括号嵌入变量或表达式。

```python
area = 2.56
print(f"面积是：{area:.2f}")
```

`.2f` 表示浮点数保留两位小数，`.1f` 表示一位小数。OJ 通常要求输出和题面完全一致，所以不要多加提示文字。

### 8. 文件与终端

Python 源文件要用 `.py` 扩展名。在终端进入源文件所在目录后运行。

```text
cd w1_lab
python hello.py
```

如果报 `FileNotFoundError`，先检查当前目录和文件位置是否一致。

### 9. W1 基础示例

矩形面积：

```python
length = int(input())
width = int(input())
print(length * width)
```

温度转换：

```python
celsius = float(input())
fahrenheit = celsius * 9 / 5 + 32
print(f"{fahrenheit:.1f}")
```

判断 7 的倍数：

```python
n = int(input())
if n % 7 == 0:
    print("yes")
```

取个位数：

```python
n = int(input())
print(n % 10)
```

### 哨兵循环与输出追踪

看到“读到 0 结束”，先判断 0，再统计。初始化要反映还没有数据的状态。全负数用 0 当最大值会凭空多出一个候选。下面约定空序列的平均值与最大值都用 `None` 表示。

**手推**　输入 −3、−5、0、8。前两轮的 (总和, 个数, 最大值) 分别是 (−3,1,−3)、(−8,2,−3)。第三轮先退出，8 不会计入。格式化 `f"{-4:.2f}"` 得到字符串 `-4.00`，原数值不变。

**表达式**　`-7//3 == -3`，向下取整；由 `a == (a//b)*b + a%b` 得余数 2。幂右结合，`-2**2` 为 −4，`2**3**2` 为 512。赋值右侧先全部求值，所以交换变量无需临时变量。

### 动手验证 · W1

```python
# 补充示例
total = 0
count = 0
max_val = None
while True:
    x = int(input())
    if x == 0:
        break
    total += x
    count += 1
    if max_val is None or x > max_val:
        max_val = x
if count > 0:
    print(total / count, max_val)
else:
    print(None, None)
```

## W2 枚举与减治

核心问题：候选解太多时，是逐个枚举，还是每一步缩小问题规模？

### 1. if-else 和布尔运算

`else` 表示条件不成立时的另一条路径。多个条件可以用 `and`、`or`、`not` 组合。

```python
x = int(input())
if x >= 0:
    print("non-negative")
else:
    print("negative")
```

`and` 要求两个条件都真，`or` 只要有一个真，`not` 取反。Python 的布尔运算会短路：如果左边已经能决定结果，右边不会继续求值。

### 2. for 与 range

`range` 表示整数等差序列，默认右端点不包含。

```python
print(list(range(5)))          # [0, 1, 2, 3, 4]
print(list(range(2, 5)))       # [2, 3, 4]
print(list(range(1, 10, 3)))   # [1, 4, 7]
print(list(range(5, 0, -1)))   # [5, 4, 3, 2, 1]
```

`for` 会依次取出每个元素。

```python
for k in range(2, 10):
    print(k)
```

### 3. 循环 else 和布尔标识

循环的 `else` 不是 `if` 的 `else`。只有循环没有被 `break` 打断时才会执行。

```python
x = int(input())
is_prime = True
for k in range(2, int(x ** 0.5) + 1):
    if x % k == 0:
        is_prime = False
        break
print(is_prime)
```

用循环 `else` 可以少写一个标识变量：

```python
for k in range(2, int(x ** 0.5) + 1):
    if x % k == 0:
        print("composite")
        break
else:
    print("prime")
```

### 4. 素数枚举

素数是大于 1 且只能被 1 和自身整除的整数。判断素数时不用枚举到 `x - 1`，只需枚举到 `sqrt(x)`。原因是如果 `x = a * b`，那么 `a` 和 `b` 中至少有一个不大于 `sqrt(x)`。

```python
def is_prime(x):
    if x < 2:
        return False
    for k in range(2, int(x ** 0.5) + 1):
        if x % k == 0:
            return False
    return True
```

输出区间内的素数：

```python
a, b = map(int, input().split())
for x in range(a, b + 1):
    if is_prime(x):
        print(x)
```

### 5. 最大公约数

枚举法从小到大记录能同时整除 `a` 和 `b` 的最大数：

```python
best = 1
for k in range(1, min(a, b) + 1):
    if a % k == 0 and b % k == 0:
        best = k
print(best)
```

但更高效的是辗转相除法，也就是欧几里得算法。它每一步把 `(a, b)` 缩小成 `(b, a % b)`，直到 `b` 为 0。

```python
a, b = map(int, input().split())
while b:
    a, b = b, a % b
print(a)
```

这里的 `a, b = b, a % b` 是同步赋值。右边先全部算完，再一次性赋给左边变量，因此不会先用新的 `a` 去算 `a % b`。

### 6. 条件 while

`while` 可以直接写循环条件，而不一定要用 `while True` 加 `break`。

```python
n = int(input())
while n > 0:
    print(n)
    n -= 1
```

条件必须在循环体里有机会变假，否则会死循环。

### 7. 多重循环枚举：凑硬币

问题：给定金额 `x`，用 1 分、2 分、5 分硬币凑出所有组合。

```python
x = int(input())
for one in range(x + 1):
    for two in range(x // 2 + 1):
        for five in range(x // 5 + 1):
            if one + 2 * two + 5 * five == x:
                print(one, two, five)
```

注意上界。2 分硬币最多 `x // 2` 个，5 分硬币最多 `x // 5` 个。`range` 右端点不包含，所以要 `+ 1`。

### 8. 分解质因数

外层 `for` 枚举候选因子，内层 `while` 反复除尽当前因子。

```python
x = int(input())
print(f"{x} = 1", end="")
n = x
for k in range(2, n + 1):
    while n % k == 0:
        print(f" × {k}", end="")
        n //= k
print()
```

这里不需要先判断 `k` 是否素数，因为合数因子会在更小的因子阶段被除尽。

### 9. 数字谜枚举

题目形如 `3?7 + ?5? = 892`，其中问号代表不同非零数字。可以枚举三个问号，验证等式。

```python
for a in range(1, 10):
    for b in range(1, 10):
        for c in range(1, 10):
            if 307 + a * 10 + b * 100 + c * 10 + 5 == 892:
                print(a, b, c)
```

实际题目要把数位对准，这里重点是枚举思想。

### 10. 二分求根

若函数在区间 `[a, b]` 连续，且 `f(a)` 与 `f(b)` 异号，则区间内至少有一个根。二分法每次取中点，根据中点函数值与端点符号关系保留有根的一半。

```python
import math

a, b = 1.0, 2.0
eps = 1e-6
while True:
    fa = a ** 3 - 3 * math.sin(a)
    fb = b ** 3 - 3 * math.sin(b)
    if fa * fb > 0:
        print("no root")
        break
    m = (a + b) / 2
    fm = m ** 3 - 3 * math.sin(m)
    if abs(fm) < eps:
        print(m)
        break
    if fm * fa > 0:
        a = m
    else:
        b = m
```

浮点数不要用 `f(m) == 0` 判断，要用 `abs(f(m)) < eps`。

### 11. 牛顿法和弦截法

牛顿法用切线代替曲线，公式是 `x = x - f(x) / f'(x)`。求平方根等价于解 `x ** 2 - a = 0`。

```python
a = 3
eps = 1e-3
x = a / 2
while True:
    if abs(x ** 2 - a) < eps:
        break
    x = (x + a / x) / 2
print(x)
```

弦截法不需要导数，用最近两点连线近似切线。

```python
eps = 1e-3
x_prev, x_curr = 1.0, 2.0
while True:
    f_prev = x_prev ** 2 - 2
    f_curr = x_curr ** 2 - 2
    if abs(f_curr) < eps:
        print(x_curr)
        break
    x_prev, x_curr = x_curr, x_curr - f_curr * (x_curr - x_prev) / (f_curr - f_prev)
```

注意分母 `f_curr - f_prev` 可能接近 0，工程上应判断或换初值。

### 连续二分的误差界

先区分“枚举所有可能”与“证明一批不可能”。试除到整数平方根要包括端点，否则漏掉 49 的因子 7。用 `math.isqrt(n)` 避免浮点取整。三角函数接收弧度，角度先用 `math.radians` 转换。

连续函数端点异号时区间内至少有一根。每次保留异号的一半，做 k 次后中点误差不超过初始长度除以 2 的 k+1 次方。区间 [0,2] 要误差不超过 0.001，缩小 10 次即可。端点同号不能据此断定无根，例如 x² 在 [−1,1] 上。

### 动手验证 · W2

```python
# 补充示例
a, b = 0.0, 2.0
eps = 0.001
while True:
    m = (a + b) / 2
    if (b - a) / 2 <= eps:
        break
    if m ** 2 < 2:
        a = m
    else:
        b = m
print(m)
```

## W3 迭代与模拟

核心问题：精确解不可得或不必要时，如何得到足够好的结果？

### 1. if-elif-else

多个互斥分支用 `elif`。从上到下匹配，第一个成立的分支执行后，后面的不再检查。

```python
score = float(input())
if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
elif score >= 60:
    grade = "D"
else:
    grade = "F"
print(grade)
```

条件顺序很重要。上例必须从大到小判断，否则 `score >= 60` 放在前面会把高分也判成 D。

### 2. 条件表达式

条件表达式的形式是 `值1 if 条件 else 值2`。它是一个表达式，不是控制语句。

```python
digit = int(a[-i]) if i <= len(a) else 0
```

只有选中的一侧会被求值，这在大数加法补 0 时很有用。

### 3. def 函数

`def` 把一段计算封装成可重复使用的函数。

```python
def add(a, b):
    return a + b

print(add(3, 4))
```

位置参数按顺序对应，关键字参数按名字对应。有默认值的参数要写在后面。

```python
def greet(name, title="同学"):
    return title + name

greet("李")
greet("李", title="老师")
```

`return` 会立刻结束函数并返回结果。没有 `return` 的函数返回 `None`。函数内部给名字赋值默认是局部变量。

### 4. 类型注解和 docstring

类型注解给人看，不强制运行时检查。

```python
def secant(f, x0: float, x1: float, eps: float) -> float:
    x_prev, x_curr = x0, x1
    while True:
        f_prev = f(x_prev)
        f_curr = f(x_curr)
        if abs(f_curr) < eps:
            break
        if f_curr == f_prev:
            raise ValueError("两点函数值相同")
        x_prev, x_curr = x_curr, x_curr - f_curr * (x_curr - x_prev) / (f_curr - f_prev)
    return x_curr
```

### 5. 高阶函数和 lambda

参数或返回值中出现函数，就是高阶函数。`secant(f, ...)` 接收函数 `f`，所以是高阶函数。

```python
def apply_twice(f, x):
    return f(f(x))

print(apply_twice(lambda x: x * x, 3))  # 81
```

`lambda` 是匿名单表达式函数，适合短公式或 `key=`。

```python
root = secant(lambda x: x ** 2 - 2, 1.0, 2.0, 1e-3)
```

`lambda` 里不能写语句块。

### 6. eval

`eval` 可以把字符串当表达式求值，但不要用于用户输入或作业草稿。

```python
x = 1.5
print(eval("x ** 2 - 2"))
```

更安全的做法是把公式写成函数或 lambda。

### 7. random 模块

常用函数：

| 函数 | 含义 |
|---|---|
| `random.seed(a)` | 固定随机种子，便于复现 |
| `random.random()` | 返回 `[0, 1)` 的浮点数 |
| `random.uniform(a, b)` | 返回区间内的随机浮点数 |
| `random.randint(a, b)` | 返回 `[a, b]` 内随机整数，端点都含 |
| `random.randrange(start, stop, step)` | 类似 `range` 规则，右端点不含 |
| `random.choice(seq)` | 从非空序列随机选一个 |
| `random.shuffle(x)` | 原地打乱可变序列 |
| `random.sample(pop, k)` | 无放回抽取 k 个 |

蒙特卡洛估算圆周率：

```python
import random

random.seed(42)
n = 1000000
inside = 0
for _ in range(n):
    x = random.random()
    y = random.random()
    if x * x + y * y <= 1:
        inside += 1
print(4 * inside / n)
```

### 8. 字符串作为序列

字符串是不可变序列。可以索引、切片、遍历，但不能改单个字符。

```python
s = "hello"
print(s[0])
print(s[-1])
print(s[1:4])
for ch in s:
    print(ch)
```

常用方法和函数：

| 名称 | 含义 |
|---|---|
| `len(s)` | 字符个数 |
| `s.find(sub)` | 找不到返回 -1 |
| `s.index(sub)` | 找不到抛 ValueError |
| `s.count(sub)` | 子串出现次数 |
| `s.startswith(prefix)` | 是否以指定前缀开头 |
| `s.endswith(suffix)` | 是否以指定后缀结尾 |
| `s.upper()` | 全大写 |
| `s.lower()` | 全小写 |
| `s.capitalize()` | 首字母大写 |
| `s.title()` | 单词首字母大写 |
| `s.swapcase()` | 大小写互换 |
| `s.replace(old, new)` | 替换子串 |
| `s.split(sep=None)` | 按分隔符切分，默认空白 |
| `sep.join(iterable)` | 用分隔符拼接字符串元素 |
| `s.strip()` | 去两端空白 |
| `s.lstrip()` | 去左端空白 |
| `s.rstrip()` | 去右端空白 |
| `ord(ch)` | 字符转码点 |
| `chr(i)` | 码点转字符 |

```python
text = "1,2,3"
nums = text.split(",")
joined = "-".join(nums)
print(nums, joined)
print(ord("A"), chr(65))
```

字符串拼接是造新串。需要频繁修改时，通常先用列表，最后用 `join`。

### 9. 迭代与数值终止条件

数值迭代不追求完全等于精确根，而是用容差 `eps` 判断足够接近。常见终止条件有两种：`abs(f(x)) < eps` 或 `abs(x_new - x_old) < eps`。

```python
eps = 1e-6
max_iter = 100
x = 1.0
for _ in range(max_iter):
    new_x = (x + 2/x)/2
    if abs(new_x - x) < eps:
        x = new_x
        break
    x = new_x
```

### 10. 大数加法

当数字太大超出普通类型范围时，可以用字符串逐位模拟竖式加法。Python 的 `int` 其实支持大整数，但这里训练的是逐位处理思想。

```python
def big_add(a, b):
    result = ""
    carry = 0
    i = 1
    while i <= max(len(a), len(b)) or carry:
        digit_a = int(a[-i]) if i <= len(a) else 0
        digit_b = int(b[-i]) if i <= len(b) else 0
        total = digit_a + digit_b + carry
        result = str(total % 10) + result
        carry = total // 10
        i += 1
    return result
```

简单模拟乘法可以先重复加法。

```python
a = "123"
b = 45
for _ in range(b - 1):
    a = big_add(a, a)
print(a)
```

### 从求根到随机试验和竖式

**求根三选一**　牛顿法在 x 处作切线，下一点是 `x-f(x)/df(x)`。弦截法把导数换成两点斜率。光滑函数的简单根附近，初值足够好时牛顿法通常二次收敛，弦截法的阶约 1.618。二分每轮把区间宽度减半。牛顿法导数为零、弦截法两次函数值相等都可能中断。步长很小也可能只是舍入导致停滞，需同时检查残差与迭代上限。

**模拟**　单位正方形里均匀撒点，落在四分之一圆内的概率是 π/4。命中指示量的均值估计概率，随机误差的典型尺度随样本量按 1/√n 缩小。误差想缩到十分之一，约需百倍样本。类似地，在 [a,b] 均匀采样，函数值均值乘区间长度估计定积分。

**竖式**　逆序后下标就是十进制位权指数。以 12×34 为例，未进位数组是 [8,10,3,0]，进位后 [8,0,4,0]，倒读得 408。m 位乘 n 位耗时 O(mn)，额外空间 O(m+n)。

### 动手验证 · W3

```python
# 补充示例
def big_mul(a, b):
    result = [0] * (len(a) + len(b))
    for i in range(len(a)):
        for j in range(len(b)):
            digit_a = int(a[-i - 1])
            digit_b = int(b[-j - 1])
            result[i + j] += digit_a * digit_b
    for i in range(len(result) - 1):
        carry = result[i] // 10
        result[i] %= 10
        result[i + 1] += carry
    return "".join(map(str, result[::-1])).lstrip("0") or "0"

print(big_mul("12", "34"))  # 408
```

## W4 序列与查找

核心问题：有序和查找有什么关系？不同结构分别适合哪些操作？

### 1. list 列表

列表是可变序列，元素有序、可重复，按下标访问。

```python
lst = []
lst.append(1)
lst.append(2)
lst[0] = 99
print(lst)
```

索引从 0 开始，负索引表示从末尾倒数。

```python
lst = [10, 20, 30, 40]
print(lst[0], lst[-1])
print(lst[1:3])
print(lst[:2])
print(lst[2:])
print(lst[::-1])
```

切片是左闭右开，得到新列表。

常用列表方法：

| 方法 | 含义 |
|---|---|
| `append(x)` | 末尾追加一个元素 |
| `extend(iterable)` | 逐个追加多个元素 |
| `insert(i, x)` | 在下标 i 处插入 |
| `remove(x)` | 删除第一个等于 x 的元素 |
| `pop()` | 弹出末尾元素 |
| `pop(i)` | 弹出并返回指定位置元素 |
| `clear()` | 清空列表 |
| `index(x)` | 查找元素首次下标 |
| `count(x)` | 统计元素个数 |
| `sort()` | 原地排序 |
| `reverse()` | 原地反转 |

注意 `append` 和 `extend` 的区别：`append([3,4])` 会把整个列表作为一个元素，`extend([3,4])` 会拆开加入。

```python
a = [1, 2]
a.append([3, 4])
print(a)  # [1, 2, [3, 4]]

b = [1, 2]
b.extend([3, 4])
print(b)  # [1, 2, 3, 4]
```

别名和拷贝很重要。`b = a` 让两个名字指向同一个列表对象，`b = a[:]` 或 `b = a.copy()` 创建新列表。

### 2. tuple 元组

元组是不可变序列，适合表示一组绑定在一起的数据。

```python
t = (1, 2, 3)
one = (1,)
packed = 1, 2, 3
```

单元素元组必须有逗号。元组可以索引、切片、遍历，但没有 `append` 等修改方法。

```python
x, y = (10, 20)
```

### 3. 常用序列函数

| 函数 | 含义 |
|---|---|
| `len(lst)` | 元素个数 |
| `min(lst)` | 最小值 |
| `max(lst)` | 最大值 |
| `sum(lst)` | 求和 |
| `sorted(lst)` | 返回新排序列表 |
| `reversed(lst)` | 反向迭代器 |
| `enumerate(lst)` | 同时给出下标和元素 |
| `zip(a, b)` | 按位置配对多个序列 |
| `any(lst)` | 有一个真则为真 |
| `all(lst)` | 全部为真才为真 |

`min`、`max`、`sorted` 都可以接 `key=`。`key` 是一个单参数函数，用来决定比较依据。

```python
words = ["apple", "banana", "pear"]
print(max(words, key=len))
print(sorted(words, key=lambda s: -len(s)))
```

### 4. 参数打包与解包

定义函数时，`*args` 收集多余位置参数为元组，`**kwargs` 收集多余关键字参数为字典。

```python
def f(a, *args, **kwargs):
    print(a, args, kwargs)

f(1, 2, 3, eps=1e-3)
```

调用时 `*lst` 把列表拆开，`**d` 把字典按关键字拆开。

```python
lst = [1, 5, 3]
print(max(*lst))  # 等价 max(1, 5, 3)
```

### 5. 大 O 记号

大 O 描述增长趋势。

| 复杂度 | 含义 | 例子 |
|---|---|---|
| `O(1)` | 常数时间 | 列表按索引访问 |
| `O(log n)` | 对数时间 | 二分查找 |
| `O(n)` | 线性时间 | 线性查找、找最值 |
| `O(n log n)` | 线性对数 | 归并排序 |

### 6. 找最值

```python
def find_max(lst):
    if len(lst) == 0:
        return None
    current_max = lst[0]
    for item in lst[1:]:
        if item > current_max:
            current_max = item
    return current_max
```

找最大值下标：

```python
def find_max_index(lst):
    if not lst:
        return -1
    max_idx = 0
    for i in range(1, len(lst)):
        if lst[i] > lst[max_idx]:
            max_idx = i
    return max_idx
```

### 7. 线性查找

线性查找不要求数据有序，时间复杂度 `O(n)`。

```python
def linear_search(lst, target):
    for i in range(len(lst)):
        if lst[i] == target:
            return i
    return -1
```

查找所有出现位置：

```python
def linear_search_all(lst, target):
    result = []
    for i in range(len(lst)):
        if lst[i] == target:
            result.append(i)
    return tuple(result)
```

### 8. 二分查找

二分查找要求数据有序，时间复杂度 `O(log n)`。每次把查找范围缩小一半。

```python
def binary_search(lst, target):
    left, right = 0, len(lst) - 1
    while left <= right:
        mid = (left + right) // 2
        if lst[mid] == target:
            return mid
        if lst[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1
```

如果先排序，返回的下标对应的是排序后的列表，不再是原列表下标。

### 9. Markdown 与 MathJax 报告

报告里表格要用竖线写，代码要用三反引号围起来，公式用 `$...$` 或 `$$...$$`。

```markdown
| 策略 | 比较次数 |
|:---|---:|
| 线性 | 6 |
| 二分 | 2 |
```

复杂度可以写成 `$O(n)$` 或 `$O(\log n)$`。

### 查找第一个满足条件的位置

升序数组中维护左闭右开区间。左界以前都小于 x，右界起都大于等于 x。等于时保留中点作为可能答案，令 `right = mid`。退出位置允许等于 n，要判断存在还需 `i < len(lst) and lst[i] == target`。

**手推**　[1,3,3,5] 找 3，区间依次为 [0,4) → [0,2) → [0,1) → [1,1)，答案 1。普通二分命中立即返回可能得到 2。

**别名**　`a=[[0]*2]*3` 的三行引用同一个列表。修改一行三行都会变；`a[:]` 也只复制外层。独立建行写 `[[0]*2 for _ in range(3)]`。列表排序 `a.sort()` 原地修改并返回 None，`sorted(a)` 返回新列表。

### 动手验证 · W4

```python
# 补充示例
def lower_bound(lst, target):
    left, right = 0, len(lst)
    while left < right:
        mid = (left + right) // 2
        if lst[mid] < target:
            left = mid + 1
        else:
            right = mid
    return left

print(lower_bound([1, 3, 3, 5], 3))  # 1
```

## W5 哈希

核心问题：如何通过键直接定位数据？

### 1. 哈希思想

哈希表把键转换成索引，从而实现平均 `O(1)` 查找。简单哈希函数常取模，例如数字 ID 对表长取模。

```python
def hash_func(key, table_size):
    num = int(key.split("-")[1])
    return num % table_size
```

表长常选质数，可以减少冲突聚集。

### 2. 冲突处理

不同键可能映射到同一个槽位，这就是哈希冲突。

开链法：每个槽位是一个列表，冲突时追加到列表末尾。

```python
table_size = 13
hash_table = [[] for _ in range(table_size)]

def insert(key, value):
    idx = hash_func(key, table_size)
    hash_table[idx].append((key, value))

def hash_lookup(hash_table, key, table_size):
    idx = hash_func(key, table_size)
    slot = hash_table[idx]
    for k, v in slot:
        if k == key:
            return v
    return None
```

线性探测：冲突时向后找空位。

```python
def insert_probe(hash_table, key, value, table_size):
    idx = hash_func(key, table_size)
    for _ in range(table_size):
        if hash_table[idx] is None or hash_table[idx][0] == key:
            hash_table[idx] = (key, value)
            return
        idx = (idx + 1) % table_size
    raise OverflowError("table full")
```

### 3. dict 字典

字典是键到值的映射，底层是哈希表。键必须可哈希，例如整数、浮点数、字符串、布尔值或由不可变元素组成的元组。列表、字典、集合不能作键。

```python
sensor = {"S-042": 28.1}
sensor["S-117"] = 24.2
print(sensor.get("S-999", "未找到"))
print("S-042" in sensor)
del sensor["S-042"]
```

常用字典方法：

| 方法 | 含义 |
|---|---|
| `d[k]` | 取值或赋值；取值时键不存在会 KeyError |
| `d.get(k, default)` | 安全取值，不存在返回默认值 |
| `d.setdefault(k, default)` | 不存在时插入默认值 |
| `d.update(other)` | 批量更新，同键覆盖 |
| `d.pop(k)` | 删除并返回对应值 |
| `d.popitem()` | 删除一对，CPython 中通常是最后插入的一对 |
| `d.clear()` | 清空 |
| `d.copy()` | 浅拷贝 |
| `d.keys()` | 键视图 |
| `d.values()` | 值视图 |
| `d.items()` | 键值对视图 |

遍历字典时，默认遍历键。

```python
for k in d:
    print(k, d[k])

for k, v in d.items():
    print(k, v)
```

### 4. set 集合

集合只关心成员是否存在。元素唯一、无序、必须可哈希。空集合是 `set()`，不是 `{}`。

```python
s = set()
s.add(1)
s.add(2)
s.discard(1)
print(2 in s)
```

集合运算：

| 运算 | 符号 | 方法 |
|---|---|---|
| 并集 | `\|` | `union` |
| 交集 | `&` | `intersection` |
| 差集 | `-` | `difference` |
| 对称差 | `^` | `symmetric_difference` |
| 子集 | `<=` | `issubset` |
| 超集 | `>=` | `issuperset` |
| 无交集 | 无 | `isdisjoint` |

查重一行代码：

```python
has_duplicate = len(lst) != len(set(lst))
```

### 5. 词频统计

```python
count = {}
for word in text.split():
    count[word] = count.get(word, 0) + 1
print(count)
```

不要写 `count[word] += 1`，第一次遇到该词会 KeyError。

从文件读词频：

```python
count = {}
f = open("fox.txt")
for line in f:
    for word in line.split():
        count[word] = count.get(word, 0) + 1
f.close()
```

文件对象可以按行遍历。本周手动 `close`，后续会讲 `with`。

### 6. 寻找单身汉

绝大多数元素成对出现，只有一个元素落单。

```python
def find_single(lst):
    count = {}
    for item in lst:
        count[item] = count.get(item, 0) + 1
    for item, c in count.items():
        if c == 1:
            return item
    return None
```

两个单身汉：

```python
def find_two_singles(lst):
    count = {}
    for item in lst:
        count[item] = count.get(item, 0) + 1
    result = []
    for item, c in count.items():
        if c == 1:
            result.append(item)
    return result
```

### 7. 两数之和

这里的 seen 存「还缺的数 → 先前下标」。例如 [3, 3] 凑 6，第一轮先查 3，没找到才存入 {3: 0}；第二轮查 3 就得到 [0, 1]。先存再查会让第一个 3 匹配自己。

```python
def two_sum(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        if x in seen:
            return [seen[x], i]
        seen[target - x] = i
    return []
```

### 8. 作用域和 global

函数内赋值默认创建局部变量。要给全局名赋新值，必须写 `global`。

```python
count = 0

def bump():
    global count
    count += 1
```

更好的写法是参数进、返回值出。

### 9. 异常

缺键会抛 `KeyError`，文件不存在会抛 `FileNotFoundError`。

```python
try:
    f = open("fox.txt")
except FileNotFoundError:
    print("文件不存在")
else:
    for line in f:
        print(line, end="")
    f.close()
```

词频缺键应优先用 `get`，不要靠捕获异常当控制流。不要用裸 `except: pass` 吞掉错误。

### 重复键、众数与建表成本

要保留全部位置，用值映射到下标列表。只保留首次用 `d.setdefault(x,i)`，每次覆盖会留下末次。非空数据取首个出现的并列众数可写 `max(d,key=lambda x:len(d[x]))`，这里 d 是下方函数的返回值。

查 q 次，线性扫描最坏 O(qn)，先排序再二分 O(n log n + q log n)，哈希平均 O(n+q)，另用 O(n) 空间。若建表耗时 B，单次扫描 L、查表 H，只有 L>H 且 q>B/(L−H) 时建表才更省时。哈希碰撞严重时单次操作可退化到 O(n)。集合元素、字典键都必须可哈希，含列表的元组也不行。

### 动手验证 · W5

```python
# 补充示例
def index_all(lst):
    result = {}
    for i in range(len(lst)):
        result.setdefault(lst[i], []).append(i)
    return result

print(index_all([4, 2, 4])[4])  # [0, 2]
```

## W6 递归

核心问题：如何用更小的同类问题描述当前问题？

### 1. 递归四基础

| 基础 | 含义 | 缺了会怎样 |
|---|---|---|
| Base Case | 最小规模直接返回 | 无限递归，RecursionError |
| Make Progress | 每次调用规模变小 | 无法到达终止条件 |
| Always Believe | 相信子问题已解决 | 写不动，容易陷入展开 |
| Compound Interest | 同一子问题不重复算 | 树状递归指数爆炸 |

递归模板：

```python
def solve(n):
    if base_condition(n):
        return direct_answer
    sub = solve(smaller(n))
    return combine(n, sub)
```

### 2. 汉诺塔

把 `n` 个盘从 `source` 移到 `target`，需要借助 `aux`。步骤是：先把上面 `n - 1` 个盘移到 `aux`，再把最大盘移到 `target`，最后把 `n - 1` 个盘从 `aux` 移到 `target`。

```python
def hanoi(n, source, target, aux):
    if n > 0:
        hanoi(n - 1, source, aux, target)
        print(f"move {n} from {source} to {target}")
        hanoi(n - 1, aux, target, source)
```

### 3. 阶乘

`n! = n * (n - 1)!`，Base Case 是 `0! = 1` 或 `1! = 1`。

```python
def factorial(n):
    if n == 0 or n == 1:
        return 1
    return n * factorial(n - 1)
```

`factorial(5)` 会先递进到 Base Case，再回归时逐步乘回来。

### 4. 线性递归与尾递归

每次只调用一次自己是线性递归。如果递归调用是最后一步，返回前不再做额外计算，就是尾递归。

```python
def gcd(x, y):
    if y == 0:
        return x
    return gcd(y, x % y)
```

尾递归可以改写成循环。

```python
def gcd_iter(x, y):
    while y != 0:
        x, y = y, x % y
    return x
```

Python 不保证自动消除尾递归，工程上常手动改成循环。

### 5. 树状递归与记忆化

斐波那契每次调用两个子问题，形成调用树。

```python
def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)
```

朴素版会重复计算大量子问题。用字典记忆化可以把时间复杂度降为 `O(n)`。

```python
def fib_memo(n, memo=None):
    if memo is None:
        memo = {}
    if n in memo:
        return memo[n]
    if n <= 1:
        result = n
    else:
        result = fib_memo(n - 1, memo) + fib_memo(n - 2, memo)
    memo[n] = result
    return result
```

也可以用 `functools.lru_cache`。

```python
from functools import lru_cache

@lru_cache(malstize=None)
def fib(n):
    if n <= 1:
        return n
    return fib(n - 1) + fib(n - 2)
```

装饰后参数必须可哈希。多组测试之间可以用 `fib.cache_clear()`。

### 6. 整行杨辉三角

`pascal(n)` 返回第 n 行整个列表。上一行只计算一次，存进变量再拼本行。

```python
def pascal(n):
    if n == 0:
        return [1]
    prev = pascal(n - 1)
    row = [1]
    for i in range(len(prev) - 1):
        row.append(prev[i] + prev[i + 1])
    row.append(1)
    return row
```

迭代版：

```python
def pascal_iter(n):
    row = [1]
    for _ in range(n):
        new_row = [1]
        for j in range(len(row) - 1):
            new_row.append(row[j] + row[j + 1])
        new_row.append(1)
        row = new_row
    return row
```

### 7. 函数默认参数和注解

默认参数在定义时求值一次。不要把可变对象当默认值。

```python
def f(x, items=None):
    if items is None:
        items = []
    items.append(x)
    return items
```

注解：

```python
def fib(n: int) -> int:
    if n < 2: return n
    return fib(n-1) + fib(n-2)
```

### 从递归式推回循环

用函数契约解释递归调用，先写最小输入，再验证每条分支都更接近它。汉诺塔移动次数 M(n)=2M(n−1)+1=2ⁿ−1，最大同时存在的调用层数是 O(n)。总调用次数和栈深是两笔账。

斐波那契朴素递归会重复算同一项，记忆化后只有 n+1 个状态，时间和空间均 O(n)。下面循环在第 i 次更新前保存 F(i)、F(i+1)，只保留两项。按定长整数运算计 O(n) 时间、O(1) 个变量。Python 不自动消除尾调用，尾递归也会耗栈。

整行杨辉三角只递归一次取上一行，生成至第 n 行共处理 1+2+…+(n+1) 个元素，时间 O(n²)。若只需最终一行，迭代滚动可用 O(n) 空间。

### 动手验证 · W6

```python
# 补充示例
def fib_iter(n):
    a, b = 0, 1
    for i in range(n):
        a, b = b, a + b
    return a

print(fib_iter(8))  # 21
```

## W7 分治算法

核心问题：问题切成两半后，只走一边还是两半都做完再合并？

### 1. 减治与分治

减治通常只产生一个子问题，子问题的解就是原问题的解，例如二分查找。分治会产生多个子问题，并且需要合并，例如归并排序。

### 2. 递归版二分查找

递归版二分查找是尾递归。

```python
def binary_search_rec(lst, target, left, right):
    if left > right:
        return -1
    mid = (left + right) // 2
    if lst[mid] == target:
        return mid
    if lst[mid] < target:
        return binary_search_rec(lst, target, mid + 1, right)
    return binary_search_rec(lst, target, left, mid - 1)

def binary_search(lst, target):
    return binary_search_rec(lst, target, 0, len(lst) - 1)
```

尾递归可以改循环。

```python
def binary_search_iter(lst, target):
    left, right = 0, len(lst) - 1
    while left <= right:
        mid = (left + right) // 2
        if lst[mid] == target:
            return mid
        if lst[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1
```

### 3. 归并排序

归并排序分三步：对半分，递归排两半，合并两个有序列表。

```python
def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    return merge(left, right)
```

合并两个有序列表：

```python
def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    result.extend(left[i:])
    result.extend(right[j:])
    return result
```

`<=` 保证相等时先取左半，有利于稳定性。漏掉最后的 `extend` 是高频错误。

`arr[:mid]` 是切片拷贝，不是窗口。下面保留单函数区间版，整个递归过程共用一个 arr。左右区间分别是 [left, mid) 和 [mid, right)。递归完成时，两个区间在原数组上已经有序。

```python
def merge_sort(arr, left=0, right=None):
    if right is None:
        right = len(arr)

    if right - left <= 1:
        return arr

    mid = (left + right) // 2
    merge_sort(arr, left, mid)
    merge_sort(arr, mid, right)

    i, j = left, mid
    temp = []

    while i < mid and j < right:
        if arr[i] <= arr[j]:
            temp.append(arr[i])
            i += 1
        else:
            temp.append(arr[j])
            j += 1

    temp.extend(arr[i:mid])
    temp.extend(arr[j:right])

    arr[left:right] = temp
    return arr
```

**手推边界**　只对 [9, 4, 2, 8] 的区间 [1, 3) 排序，结果应为 [9, 2, 4, 8]。取走右侧的 2 后，j 已等于 3，右半段剩余部分应为空，所以必须截止到 right，写成 arr[j:] 会把区间外的 8 也拼进来。这个版本避免了递归时切分子列表，合并仍需 temp，尾部切片也有拷贝开销。返回 arr 便于打印；递归调用无需接住返回值，因为切片赋值已改动原列表。

### 4. 跨中点最大子段和

最大连续子段和可能出现在左半、右半或穿过中点。前两种交给子问题，第三种在本层处理。

```python
def max_crossing(arr, lo, mid, hi):
    best_l = arr[mid - 1]
    s = best_l
    for i in range(mid - 2, lo - 1, -1):
        s += arr[i]
        best_l = max(best_l, s)
    best_r = arr[mid]
    s = best_r
    for j in range(mid + 1, hi):
        s += arr[j]
        best_r = max(best_r, s)
    return best_l + best_r

def max_subarray(arr, lo, hi):
    if hi - lo == 1:
        return arr[lo]
    mid = (lo + hi) // 2
    return max(
        max_subarray(arr, lo, mid),
        max_subarray(arr, mid, hi),
        max_crossing(arr, lo, mid, hi),
    )
```

### 5. 逆序对

逆序对指 `i < j` 且 `arr[i] > arr[j]`。归并排序在合并时左右两半已有序，取右半元素时，左半剩余元素都比它大，可以一次性计数。

```python
def merge_count(left, right):
    result = []
    i = j = inv = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
            inv += len(left) - i
    result.extend(left[i:])
    result.extend(right[j:])
    return result, inv

def inversions(arr):
    if len(arr) <= 1:
        return arr, 0
    mid = len(arr) // 2
    left, c1 = inversions(arr[:mid])
    right, c2 = inversions(arr[mid:])
    merged, c3 = merge_count(left, right)
    return merged, c1 + c2 + c3
```

`return merged, total` 实际返回元组，调用处可以拆成两个变量。

### 6. 快速排序

快速排序先选基准，把更小的放左、更大的放右，再递归两侧。

```python
def quick_sort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[0]
    left = [x for x in arr[1:] if x < pivot]
    right = [x for x in arr[1:] if x >= pivot]
    return quick_sort(left) + [pivot] + quick_sort(right)
```

基准必须从参与分区的数组中排除，所以这里用 `arr[1:]`。首元素作基准时，已排序输入会退化，可以随机选基准或用三路分区。

```python
import random

def quick_sort_random(arr):
    if len(arr) <= 1:
        return arr
    pivot = random.choice(arr)
    less = [x for x in arr if x < pivot]
    equal = [x for x in arr if x == pivot]
    greater = [x for x in arr if x > pivot]
    return quick_sort_random(less) + equal + quick_sort_random(greater)
```

### 7. 杨辉三角格子版

`pascal(n, k)` 返回第 n 行第 k 个数。两侧都是 1，中间是上一行两个肩膀之和。

```python
def pascal(n, k):
    if k == 0 or k == n:
        return 1
    return pascal(n - 1, k - 1) + pascal(n - 1, k)
```

用 `(n, k)` 作记忆化键。

```python
def pascal_memo(n, k, memo=None):
    if memo is None:
        memo = {}
    if (n, k) in memo:
        return memo[(n, k)]
    if k == 0 or k == n:
        return 1
    memo[(n, k)] = pascal_memo(n - 1, k - 1, memo) + pascal_memo(n - 1, k, memo)
    return memo[(n, k)]
```

### 逆序对的计数时机

左右半段各自排序后，右侧当前值若严格小于左侧当前值，也小于左侧余下全部元素，所以一次加 `len(left) - i`。相等先拿左边，避免把相等对算进去，同时保持稳定性。例 [3,1,2,1] 内部各 1 对，跨段 2 对，总共 4 对。

二分只走一半且每层 O(1)，归并走两半且每层共 O(n)，分别得到 O(log n) 和 O(n log n)。二分递归若每次复制切片，复制总量可达 O(n)。快排选首项遇到有序输入可能递归 n 层；重复多时分成小于、等于、大于三组，仅递归两侧。

**最大子段和**　非空区间必须三选一，完全在左、完全在右、跨界。跨界必须是左后缀加右前缀。全负数组 [−5,−2] 应得 −2，不能默认允许空段。

### 动手验证 · W7

```python
arr = [3, 1, 2, 1]
result, count = inversions(arr)
print(result, count)  # [1, 1, 2, 3] 4
```

## W8 简单线性数据结构

核心问题：数据按什么顺序进出？用什么结构才快？

### 1. 数组与链表

数组是连续存放，按下标访问快；链表结点分散存放，通过引用连接。

| 操作 | 数组 | 链表 |
|---|---|---|
| 按下标访问 | `O(1)` | `O(n)` |
| 头部插入 | `O(n)` | `O(1)` |
| 已知位置插入删除 | `O(n)` | `O(1)` |
| 内存 | 连续 | 分散 |

Python 常用 `list` 表现数组形态，两端都要快时用 `collections.deque`。

### 2. list 当栈

栈是 LIFO，后进先出。`list` 的尾部就是栈顶。

```python
stack = []
stack.append("A")  # push
stack.append("B")
top = stack.pop()  # pop
print(top)
```

### 3. list.pop(0) 的陷阱

`list.pop(0)` 逻辑上像出队，但性能是 `O(n)`，因为后面所有元素都要前移。队列应该用 `deque.popleft()`。

### 4. collections.deque

`deque` 是双端队列，两端插入删除都是 `O(1)`。

| 方法 | 含义 |
|---|---|
| `append(x)` | 右端入队 |
| `appendleft(x)` | 左端入队 |
| `pop()` | 右端弹出 |
| `popleft()` | 左端弹出 |
| `extend(iterable)` | 右端逐个加入 |
| `extendleft(iterable)` | 左端逐个加入，顺序会反转 |
| `clear()` | 清空 |
| `rotate(n)` | 循环旋转，正数右移，负数左移 |
| `maxlen=n` | 构造时指定长度，满了自动丢另一端 |

队列 FIFO 标准写法：

```python
from collections import deque

orders = deque()
orders.append("A")     # enqueue
orders.append("B")
first = orders.popleft()  # dequeue
print(first)
```

简单队列类：

```python
from collections import deque

class SimpleQueue:
    def __init__(self):
        self.items = deque()

    def enqueue(self, x):
        self.items.append(x)

    def dequeue(self):
        if not self.items:
            return None
        return self.items.popleft()

    def is_empty(self):
        return len(self.items) == 0
```

### 5. 栈的应用：括号匹配

每个右括号都要和最近的未匹配左括号配对，所以用 LIFO 栈。

```python
def is_valid(s):
    stack = []
    pairs = {")": "(", "]": "[", "}": "{"}
    for ch in s:
        if ch in "([{":
            stack.append(ch)
        else:
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
    return not stack
```

三个关键点：右括号来时先判空栈，栈顶必须匹配，结束后栈必须为空。

### 6. Git 和 GitHub

Git 管本机版本历史，GitHub 托管远程仓库。

基本流程：

```text
工作区 --git add--> 暂存区 --git commit--> 本地仓库 --git push--> 远程仓库
```

常用命令：

```bash
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
git init
git status
git add README.md
git add .
git commit -m "W8 研讨课代码"
git log --oneline
git remote add origin <仓库地址>
git branch -M main
git push -u origin main
```

`.gitignore` 用来排除不该提交的文件。

```text
__pycache__/
*.pyc
.vscode/
.DS_Store
```

常见错误包括未 `add` 就 `commit`、重复添加 `origin`、`push` 认证失败、提交了缓存文件等。

### 栈中的未完成任务

读到右括号，最近一个没配对的左括号必须先配。读 `([)]`，遇到 `)` 时栈顶是 `[`，马上失败。读完 `(()` 仍有左括号，也失败。每个字符至多入栈、出栈各一次，时间 O(n)，最坏空间 O(n)。

链表已知前驱 p 时，插入结点 x 先做 `x.next=p.next`，再做 `p.next=x`。反过来会丢失后段并使 x 指向自己。删后继做 `p.next=p.next.next`。定位第 i 个结点仍需线性时间。列表尾插均摊 O(1)，头插需整体搬移。

### 动手验证 · W8

```python
print(is_valid("{[()]}"))  # True
print(is_valid("([)]"))    # False
print(is_valid("(()"))     # False
```

## W9 复杂线性数据结构

### 核心问题

容量固定、窗口最值、优先级调度、多路有序段合并。前两周的 `list`、`deque`、栈、队列解决的是线性进出顺序；本周进一步处理固定容量绕回、按优先级出队、以及多路归并。

### 知识点

- `class` 把数据和操作这批数据的函数打包成一种类型；`__init__` 在创建对象时自动执行；`self` 表示当前这个对象。
- 定长数组队列用 `read` 和 `write` 两个下标维护队列，`read` 是下一个可读位置，`write` 是下一个可写位置。有效数据在 `[read, write)` 里。
- 线性队列的空是 `read == write`，满是 `write == capacity`。读指针前进后，左侧空间不再被 `write` 复用，会出现“假溢出”。
- 循环队列用 `% capacity` 让 `read` 和 `write` 绕回，复用已读空位。用 `count` 区分空和满，或牺牲一个空位判满。
- 滑动窗口最大值用单调双端队列维护“还可能成为最大值”的下标，队头是当前窗口最大。过期从队头删，被新值压过的从队尾删。
- `heapq` 是小根堆，最小先出；`heappush` 上浮维护堆序，`heappop` 弹出最小，`heapify` 原地建堆。
- 优先队列用元组 `(priority, tie_breaker, payload)`，先比第 0 项，再比第 1 项。大根堆常用取负实现。
- 多路有序段合并用 `heapq.merge(*runs)`，调用处的 `*` 把序列拆成多个位置实参。
- SSH 配置：私钥只留本机，公钥交给 GitHub；`git@github.com:用户/仓库.git` 可以替代 HTTPS 地址。

### 代码

线性队列雏形：

```python
capacity = 5
buf = [None] * capacity
read = 0
write = 0

def enqueue(value):
    if write >= capacity:
        return
    buf[write] = value
    write += 1

def dequeue():
    if read == write:
        return None
    value = buf[read]
    read += 1
    return value
```

循环队列：

```python
class CircularQueue:
    def __init__(self, capacity=5):
        self.items = [None] * capacity
        self.capacity = capacity
        self.read = self.write = 0
        self.count = 0

    def enqueue(self, x):
        if self.count == self.capacity:
            return
        self.items[self.write] = x
        self.write = (self.write + 1) % self.capacity
        self.count += 1

    def dequeue(self):
        if self.count == 0:
            return None
        x = self.items[self.read]
        self.read = (self.read + 1) % self.capacity
        self.count -= 1
        return x
```

约瑟夫环：

```python
def josephus(n, k):
    ring = list(range(1, n + 1))
    i, left = 0, n
    while left > 1:
        count = 0
        while count < k:
            if ring[i] is not None:
                count += 1
                if count == k:
                    ring[i] = None
                    left -= 1
            i = (i + 1) % n
    for x in ring:
        if x is not None:
            return x
```

滑动窗口最大值：

```python
from collections import deque

def max_sliding_window(nums, k):
    dq = deque()
    result = []
    for i, x in enumerate(nums):
        if dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            result.append(nums[dq[0]])
    return result
```

优先队列：

```python
import heapq

def triage_order(priorities):
    heap = []
    for i, p in enumerate(priorities):
        heapq.heappush(heap, (p, i, i + 1))
    result = []
    while heap:
        _, _, pid = heapq.heappop(heap)
        result.append(pid)
    return result
```

多路归并：

```python
import heapq

runs = [[1, 4, 7], [2, 5, 8], [3, 6, 9]]
merged = list(heapq.merge(*runs))
```

SSH 常用命令：

```bash
ssh-keygen -t ed25519 -C "your_email@example.com"
ssh -T git@github.com
git remote set-url origin git@github.com:user/repo.git
git push
```

### 单调队列为什么能删尾

窗口 [i−k+1,i] 之外的下标先从队首过期。若新数不小于旧数，它还比旧数更晚过期，旧数永远不可能单独成为最大值。存下标才能判断过期。每个下标只进出一次，总时间 O(n)，空间 O(k)。

**追踪**　[4,4,1,2]，k=2。处理各项后的队列下标依次 [0]、[1]、[1,2]、[3]。相等时保留新值，最后一轮先删过期的 1，再删被支配的 2。

**循环队列**　若 read 指下一次读、write 指下一次写，留一格时长度为 `(write-read)%m`，满条件 `(write+1)%m==read`。另存 size 可用满 m 格。约瑟夫环从当前人报 1，删除前移动 k−1 步，删除后由下一人重新报 1。

**SSH**　公钥交给远端，私钥留在本机。用 `git remote -v` 检查远程地址类型，SSH 地址与 HTTPS 的认证方式不同。

### 动手验证 · W9

```python
nums = [32, 27, 29, 25, 28]
print(max_sliding_window(nums, 3))  # [32, 29, 29]
print(max_sliding_window([4, 4, 1, 2], 2))  # [4, 4, 2]
```

## W10 向量与矩阵

### 核心思想

把现实对象表示成向量，把批量数据组织成矩阵，用 NumPy 的向量化运算替代 Python 双重循环。矩阵既是数据表，也是线性变换算子。

### 知识点

- `ndarray` 是同质数值数组，`list` 可以混类型但速度慢；NumPy 的 `+`、`*` 是元素级运算，不是列表拼接。
- `shape` 是每条轴的长度，`dtype` 是元素类型，`ndim` 是数组轴数。
- 数学里的“4 维向量”是 4 个分量；NumPy 里通常存成 `shape=(4,)`、`ndim=1` 的一维数组。
- 向量内积 `np.dot(u, v)`；L2 范数 `np.linalg.norm(v)`；余弦相似度 `np.dot(u, v) / (norm(u) * norm(v))`；欧氏距离 `np.linalg.norm(u - v)`。
- 矩阵向量乘法 `A @ v`；矩阵乘法 `A @ B`；转置 `A.T`；单位矩阵 `np.eye(n)`。
- `axis=0` 沿行走、消行，得到每列统计；`axis=1` 沿列走、消列，得到每行统计。
- 广播从最后维度向前对齐：维度相等、某维为 1、或某维缺失都可广播。
- 批量前向常用 `H = X @ W.T + b`，其中 `X` 是 `(batch, in)`，`W` 是 `(out, in)`，`b` 是 `(out,)`。
- `pip`、`venv`、`matplotlib` 是本周实操基础。装包用 `python -m pip`，不要裸 `pip`。

### 代码

创建数组和查看属性：

```python
import numpy as np

scores = np.array([
    [85, 90, 78],
    [92, 88, 84],
    [78, 85, 90],
])
print(scores.shape)
print(scores.dtype)
print(scores.ndim)
```

数学维数与 NumPy 轴数：

```python
row = np.array([5, 1, 2, 4])          # shape=(4,), ndim=1
col = np.array([[5], [1], [2], [4]])  # shape=(4,1), ndim=2
```

向量相似度：

```python
alice = np.array([5, 1, 2, 4])
bob = np.array([4, 2, 1, 5])
carol = np.array([1, 5, 5, 1])
dave = np.array([5, 1, 2, 4])

def cosine(u, v):
    return np.dot(u, v) / (np.linalg.norm(u) * np.linalg.norm(v))

def euclidean_distance(u, v):
    return np.linalg.norm(u - v)
```

矩阵变换：

```python
I = np.eye(2)                       # 恒等变换
S = np.array([[2, 0], [0, 3]])      # 缩放
R = np.array([[0, -1], [1, 0]])     # 90 度逆时针旋转
v = np.array([3, 2])

print(I @ v)
print(S @ v)
print(R @ v)

points = np.array([
    [0, 0],
    [2, 0],
    [2, 1],
    [0, 1],
])
transformed = (S @ R) @ points.T
print(transformed.T)
```

矩阵乘法与批量前向：

```python
X = np.ones((2, 3))
W = np.ones((4, 3))
b = np.ones(4)
H = X @ W.T + b
```

聚合与 Z-score 标准化：

```python
scores.mean(axis=0)
scores.sum(axis=1)
scores.argmax(axis=1)
(scores >= 60).all(axis=1)

data = np.array([
    [170, 65, 5000],
    [160, 55, 8000],
    [180, 80, 3000],
])
mean = data.mean(axis=0)
std = data.std(axis=0)
normalized = (data - mean) / std
```

matplotlib 出图：

```python
import matplotlib.pyplot as plt

plt.plot([5, 1, 2, 4], marker="o")
plt.show()
```

### 先写形状再做运算

X 每行一个样本，形状 (n,d)。逐列标准化用 `mu=X.mean(axis=0)`、`sd=X.std(axis=0)`、`Z=(X-mu)/np.where(sd==0,1,sd)`。常量列变为零。逐行归一化保留 (n,1)，若误用 (n,) 而 n 恰好等于 d，程序能运行却会按列除。

**方向与距离**　[1,2] 与 [2,4] 余弦为 1，欧氏距离为 √5。零向量的余弦未定义，下例约定置零。最近点可省略开方，`argmin` 并列返回首个位置。推荐时要排除自身。

**变换**　列向量逆时针旋转 θ 用矩阵 [[cosθ,−sinθ],[sinθ,cosθ]]。先缩放 S 再旋转 R，列向量写 `R@S@v`，一批行向量写 `X@(R@S).T`。二维点 (1,0) 逆时针转 90° 得 (0,1)。画图时用等比例坐标轴检查旋转是否保长。

环境排查先看 `import sys; print(sys.executable)`，确认编辑器与安装包使用同一个解释器。`python -m venv .venv` 创建隔离环境，选中后用 `python -m pip install numpy matplotlib`。

### 广播手推：先把轴对齐，再看每个数除以谁

把缺少的轴在左边补成 1，从最右侧向左比较。相等就保留，遇到 1 就取另一边，两边不同且均非 1 时停止并报错。广播通常无需把较小数组真的复制多份，但运算结果仍会占用空间。

```text
a       5  1  3
b          4  3
补齐 b  1  4  3
结果    5  4  3
```

这里 a 的中间轴展开，b 的第一轴展开。两个输入都没有结果那么大。再固定 A 为两行三列，直接看一个元素 A[i, j] 加上了谁。

|b.shape|右对齐后的形状|A + b 的含义|
|---|---|---|
|(3,)|(1, 3)|加 b[j]，每行重复同一组三个数|
|(2, 1)|(2, 1)|加 b[i, 0]，同一行加相同的数|
|(2,)|(1, 2)|最右侧的 3 和 2 冲突。若两个数分别对应两名用户，用 b.reshape(2, 1)|

**把方向算错但程序仍然能跑的情况**　下面两行的模长分别为 5 和 10。若把 norms 压成一维，NumPy 就会把两个数对齐到列。第一行第二项会算成 4/10，正确值是 4/5。

```python
import numpy as np

ratings = np.array([[3, 4], [6, 8]], dtype=float)
norms = np.linalg.norm(ratings, axis=1)
print(ratings / norms)           # [[0.6, 0.4], [1.2, 0.8]]
print(ratings / norms[:, None])  # [[0.6, 0.8], [0.6, 0.8]]
```

`axis=1` 决定把每行的 k 项合成一个长度，`keepdims=True` 决定让这个长度仍占一列。验算时再求一次行范数，每个非零行都应得到约 1。

### 从评分矩阵到最相似的用户

沿用个人笔记中的 best_match。每行代表一个用户，评分 1～5，至少有两名用户，编号从 1 开始，最优解唯一。正评分保证没有零行。

```text
ratings       (m, k)    第 i 行是用户 i + 1 的 k 个评分
norms         (m, 1)    每名用户一个长度
normalized    (m, k)    每一行除以自己的长度
normalized.T  (k, m)    把每个用户放到一列
sims          (m, m)    第 i 行第 j 列是两个单位向量的内积
```

```python
import numpy as np

def best_match(ratings, user_id):
    ratings = ratings.astype(float)
    norms = np.linalg.norm(ratings, axis=1, keepdims=True)
    normalized = ratings / norms
    sims = normalized @ normalized.T

    i = user_id - 1
    sims[i, i] = -np.inf
    best_idx = int(np.argmax(sims[i]))
    return best_idx + 1, float(sims[i, best_idx])

ratings = np.array([[1, 2], [2, 4], [2, 1]])
best_id, sim = best_match(ratings, 1)
print(f"{best_id} {sim:.3f}")  # 2 1.000
```

第 1 行与第 2 行方向相同，余弦为 1；与第 3 行的余弦为 (1×2+2×1)/5=0.8。第一行相似度原为 [1, 1, 0.8]。要排除的是自己所在的**位置**，如果把所有等于 1 的值都去掉，用户 2 也会被删掉。

只查一个人时，用 `scores = normalized @ normalized[i]` 直接得到 (m,) 的向量，再做 `scores[i] = -np.inf` 和 `np.argmax(scores)`。计算全部用户对需要 O(m²k) 时间，单人查询只需 O(mk)，也省掉了 m×m 的结果矩阵。

### 动手验证 · W10

```python
# 补充示例
import numpy as np

def similarity_matrix(X):
    X = np.asarray(X, dtype=float)
    norms = np.linalg.norm(X, axis=1, keepdims=True)
    X_norm = X / np.where(norms == 0, 1, norms)
    return X_norm @ X_norm.T

def closest(points, q):
    points = np.asarray(points, dtype=float)
    distances = np.linalg.norm(points - q, axis=1)
    return int(np.argmin(distances))

print(closest([[1, 2], [2, 3]], [2, 4]))  # 1
print(similarity_matrix([[3, 4], [0, 0]]))
```

## W11 树及其遍历

### 核心思想

树表达一对多的层次关系。二叉树每个结点最多两个子结点。前序、中序、后序是 DFS，层序是 BFS。BST 是有序动态查找结构。

### 知识点

- 树的术语：根、叶子、父结点、子结点、深度、高度、子树、兄弟。
- 深度从根往下数；高度从当前结点到最远叶子。
- 前序是根 → 左 → 右；中序是左 → 根 → 右；后序是左 → 右 → 根。
- 一般树用 `children: list`；二叉树 / BST 用 `left`、`right` 引用。空子结点在二叉树里就是 `None`。
- 表达式树也有三种遍历含义：前序是前缀，中序是中缀，后序是后缀。
- 显式栈可把递归遍历改成迭代；层序遍历用队列 FIFO。
- BST 中序遍历有序。查找、插入、删除平均 `O(log n)`，有序插入退化后最坏 `O(n)`。
- BST 删除三种情况：叶子直接删；单子用子结点替代；双子用右子树最小值替换，再删后继。
- 数据不变用排序数组 + 二分；数据常变用 BST；要防退化用平衡 BST。

### 表达式树：把遍历次序还原成运算

根为乘号，左子树为 3 + 4，右孩子为 2。前序得到 `* + 3 4 2`，后序得到 `3 4 + 2 *`。中序直接拼成 `3 + 4 * 2` 会算成 11。为每棵运算子树补括号，得到 `(3 + 4) * 2`，才能保留原树的值 14。

### 两种结点造型

一般树：

```python
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.children = []
```

二叉树 / BST：

```python
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None
```

一般树的叶子判断是 `not node.children`；二叉树的空结点判断是 `not node`，叶子判断通常是 `node.left is None and node.right is None`。两者不要混用。

### BST 退化

依次插入有序序列 `1, 2, 3, 4, 5` 会形成右链，查找 5 需要接近 `O(n)` 步。有序插入是裸 BST 的典型雷区；要防退化用平衡 BST，例如 AVL 或红黑树。

### 代码

普通树和高度：

```python
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.children = []

def height(node):
    if not node.children:
        return 0
    return 1 + max(height(child) for child in node.children)
```

二叉树结点：

```python
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None
```

三种递归遍历：

```python
def preorder(node):
    if not node:
        return
    print(node.val, end=" ")
    preorder(node.left)
    preorder(node.right)

def inorder(node):
    if not node:
        return
    inorder(node.left)
    print(node.val, end=" ")
    inorder(node.right)

def postorder(node):
    if not node:
        return
    postorder(node.left)
    postorder(node.right)
    print(node.val, end=" ")
```

显式栈版遍历：

```python
def preorder_stack(root):
    if not root:
        return
    stack = [root]
    while stack:
        node = stack.pop()
        print(node.val, end=" ")
        if node.right:
            stack.append(node.right)
        if node.left:
            stack.append(node.left)

def inorder_stack(root):
    stack, node = [], root
    while stack or node:
        while node:
            stack.append(node)
            node = node.left
        node = stack.pop()
        print(node.val, end=" ")
        node = node.right

def postorder_stack(root):
    if not root:
        return
    s1, s2 = [root], []
    while s1:
        node = s1.pop()
        s2.append(node)
        if node.left:
            s1.append(node.left)
        if node.right:
            s1.append(node.right)
    while s2:
        print(s2.pop().val, end=" ")
```

层序遍历：

```python
from collections import deque

def level_order(root):
    if not root:
        return
    q = deque([root])
    while q:
        node = q.popleft()
        print(node.val, end=" ")
        if node.left:
            q.append(node.left)
        if node.right:
            q.append(node.right)
```

结点数和叶子数：

```python
def count_nodes(node):
    if not node:
        return 0
    return 1 + count_nodes(node.left) + count_nodes(node.right)

def count_leaves(node):
    if not node:
        return 0
    if not node.left and not node.right:
        return 1
    return count_leaves(node.left) + count_leaves(node.right)
```

BST 查找、插入、删除：

```python
def search(root, val):
    if not root:
        return False
    if root.val == val:
        return True
    if val < root.val:
        return search(root.left, val)
    return search(root.right, val)

def insert(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = insert(root.left, val)
    else:
        root.right = insert(root.right, val)
    return root

def delete(root, val):
    if not root:
        return None
    if val < root.val:
        root.left = delete(root.left, val)
    elif val > root.val:
        root.right = delete(root.right, val)
    else:
        if not root.left:
            return root.right
        if not root.right:
            return root.left
        succ = root.right
        while succ.left:
            succ = succ.left
        root.val = succ.val
        root.right = delete(root.right, succ.val)
    return root
```

### 从遍历结果重建树

互异结点的前序首项或后序末项给出根。回到中序找根，左右长度决定怎样切分另一序列。前序 ABDCE，中序 DBAEC，根 A，左子树 B 带左孩子 D，右子树 C 带左孩子 E。因此后序 DBECA，层序 ABCDE。只有前序和后序时，单孩子在哪边不能唯一确定。

树有 n 个结点就有 n−1 条边。按边计高，空树 −1、叶子 0，高 h 的二叉树最多 2^(h+1)−1 个结点。遍历时间 O(n)，递归栈 O(h+1)，层序队列取决于最大层宽。表达式树中序输出应给子表达式补括号。

BST 操作沿一条路径走，耗时 O(h+1)。删双子结点时用右子树最小值替代，再递归删除后继，注意接回返回的新子树根。下例使用二叉树版本的 TreeNode 和递归版 inorder。下一周可用 root = rotate_right(root) 练习右旋。

### 动手验证 · W11

```python
root = TreeNode(4)
root.left = TreeNode(2)
root.left.left = TreeNode(1)
root.left.right = TreeNode(3)
inorder(root)  # 1 2 3 4
```

### 普通二叉树与 BST：同一串数，两种建法

**先看输入的含义。** 层序记录已经指定结点的位置，按队列依次给非空父结点分配左右孩子。插入序列只给出到达顺序，位置靠大小比较决定。例如 [10, 20, 5] 若是层序，左孩子为 20；按 BST 插入，左孩子为 5。若把待验证的树先做 BST 插入，原来的结构就丢了。

下面沿用个人笔记的 tree_building、is_valid 和 search_path，结点字段统一为课件的 `val`。层序输入中 -1 代表空位，只有实际存在的结点入队。末尾省略的孩子按空位处理。

```python
from collections import deque

class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

def tree_building(values):
    if not values or values[0] == -1:
        return None
    root = TreeNode(values[0])
    q = deque([root])
    i = 1
    while q and i < len(values):
        node = q.popleft()
        if values[i] != -1:
            node.left = TreeNode(values[i])
            q.append(node.left)
        i += 1
        if i < len(values) and values[i] != -1:
            node.right = TreeNode(values[i])
            q.append(node.right)
        i += 1
    return root
```

`deque([root])` 调用构造函数，队列一开始装有根。每处理一个孩子位置都要推进 i，即使读到了 -1。读右孩子前再检查一次长度，因为输入可能恰好停在左孩子处。比如 [10, -1, 20, 15] 中，15 是 20 的左孩子，空位不消耗后续两个位置。

### 递归边界：空树和叶子分别返回什么

|统计量|空树|叶子|内部结点|
|---|---|---|---|
|按边计的高度|−1|0|1 + 左右高度的较大值|
|结点总数|0|1|1 + 左右结点数之和|
|叶子数|0|1|左右叶子数之和|

```python
def height(node):
    if node is None:
        return -1
    return 1 + max(height(node.left), height(node.right))

root = tree_building([10, 5, -1, 2])
assert height(root) == 2
assert height(root.right) == -1
```

只写叶子判断会漏掉单孩子结点的空分支。上例中，10 的右边传入 None，必须先判空才能访问属性。另一个隐蔽错误是 max 里两次写 right。满二叉树可能看不出差异，只有左链的例子会立刻暴露它。

### 判断 BST：把所有祖先的限制压成一个区间

```text
      10
     /  \
    5    20
        /
       8
```

8 小于 20，单看这对父子关系没有问题。但它在 10 的右子树里，必须大于 10。走到 20 时区间为 (10, +∞)，再向左走到 8 时变成 (10, 20)。**递归既要传下界和上界，也要在每次进入结点时检查它们。**

```python
def is_valid(node, low=float('-inf'), high=float('inf')):
    if node is None:
        return True
    if not low < node.val < high:
        return False
    return (is_valid(node.left, low, node.val)
            and is_valid(node.right, node.val, high))

assert not is_valid(tree_building([10, 5, 20, -1, -1, 8]))
assert is_valid(tree_building([10, 5, 20, -1, -1, 15]))
```

向左只收紧上界，向右只收紧下界，另一个边界沿用祖先传下来的值。严格不等号对应不允许重复键的约定。每个结点最多访问一次，时间 O(n)，递归栈空间 O(h+1)。

### 插入、删除与查找路径：谁保存根

TreeNode 只管理一个值和两个孩子。BST 管理整棵树的入口 self.root。递归函数返回更新后的子树根，调用者负责接回；类方法也能递归，只要把返回的新根写回相应位置。下面保留个人笔记中的循环写法，重复值按严格 BST 约定忽略。

```python
class BST:
    def __init__(self):
        self.root = None

    def insert(self, val):
        if self.root is None:
            self.root = TreeNode(val)
            return
        node = self.root
        while True:
            if val == node.val:
                return
            if val < node.val:
                if node.left is None:
                    node.left = TreeNode(val)
                    return
                node = node.left
            else:
                if node.right is None:
                    node.right = TreeNode(val)
                    return
                node = node.right

    def search_path(self, target):
        path = []
        node = self.root
        while node:
            path.append(node.val)
            if target == node.val:
                return path
            if target < node.val:
                node = node.left
            else:
                node = node.right
        return path + [-1]

tree = BST()
for val in [50, 30, 70, 20, 40, 60, 80]:
    tree.insert(val)
assert tree.search_path(60) == [50, 70, 60]
assert tree.search_path(65) == [50, 70, 60, -1]
```

先记录再比较，所以命中时目标值也在路径里。查找 65 时从 60 向右走到空位，才在末尾补 -1。BST 每层能排除另一棵子树，排除的结点数未必是一半，代价取决于树高。

**返回值要不要接住，取决于函数约定。** 前面的独立函数写 `root = insert(root, val)`，递归内部写 `root.left = insert(root.left, val)`。空位原来指向 None，新结点需要这次赋值才能连上。这里直接写 `tree.insert(val)`，若写 `tree.root = tree.insert(val)`，反而会用返回的 None 覆盖根。

同一棵树删除 50 时，后继是 60。把根的值改为 60 后，还要用 `root.right = delete(root.right, 60)` 删除原位置的 60。若后继有右孩子，递归返回的子树根会把它接回。

## W12 树的应用

### 核心思想

BST 有序插入会退化，所以用平衡 BST 或红黑树防退化。哈夫曼树用于前缀压缩。堆是优先队列的底层结构，用数组表示完全二叉树。BST 还可以封装成可迭代集合。

### 知识点

- 平衡二叉树的核心是左右子树高度差很小。
- 右旋用于左子树过重；左旋用于右子树过重。旋转保持中序不变。
- AVL 更严格，查找更快，调整更频繁；红黑树更宽松，插入删除更友好。
- 小根堆用数组层序存储完全二叉树，只保证父子关系，不保证兄弟关系，也不保证全局有序。
- 0-based 数组堆的下标公式：`parent=(i-1)//2`，`left=2*i+1`，`right=2*i+2`。
- `heapify` 从最后一个非叶子结点 `n//2-1` 自底向上 `sift_down`，不是从根扫到尾。
- 哈夫曼树每次合并权重最小的两棵，左 0 右 1，只给叶子编码，目标是 WPL 最小。
- `yield` 让函数变成生成器，`yield from` 转交子生成器输出。
- `BSTSet` 用 `__contains__` 支持 `in`，用 `__iter__` 支持 `for`，用 `__len__` 支持 `len()`。

### 代码

小根堆下沉：

```python
def sift_down(heap, i, n):
    smallest = i
    left = 2 * i + 1
    right = 2 * i + 2
    if left < n and heap[left] < heap[smallest]:
        smallest = left
    if right < n and heap[right] < heap[smallest]:
        smallest = right
    if smallest != i:
        heap[i], heap[smallest] = heap[smallest], heap[i]
        sift_down(heap, smallest, n)

def heapify(arr):
    n = len(arr)
    for i in range(n // 2 - 1, -1, -1):
        sift_down(arr, i, n)
```

`heapq` 基础：

```python
import heapq

pq = []
heapq.heappush(pq, 3)
heapq.heappush(pq, 1)
heapq.heappush(pq, 2)
print(heapq.heappop(pq))

data = [3, 1, 2]
heapq.heapify(data)
```

哈夫曼树：

```python
import heapq

def wpl(freqs):
    h = list(freqs.values())
    heapq.heapify(h)
    total = 0
    while len(h) > 1:
        w = heapq.heappop(h) + heapq.heappop(h)
        total += w
        heapq.heappush(h, w)
    return total
```

BST 集合和生成器：

```python
class TreeNode:
    def __init__(self, val):
        self.val = val
        self.left = None
        self.right = None

def insert(root, val):
    if not root:
        return TreeNode(val)
    if val < root.val:
        root.left = insert(root.left, val)
    else:
        root.right = insert(root.right, val)
    return root

def search(root, val):
    if not root:
        return False
    if root.val == val:
        return True
    if val < root.val:
        return search(root.left, val)
    return search(root.right, val)

def count_nodes(node):
    if not node:
        return 0
    return 1 + count_nodes(node.left) + count_nodes(node.right)

def inorder_gen(node):
    if not node:
        return
    yield from inorder_gen(node.left)
    yield node.val
    yield from inorder_gen(node.right)

class BSTSet:
    def __init__(self):
        self.root = None

    def add(self, val):
        self.root = insert(self.root, val)

    def __contains__(self, val):
        return search(self.root, val)

    def __iter__(self):
        yield from inorder_gen(self.root)

    def __len__(self):
        return count_nodes(self.root)
```

生成器小例子：

```python
def count_up(n):
    i = 0
    while i < n:
        yield i
        i += 1
```

### 旋转、下沉与编码

AVL 要求每个结点左右高度差绝对值至多 1。按失衡路径，LL 右旋，RR 左旋，LR 先左旋左孩子再右旋根，RL 对称。右旋时旧根的左孩子上升，它原来的右子树接到旧根左边。红黑树以根黑、空叶黑、红结点不相邻、到后代空叶的黑高相同来约束高度。二者都保证对数级查找，实际速度取决于操作分布。

**自底向上建小根堆**　[7,4,6,1,3,2] 从 i=2 开始，得到 [7,4,2,1,3,6] → [7,1,2,4,3,6] → [1,3,2,4,7,6]。每次下沉选更小的孩子，交换后继续。高度至少 k 的结点至多约 n/2ᵏ 个，总工作量受 n/2+n/4+… 控制，所以建堆 O(n)。逐个插入最坏 O(n log n)，取堆顶 O(1)，弹出 O(log n)。

**哈夫曼**　前缀码中任何码字都不能是另一个的前缀。权重 2、3、7，先合并得 5，再合并得 12，WPL=5+12=17。每次合并让两棵子树所有叶子深度各加一，故合并代价之和等于 Σ(频数×深度)。下面按课件用字符列表打破同权，假设频数字典非空且字符可比较。build_huffman 只返回总权重和字符列表，补充函数 huffman_codes 在合并时给码字加前缀。单符号树按深度 0 计，实际存储时可另约定码字 0。仅求 WPL 用权重堆即可 O(n log n)，这里额外生成码字。

### 动手验证 · W12

```python
# 补充示例
import heapq

def rotate_right(root):
    new_root = root.left
    root.left = new_root.right
    new_root.right = root
    return new_root

def build_huffman(freqs):
    heap = [[w, [sym]] for sym, w in freqs.items()]
    heapq.heapify(heap)
    while len(heap) > 1:
        a = heapq.heappop(heap)
        b = heapq.heappop(heap)
        merged = [a[0] + b[0], a[1] + b[1]]
        heapq.heappush(heap, merged)
    return heap[0]

# 补充：合并时同步记录编码
def huffman_codes(freqs):
    heap = [[w, [sym]] for sym, w in freqs.items()]
    heapq.heapify(heap)
    codes = {sym: "" for sym in freqs}
    while len(heap) > 1:
        a = heapq.heappop(heap)
        b = heapq.heappop(heap)
        for sym in a[1]:
            codes[sym] = "0" + codes[sym]
        for sym in b[1]:
            codes[sym] = "1" + codes[sym]
        merged = [a[0] + b[0], a[1] + b[1]]
        heapq.heappush(heap, merged)
    return codes

freqs = {"a": 2, "b": 3, "c": 7}
print(build_huffman(freqs))  # [12, ['a', 'b', 'c']]
print(huffman_codes(freqs))  # {'a': '00', 'b': '01', 'c': '1'}
```

## W13 搜索与回溯

### 1. 先写状态、转移和终止条件

迷宫可把每个可走格当顶点，上下左右相邻就连边。状态是坐标，转移必须先检查边界再读格子，Python 的负下标会悄悄访问另一端。若题目带钥匙，状态还应记录是否拿到钥匙，同一坐标可能需要重新访问。

**DFS** 用递归栈或显式栈一路深入。只问可达性时，进入格子立即加入全局访问集合 visited，所有方向失败才返回 False。要记录一条路，可在进入时 append，成功时直接返回，失败时 pop。首条路受方向顺序影响。嵌套函数可以读取外围的 grid、修改外围的集合；若要给外围整数变量重新赋值，需声明 `nonlocal`。

**Flood fill** 从一个点出发染完整个连通区域。逐格扫描，每发现一个没访问的可走格，加一并染完该块。把四邻域换成八邻域可能合并斜相接的块。m×n 网格时间和最坏空间都是 O(mn)，长通道可能超过递归深度，可换显式栈。

**BFS** 队列先处理距离 d 的点，再处理 d+1 的点。若首次发现 v 时还有一条更短的路，那条路上的前驱理应更早出队，矛盾。因此等权图首次入队就能确定最少步数，用 visited 在入队时去重。课件的 bfs_shortest 返回步数，无路返回 −1。dfs_maze 这里采用路径版，返回含两端的路径或 None。若要还原最短路，在 BFS 开始时设 `parent = {start: None}`，每次发现新格子时设 `parent[(nr, nc)] = (r, c)`，到达终点时改为返回 `restore_path(parent, end)`，无路时返回 None。

```text
行号   迷宫     从左上出发的距离
 0     ..#.     0 1 # ∞
 1     #.#.     # 2 # ∞
 2     ...#     4 3 4 #
```

从 (2,2) 追前驱得到 (2,1)、(1,1)、(0,1)、(0,0)，倒序就是最短路线。右边两格另成一块。

### 2. 回溯的关键是返回时恢复现场

|任务|访问标记的含义|退出时|
|---|---|---|
|数区域|已经归入某个区域|保留|
|全排列|当前路径已使用的位置|撤销|
|网格拼词|当前单词已用的格子|换路前撤销|
|数独求一解|当前试填数字|失败清空，成功保留|

课件的 permute 假设输入值互异，用 x in path 判断是否已选。若有重复值，需改用下标标记已选位置。叶子保存 `path[:]`，直接存 path 会让所有答案指向同一列表，最后一起变空。n 个互异元素输出 n! 份长度 n 的答案，光复制就需 Θ(n·n!)。重复值要去重时，每次进入 dfs 新建一个局部集合，用于跳过本层已经选择过的值。

**十个空格**　两个三位数相加得四位数，0 到 9 各用一次。和小于 2000，千位只能为 1。先固定它，两个百位不能为 0。可以只枚举两个加数，再由相加算出剩余位。BFS 存所有同深度候选，DFS 只保留当前分支。以下写法利用加数大小去重。

```python
# 补充示例
count = 0
for a in range(100, 1000):
    for b in range(a + 1, 1000):
        if a + b >= 1000 and len(set(f"{a}{b}{a + b}")) == 10:
            count += 1
print(count)  # 48
```

**N 皇后**　一行放一个自然排除了同行冲突。同列看 c，两条对角线看 r−c 与 r+c，部分摆法已经冲突时无需尝试后续行。4 皇后按列从小到大试，首行选 0 时第二行只能试 2 或 3，两支都走不完。首行换成 1，依次选 3、0、2，得到第一个解。课件用 queens 保存每行所选列号，用 result 收集 queens[:] 快照。

**数独**　每次找第一个空格，排除同行、同列、同宫的数字。宫左上角是 (i//3×3,j//3×3)。当前格所有候选失败才返回 False，扫描结束无空格返回 True。可优先选候选最少的格子减少分支。

### 3. 研讨课脚本

Bash 用 `name=value` 赋值、`"$1"` 取首个参数、`"$@"` 转发全部参数、`$?` 读退出码。Windows bat 用 `set "name=value"`、`%name%`、`%1`、`%*`、`%ERRORLEVEL%`。路径含空格要加引号。以下两段分别用于两种环境，缺参数时以非零状态退出。

```bash
#!/usr/bin/env bash
if [ "$#" -eq 0 ]; then exit 1; fi
python3 "$@"
```

```bat
@echo off
if "%~1"=="" exit /b 1
python %*
```

### 动手验证 · W13

```python
from collections import deque

def dfs_maze(maze, start, end):
    visited = set()
    path = []
    def dfs(r, c):
        visited.add((r, c))
        path.append((r, c))
        if (r, c) == end:
            return True
        for dr, dc in [(0,1),(1,0),(0,-1),(-1,0)]:
            nr, nc = r + dr, c + dc
            if 0 <= nr < len(maze) and 0 <= nc < len(maze[0]) \
                and maze[nr][nc] != '#' and (nr, nc) not in visited:
                if dfs(nr, nc):
                    return True
        path.pop()
        return False
    return path if dfs(start[0], start[1]) else None

def flood_fill(grid, r, c, visited):
    visited.add((r, c))
    for dr, dc in [(0,1),(1,0),(0,-1),(-1,0)]:
        nr, nc = r + dr, c + dc
        if 0 <= nr < len(grid) and 0 <= nc < len(grid[0]) \
            and grid[nr][nc] == 1 and (nr, nc) not in visited:
            flood_fill(grid, nr, nc, visited)

def count_regions(grid):
    visited = set()
    count = 0
    for r in range(len(grid)):
        for c in range(len(grid[0])):
            if grid[r][c] == 1 and (r, c) not in visited:
                flood_fill(grid, r, c, visited)
                count += 1
    return count

def bfs_shortest(maze, start, end):
    visited = {start}
    queue = deque([(start[0], start[1], 0)])
    while queue:
        r, c, d = queue.popleft()
        if (r, c) == end:
            return d
        for dr, dc in [(0,1),(1,0),(0,-1),(-1,0)]:
            nr, nc = r + dr, c + dc
            if 0 <= nr < len(maze) and 0 <= nc < len(maze[0]) \
                and maze[nr][nc] != '#' and (nr, nc) not in visited:
                visited.add((nr, nc))
                queue.append((nr, nc, d + 1))
    return -1

def permute(nums):
    result = []
    def dfs(path):
        if len(path) == len(nums):
            result.append(path[:])
            return
        for x in nums:
            if x in path:
                continue
            path.append(x)
            dfs(path)
            path.pop()
    dfs([])
    return result

def solve_n_queens(n):
    result = []
    queens = []

    def valid(r, c):
        for pr, pc in enumerate(queens):
            if pc == c or pr - pc == r - c or pr + pc == r + c:
                return False
        return True

    def dfs(r):
        if r == n:
            result.append(queens[:])
            return
        for c in range(n):
            if valid(r, c):
                queens.append(c)
                dfs(r + 1)
                queens.pop()
    dfs(0)
    return result

# 补充：按前驱表还原路径
def restore_path(parent, end):
    if end not in parent:
        return None
    path = []
    while end is not None:
        path.append(end)
        end = parent[end]
    path.reverse()
    return path

# 研讨课补充：合法初盘，0 表示空格
def solve_sudoku(board):
    for r in range(9):
        for c in range(9):
            if board[r][c] != 0:
                continue
            used = set(board[r])
            for i in range(9):
                used.add(board[i][c])
            for i in range(3):
                for j in range(3):
                    used.add(board[r // 3 * 3 + i][c // 3 * 3 + j])
            for x in range(1, 10):
                if x in used:
                    continue
                board[r][c] = x
                if solve_sudoku(board):
                    return True
                board[r][c] = 0
            return False
    return True

maze = ["..#.", "#.#.", "...#"]
print(dfs_maze(maze, (0, 0), (2, 2)))
print(bfs_shortest(maze, (0, 0), (2, 2)))  # 4
print(bfs_shortest(maze, (0, 0), (0, 3)))  # -1
grid = [[1, 1, 0, 0], [1, 0, 0, 1], [0, 0, 1, 1], [0, 1, 1, 0]]
print(count_regions(grid))  # 2
print(permute([1, 2, 3]))
print(solve_n_queens(4))  # [[1, 3, 0, 2], [2, 0, 3, 1]]
```

## W14 图算法

### 1. 从关系到表示

G=(V,E)，顶点代表对象，边表示关系。先修课 A→B 表示先修 A，B 入度加一。依赖无环时构成 DAG。好友关系通常双向存储。孤立点也要建空邻接表。无向图度数和为 2|E|，有向图入度之和与出度之和各为 |E|。

一条路径的长度按题意可指边数或权重和。连通分量是极大的连通子图，内部任意两点能互达，无需直接相邻。无向图连通无环即树。七桥问题要求每条边恰走一次，若有边的点都连通，奇度点为 0 个时可闭合，为 2 个时从一个奇点走到另一个，其余情况无解。理由是中间每次进入都要配一次离开。

|表示|空间|判断 u→v|列举 u 的邻居|
|---|---|---|---|
|邻接矩阵|O(V²)|O(1)|O(V)|
|邻接表，内层列表|O(V+E)|O(deg u)|O(deg u)|
|邻接表，内层字典|O(V+E)|平均 O(1)|O(deg u)|

这里 V、E 用作点数和边数。矩阵适合稠密图，用 ∞ 表示无边可保留合法零权边。构造二维列表写 `[[inf]*n for _ in range(n)]`。下方 graph 是嵌套字典，graph[u][v] 表示边权，重复边可在建图时取小权；若要统计平行边需另存。无向边必须双向加入。

### 2. 遍历、连通性和二度好友

把网格中的四方向循环换成 `for v in graph[u]`。邻接表遍历全图耗时 O(V+E)，辅助空间 O(V)，矩阵要扫 O(V²)。无向图数分量时外层遍历所有点，内层 DFS 共用 visited。有向图须分清单向可达、弱连通和强连通，不能照搬无向图计数。二度好友取 BFS 距离恰为 2 的点，排除自己和直接好友。要求手写访问次序时先看邻居顺序，集合没有约定的遍历顺序。

### 3. 三种最小问题

|问题|选择依据|何时确定|
|---|---|---|
|BFS 最少边数|队首最早发现的点|首次入队|
|Prim 最小生成树|已选集合到外部最轻的一条边|堆弹出且终点尚未加入|
|Dijkstra 单源最短路|从起点出发累计距离最小|堆弹出且记录仍有效，要求非负边|

**Prim** 从任意一点开始，每次选跨越已选与未选两侧的最轻边。若某棵最小生成树没有这条边，把它加入会形成环。环上另有一条跨界边，换掉它总成本不会增加。这解释了贪心选择为何安全。连通无向图选 V−1 条边，允许负权。非连通图不存在覆盖全图的生成树。课件版 prim 返回 (mst, total)，只覆盖起点所在分量，调用者要检查 `len(mst) == len(graph) - 1`。

**Dijkstra** 初始化源点为 0，其余为 ∞。若经 u 到 v 更短，就更新距离和前驱，这叫松弛。新距离需要重新入堆，旧记录留在堆中，弹出时用 done 跳过已定案顶点。返回 (dist, parent)，不可达顶点的距离为无穷大，在 parent 中没有条目。非负边使绕经未确定点无法进一步降低当前最小距离。提前结束应等目标有效出堆。负边会破坏这个证明。

**同一张图手算三次**　无向边 AB=3、AC=4、BC=2、CD=1，从 A 出发。

|步骤|Prim 的选择|Dijkstra 确定点|距离 (A,B,C,D)|
|---|---|---|---|
|1|加入 A，代价 0|A|(0,3,4,∞)|
|2|AB，累计 3|B|(0,3,4,∞)，经 B 到 C 为 5|
|3|BC，累计 5|C|(0,3,4,5)|
|4|CD，累计 6|D|(0,3,4,5)|

BFS 到 D 走 2 条边。最小生成树总重 6，树上 A 到 D 长 6；原图最短路线 A→C→D 长 5。再把 AC 改为 9，B 出堆会把 C 从 9 改为 5，稍后弹出的 9 就是过时记录。

下方两个堆实现都可能存 O(E) 条候选，简单图常写时间 O((V+E) log V)，含存图空间 O(V+E)。若结点对象不能比较，像 W12 那样给堆元组添加唯一序号。

### 动手验证 · W14

```python
from collections import deque
import heapq

def dfs(graph, start):
    visited = set()
    def _dfs(u):
        visited.add(u)
        print(u, end=' ')
        for v in graph[u]:
            if v not in visited:
                _dfs(v)
    _dfs(start)
    return visited

def bfs(graph, start):
    visited = {start}
    queue = deque([(start, 0)])
    order = []
    while queue:
        u, d = queue.popleft()
        order.append((u, d))
        for v in graph[u]:
            if v not in visited:
                visited.add(v)
                queue.append((v, d + 1))
    return order

def count_components(graph):
    visited = set()
    count = 0
    for u in graph:
        if u not in visited:
            stack = [u]
            while stack:
                x = stack.pop()
                if x in visited:
                    continue
                visited.add(x)
                stack.extend(graph[x])
            count += 1
    return count

def prim(graph, start):
    mst = []
    visited = {start}
    heap = [(w, start, v) for v, w in graph[start].items()]
    heapq.heapify(heap)
    total = 0
    while heap and len(visited) < len(graph):
        w, u, v = heapq.heappop(heap)
        if v in visited:
            continue
        visited.add(v)
        mst.append((u, v, w))
        total += w
        for nv, nw in graph[v].items():
            if nv not in visited:
                heapq.heappush(heap, (nw, v, nv))
    return mst, total

def dijkstra(graph, start):
    dist = {u: float('inf') for u in graph}
    dist[start] = 0
    parent = {start: None}
    heap = [(0, start)]
    done = set()
    while heap:
        d, u = heapq.heappop(heap)
        if u in done:
            continue
        done.add(u)
        for v, w in graph[u].items():
            if dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                parent[v] = u
                heapq.heappush(heap, (dist[v], v))
    return dist, parent

graph = {
    "A": {"B": 3, "C": 4},
    "B": {"A": 3, "C": 2},
    "C": {"A": 4, "B": 2, "D": 1},
    "D": {"C": 1}
}
dfs(graph, "A")  # A B C D
print()
print(bfs(graph, "A"))  # [('A', 0), ('B', 1), ('C', 1), ('D', 2)]
print(count_components(graph))  # 1
mst, total = prim(graph, "A")
print(mst, total)  # [('A', 'B', 3), ('B', 'C', 2), ('C', 'D', 1)] 6
dist, parent = dijkstra(graph, "A")
print(dist)  # {'A': 0, 'B': 3, 'C': 4, 'D': 5}
print(parent)  # {'A': None, 'B': 'A', 'C': 'A', 'D': 'C'}
```

## W15 函数式与并行

**核心问题**　给 2 万个数判素数和从 10 GB 日志里找错误，都可以逐项处理。前者主要花时间计算，适合拆给多个进程；后者首先要控制内存，适合按行读取。选写法时先判断每一步是否独立、何时需要结果、主要时间花在哪里。

### 1. 共享可变数据与纯函数

`table = [[0] * 6] * 4` 只创建了一个内层列表。执行 `table[0][1] = 99` 后四行第二列都是 99。改成 `[[0] * 6 for _ in range(4)]`，每轮才会新建一行。W6 的可变默认参数也会让多次调用共享同一个列表。

纯函数在相同输入下给出相同结果，且没有可观察的副作用。修改实参、写全局变量、打印、写文件都有副作用。读取变化中的全局变量、调用 input 或随机取值也使结果无法仅从实参确定。新建局部列表并在返回前 append 可以保持函数对外纯净。整数、字符串不可变；元组不能替换元素，但其内部的列表仍可修改。

```python
def double(x):
    return x * 2

def apply_twice(f, x):
    return f(f(x))

f = double
funcs = [double, abs, str]
print(f(21))                 # 42
print(apply_twice(double, 3))  # 12

a = [3, 1, 2]
b = sorted(a)
print(a, b)                  # [3, 1, 2] [1, 2, 3]
b = a.sort()
print(a, b)                  # [1, 2, 3] None
```

函数本身可以赋值、放入容器、传入函数或作为结果返回。接收函数或返回函数的函数叫高阶函数。传 `double` 是交出操作，传 `double(3)` 则交出整数 6。普通数字相加、返回 sorted(xs) 都可以保持纯函数性质；修改全局总量、原地排序或读取输入则会产生副作用。

### 2. 推导式与 map、filter、reduce

先读 for 找数据来源，再读 if 看保留谁，最后读最左侧表达式看输出什么。推导式末尾的 if 可以减少元素个数，表达式里的 `a if c else b` 为每个输入选一个结果。

```python
result = [x * x for x in range(20) if x % 2 == 0]
squares_set = {x * x for x in range(10)}
names = ["Li", "Wu", "Li"]
index_map = {name: i for i, name in enumerate(names)}
squares = (x * x for x in range(20) if x % 2 == 0)
print(index_map)  # {'Li': 2, 'Wu': 1}
```

列表保序且允许重复，集合去重，字典重复键由后一次赋值覆盖。圆括号这里产生生成器。需要打印或原地修改时用普通循环，`[print(x) for x in xs]` 会额外建立一张装满 None 的列表。

|操作|含义|结果与陷阱|
|---|---|---|
|map(f, xs)|逐个计算 f(x)|单个输入序列时一进一出，返回迭代器|
|filter(p, xs)|保留 p(x) 为真的 x|返回迭代器，保留原元素|
|reduce(f, xs, init)|从 init 开始，依次执行 acc = f(acc, x)|返回累计值。空输入无初值会报 TypeError|
|sum、min、max、any、all|常用汇总|any 遇真、all 遇假即可停止。空输入的 any 为 False，all 为 True|

```python
from functools import reduce

xs = range(20)
mapped = map(lambda x: x * x, xs)
evens = filter(lambda x: x % 2 == 0, mapped)
total = reduce(lambda a, b: a + b, evens, 0)
print(total)         # 1140
print(list(evens))   # []
```

这里先平方再筛偶数，恰好与先筛偶数再平方等价，因为平方保留奇偶性。操作顺序一般不能随意交换。比如先给 3 加 10 再判断能否被 3 整除，13 会被丢弃。

**研讨课互译**　循环、列表推导式和最外层加 list 的管道都得到列表。去掉 list 后得到惰性的 map 对象。

```python
result = []
for x in range(30):
    if x % 3 == 0:
        result.append(x + 10)

result = [x + 10 for x in range(30) if x % 3 == 0]
result = list(map(lambda x: x + 10, filter(lambda x: x % 3 == 0, range(30))))
print(result)  # [10, 13, 16, 19, 22, 25, 28, 31, 34, 37]

edges = [('A', 'B', 3), ('A', 'C', 1), ('B', 'C', 4),
         ('B', 'D', 2), ('C', 'D', 1), ('A', 'D', 4)]
chosen = [f'{u}-{v}' for u, v, w in edges if w >= 2]
print(chosen)  # ['A-B', 'B-C', 'B-D', 'A-D']
```

### 2.1 三个函数的参数与执行顺序

`map` 接收变换函数，`filter` 接收判断函数，`reduce` 接收二元函数。前两者传入的是函数本身，最后一个函数每轮拿到「上次累计值、当前元素」。

```python
from functools import reduce

def is_even(x):
    return x % 2 == 0

def my_add(x, y):
    return x + y

print([x for x in map(lambda x: x ** 2, range(5))])  # [0, 1, 4, 9, 16]
for x in filter(is_even, range(5)):
    print(x)  # 依次为 0、2、4
print(reduce(my_add, [1, 2, 3, 4, 5]))  # 15
```

省略初值时，从第一个元素开始累计，依次得到 1、3、6、10、15。若只给一个元素，直接返回它。给了初值 0 则先算 my_add(0, 1)。

### 2.2 列表推导式的三种结构

|结构|对应的循环行为|
|---|---|
|`[f(x) for x in xs if p(x)]`|先判断，再追加。输出长度可能缩短|
|`[a if p(x) else b for x in xs]`|每轮二选一，输出长度不变|
|`[f(x, y) for x in xs for y in ys]`|外层 x，内层 y。两个列表的长度相乘得到结果长度|

```python
n = 10
print(sum([1 / i for i in range(1, 21)]))
print(sum([1 / i if i % 2 == 1 else -1 / i for i in range(1, n + 1)]))
print(sum([int('6' * i) for i in range(1, n + 1)]))

h = list(map(int, input().split()))  # 输入一行非空身高数据
average = sum(h) / len(h)
print([x for x in h if x > average])

print([x * y for x in [1, 2, 3] for y in [10, 20, 30]])
# [10, 20, 30, 20, 40, 60, 30, 60, 90]
```

交错求和中的 if 控制正负号，身高统计里的 if 控制是否保留。平均值在循环外只算一次，总时间 O(n)。如果把 sum(h) 放进筛选条件，每次比较都要重新求和，总时间变成 O(n²)。

**杨辉三角**　这里按新版课件从第 1 行开始计数。上一行有 k 个数，相邻配对得到 k−1 个内部元素，再在两端各补一个 1。若采用第 0 行起算的版本，应相应平移行号。

```python
def pascal(n):
    if n == 1:
        return [1]
    else:
        p_line = pascal(n - 1)
        line = [p_line[i] + p_line[i + 1] for i in range(len(p_line) - 1)]
        line.insert(0, 1)
        line.append(1)
        return line

print(pascal(6))  # [1, 5, 10, 10, 5, 1]
```

### 3. yield、迭代器与无限序列

可迭代对象能交给 iter 取得迭代器。列表可以反复从头遍历；同一个迭代器只向前走，耗尽后 next 会抛 StopIteration，也可以用 `next(g, None)` 指定耗尽时的默认值。生成器是一种迭代器。

调用含 yield 的生成器函数时先得到生成器对象。第一次 next 执行到第一个 yield 并暂停，下一次从暂停处继续，局部变量保留。return 或走到末尾结束迭代。W12 的 `yield from` 可以把子生成器的输出逐个转交给调用方。

```python
from itertools import islice

def count_up(n):
    i = 1
    while i <= n:
        yield i
        i += 1

def fib_gen():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b

g = fib_gen()
print(list(islice(g, 5)))  # [0, 1, 1, 2, 3]
print(list(islice(g, 5)))  # [5, 8, 13, 21, 34]
print(list(count_up(3)))   # [1, 2, 3]
```

只创建 islice 对象还没取数；list 才驱动消费。想重头开始要重新调用 fib_gen()。无限序列可用 islice 或 break 截断，直接 list、sum 或 sorted 都无法正常结束。对有限序列，sorted 也必须先收集全部元素，会打断逐项处理的内存优势。

**协程概念**　生成器还可以写 `x = yield value`，先用 next 启动，再用 `g.send(x)` 把值送回暂停点。现代 asyncio 用 async def 和 await 在等待期间主动交出执行权。单线程可以交替推进多个任务，同时执行多个计算则需要其他机制。

### 3.1 生成器表达式与 yield 的对应关系

生成器表达式用作唯一位置实参时，可省掉一层括号，如 `sum(x * x for x in range(10))`。下面两种写法按相同顺序产出 x 的非平凡正约数。

```python
def divisors(x):
    for i in range(2, x):
        if x % i == 0:
            yield i

x = 12
print(list(divisors(x)))                        # [2, 3, 4, 6]
print([i for i in range(2, x) if x % i == 0])  # [2, 3, 4, 6]
print(x >= 2 and not any(i for i in range(2, x) if x % i == 0))
print(x >= 2 and not any([i for i in range(2, x) if x % i == 0]))
```

**短路发生在哪一步**　最后两行都得到 False。生成器版试到 2 就交出第一个约数，2 为真，any 立即结束。列表版必须先试完 2 到 11 并建表，any 才开始执行。两者最坏时间均为 O(x)，生成器版只需常数个状态变量。这里约数都大于零，因此可以直接判断其真值。若序列可能含 0，`any(xs)` 与 `bool(list(xs))` 含义不同。补上 x ≥ 2 可排除 0、1 和负数。

### 4. 流式日志处理与 with

源逐行提供文本，lines 去空白，errors 筛选，最后的 for 推动前面两步并更新 counts。下面两列格式的日志可以直接运行。

```python
import io

log = io.StringIO("""INFO user-login
ERROR db-timeout
INFO page-view
ERROR auth-failed
INFO user-logout
ERROR db-timeout
ERROR db-timeout
INFO page-view
ERROR auth-failed
""")
lines = (line.strip() for line in log)
errors = (line for line in lines if 'ERROR' in line)
counts = {}
for e in errors:
    key = e.split()[1]
    counts[key] = counts.get(key, 0) + 1
print(counts)  # {'db-timeout': 3, 'auth-failed': 2}
```

**真实文件版**　假设 access.log 每行形如 `2026-12-21 09:00:00 ERROR api db-timeout`，错误名在第 5 列。若仍是上面的两列格式，就保留下标 1。题目若只要求日志级别为 ERROR，应检查级别列，避免正文含 ERROR 时误计。

```python
counts = {}
with open('access.log', encoding='utf-8') as f:
    lines = (line.strip() for line in f)
    errors = (line for line in lines if 'ERROR' in line)
    for e in errors:
        key = e.split()[4]
        counts[key] = counts.get(key, 0) + 1
print(counts)
```

with 通过上下文管理器管理资源，正常退出或发生异常都会执行清理。把 for 放到块外，实际读取时文件已经关闭，会报 ValueError。with 不会让缺失的文件自动出现，仍可能遇到 FileNotFoundError。读文件默认 r，写入 w 会截断已有内容，追加用 a。

按行处理只保留当前行和计数字典，额外内存主要由最长行和不同错误键决定。若每行都有新键，字典仍会增长。大日志避免一次 read() 或 readlines()。

### 4.1 同一份 Web 日志的两种处理方式

课件中的 `access-log` 采用另一种格式。每行至少有十列，第十列是发送字节数，短横线表示缺失。先过滤短横线才能转整数。

```python
with open("access-log") as wwwlog:
    total = 0
    for line in wwwlog:
        bytes_sent = line.split()[9]
        if bytes_sent != '-':
            total += int(bytes_sent)
    print(total)

with open("access-log") as wwwlog:
    bytecolumn = (line.split()[9] for line in wwwlog)
    byte_sent = (int(x) for x in bytecolumn if x != '-')
    print("Total", sum(byte_sent))
```

若三行第十列依次为 120、-、80，sum 第一次请求拿到 120，第二次请求会跳过短横线，继续读取下一行得到 80，最后输出 Total 200。两版都逐行读取。流水线的优势在于可以分别替换提取、筛选和转换步骤。即便没有列表，也要在 with 内执行 sum，否则真正读文件时文件已关闭。

### 5. 多进程与并行归约

**先检查依赖**　每个数是否为素数互不依赖，适合分发。各块计数相加可以分树形合并，因为整数加法满足结合律。减法不满足，(8−3)−2 与 8−(3−2) 分别是 3 和 7。若改变元素顺序还要考虑交换律。Dijkstra 中下一步选谁依赖刚更新的 dist，不能照搬独立任务的分法。

内置 map 按需计算，普通 reduce 从左往右累计，二者本身不会启动多核计算。Pool.map 把任务分给工作进程，等待完成并按输入顺序返回结果列表。下例的 sum 在主进程执行；True 和 False 相加分别贡献 1 和 0。

```python
from multiprocessing import Pool
import time

def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return False
    return True

if __name__ == '__main__':
    nums = range(10**6, 10**6 + 20000)
    for procs in [None, 2, 4]:
        t = time.time()
        if procs is None:
            total = sum(map(is_prime, nums))
        else:
            with Pool(procs) as p:
                total = sum(p.map(is_prime, nums))
        print(f"procs={procs}: {time.time() - t:.2f}s  total={total}")
```

Windows 下把代码保存为独立的 .py 文件。子进程会导入主模块，入口判断防止重复创建进程池。工作函数写在模块顶层，方便子进程按名称找到它，避免传局部函数或 lambda。这里 None 是实验分支约定，直接调用 Pool(None) 会采用默认进程数。with Pool 离开时会清理工作进程。

**研讨课变式**　复用上面的 is_prime，按需生成素数。每轮都要推进 n，写在 if 内会卡在第一个合数上。

```python
from itertools import islice

def primes():
    n = 2
    while True:
        if is_prime(n):
            yield n
        n += 1

print(list(islice(primes(), 8)))  # [2, 3, 5, 7, 11, 13, 17, 19]
```

**速度题**　先核对不同 procs 的 total 相同，再比较相同工作量的耗时。加速比 S=T₁/Tₚ，小于 1 表示并行更慢。若串行比例为 s，理想加速比为 1/(s+(1−s)/p)。例如 s=0.2，4 核上限 2.5 倍，核心数趋于无穷也只能接近 5 倍。实际还要支付启动、序列化、通信与调度成本。把 20000 个候选缩成 200 个后，进程开销可能超过节省的计算时间。计时应包含相同阶段、重复多次，记录实际结果。

### 6. GIL 与任务选型

并发指多项任务在一段时间内交替推进，并行指同一时刻实际同时执行。进程通常有各自的内存空间，线程共享所属进程的内存。课程讨论的是通常启用 GIL 的 CPython，同一解释器同一时刻只有一个线程执行 Python 字节码。阻塞 I/O 和部分原生计算库会释放 GIL。不能把这个结论推广到所有 Python 实现或无 GIL 配置。

|任务|优先考虑|判断理由|
|---|---|---|
|纯 Python 判素数、长时间计数|多进程|独立解释器可以使用多个核心|
|多个下载、等待网络响应|多线程|一个线程等待时，其他线程可继续|
|大量连接、异步接口|asyncio 协程|在 await 处切换，减少线程开销|
|很小的任务、强顺序依赖|先串行|避免调度开销或破坏依赖关系|

**GIL 不保证复合操作安全**。共享计数的读取、修改、写回之间可能有竞争。可在同一把锁的 `with lock:` 内更新，或各自算局部结果后统一汇总。不同进程直接修改各自的普通全局变量也不会自动汇总。

### 动手验证 · W15

研讨课补充实验。下面独立运行。传 `target=count`，若写成 `target=count(N)`，就提前在主线程执行了函数。单元素元组 `(N,)` 的逗号不能漏。先全部 start，再全部 join 等待结束；每启动一个就立刻 join 会把任务串行化。

```python
import threading
import time
from multiprocessing import Process

def count(n):
    while n > 0:
        n -= 1

def fake_download():
    time.sleep(1)

if __name__ == '__main__':
    N = 5 * 10**7
    t = time.time()
    count(N)
    count(N)
    print("串行计算", time.time() - t)

    for worker in [threading.Thread, Process]:
        t1 = worker(target=count, args=(N,))
        t2 = worker(target=count, args=(N,))
        t = time.time()
        t1.start()
        t2.start()
        t1.join()
        t2.join()
        print(worker.__name__, time.time() - t)

    t = time.time()
    for i in range(4):
        fake_download()
    print("串行等待", time.time() - t)

    ts = [threading.Thread(target=fake_download) for _ in range(4)]
    t = time.time()
    for thread in ts:
        thread.start()
    for thread in ts:
        thread.join()
    print("并发等待", time.time() - t)
```

预测四次等待串行约 4 秒，四线程约 1 秒。两次纯 Python 计数的双线程版通常没有明显加速。双进程是否更快取决于计算量、可用核心和启动成本。

## W16 异常与数据

本周把一个程序从读取文件到汇总结果的过程串起来。文件可能不存在，内容可能不合法，数据结构也可能与预期不同。定位异常时先区分失败发生在打开、解析、取值还是计算阶段。

### 1. 异常处理与规格检查

读 Traceback 先看末行的异常类型和原因，再往上找到自己代码中触发异常的行。try 中一旦出现异常，余下语句会跳过，按书写顺序进入第一个匹配类型或其父类的 except。没有匹配项就向调用者传播。

|触发操作|典型异常|处理思路|
|---|---|---|
|打开不存在的输入文件|FileNotFoundError|核对当前工作目录和文件名|
|把非数字文本转为整数|ValueError|检查输入内容|
|字符串与整数直接相加|TypeError|检查操作数类型|
|访问不存在的字典键|KeyError|区分必填字段和可选字段|
|序列下标越界|IndexError|检查长度、空表和循环边界|
|普通数值除以零|ZeroDivisionError|检查分母|
|断言失败|AssertionError|检查前提或预期输出|

```python
sensor = {"S-042": 28.1}
try:
    print(sensor["S-999"])
except KeyError:
    print("未找到")

print(sensor.get("S-999", "未找到"))
```

如果缺键是正常情况，直接用 get 或 in。若键存在但值为 None，get 返回 None。缺少必填字段时，随意给默认值会掩盖数据错误。

```python
try:
    x = int(input())
    print(100 / x)
except ValueError as e:
    print("输入不是整数", e)
except ZeroDivisionError:
    print("分母为零")
else:
    print("计算完成")
finally:
    print("处理结束")
```

输入 4 时先输出 25.0，再运行 else 和 finally。输入 0 时进入第二个 except，跳过 else，仍运行 finally。只捕获能够处理的异常，避免用裸 except 加 pass 隐藏错误。若只想记录原因但无法恢复，可以在 except 内用单独的 raise 继续抛出原异常。

**raise 与 assert**　raise 主动报告违反约定的输入。assert 用来核对开发阶段的假设和测试结果，优化模式可能关闭断言，因此运行时必须执行的检查应使用 if 和 raise。

```python
def safe_div(a, b):
    if b == 0:
        raise ValueError("分母为零")
    return a / b

def mean(xs):
    assert len(xs) > 0
    return sum(xs) / len(xs)

assert abs(mean([2, 4, 6]) - 4) < 1e-9
```

safe_div(1, 0) 会先主动抛出 ValueError，尚未执行除法。调用方只捕获 ZeroDivisionError 就接不到这个异常。断言为真时没有输出。

### 2. 星号在定义、调用和赋值中的含义

```python
def total(*args):
    s = 0
    for x in args:
        s += x
    return s

def show(**kwargs):
    for k, v in kwargs.items():
        print(k, v)

xs = [1, 2, 3]
print(total(*xs))  # 6
print(total())     # 0
info = {"name": "Ada", "score": 91}
show(**info)       # 等价于 show(name="Ada", score=91)
head, *rest = [1, 2, 3, 4]
print(head, rest)  # 1 [2, 3, 4]
```

|位置|一个星号|两个星号|
|---|---|---|
|函数定义|多余位置实参打包成元组 args|多余关键字实参打包成字典 kwargs|
|函数调用|展开可迭代对象，逐个传入位置实参|展开映射，键为字符串，传入关键字实参|
|序列赋值|剩余元素收成列表|无此写法|

total(xs) 传入一个列表，args 为 ([1, 2, 3],)，执行整数加列表会报 TypeError。total(*xs) 收到三个整数。若同一个形参被重复赋值，如 `show(name="Bob", **info)`，调用会报 TypeError。赋值时 `head, *rest = [1]` 得到空列表 rest；右边若是空列表，head 没有值可取，抛出 ValueError。

### 3. LEGB 名字查找与闭包

名字按 L（当前函数局部）→ E（外层函数，由近至远）→ G（当前模块全局）→ B（内置名字）查找。局部变量取名为 list 或 sum 会遮住同名内置函数。

```python
count = 0

def bump():
    global count
    count += 1

def make_counter():
    n = 0
    def inc():
        nonlocal n
        n += 1
        return n
    return inc

bump()
print(count)       # 1
f = make_counter()
g = make_counter()
print(f(), f(), g())  # 1 2 1
```

每次 make_counter() 都创建一份新的 n。f 两次调用共享同一个闭包，g 有自己的计数。global 指向当前模块，nonlocal 指向最近的、已有该绑定的外层函数。选择哪一个由变量所在位置决定，与 def 的数量无关。

函数内对名字赋值，默认使它在整个函数体内成为局部名。若删去 bump 中的 global，count += 1 需要先读取尚未赋值的局部 count，会抛 UnboundLocalError。只读取外层变量或调用 result.append(x) 修改已有列表内容，一般无需声明。写 result = result + [x] 会重新绑定名字。

### 4. JSON 的结构与文件读写

|数据流向|函数|关键区别|
|---|---|---|
|JSON 文本 → Python 对象|json.loads(text)|直接传字符串|
|文件 → Python 对象|json.load(f)|传已打开的文件对象|
|Python 对象 → JSON 文本|json.dumps(data)|返回字符串|
|Python 对象 → 文件|json.dump(data, f)|写入文件，返回 None|

JSON 对象、数组、字符串、数字分别对应常见的 dict、list、str、int 或 float。JSON 使用双引号，true、false、null 对应 Python 的 True、False、None。JSON 对象的键为字符串。元组写成 JSON 数组，读回时成为列表。

```python
import json

text = '''{
  "course": "FIP",
  "students": [
    {"name": "Ada", "score": 91},
    {"name": "Bob", "score": 84}
  ]
}'''
data = json.loads(text)
print(data["course"])                # FIP
print(data["students"][0]["name"])   # Ada
print(json.dumps(data, ensure_ascii=False, indent=2))
```

索引顺序是先用键取得列表，再用下标选学生，最后按键读字段。若把上面的 JSON 内容保存为 grades.json，就能运行以下文件版。

```python
import json

with open("grades.json", encoding="utf-8") as f:
    data = json.load(f)

with open("out.json", "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
```

w 打开时会覆盖同名文件。encoding 控制文本文件编码，ensure_ascii=False 保留中文字符，indent=2 表示每层缩进两个空格。传入文件名字符串给 loads 会尝试解析文件名本身。格式非法通常抛 json.JSONDecodeError，它是 ValueError 的子类。合法 JSON 也可能缺 students，或对应空列表，分别要处理 KeyError 和 IndexError。

### 5. zip 配对与 Counter 统计

```python
from collections import Counter

names = ["Ada", "Bob", "Chen"]
scores = [91, 84]
for name, score in zip(names, scores):
    print(name, score)

words = ["a", "b", "a", "c", "b", "a"]
count = Counter(words)
print(count["a"], count["z"])  # 3 0
print(count.most_common(2))    # [('a', 3), ('b', 2)]
```

zip 每次产出一个元组，默认在最短输入耗尽时停止，Chen 没有配对分数，循环只打印两行。若不允许漏数据，先检查长度，或在 Python 3.10 及以上使用 zip(..., strict=True)，长度不同时迭代会报 ValueError。保存下来的 zip 对象只能顺序消费一次。

Counter 对可哈希元素计数。most_common(k) 返回由「元素、次数」元组组成的列表，并列时按首次出现顺序排列。取第一名的元素要写 `count.most_common(1)[0][0]`，空输入先判断是否有结果。

### 6. 模块导入与程序入口

|写法|调用|当前作用域新增的名字|
|---|---|---|
|import math|math.sqrt(9)|math|
|import math as m|m.sqrt(9)|m|
|from math import sqrt|sqrt(9)|sqrt|

课件对短模块保留模块前缀，如 json.load、heapq.heappush。NumPy 常用 import numpy as np。deque 和 Counter 可按需从 collections 导入。避免用星号导入，防止同名覆盖。自己的文件也应避免命名为 json.py 或 math.py。

```python
# stats.py
def mean(xs):
    return sum(xs) / len(xs)

print("loaded", __name__)
if __name__ == "__main__":
    print(mean([2, 4, 6]))
```

直接运行 stats.py 时先输出 `loaded __main__`，再输出 4.0。在另一个文件中首次 import stats 时只输出 loaded stats，此时可通过 stats.mean 调用函数。入口保护只控制缩进在 if 内的语句，外面的顶层语句仍会执行。这也解释了 W15 的进程池为什么放在入口保护内。

### 7. 赋值表达式与综合示例

海象运算符 `:=` 在表达式内绑定名字并返回该值。`if (n := len(xs)) > 0:` 先保存长度再比较；去掉内层括号写成 `if n := len(xs) > 0:`，保存的是比较后的布尔值。

```python
import json
from collections import Counter

text = '{"w": ["a", "b", "a"]}'
data = json.loads(text)
print(Counter(data["w"]).most_common(1))  # [('a', 2)]
```

从内向外追踪类型，text 是字符串，data 是字典，data["w"] 是列表，Counter 统计各元素出现次数，most_common(1) 仍返回列表。
