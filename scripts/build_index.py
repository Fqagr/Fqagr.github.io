"""Build the public index and HTML directly from the original sources."""
import json
from urllib.parse import quote, urljoin
from html import escape, unescape
import markdown
from bs4 import BeautifulSoup
from nbconvert import MarkdownExporter
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / "posts"

META_RE = re.compile(r"^---\s*\n(.*?)\n---\s*\n", re.DOTALL)
FIELD_RE = re.compile(r"^(title|date|category|summary|subject):\s*(.+)$", re.MULTILINE)

def parse_meta(text, filename):
    match = META_RE.match(text)
    if not match:
        raise ValueError(f"{filename} 缺少元信息块（文件开头应有 --- 包裹的 title/date/category）")
    fields = dict(FIELD_RE.findall(match.group(1)))
    for key in ("title", "date", "category"):
        if key not in fields:
            raise ValueError(f"{filename} 缺少字段: {key}")
    return fields


OUT = POSTS / "html"


def image_tag(match, base):
    tag = match.group()
    def resolve(src):
        url = urljoin(base, unescape(src[1]))
        return 'src="' + escape(url) + '"'
    tag = re.sub(r"""\bsrc=["'](.*?)["']""", resolve, tag, count=1, flags=re.I)
    if "loading=" not in tag:
        tag = tag.replace("<img", '<img loading="lazy" decoding="async"', 1)
    return tag


def main():
    sources = {}
    for path in sorted(POSTS.rglob("*")):
        if not path.is_file() or path.suffix not in (".md", ".ipynb"):
            continue
        if OUT in path.parents or any(s.startswith(".") for s in path.relative_to(POSTS).parts):
            continue
        key = path.stem.casefold()
        if key in sources:
            raise ValueError(f"文章名重复，请改名：{sources[key]} 和 {path}")
        sources[key] = path

    entries = []
    search = {}
    files = {}
    exporter = MarkdownExporter()
    for path in sources.values():
        source = path.relative_to(POSTS).as_posix()
        base = quote(source, safe="/")
        if path.suffix == ".ipynb":
            text, resources = exporter.from_filename(str(path), resources={"unique_key": path.stem})
            for name, data in resources.get("outputs", {}).items():
                if Path(name).name != name:
                    raise ValueError(name)
                files[OUT / "media" / name] = data
                text = text.replace("](" + name + ")", "](/posts/html/media/" + quote(name) + ")")
        else:
            text = path.read_text(encoding="utf-8-sig")
        meta = parse_meta(text, source)
        entry = {"file": path.stem + ".md", "source": source, "summary": "", **meta}
        entries.append(entry)
        body = META_RE.sub("", text, count=1)
        html = markdown.markdown(
            body,
            extensions=["extra", "nl2br", "sane_lists", "pymdownx.arithmatex", "pymdownx.tilde"],
            extension_configs={
                "pymdownx.arithmatex": {"generic": True},
            },
        )
        html = re.sub(r"<img\s[^>]*>", lambda m: image_tag(m, base), html)
        search[entry["file"]] = BeautifulSoup(html, "html.parser").get_text(" ", strip=True)
        files[OUT / (path.stem + ".html")] = html.encode("utf-8")

    entries.sort(key=lambda e: e["date"], reverse=True)
    for target, data in files.items():
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    # Only remove generated files in dedicated output directories.
    for old in [*OUT.glob("*.html"), *(OUT / "media").glob("*")]:
        if old.is_file() and old not in files:
            old.unlink()
    (POSTS / "post.json").write_text(json.dumps(entries, ensure_ascii=False, indent=2), encoding="utf-8")
    (POSTS / "search.json").write_text(json.dumps(search, ensure_ascii=False), encoding="utf-8")
    print(f"Built {len(entries)} posts")


if __name__ == "__main__":
    main()
