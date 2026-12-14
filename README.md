# Fq丶blog

纯手写静态博客，托管在 GitHub Pages。文章用 Markdown 写，列表自动生成。

## 发新文章（自动化流程）

1. 在 `posts/notes/学科/` 或 `posts/reviews/diary/`、`posts/reviews/reflections/` 里新建 `.md` 文件（文件名建议英文/拼音），开头写元信息块：

```
---
title: 文章标题
date: 2026-10-19
category: notes
subject: calculus
; subject 只在 category 为 notes 时有用，可选值: calculus / linear-algebra / python / linux / dsa（不写则归入其他 Others）
summary: 一句话摘要，显示在首页 recent 里
---

# 正文从下面开始写...
```

- `category` 只能填 `notes` 或 `reviews`，决定文章出现在哪个分类页
2. 推送到 GitHub：

```bash
git add -A
git commit -m "发布新文章"
git push
```

3. GitHub 会自动扫描所有文章、生成 `posts/post.json`，首页 recent 和对应分类页会自动更新，**不需要手动改任何链接**。

## 目录与图片

- 可继续细分子目录，也可以直接放在 posts 下。分类以文章头部为准。Notebook 的第一格用 Markdown 写同样的头部。
- 文章文件名（不含扩展名）全站唯一，移动目录不改变文章链接。改文件名会改变链接。
- 例如在 posts/reviews/diary/day7.md 中写 `![湖边](img/day7/lake.jpg)`，将照片一起提交。VS Code 工作区已配置 Markdown 粘贴图片的目标目录。删除文章时按需移除对应图片。
- posts/html、post.json 和 search.json 都是自动生成的，在 VS Code 资源管理器中隐藏。不要在 html 里手写文章，构建会清理过期输出。
- 本地构建运行 `python -m pip install -r requirements.txt` 和 `python scripts/build_index.py`。线上仍由 Actions 自动构建并回推，写下一篇前记得拉取。
- 时间轴支持分类、标题和正文搜索。在首页按 Ctrl+K 或 ⌘K 打开。

## 添加电子书

1. 把 PDF 放进 `books/` 文件夹（文件名建议英文）。
2. 打开 `library.html`，按注释里的格式添加一张书卡，`href` 指向 `books/文件名.pdf`。

## 注意

- 推送后线上更新有 1-2 分钟延迟，刷新按 `Ctrl + F5`。
- 本地预览 Markdown 文章：在 `blog` 目录地址栏输入 `cmd`，运行 `python -m http.server 8000`，浏览器开 `http://localhost:8000`。
