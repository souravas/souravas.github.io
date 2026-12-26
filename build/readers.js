// Every page that shows notes in the document reader: the books, the courses,
// Kannada and the Python reference. None has an HTML file. The readers plugin
// (documents.js) makes each from shared/reader/template.js.
//
//   route    its address, without slashes at the ends
//   dir      the folder its page is built as, in the page's index.html
//   files    its Markdown
//   page     template options, with a read(file) callback for metadata that needs the text
//   render   the notes as HTML (shared/reader/markdown.js)
//   download the address its Markdown can be downloaded from, if it can
import { fileURLToPath } from 'node:url'
import { byline, findBooks } from '../pages/hope/books/shelf.js'
import { DOCS, renderDocs } from '../pages/hope/code/render.js'
import { COURSES, renderSystem } from '../pages/hope/systemdesign/render.js'
import { escapeHtml } from '../shared/components/page-html.js'
import { noteTime, renderNotebook } from '../shared/reader/markdown.js'

// Read when the config loads, so a new book needs the dev server restarted.
export const BOOKS = findBooks(fileURLToPath(new URL('../pages/hope/books/', import.meta.url)))

const notebook =
  file =>
  ([source], { warn }) =>
    renderNotebook(source, { file, warn })

const book = entry => {
  const file = `${entry.dir}/note.md`
  return {
    route: entry.route,
    dir: entry.dir,
    files: [file],
    page: () => ({
      title: entry.title,
      tab: `${entry.title} · Books`,
      description: entry.summary,
      above: ['start', 'hope', 'books'],
      byline: `${byline(entry)} to read`,
      intro: escapeHtml(entry.summary),
      hint: 'Search headings and text in this summary.',
      foot: `<a href="/books/#${entry.category}">Back to Books</a>`,
    }),
    render: notebook(file),
  }
}

const course = ({ path, title, description }) => {
  const dir = `pages/hope/${path}`
  const file = `${dir}/note.md`
  const download = `${path}/note.md`
  return {
    route: path,
    dir,
    files: [file],
    download,
    page: read => ({
      title,
      description,
      above: ['start', 'hope', 'systemdesign'],
      byline: `${noteTime(read(file))} to read`,
      contents: 'Modules',
      hint: 'Search headings, code and text in this course.',
      foot: `<a href="/${download}" download>Source Markdown</a>`,
      style: '/pages/hope/systemdesign/style.css',
      script: '/pages/hope/systemdesign/main.js',
    }),
    render: ([source], { warn }) => renderSystem(source, { file, warn }),
  }
}

const kannada = {
  route: 'kannada',
  dir: 'pages/hope/kannada',
  files: ['pages/hope/kannada/note.md'],
  page: () => ({
    title: 'Kannada',
    description:
      'Learn to speak everyday Bengaluru Kannada in 89 lessons. Practise pronunciation, listen to conversations and answer aloud.',
    above: ['start', 'hope'],
    byline: '89 lessons, each with a recording',
    hint: 'Search the lessons in English or Kannada.',
    fonts: ['jetbrains-mono'],
  }),
  render: notebook('pages/hope/kannada/note.md'),
}

const python = {
  route: 'code/python',
  dir: 'pages/hope/code/python',
  files: DOCS.map(doc => `pages/hope/code/${doc.file}`),
  page: () => ({
    title: 'Python',
    tab: 'Python · Code',
    description: 'Algorithm patterns and a syntax cheatsheet, in Python, for reading before a round.',
    above: ['start', 'hope', 'code'],
    intro:
      'Review Python syntax and algorithm patterns, or browse the <a href="https://github.com/souravas/code">practice solutions</a>.',
    documents: DOCS.map(doc => [doc.id, doc.name]),
    hint: 'Headings, code and text. Try lis, bisect_left or word ladder.',
    foot: '<a href="https://github.com/souravas/code">Solutions on GitHub</a>',
    fonts: ['jetbrains-mono'],
    style: '/pages/hope/code/python/style.css',
    script: '/pages/hope/code/python/main.js',
  }),
  render: (sources, { warn }) => renderDocs(Object.fromEntries(DOCS.map((doc, i) => [doc.file, sources[i]])), { warn }),
}

export const READERS = [...BOOKS.map(book), ...COURSES.map(course), kannada, python]
