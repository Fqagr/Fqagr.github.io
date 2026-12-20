"""Build only public metadata and personal Markdown notes."""
import json
from pathlib import Path

import markdown
import yaml
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1] / "library"


def note(path):
    header, sep, body = path.read_text(encoding="utf-8-sig").removeprefix("---\n").partition("\n---\n")
    if not sep:
        raise ValueError(f"{path}: 缺少 Markdown 头部")
    fields = yaml.safe_load(header)
    tags = fields.get("tags") or []
    page = fields.get("page")
    anchor = fields.get("anchor")
    if page is not None and (type(page) is not int or page < 1):
        raise ValueError(f"{path}: page 应为正整数")
    html = markdown.markdown(body, extensions=["extra", "sane_lists"])
    return dict(id=path.stem, title=str(fields["title"]), date=str(fields["date"]),
                chapter=str(fields.get("chapter", "")), page=page, anchor=anchor,
                tags=tags if isinstance(tags, list) else [tags], html=html,
                text=BeautifulSoup(html, "html.parser").get_text(" ", strip=True))


def build():
    books = []
    for path in sorted(ROOT.glob("*/book.json")):
        meta = json.loads(path.read_text(encoding="utf-8-sig"))
        notes = [note(p) for p in sorted((path.parent / "notes").rglob("*.md"))]
        notes.sort(key=lambda n: n["date"], reverse=True)
        books.append(dict(id=path.parent.name, notes=notes, **meta))
    books.sort(key=lambda b: b.get("order", 100))
    (ROOT / "index.json").write_text(json.dumps(books, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Library: {len(books)} books, {sum(len(b['notes']) for b in books)} notes")


if __name__ == "__main__":
    build()
