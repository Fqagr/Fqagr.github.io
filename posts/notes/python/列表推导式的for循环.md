---
title: 列表推导式里的for循环
date: 2026-12-26
category: notes
subject: python
summary: 列表推导式for的C本质
---
# Python 列表推导式为什么通常比 for 循环加 append 快

**两种写法都会逐个遍历元素。主要差别在于每算出一个结果后，Python 怎样把它放进列表。** 在 CPython 中，列表推导式可以用专门的 `LIST_APPEND` 指令完成追加，省去一部分方法调用开销。

## 1. 两种写法做了相同的计算

下面两个函数都生成从 0 到 `n - 1` 的平方列表。

```python
def loop(n):
    nums = []
    for i in range(n):
        nums.append(i * i)
    return nums

def comp(n):
    return [i * i for i in range(n)]

assert loop(5) == comp(5) == [0, 1, 4, 9, 16]
```

以 `i = 3` 这一轮为例，两个函数都从迭代器取出 3，算出 9，再把 9 追加到已有的 `[0, 1, 4]` 末尾。两者都做了 5 次乘法、5 次追加，时间复杂度均为 O(n)，结果列表占用 O(n) 空间。

## 2. 从字节码看每轮省了哪些操作

CPython 会先把源码编译成字节码。把下面几行接在两个函数后面，就能用标准库 `dis` 查看指令。

```python
import dis

dis.dis(loop)
dis.dis(comp)
```

下面摘出本机 CPython 3.14.7 的关键指令，省略了局部变量读写和循环跳转。

| 每轮操作 | 普通循环 | 列表推导式 |
| --- | --- | --- |
| 取下一个元素 | `FOR_ITER` | `FOR_ITER` |
| 获取追加方法 | `LOAD_ATTR append` | 无需此步 |
| 计算平方 | `BINARY_OP *` | `BINARY_OP *` |
| 追加结果 | `CALL` 调用方法 | `LIST_APPEND` 直接追加 |
| 丢弃方法返回的 `None` | `POP_TOP` | 无需此步 |

普通循环写的是 `nums.append(i * i)`。Python 要按方法调用的规则处理 `append`。这个方法会修改列表并返回 `None`，而这行代码没有使用返回值，所以还要把它从解释器的计算栈中移除。**这里移除的是返回值，刚追加的 9 仍然在列表里。**

列表推导式中的方括号已经明确指定了要构造一个新列表。编译器知道结果该放到哪里，就可以直接生成 `LIST_APPEND`。每轮省下的工作很少，重复许多次后就可能测出差距。

现代 CPython 也会优化常见的方法调用。

## 3. 用 timeit 测量差距

```python
import timeit

n = 100_000
assert loop(n) == comp(n)

for f in (loop, comp):
    times = timeit.repeat(lambda: f(n), number=100, repeat=5)
    ms = min(times) / 100 * 1000
    print(f"{f.__name__}: {ms:.3f} ms")
```

| 写法                 |       输出 |
| ------------------ | -------: |
| `for` 循环加 `append` | 2.920 ms |
| 列表推导式              | 2.690 ms |

这次测试中，列表推导式耗时约少 **7.9%**。如果把简单的乘法换成耗时较长的函数，两种写法的大部分时间都会花在函数内部，追加方式带来的差距通常就没那么明显了。



## 4. 总结

列表推导式在 CPython 底层使用了专门的 `LIST_APPEND` 字节码指令，能够直接向列表中追加元素，减少每次循环的方法调用开销。

|执行步骤|普通 for 循环|列表推导式|
|---|---|---|
|获取下一个元素|`FOR_ITER`|`FOR_ITER`|
|获取目标列表|`LOAD_FAST`|已保存在计算栈中|
|查找 `append` 方法|`LOAD_ATTR`|省略|
|计算表达式|`BINARY_OP`|`BINARY_OP`|
|追加元素|`CALL`|`LIST_APPEND`|
|丢弃方法返回值 `None`|`POP_TOP`|省略|

**主要节省了以下四个步骤的开销：**

1. **重复加载列表对象**，列表推导式将目标列表保留在解释器的计算栈中。
2. **查找 `append` 方法**，直接使用专用指令。
3. **通用函数调用**，减少方法调用和参数传递的开销。
4. **处理返回值**，无需处理并丢弃 `append()` 返回的 `None`。

两者的时间复杂度均为 **O(n)**，列表推导式通过减少每次循环的常数开销来提高执行效率。循环次数越多，节省的开销通常越明显。