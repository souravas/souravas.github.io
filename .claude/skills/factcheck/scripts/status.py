"""Show which book summaries /factcheck has done, which are left, and the next one.

    python -I .claude/skills/factcheck/scripts/status.py [PROCESSING_DIR]

Reads books.md (the order, and the books checked with nothing to add), the notes
themselves (a book with "Later research" or "Fact check" blocks is done) and the
claims in the Processing folder. Changes nothing. Standard library only.
"""

import re
import sys
import time
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
BOOKS = SKILL.parents[2] / "pages" / "hope" / "books"
PROCESSING = Path(sys.argv[1] if len(sys.argv) > 1 else r"C:\Users\sourav\Downloads\books\Processing")
BLOCK = re.compile(r"^> \*\*(?:Later research|Fact check)\.\*\*", re.M)
ROW = re.compile(r"^\| `([a-z0-9-]+/[a-z0-9-]+)` \|", re.M)

sections = {}
for part in re.split(r"^## ", (SKILL / "books.md").read_text(encoding="utf-8"), flags=re.M)[1:]:
    sections[part.split("\n", 1)[0].split(":")[0].strip()] = ROW.findall(part)
worth, optional, nothing = (sections[k] for k in ("Worth doing", "Optional", "Checked, nothing to add"))

notes = {p.parent.relative_to(BOOKS).as_posix(): p for p in BOOKS.glob("*/*/note.md")}
noted = sorted(b for b, p in notes.items() if BLOCK.search(p.read_text(encoding="utf-8")))
claims = {p.name.removesuffix(".factcheck.md"): p for p in PROCESSING.glob("*.factcheck.md")}

finished = set(noted) | set(nothing)
left = lambda books: [b for b in books if b not in finished]
free = [b for b in left(worth) + left(optional) if b.split("/")[1] not in claims]

print(f"Worth doing: {len(left(worth))} left of {len(worth)}")
print(f"Optional: {len(left(optional))} left of {len(optional)}")
print(f"Next: {free[0] if free else 'none'}")
for name, path in sorted(claims.items()):
    age = (time.time() - path.stat().st_mtime) / 60
    print(f"Being checked: {name} (last change {age:.0f} minutes ago)" + (f"; probably stopped, resume with /factcheck {name}" if age > 30 else ""))
print(f"Have notes ({len(noted)}): {', '.join(noted)}")
print(f"Checked, nothing to add ({len(nothing)}): {', '.join(nothing) or 'none'}")
print(f"Left, worth doing: {', '.join(left(worth)) or 'none'}")
print(f"Left, optional: {', '.join(left(optional)) or 'none'}")
for b in worth + optional + nothing:
    if b not in notes:
        print(f"Warning: books.md lists {b}, which has no note.md")
