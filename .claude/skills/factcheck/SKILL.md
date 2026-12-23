---
name: factcheck
description: Research one finished book summary on souravas.com/books and mark, with sources, where its claims are wrong, disputed or out of date ("Later research" and "Fact check" notes), then build and commit it, without pushing. A book that needs no notes is recorded as checked and never picked again. One book per run; with no book named, the next on the list in books.md. "status" only lists what is done and what is left. Only when Sourav runs /factcheck, optionally with part of a book's title.
argument-hint: "[part of a book's title | status]"
disable-model-invocation: true
---

# /factcheck

One run is one book: claim it, read its summary, research the claims most likely to be wrong or dated, add sourced notes beside them, record the book as checked, check the build and commit.

This skill is for the 48 books published before `/booksummary` checked each new book itself. Sourav will delete it when the list is done, so nothing outside this folder should come to depend on it.

The summary stays faithful to the book. A note is a separate, labelled passage that says what the book does not, so the reader can always tell the two apart.

Running this skill is Sourav's request for all of it, including the commit on `main`. **Never push, and do not offer to**: he runs this for many books and pushes them together himself, which deploys souravas.com. Work through it without stopping to ask, except where a step says to stop. Run every command from the repository root. Book, if given: `$ARGUMENTS`

| What | Where |
|---|---|
| Summaries | `pages/hope/books/<category>/<folder>/note.md`, served at `https://souravas.com/books/<folder>/` |
| Which books, in what order, and what to check first | [books.md](books.md) |
| The books themselves | `C:\Users\sourav\Downloads\books\Done\*.epub` |
| This run's claim and working file | `C:\Users\sourav\Downloads\books\Processing\<folder>.factcheck.md` |

## 1. Pick the book and claim it

- Be on `main`. Read [pages/hope/books/CLAUDE.md](../../../pages/hope/books/CLAUDE.md).
- See where things stand:

  ```bash
  python -I .claude/skills/factcheck/scripts/status.py
  ```

  A book is **done** when books.md has a row for it under "Checked", with notes or without, or when its note has the blocks. **If the argument is `status`, give Sourav the count left, the next book and the books still to check, and stop there.**

- With an argument, match it case-insensitively against the folder names and the `title:` lines. One match is the book; several, list them and ask which; none, say so and stop. If the book is done, stop and say how many notes it has, or that it was checked and needed none, unless Sourav asked for it to be checked again. A book missing from books.md is fine: it only has no leads.
- Without one, take the book the script gives as `Next`: the first in books.md that is neither done nor claimed. When it is `none`, say so and stop: never go back to a done book to find something to do. One run never goes on to a second book.
- **Claim it** by creating the working file, without `-Force`, so that two runs cannot take the same book:

  ```powershell
  New-Item -ItemType Directory -Force -Path "C:\Users\sourav\Downloads\books\Processing" | Out-Null
  New-Item -ItemType File -Path "C:\Users\sourav\Downloads\books\Processing\<folder>.factcheck.md" -ErrorAction Stop | Out-Null
  ```

  If it already exists, another run has the book. Without an argument, take the next one. With one, look at the file's `LastWriteTime`: changed in the last 30 minutes, stop and say so; older, that run stopped, so carry on from what the file holds.
- **Then make sure it is still to do**, since another run may have finished it between your first look and your claim: run the script with the folder name. If it says `done`, delete the working file you just made and pick again.

  ```bash
  python -I .claude/skills/factcheck/scripts/status.py <folder>
  ```

- Say in one line which book you are starting.

**Until step 5, write only in the working file, never in the repository.** Other runs share this checkout, and an uncommitted change to a note stops their `git pull`. Whatever is uncommitted and not yours belongs to one of them or to Sourav: never edit, stage, stash or delete it.

## 2. Read the summary and list the claims

Read the whole `note.md`, first line to last. As you go, write into the working file each claim worth checking: its chapter, the claim in a few words, and the opening words of the paragraph it is in. Start with the book's leads in books.md, but do not stop at them. Look for:

- studies that carry an argument, above all small, surprising or famous ones, and any the author ran or sells;
- health, sleep, diet, drug or therapy advice;
- money: tax rates, limits, returns, products and rules, which change;
- statistics with no clear source, and "studies show" with no study;
- history, quotations and who said them;
- companies, laws, people and technology that have moved on since the book.

Then put them in order. First come the claims a reader would act on or repeat, where the evidence may have changed. Leave out opinions, stories told as stories, and anything the book itself already doubts or corrects: read what the note says around the claim before listing it.

## 3. Research each one

- **Open the source itself**: the paper or its abstract, the official page, the report. A search result, a blog or a news story is only a way to find it. Never write a note, a number or a link from memory.
- For a paper, the abstract on PubMed is quick and plain:

  ```bash
  curl -s "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=<PMID>&rettype=abstract&retmode=text"
  ```

  Link the paper as `https://pubmed.ncbi.nlm.nih.gov/<PMID>/`. For other pages use web search, then fetch the page.
