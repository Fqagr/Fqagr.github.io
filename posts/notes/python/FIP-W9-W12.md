---
title: FIP W9-W12 复习讲义
date: 2026-11-29
category: notes
subject: python
summary: FIP W9-W12 复习讲义
---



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

def build_huffman(freqs):
    heap = [[w, [sym]] for sym, w in freqs.items()]
    heapq.heapify(heap)
    while len(heap) > 1:
        a = heapq.heappop(heap)
        b = heapq.heappop(heap)
        merged = [a[0] + b[0], a[1] + b[1]]
        heapq.heappush(heap, merged)
    return heap[0]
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

## 快速复习

- 栈：LIFO，`list` + `append/pop`。
- 队列：FIFO，`deque` + `append/popleft`。
- 固定容量缓冲：循环队列，`read/write % capacity`。
- 滑动窗口最值：单调 `deque`。
- 优先队列：`heapq`，小根堆。
- 多路归并：`heapq.merge(*runs)`。
- 有序集合：BST 中序遍历。
- 压缩：哈夫曼树，取最小两棵合并。
- 平衡树：旋转保持中序不变。
