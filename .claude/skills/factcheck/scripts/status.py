"""Show which book summaries /factcheck has done, which are left, and the next one.

    python -I .claude/skills/factcheck/scripts/status.py [BOOK_FOLDER]

A book is done when books.md has a row for it under "Checked" (with notes or
without), or when its note has "Later research" or "Fact check" blocks. With a
book's folder name, says only whether that book is done, and exits 1 if not.
Changes nothing. Standard library only.
"""

import re
import sys
import time
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
BOOKS = SKILL.parents[2] / "pages" / "hope" / "books"
PROCESSING = Path(r"C:\Users\sourav\Downloads\books\Processing")
BLOCK = re.compile(r"^> \*\*(?:Later research|Fact check)\.\*\*", re.M)
ROW = re.compile(r"^\| `([a-z0-9-]+/[a-z0-9-]+)` \|", re.M)

sections = {}
for part in re.split(r"^## ", (SKILL / "books.md").read_text(encoding="utf-8"), flags=re.M)[1:]:
    sections[part.split("\n", 1)[0].strip()] = ROW.findall(part)
listed, checked = sections["To check"], sections["Checked"]

notes = {p.parent.relative_to(BOOKS).as_posix(): p for p in BOOKS.glob("*/*/note.md")}
noted = {b for b, p in notes.items() if BLOCK.search(p.read_text(encoding="utf-8"))}
done = noted | set(checked)

if len(sys.argv) > 1:
    match = [b for b in notes if sys.argv[1] in (b, b.split("/")[1])]
    if not match:
        sys.exit(f"No book folder called {sys.argv[1]}")
    recorded = "recorded under Checked" if match[0] in checked else "NOT recorded under Checked"
    print(f"{match[0]}: {'done' if match[0] in done else 'NOT done'}, {'has notes' if match[0] in noted else 'no notes'}, {recorded}")
    sys.exit(match[0] not in done)

claims = {p.name.removesuffix(".factcheck.md"): p for p in PROCESSING.glob("*.factcheck.md")}
left = [b for b in listed if b in notes and b not in done]
free = [b for b in left if b.split("/")[1] not in claims]

print(f"Left: {len(left)} of {len(listed)}")
print(f"Next: {free[0] if free else 'none'}")
for name, path in sorted(claims.items()):
    age = (time.time() - path.stat().st_mtime) / 60
    print(f"Being checked: {name} (last change {age:.0f} minutes ago)" + (f"; probably stopped, resume with /factcheck {name}" if age > 30 else ""))
print(f"Checked, no notes needed: {', '.join(b for b in checked if b not in noted) or 'none'}")
print(f"Have notes: {len(noted)} of {len(notes)} books")
print(f"Still to check: {', '.join(left) or 'none'}")
for b in listed + checked:
    if b not in notes:
        print(f"Warning: books.md lists {b}, which has no note.md")
for b in sorted(set(notes) - done - set(listed)):
    print(f"Not listed and never checked: {b}")
