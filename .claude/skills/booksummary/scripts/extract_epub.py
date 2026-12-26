"""Turn an EPUB or AZW3 into plain-text files, one per document in reading order.

    python -I extract_epub.py BOOK.epub OUT_DIR
    python -I extract_epub.py BOOK.azw3 OUT_DIR

OUT_DIR must be new or empty. It gets:

    index.md       the book's metadata and every file in reading order, with
                   its word count, the table-of-contents entries it holds,
                   "skip?" on likely front/back matter and "skim" on endnotes
    toc.md         the book's own table of contents, indented by depth
    NNN-name.txt   each document's text: headings as #, list items as -,
                   table cells split by |, images as [Image: alt -> path],
                   and a line "=== TOC: title ===" wherever a
                   table-of-contents entry starts
    images/        the book's images, for figures worth looking at

EPUB uses only the standard library. AZW3 needs Calibre's ebook-convert
on PATH to make a temporary EPUB. The original book stays untouched.
"""

import html
import posixpath
import re
import subprocess
import sys
import tempfile
import textwrap
import zipfile
from contextlib import contextmanager
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote
from xml.etree import ElementTree as ET

NS = {
    "c": "urn:oasis:names:tc:opendocument:xmlns:container",
    "opf": "http://www.idpf.org/2007/opf",
    "dc": "http://purl.org/dc/elements/1.1/",
    "ncx": "http://www.daisy.org/z3986/2005/ncx/",
    "xhtml": "http://www.w3.org/1999/xhtml",
    "epub": "http://www.idpf.org/2007/ops",
    "enc": "http://www.w3.org/2001/04/xmlenc#",
}
HTML_TYPES = {"application/xhtml+xml", "text/html", "application/x-dtbook+xml"}
WRAP = 160  # long paragraphs are wrapped so no line is too long to read whole
SKIP_TITLES = re.compile(
    r"^(cover|title( page)?|half title|copyright|dedication|epigraph|contents|table of contents|"
    r"also by|other books|praise|index|bibliography|references|works cited|selected bibliography|"
    r"photo(graph)? credits|credits|permissions|about the (author|authors|publisher)|newsletter|"
    r"sign up|discover more|copyright page|acknowledge?ments)\b",
    re.I,
)
# Endnotes are mostly citations, with an aside now and then.
SKIM_TITLES = re.compile(r"^(notes|endnotes|source notes|sources|chapter notes)\b", re.I)

BLOCK = {
    "p", "div", "section", "article", "aside", "header", "footer", "main", "nav", "figure",
    "figcaption", "blockquote", "pre", "ul", "ol", "dl", "dt", "dd", "table", "thead", "tbody",
    "tfoot", "tr", "hr", "address", "body", "caption",
}
SKIP = {"script", "style", "head", "svg", "math"}


def out(*parts):
    print(*parts)


class Text(HTMLParser):
    """Collect a document's text as lines, with markers at TOC anchors."""

    def __init__(self, anchors, image_path):
        super().__init__(convert_charrefs=True)
        self.anchors = anchors  # id -> [titles]
        self.image_path = image_path  # src -> extracted path or None
        self.lines = []
        self.line = []
        self.skip = 0
        self.prefix = ""
        self.cell = False
        self.pre = 0

    def flush(self):
        text = "".join(self.line)
        if not self.pre:
            text = re.sub(r"\s+", " ", text).strip()
        if text:
            self.lines.append(self.prefix + text)
        self.line = []
        self.prefix = ""
        self.cell = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in SKIP:
            self.skip += 1
            return
        if self.skip:
            return
        anchor = attrs.get("id") or (attrs.get("name") if tag == "a" else None)
        if anchor and anchor in self.anchors:
            self.flush()
            for title in self.anchors.pop(anchor):
                self.lines += ["", f"=== TOC: {title} ===", ""]
        if tag in BLOCK or re.fullmatch(r"h[1-6]", tag) or tag == "li":
            self.flush()
        if re.fullmatch(r"h[1-6]", tag):
            self.prefix = "#" * int(tag[1]) + " "
        elif tag == "li":
            self.prefix = "- "
        elif tag == "blockquote":
            self.prefix = "> "
        elif tag == "pre":
            self.pre += 1
        elif tag == "br":
            self.flush()
        elif tag in ("td", "th"):
            if self.cell:
                self.line.append(" | ")
            self.cell = True
        elif tag == "img" or tag == "image":
            src = attrs.get("src") or attrs.get("href") or attrs.get("xlink:href") or ""
            alt = (attrs.get("alt") or "").strip()
            path = self.image_path(src)
            label = f"[Image: {alt or 'no description'}" + (f" -> {path}]" if path else "]")
            self.flush()
            self.lines.append(label)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag in SKIP:
            self.skip -= 1

    def handle_endtag(self, tag):
        if tag in SKIP:
            self.skip = max(0, self.skip - 1)
            return
        if self.skip:
            return
        if tag == "pre":
            self.pre = max(0, self.pre - 1)
        if tag in BLOCK or re.fullmatch(r"h[1-6]", tag) or tag == "li":
            self.flush()

    def handle_data(self, data):
        if not self.skip:
            self.line.append(data)

    def text(self):
        self.flush()
        # Anchors never met (an id on an element the parser skipped) still mark the end.
        for titles in self.anchors.values():
            for title in titles:
                self.lines += ["", f"=== TOC: {title} === (anchor not found; starts near here)", ""]
        wrapped, blank = [], False
        for line in self.lines:
            if not line.strip():
                if not blank and wrapped:
                    wrapped.append("")
                blank = True
                continue
            blank = False
            if len(line) > WRAP:
                wrapped += textwrap.wrap(line, WRAP, break_long_words=False, break_on_hyphens=False)
            else:
                wrapped.append(line)
            wrapped.append("")
            blank = True
        return "\n".join(wrapped).strip() + "\n"


