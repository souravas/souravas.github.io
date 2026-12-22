---
name: booksummary
description: Read one book from Sourav's Pending folder (C:\Users\sourav\Downloads\books\Pending, .epub) cover to cover and add a detailed, chapter-by-chapter summary of it to souravas.com/books under a category, then build, commit and push it and move the book to Done. Each run first claims its book by moving it to Processing, so several can run at once. Only when Sourav runs /booksummary, optionally with part of a book's title.
argument-hint: "[part of a book's title]"
disable-model-invocation: true
---

# /booksummary

One run is one book, start to finish: claim it, extract it, read every chapter, write the summary chapter by chapter, file it under a category, check the build, commit and push, and move the `.epub` to Done.

Running this skill is Sourav's request for all of it, including the commit and the push to `main` (which deploys souravas.com). Work through it without stopping to ask, except where a step says to stop. Book to summarize, if given: `$ARGUMENTS`

| What | Where |
|---|---|
| Books waiting | `C:\Users\sourav\Downloads\books\Pending\*.epub` |
| Books being summarized, each with its draft | `C:\Users\sourav\Downloads\books\Processing\<file>.epub` and `<file>.md` |
| Books finished | `C:\Users\sourav\Downloads\books\Done\` |
| Summaries on the site | `pages/hope/books/<category>/<book>/note.md`, served at `https://souravas.com/books/<book>/`; read [pages/hope/books/CLAUDE.md](../../../pages/hope/books/CLAUDE.md) before writing there |
| EPUB to text | [scripts/extract_epub.py](scripts/extract_epub.py) |

## 1. Get ready

- Be on `main` (`git branch --show-current`). Run `git pull --ff-only` so the push at the end does not collide; if it cannot fast-forward, stop and tell Sourav.
- Other runs may be working in this same checkout, each on its own book. Whatever is uncommitted and not yours, a book folder under `pages/hope/books/` included, belongs to one of them or to Sourav: never edit, finish, stage, stash or delete it. If git says another process holds its lock, wait a few seconds and try again.

## 2. Claim the book

- With an argument, match it case-insensitively against the `.epub` names in Pending and Processing: one match is the book; several, list them and ask which; none, say so and list what is pending.
- Without one, take the first `.epub` in Pending in alphabetical order. None there: tell Sourav the Pending folder is empty, name any book in Processing, and stop.
- A book still in Pending with an uncommitted folder under `pages/hope/books/` is being written by a run that did not claim it. Pass over it, or with an argument, stop and say so.
- If the book is in Pending and a committed `pages/hope/books/*/*/note.md` already has it (same `title:` and `author:`), stop and tell Sourav where its summary is rather than writing it twice.
- **Claim it before anything else**, extracting included, by creating its draft in Processing and then moving the book there:

  ```powershell
  $books = "C:\Users\sourav\Downloads\books"
  New-Item -ItemType Directory -Force -Path "$books\Processing" | Out-Null
  New-Item -ItemType File -Path "$books\Processing\<file>.md" -ErrorAction Stop | Out-Null
  Move-Item -LiteralPath "$books\Pending\<file>.epub" -Destination "$books\Processing\" -ErrorAction Stop
  ```

  Creating the draft is the claim, in that order and without `-Force`: Windows lets only one run create a file, but can tell two runs that they both moved one. If the draft already exists, another run has the book: list Pending again and claim the next one (with an argument, stop and say so). If the draft was created but the book is gone from Pending, a run has just finished it: delete the empty draft you made and do the same. Never work on a book this run did not claim.
- **A book already in Processing is another run's.** Take it only when Sourav's argument names it, which is how he resumes a run that stopped. Look at its draft's `LastWriteTime` first: changed in the last 30 minutes, its run may still be going, so stop and say so. Otherwise extract it again and carry on from the first section the draft lacks. With no draft beside it, look for its folder under `pages/hope/books/`: uncommitted, the run stopped while publishing, so carry on from step 8 with that note; committed, only the rest of step 9 is left; none, start the book from the beginning.
- Say in one line which book you are starting.

## 3. Extract it

```bash
python -I .claude/skills/booksummary/scripts/extract_epub.py "<path to the .epub in Processing>" "<new empty folder>"
```

Make the output folder new and empty, in this session's scratchpad directory (or a fresh temp folder), never in the repository. The script prints `index.md`: the book's metadata, its length, and every file in reading order with the table-of-contents entries it holds, flagged `skip?` (cover, copyright, contents, index, acknowledgments and the like) or `skim` (endnotes). `toc.md` has the book's table of contents; `images/` its pictures. If it reports DRM, move the book back to Pending, delete its empty draft, stop and tell Sourav. If it fails on a malformed file, Calibre is installed: `ebook-convert "<epub>" "<folder>/book.txt"` gives the whole text as one file.

## 4. Plan from the table of contents

