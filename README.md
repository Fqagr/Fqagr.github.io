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

## 图书馆

1. 复制 library/人类简史/book.json 到 library/新书名/book.json，修改书名、作者、状态、排序和首选格式。默认排版文字封面，有公开使用权的封面可放在同目录，在 JSON 增加 "cover": "cover.webp"。
2. 在线书籍放在 library/书名/book.epub 或 book.pdf，并在 book.json 中添加 "file": "book.epub" 或 "file": "book.pdf"。提交后完整文件公开可下载。未配置 file 的书卡可选本地文件。
3. EPUB 点击段落，PDF 翻到对应页，点击「复制笔记模板」。在 library/书名/notes/ 下新建 001-主题.md，粘贴、改标题和标签、写正文。用普通 Markdown，图片地址相对网站根目录。EPUB 的 anchor 是 epub:节序:段落序（从 1 开始），不是标准 CFI。PDF 的 page 从封面起算。跨版本或转换格式后需重新定位。
4. 提交 Markdown 后 Actions 自动生成 library/index.json。本地可运行 python scripts/build_library.py。搜索覆盖书名、作者、笔记标题、正文、日期、章节和标签。进度只保存在当前浏览器，按书目、文件大小和修改时间区分。在线书籍在各设备点开即读，阅读进度按浏览器分别保存。
5. 前端使用本地依赖 fflate 0.8.2 和 PDF.js 5.4.624，许可证在 library/vendor。EPUB 采用安全的简化排版，支持常规 XHTML、常用位图及目录，不运行书中脚本。

### 随手划线与批注

选中文字后点「划线」或「写批注」，点击划线可查看、修改和删除。右侧「划线与批注」按原文顺序列出本书记录，可跨章节跳转。黄色代表纯划线，绿色代表有批注。支持 EPUB 和能选中文字的 PDF，单次选区限当前节或当前页，不能与已有划线重叠。

「保存到本机」按书籍与文件版本保存在当前浏览器，清除站点数据会丢失。已有批注可点划线后选择「公开批注」。用 Fqagr 登录 GitHub，在预填好的 Issue 页面确认提交。选段和批注都会公开。不要改动标题前缀 [Library] 和正文第一行定位数据。返回阅读器刷新即可查看，无需 Markdown 文件。

阅读器从 GitHub API 加载站主发布且未关闭的批注。编辑 Issue 第一行以后的内容可修改批注，关闭 Issue 后阅读器不再展示，GitHub 上的记录仍然公开。访客自己的本地笔记不会自动上传。网络或 API 限流可能导致公开批注暂时不可见。

## 注意

- 推送后线上更新有 1-2 分钟延迟，刷新按 `Ctrl + F5`。
- 本地预览 Markdown 文章：在 `blog` 目录地址栏输入 `cmd`，运行 `python -m http.server 8000`，浏览器开 `http://localhost:8000`。