def clean(title):
    """A TOC title on one line, with entities some books escape twice undone."""
    return re.sub(r"\s+", " ", html.unescape(title)).strip()


def resolve(base, href):
    """A path inside the zip for `href` written in the file at `base`."""
    href = unquote(href.split("#", 1)[0])
    return posixpath.normpath(posixpath.join(posixpath.dirname(base), href)) if href else base


def toc_entries(book, opf_path, manifest, spine_toc):
    """[(depth, title, file, fragment)] from the EPUB 3 nav or the EPUB 2 NCX."""
    nav = next((item for item in manifest.values() if "nav" in item["properties"].split()), None)
    if nav:
        root = ET.fromstring(book.read(nav["path"]))
        navs = root.iter(f"{{{NS['xhtml']}}}nav")
        toc = next((n for n in navs if "toc" in (n.get(f"{{{NS['epub']}}}type") or "")), None)
        if toc is not None:
            entries = []

            def walk(ol, depth):
                for li in ol.findall("xhtml:li", NS):
                    # An Element with no children is falsy, so test for None.
                    link = li.find("xhtml:a", NS)
                    if link is None:
                        link = li.find("xhtml:span", NS)
                    if link is not None:
                        title = clean("".join(link.itertext()))
                        href = link.get("href") or ""
                        if title:
                            entries.append((depth, title, resolve(nav["path"], href) if href else None,
                                            unquote(href.split("#", 1)[1]) if "#" in href else None))
                    for sub in li.findall("xhtml:ol", NS):
                        walk(sub, depth + 1)

            for ol in toc.findall("xhtml:ol", NS):
                walk(ol, 0)
            if entries:
                return entries
    ncx = manifest.get(spine_toc) or next((i for i in manifest.values() if i["type"] == "application/x-dtbncx+xml"), None)
    if not ncx:
        return []
    root = ET.fromstring(book.read(ncx["path"]))
    entries = []

    def walk_points(parent, depth):
        for point in parent.findall("ncx:navPoint", NS):
            label = point.find("ncx:navLabel/ncx:text", NS)
            content = point.find("ncx:content", NS)
            title = clean(label.text or "") if label is not None else ""
            src = content.get("src") if content is not None else ""
            if title and src:
                entries.append((depth, title, resolve(ncx["path"], src),
                                unquote(src.split("#", 1)[1]) if "#" in src else None))
            walk_points(point, depth + 1)

    nav_map = root.find("ncx:navMap", NS)
    if nav_map is not None:
        walk_points(nav_map, 0)
    return entries


