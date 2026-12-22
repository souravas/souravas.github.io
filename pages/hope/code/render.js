import { parseBlocks, renderReferences } from '../../../shared/reader/markdown.js'

// In page order. A document's top heading takes its id, and its name is
// what the page calls it: the links between them say PATTERNS.md, so they
// also work where the files are read on their own, and the page shows
// Patterns. A title replaces the document's own heading.
export const DOCS = [
  { file: 'PATTERNS.md', id: 'patterns', name: 'Patterns' },
  { file: 'CHEATSHEET.md', id: 'cheatsheet', name: 'Cheatsheet' },
  { file: 'README.md', id: 'overview', name: 'Overview', title: 'Overview' },
]

// "PATTERNS.md" and "PATTERNS" in the running text read as the page's name.
const DOC_NAME = /\b(CHEATSHEET|PATTERNS)(?:\.md)?\b/g
const docName = (s) => s.replace(DOC_NAME, (_, name) => name[0] + name.slice(1).toLowerCase())

export function renderDocs(sources, { warn = () => {} } = {}) {
  const docs = DOCS.map((doc) => ({
    ...doc,
    blocks: parseBlocks(sources[doc.file].replace(/\r\n?/g, '\n').split('\n')),
  }))
  return renderReferences(docs, { warn, rename: docName })
}
