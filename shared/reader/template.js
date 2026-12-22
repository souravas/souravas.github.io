// Shared markup is inserted before Vite parses the page. Markdown fills
// the sections, modules and docs markers later in the build.
const pages = {
  book: {
    parent: '<a class="back" href="/books/">Books</a>',
    links: '<li><a href="#contents">Contents</a></li>',
    search: '',
    hint: 'Search headings and text in this summary.',
  },
  course: {
    parent: '<a class="back" href="/systemdesign/">All courses</a>',
    links: '<li><a href="#modules">Modules</a></li>',
    search: ' title="Search the note, or just start typing"',
    hint: 'Search headings, code and text in this course.',
  },
  python: {
    parent: '<a class="back" href="/code/">Code</a>',
    links: '<li><a href="#patterns">Patterns</a></li><li><a href="#cheatsheet">Cheatsheet</a></li><li><a href="#overview">Overview</a></li>',
    search: ' title="Search everything, or just start typing"',
    hint: 'Headings, code and text. Try lis, bisect_left or word ladder.',
    cover: '<button class="bar-button" id="cover" type="button" aria-pressed="false" title="Hide the code and keep its comments; tap a line to show it" hidden>Cover</button>',
  },
}

export function readerTemplate(html) {
  const marker = html.match(/<!--reader:(book|course|python)-->/)
  if (!marker) return html
  const kind = marker[1]
  const page = pages[kind]
  const python = kind === 'python'
  const id = kind === 'book' ? 'contents' : 'modules'
  const label = kind === 'book' ? 'Contents' : 'Modules'
  const contents = `<nav class="contents" aria-labelledby="${id}">
        <h2 class="label" id="${id}">${label}</h2>
        <!--modules-->
      </nav>`
  return html
    .replace(marker[0], () => `<a class="reader-skip tool" href="#content">Skip to content</a>
    <button class="reader-skip tool" type="button" id="skip-tools" hidden>Reading tools</button>
    <div class="masthead-nav">
      <a class="back" href="/hope/"><span aria-hidden="true">‹ </span>Hope</a>
      ${page.parent}
      <button class="settings-chip" id="open-settings" type="button" aria-haspopup="dialog" aria-controls="settings" hidden>Settings</button>
    </div>`)
    .replace('<!--reader-layout-->', () => `<nav class="bar" aria-label="${python ? 'Documents' : 'Note navigation'}">
    <div class="bar-inner">
      <ul class="bar-links">
        ${page.links}
      </ul>
      <button class="bar-button bar-where" id="jump-button" type="button" popovertarget="jump">Sections</button>
      ${page.cover ?? '<p class="bar-percent" id="percent" title="How far through you are" hidden>0%</p>'}
      <button class="bar-button" id="search-button" type="button"${page.search} hidden>Search</button>
    </div>
  </nav>

  <div class="layout">
    <nav class="jump" id="jump" popover aria-label="Sections"${python ? '' : ' data-fold'}>
      <div class="jump-head">
        <p class="jump-label" id="jump-label">Sections</p>
        <button class="bar-button" type="button" popovertarget="jump" popovertargetaction="hide">Close</button>
      </div>
      <!--sections-->
    </nav>

    <main class="page" id="content" tabindex="-1">
      ${python ? '' : contents}
      <!--docs-->
    </main>
  </div>`)
    .replace('<!--reader-dialogs-->', () => `<dialog class="find" id="find" aria-label="Search">
    <div class="find-head">
      <input class="find-input" id="find-input" type="search" placeholder="Search" aria-label="Search" aria-controls="find-results" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" />
      <button class="bar-button" id="find-close" type="button">Close</button>
    </div>
    <p class="find-status" id="find-status" role="status">${page.hint}</p>
    <ol class="find-results" id="find-results"></ol>
  </dialog>
  <dialog class="settings-sheet" id="settings" aria-labelledby="settings-title"></dialog>`)
}