@contextmanager
def as_epub(source):
    """Keep a converted AZW3 available only while the EPUB reader needs it."""
    extension = source.suffix.lower()
    if extension == ".epub":
        yield source
        return
    if extension != ".azw3":
        sys.exit("Expected an .epub or .azw3 file.")

    with tempfile.TemporaryDirectory(prefix="booksummary-") as folder:
        epub = Path(folder) / "book.epub"
        try:
            result = subprocess.run(
                ["ebook-convert", source.resolve(), epub, "--no-default-epub-cover"],
                stdout=subprocess.PIPE, stderr=subprocess.STDOUT, encoding="utf-8", errors="replace",
            )
        except FileNotFoundError:
            sys.exit("AZW3 extraction requires Calibre's ebook-convert on PATH.")
        if result.returncode:
            sys.exit(f"Calibre could not convert {source.name}:\n{result.stdout.strip()}")
        yield epub


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    source, dest = Path(sys.argv[1]), Path(sys.argv[2])
    if dest.exists() and any(dest.iterdir()):
        sys.exit(f"{dest} is not empty; give a new folder")

    with as_epub(source) as epub, zipfile.ZipFile(epub) as book:
        dest.mkdir(parents=True, exist_ok=True)
        names = set(book.namelist())
        if "META-INF/encryption.xml" in names:
            enc = ET.fromstring(book.read("META-INF/encryption.xml"))
            locked = [ref.get("URI") for ref in enc.iter(f"{{{NS['enc']}}}CipherReference")
                      if re.search(r"\.(x?html?|xml)$", ref.get("URI") or "", re.I)]
            if locked:
                sys.exit(f"The text of this EPUB is encrypted (DRM): {len(locked)} files. It cannot be read.")

        container = ET.fromstring(book.read("META-INF/container.xml"))
        opf_path = container.find(".//c:rootfile", NS).get("full-path")
        opf = ET.fromstring(book.read(opf_path))

        meta = opf.find("opf:metadata", NS)
        def dc(name):
            return [re.sub(r"\s+", " ", el.text or "").strip() for el in meta.findall(f"dc:{name}", NS) if el.text]

        manifest = {}
        for item in opf.find("opf:manifest", NS):
            if item.get("href") is None:
                continue
            manifest[item.get("id")] = {
                "path": resolve(opf_path, item.get("href")),
                "type": item.get("media-type") or "",
                "properties": item.get("properties") or "",
            }
        spine_el = opf.find("opf:spine", NS)
        spine = [manifest[ref.get("idref")] | {"linear": ref.get("linear", "yes")}
                 for ref in spine_el.findall("opf:itemref", NS) if ref.get("idref") in manifest]
        spine = [item for item in spine if item["type"] in HTML_TYPES and item["path"] in names]
        toc = toc_entries(book, opf_path, manifest, spine_el.get("toc"))

        # Images, for figures the summary may need to look at.
        image_dir = dest / "images"
        saved = {}
        for item in manifest.values():
            if item["type"].startswith("image/") and item["path"] in names:
                target = image_dir / posixpath.basename(item["path"])
                if target.name in {p.name for p in saved.values()}:
                    target = image_dir / f"{len(saved)}-{target.name}"
                image_dir.mkdir(exist_ok=True)
                target.write_bytes(book.read(item["path"]))
                saved[item["path"]] = target

        def image_path(doc):
            def find(src):
                target = saved.get(resolve(doc, src))
                return target.relative_to(dest).as_posix() if target else None
            return find

        (dest / "toc.md").write_text(
            "# Table of contents\n\n" + "\n".join(f"{'  ' * d}- {t}" for d, t, _, _ in toc) + "\n",
            encoding="utf-8",
        )

        rows, total, last = [], 0, "the start"
        for n, item in enumerate(spine, 1):
            anchors, starts = {}, []
            for _, title, file, fragment in toc:
                if file == item["path"]:
                    if fragment:
                        anchors.setdefault(fragment, []).append(title)
                    else:
                        starts.append(title)
            raw = book.read(item["path"]).decode("utf-8", errors="replace")
            parser = Text(anchors, image_path(item["path"]))
            parser.feed(raw)
            parser.close()
            text = "".join(f"=== TOC: {title} ===\n\n" for title in starts) + parser.text()
            words = len(re.findall(r"\w+", re.sub(r"^=== TOC: .* ===$", "", text, flags=re.M)))
            total += words
            stem = re.sub(r"[^\w.-]+", "-", posixpath.splitext(posixpath.basename(item["path"]))[0])[:50]
            name = f"{n:03d}-{stem}.txt"
            (dest / name).write_text(text, encoding="utf-8")
            titles = [t for _, t, f, _ in toc if f == item["path"]]
            first = next((l.lstrip("#> -") for l in text.splitlines() if l.strip() and not l.startswith("===")), "")
            label = titles[0] if titles else first
            # Under 20 words is a title, a part divider or a blank page; footnotes run longer.
            if (words < 20 and "[Image" not in text) or SKIP_TITLES.match(label or ""):
                skip = "skip?"
            elif SKIM_TITLES.match(label or ""):
                skip = "skim"
            else:
                skip = ""
            # A file with no entry of its own carries on from the last one (a chapter's
            # title page is often a file of its own, with the text in the next).
            about = "; ".join(titles) or f"(continues {last}) {first[:60]}"
            last = titles[-1] if titles else last
            rows.append((name, words, text.count("\n") + 1, about.replace("|", "/"), skip))

    lines = [
        f"# {'; '.join(dc('title')) or source.stem}",
        "",
        f"- Author: {'; '.join(dc('creator')) or 'unknown'}",
        f"- Date: {'; '.join(dc('date')) or 'unknown'}",
        f"- Publisher: {'; '.join(dc('publisher')) or 'unknown'}",
        f"- Language: {'; '.join(dc('language')) or 'unknown'}",
        f"- Source: {source.name}",
        f"- Words: about {total:,} in {len(rows)} files; {len(saved)} images in images/",
        "",
        "Read every file not marked skip? or skim in order, each from first line to last.",
        "Check a skip? file's first lines before passing over it: a short one may be a real section.",
        "Skim a skim file (endnotes) for the author's asides; its citations can be passed over.",
        "",
        "| File | Words | Lines | Table-of-contents entries | |",
        "|---|---:|---:|---|---|",
        *[f"| {name} | {words:,} | {count:,} | {titles} | {skip} |"
          for name, words, count, titles, skip in rows],
    ]
    (dest / "index.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    out("\n".join(lines))


if __name__ == "__main__":
    main()