From `toc.md`, and the `#`/`##` lines in the chapter files (they are the book's own headings; trust them over a garbled TOC label), list the book's sections in order: the front matter worth covering (author's note, preface, introduction), the parts, every chapter, the conclusion or epilogue and the appendices. Each gets a section in the note. Choose the category and folder name now (step 7), and open the draft, `Processing\<file>.md`, with the front matter and a bare `# The book in brief` heading to fill last. The draft is the note until step 8 moves it into the repository: a half-written note there can fail another run's build.

## 5. Read the whole book, writing as you go

For each section, in order:

1. **Read all of it** with the Read tool, every file belonging to it from the first line to the last (page through a long file with `offset` and `limit`; never stop at its first page). A chapter can span files: a file with no TOC entry of its own says which entry it continues. Open each `skip?` file's first lines to confirm it is what it seems; skim `skim` files for the author's asides and pass over the citations. Do the reading yourself, not through subagents, and write only from the text read in this run, never from what you already know of the book.
2. **Look at the figures that carry content.** Where the text has `[Image: … -> images/…]` and it is a chart, diagram, table or framework, open the image with Read and put what it shows into the note. Pass over photos, logos and ornaments.
3. **Write that section into the draft straight away**, then go to the next. The note is the record of progress: if the conversation is summarized during the run, continue with the first section the note does not have yet.

Write the opening (`# The book in brief`) and the closing sections only after the last chapter: they need the whole book.

## 6. The note

The bar: **Sourav can skip the book, read only this note, and come away with everything in it that matters**: every argument, framework, technique and exercise, the evidence and stories that make them stick, and how to use them. It follows the book **chapter by chapter, in the book's order**. Summaries that regrouped a book's ideas by theme were not useful to him; never restructure the book into themes, and never collapse a chapter into a few bullets.

### Shape

```markdown
---
title: Main title, without the subtitle
author: The author, or "A and B"
year: Year of first publication
summary: One sentence of at most 25 words on what the book teaches; it shows on /books and as the page description.
---

# The book in brief

*Author, Full Title: Subtitle (year). A chapter-by-chapter summary of the whole book, from the Introduction to the Conclusion. Examples marked "Original example" are written for this note; everything else is from the book.*

Three to six paragraphs: the problem the book takes on, its central argument, what the author bases it on, and what a reader can do after reading it.

## The big ideas

- **The idea.** One to three sentences, and the chapter it comes from. (Eight to fifteen of these.)

## How the book is organised

A table: one row per section of the note below, with what each answers.

# Introduction: its title
# Part One: its title          (when the book has parts: a paragraph or two on what the part does)
# 1. First chapter's title     (numbered as the book numbers its chapters)
# …
# Conclusion: its title
# Appendix: its title
# Putting it into practice
# Key terms
# The whole book on one page
```

### Each chapter

- **Open** with a paragraph giving the question the chapter answers and its main claim, in plain words.
- **`##` topics** follow the chapter's own sequence of ideas, usually its sub-headings, merged or split where that reads better: often three to eight.
- **Cover everything that matters in the chapter:**
  - each argument and the reasoning behind it, in the order the author builds it;
  - the evidence: each study that carries the argument (who ran it, what they did, what they found, with the numbers the book gives), and the data and history it uses;
  - the stories and case studies: retell each one that matters briefly, with the names the book uses, and say what it shows;
  - every framework, model, rule, law, principle, list, step or technique, with **every item named and explained** (a list of seven is seven items, never "several tips");
  - key terms in **bold** where they first appear, each defined in a sentence;
  - the author's caveats, limits, counter-arguments and nuances;
  - exercises, worksheets, quizzes and scripts: what each asks you to do and how, in enough detail to do it from the note;
  - figures and tables that carry content, described in words or rebuilt as a Markdown table.
- Where the book has its own chapter summary or takeaways box, cover it, and keep everything it leaves out.
- **Close** with `## In practice`: three to seven bullets of concrete actions or lessons. (A topic of its own, since it sums up the chapter and not the topic before it.)

### Length

There is no word budget and no upper limit. A note is as long as covering everything above takes, so a big book gets a big note: the summaries so far run from about 20,000 to 37,000 words, and that is right. Never trim, cut or compress a section to make the note shorter, never drop an idea, story, study or list item to save space, and never offer to shorten a finished note. A short chapter gets less, but never a token paragraph. The one limit is padding: say each thing once, without filler or repetition.

### Writing

- **In your own words** throughout: paraphrase, never copy the book's sentences, passages or lists. The page is public, so quote at most one short line (under 15 words) in the whole note, in quotation marks with the author named. Section titles and the author's names for concepts are fine.
- **Faithful.** Never invent a study, number, name or story, and never pass off your own view as the author's. When unsure what the book said, read that passage again. An example of your own, used only where an idea is abstract and the book gives none, starts with **Original example.**
- Plain, direct English for someone who has not read the book: short paragraphs, the idea before its name, the author's claims in the present tense ("Clear argues").
- Keep the book's own names for its concepts, so the note matches the book.

### What the page renders

The renderer in [pages/hope/code/render.js](../../../pages/hope/code/render.js) supports a subset of Markdown:

- After the front matter the note must begin with a `#` heading. `#` is an entry in Contents, `##` a topic in the Sections sheet and rail, `###` and deeper a heading inside a topic. A part of the book (`# Part One: …`, or an unnumbered `#` heading that leads straight into a numbered chapter) shows as a panel between its chapters, so give it no `##` topics.
- Paragraphs, `**bold**`, `*italic*`, `- ` and `1. ` lists, `> ` quotes (each one paragraph), tables (`| a | b |` with a `|---|---|` row under the header) and code fences.
- No nested lists (an indented line joins the item above), no HTML, no images, no horizontal rules (they are dropped).
- A link to another part of the note is `[[#Exact heading text|words]]`, which works across chapters; `[words](#anchor)` works only within one chapter. A link to nothing fails the build.
- Two `##` headings with the same text in one chapter clash; word them apart.

### Closing sections

- `# Putting it into practice`: the book's advice made into a plan you can follow (a set of habits, a week-by-week plan, a checklist: whatever the book's advice suggests), each item naming the chapter it comes from. If the book has a plan or programme of its own, give that in full.
- `# Key terms`: a table of every term the note bolds: `| Term | Meaning | Chapter |`.
- `# The whole book on one page`: a sentence or two per chapter, in order, as a review sheet.

## 7. Category and folder

- **Category.** The categories are the folders in `pages/hope/books/`: each appears in the category filter on /books. Put the book in the one that fits its main subject; make a new one only when none does. A category is a broad shelf that will hold several books, one or two lowercase words joined by a hyphen: `social`, `habits`, `money`, `health`, `productivity`, `psychology`, `career`, `leadership`, `philosophy`. Not a narrow topic (`introversion`) or a genre (`nonfiction`).
- **Folder.** The main title in lowercase words joined by hyphens, without subtitle or author: `platonic`, `atomic-habits`, `how-to-win-friends-and-influence-people`. It is the URL, `/books/<folder>/`, so it must differ from every other book's in every category (the build checks).
- The folder is made in step 8, not before. `pages/hope/books/<category>/<folder>/` holds the finished `note.md` and an `index.html` of exactly this one line:

  ```html
  <!-- Rendered from ../../book.html by the books plugin in vite.config.js. -->
  ```

  Nothing else. The folder supplies the route, library listing and category filter automatically.

## 8. Check it

- Read the finished draft once from the top against `toc.md`: every section there and in order, every list complete, an `## In practice` closing each chapter, the opening and closing sections written, nothing left as a placeholder. Fill any gap by reading that part of the book again.
- **Then take the publishing turn.** Runs share `dist/`, the preview's port and git, so from here to the end of step 9 only one goes at a time:

  ```powershell
  New-Item -ItemType File -Path "C:\Users\sourav\Downloads\books\Processing\.publishing" -ErrorAction Stop | Out-Null
  ```

  If it fails because the file exists, another run is publishing: wait, trying again every minute. One whose `LastWriteTime` is over 30 minutes old was left by a run that stopped: remove it and take the turn. Remove the file once step 9 is done, and also if you have to stop before then; if nothing is committed yet, first move `note.md` back to `Processing\<file>.md` and delete the book's folder from the repository.
- Make the book's folder in the repository: move the draft there as `note.md`, and add `index.html` (step 7).
- `npm test` and `npm run build` must both pass. The build fails on a broken in-page link or bad front matter: fix it and run it again.
- Look at it: start `.claude/launch.json`'s `preview` entry and open `/books/<folder>/` (Contents lists every chapter; the masthead shows the title, author and year) and `/books/` (the book listed when its category is selected). Stop the server afterwards.

## 9. Commit, push, file the book

- Stage only the book's folder: `git add pages/hope/books/<category>/<folder>`. Never `git add -A`.
- Commit in the repository's style: a subject like `Add the Atomic Habits summary under Habits`, and a body of a sentence or two on what the note covers (its chapters and length, and the new category if it made one), ending with the session's `Co-Authored-By` trailer.
- `git push origin main`. If it is rejected because `main` moved, `git pull --rebase origin main`, run `npm run build` again, and push again. Never force-push. If it still fails, say so in the report; the commit is safe locally.
- Once the commit exists, move the book to Done:

  ```powershell
  Move-Item -LiteralPath "C:\Users\sourav\Downloads\books\Processing\<file>.epub" -Destination "C:\Users\sourav\Downloads\books\Done\"
  ```

- Give up the publishing turn (remove `Processing\.publishing`) and delete the extraction folder.

## 10. Report

A few lines: the book; its category, and whether it is new; the note's length (words, sections); the commit and whether the push went through; the page, `https://souravas.com/books/<folder>/`, live once the deploy workflow finishes; and that the book is in Done. Name anything the note could not cover, such as a chapter that is only an image, and any other book in Processing whose draft has not changed for some hours: its run has probably stopped, and `/booksummary <part of its title>` resumes it.