- Prefer large replications, reviews and meta-analyses to a single new study, and look for work that **supports** the book as hard as for work against it. If the evidence is mixed, the note says so. If the authors replied to a criticism, include the reply.
- For tax, law and prices, use the official source (for India: the Income Tax Department, SEBI, AMFI, the RBI, the Budget documents), and give the date from which the rule applies.
- **For a Fact check, confirm what the book really says** before saying it is wrong, since the summary may be at fault. Extract the epub into a new, empty folder in this session's scratchpad directory, never in the repository, and find the passage and its endnote. File names in Done are often cut short or lead with the author, so check the title and author in the `index.md` it writes before trusting it:

  ```bash
  python -I .claude/skills/booksummary/scripts/extract_epub.py "<the .epub in Done>" "<new empty folder>"
  ```

  If the summary misreports the book, correct the summary in step 5 and write no note for it.
- **If you cannot confirm it, leave it out.** Record in the working file, claim by claim, what you found and its links, or why it was dropped. That file is the record of progress if the conversation is summarized during the run.

## 4. Write the notes

Draft each one in the working file, with the paragraph it follows.

```markdown
> **Later research.** The effect looks smaller now, or absent. A [2019 review](https://pubmed.ncbi.nlm.nih.gov/30909587/) found about 5 percent more heart attacks after the spring change and no drop in autumn.
```

- **Later research** is evidence, or a change in the facts, mostly newer than the book. **Fact check** is a place where the book differs from its own source, is wrong, or leaves out evidence that disagrees.
- Say first what it means for the claim, then the evidence: who or how many, what they found, with numbers. Two to five sentences, in plain words, for someone who knows no statistics. No sneering at the author, and no more certainty than the source has.
- Say what still holds. A failed study seldom sinks a whole chapter.
- Your own words throughout: the page is public, so paraphrase the sources.
- One paragraph on one line, starting `> **Later research.** ` or `> **Fact check.** ` exactly, with a blank line before and after.
- It goes right after the paragraph it concerns. If the claim is in a list or a table, it goes after the whole list or table and names the item. Where a claim comes up in several chapters, one note, where the book tells it most fully. None in the opening or the closing sections.
- The page ends a link at the first `)`, so write brackets in an address as `%28` and `%29`.
- Match the note's own spelling (British or American, "percent" or "per cent").

**How many.** Only what holds up and matters to a reader. Earlier books got 10 to 25; three good notes beat fifteen thin ones, and none is an acceptable result: several of these books rest little on research. Never add a weak note to have something to show. With none, leave `note.md` alone. The book still gets its row under "Checked" in step 5, which is what stops it from being picked again.

**The opening line.** The italic paragraph under `# The book in brief` says that everything is from the book, which stops being true. Keep the rest of it and work in:

> …everything in it is from the book, except the passages marked "Later research" and "Fact check". Those are not from the book. They were added to this note in `<month and year>`, in Chapters `<list>`. "Later research" is evidence mostly newer than the book. "Fact check" marks a place where the book differs from its source, or leaves out evidence that disagrees. They cover the clearest cases, not every claim.

Name only the kinds the note has.

**The rest of the summary stays as it is**: never trim, reword or soften what the book says. There are two exceptions, both to be reported: a mistake of the summary's own (step 3), and an `## In practice` or plan bullet that rests only on a claim now shown to be wrong, which may go, since those lists are this site's advice.

## 5. Build and commit

Runs share `dist/` and git, so one does this at a time, this skill and `/booksummary` alike. Take the turn:

```powershell
New-Item -ItemType File -Path "C:\Users\sourav\Downloads\books\Processing\.publishing" -ErrorAction Stop | Out-Null
```

If it exists, another run has the turn: wait, trying again every minute. One over 30 minutes old (`LastWriteTime`) was left by a run that stopped: remove it and take the turn. **Always remove it when you finish or stop.**

1. If `git status` shows this book's `note.md` already changed, someone else is editing it: release the turn, stop and say so.
2. **With notes:** put them, the new opening line and any corrections into `note.md`. Read `git diff` for the file: only added notes, the opening line and what section 4 allows. Check that the chapters named in the opening match where the notes are. **With none:** leave the file alone, unless the summary itself had a mistake to correct.
3. **Always, notes or not,** add the book's row at the end of the "Checked" table in books.md, and leave the "To check" table as it is:

   ```markdown
   | `<category>/<folder>` | <day month year> | <number of notes, or none> |
   ```

4. If `note.md` changed, run `npm test` and `npm run build`, at the same time if you like. Both must pass.
5. `git add` books.md, and `note.md` if it changed; never `git add -A`. Commit with a subject like `Mark later research and fact checks in the Why We Sleep summary`, or with no notes `Record that the <title> summary needs no fact checks`, and a body saying how many notes there are and the main things they correct, ending with the session's `Co-Authored-By` trailer. **Stop there: no `git pull` and no `git push`.** Earlier runs' commits waiting on `main` are expected.
6. **Confirm the book is off the list**: `python -I .claude/skills/factcheck/scripts/status.py <folder>` must say `done` and `recorded under Checked`. If it does not, fix the row and commit it. Only then remove the working file, the extraction folder and `.publishing`: until then the working file is what keeps other runs off this book.

If you had to stop before the commit, first undo your own changes to `note.md` and books.md, remove `.publishing` and keep the working file, so that `/factcheck <title>` can resume.

## 6. Report

A few lines: the book; how many notes of each kind, with the two or three that matter most in a sentence each, or that it needed none and why; the claims you checked that held up, or that you could not settle; anything you corrected or removed in the summary; the commit, and how many commits now wait to be pushed (`git rev-list --count origin/main..main`). Then run the status script again and end with how many books are left and which is next. When none are left, say that the list is finished and `.claude/skills/factcheck/` can be deleted.
