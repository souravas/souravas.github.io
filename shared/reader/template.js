// Shared markup is inserted before Vite parses the page. Markdown fills
// the sections, modules and docs markers later in the build.
import { settingsDialog } from '../components/page-html.js'
import { pageNav } from '../components/page-nav.js'

const pages = {
  book: {
    above: ['start', 'hope', 'books'],
    links: '<li><a href="#contents">Contents</a></li>',
    search: '',
    hint: 'Search headings and text in this summary.',
  },
  course: {
    above: ['start', 'hope', 'systemdesign'],
    links: '<li><a href="#modules">Modules</a></li>',
    search: ' title="Search the note, or just start typing"',
    hint: 'Search headings, code and text in this course.',
  },
  kannada: {
    above: ['start', 'hope'],
    links: '<li><a href="#contents">Contents</a></li>',
    search: '',
    hint: 'Search the lessons in English or Kannada.',
  },
  python: {
    above: ['start', 'hope', 'code'],
    links:
      '<li><a href="#patterns">Patterns</a></li><li><a href="#cheatsheet">Cheatsheet</a></li><li><a href="#overview">Overview</a></li>',
    search: ' title="Search everything, or just start typing"',
    hint: 'Headings, code and text. Try lis, bisect_left or word ladder.',
    cover:
      '<button class="bar-button" id="cover" type="button" aria-pressed="false" title="Hide the code and keep its comments; tap a line to show it" hidden>Cover</button>',
  },
}

export function readerTemplate(html) {
  const marker = html.match(/<!--reader:(book|course|kannada|python)-->/)
  if (!marker) return html
  const kind = marker[1]
  const page = pages[kind]
  const python = kind === 'python'
  const label = kind === 'course' ? 'Modules' : 'Contents'
  const id = label.toLowerCase()
  const contents = `<nav class="contents" aria-labelledby="${id}">
        <h2 class="label" id="${id}">${label}</h2>
        <!--modules-->
      </nav>`
  return html
    .replace(
      marker[0],
      () => `<a class="reader-skip tool" href="#content">Skip to content</a>
  <button class="reader-skip tool" type="button" id="skip-tools" hidden>Reading tools</button>
  ${pageNav(page.above)}`,
    )
    .replace(
      '<!--reader-layout-->',
      () => `<nav class="bar" aria-label="${python ? 'Documents' : 'Note navigation'}">
    <div class="bar-inner">
      <ul class="bar-links">
        ${page.links}
      </ul>
      <button class="bar-button bar-where" id="jump-button" type="button" popovertarget="reader-outline">Sections</button>
      ${page.cover ?? '<p class="bar-percent" id="percent" title="How far through you are" hidden>0%</p>'}
      <button class="bar-button" id="search-button" type="button"${page.search} hidden>Search</button>
    </div>
  </nav>

  <div class="layout">
    <nav class="jump" id="reader-outline" popover aria-label="Sections"${python ? '' : ' data-fold'}>
      <div class="jump-head">
        <p class="jump-label" id="jump-label">Sections</p>
        <button class="bar-button" type="button" popovertarget="reader-outline" popovertargetaction="hide">Close</button>
      </div>
      <!--sections-->
    </nav>

    <main class="page" id="content" tabindex="-1">
      ${python ? '' : contents}
      <!--docs-->
    </main>
  </div>`,
    )
    .replace(
      '<!--reader-dialogs-->',
      () => `<dialog class="find" id="find" aria-label="Search">
    <div class="find-head">
      <input class="find-input" id="find-input" type="search" placeholder="Search" aria-label="Search" aria-controls="find-results" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" />
      <button class="bar-button" id="find-close" type="button">Close</button>
    </div>
    <p class="find-status" id="find-status" role="status">${page.hint}</p>
    <ol class="find-results" id="find-results"></ol>
  </dialog>
  ${settingsDialog}`,
    )
}
