import { escapeHtml } from '../components/page-html.js'

// The whole page of any reader, from its entry in build/readers.js. Vite gets
// this first, to find the script and stylesheet. The notes themselves are long,
// so the build puts them at the docs, sections and modules markers afterwards.
//
//   title         the heading, and the browser tab unless `tab` says otherwise
//   description   for the page's head
//   above         the pages it goes back to (page-nav.js)
//   byline        a line under the title, as text
//   intro         a paragraph under that, as HTML
//   contents      what its list of chapters is called
//   documents     the bar's links, [id, name], for several notes on one page.
//                 Such a page is for looking things up, so it has Cover in
//                 place of the list of chapters and how far they are read
//   hint          what the search box says before a search
//   foot          a link for the foot of the page, as HTML
//   fonts         to load early, besides the title's and the text's
//   style, script when it needs more than the shared ones
export function readerPage({
  title,
  tab = title,
  description,
  above,
  byline,
  intro,
  contents = 'Contents',
  documents,
  hint = 'Search headings and text.',
  foot = '',
  fonts = [],
  style = '/shared/reader/document-reader.css',
  script = '/shared/reader/document-reader.js',
}) {
  const id = contents.toLowerCase()
  const links = documents ?? [[id, contents]]
  return `<!doctype html>
<html data-appearance="learn" lang="en" dir="ltr">
<head>
  <!--personal-head-->

  <title>${escapeHtml(tab)}</title>
  <meta name="description" content="${escapeHtml(description)}" />
  <!--personal-icons-->

  <!--fonts:${['inter-tight', 'instrument-serif', ...fonts].join(' ')}-->

  <!--theme-head-->
  <!--reader-head-->
  <link rel="stylesheet" href="${style}" />
  <script type="module" src="${script}"></script>
</head>
<body>
  <a class="reader-skip tool" href="#content">Skip to content</a>
  <button class="reader-skip tool" type="button" id="skip-tools" hidden>Reading tools</button>
  <!--page-nav:${above.join(' ')}-->
  <section class="masthead" aria-labelledby="page-title">
    <h1 id="page-title">${escapeHtml(title)}</h1>
    ${byline ? `<p class="byline">${escapeHtml(byline)}</p>` : ''}
    ${intro ? `<p>${intro}</p>` : ''}
  </section>

  <nav class="bar" aria-label="${documents ? 'Documents' : 'Note navigation'}">
    <div class="bar-inner">
      <ul class="bar-links">
        ${links.map(([id, name]) => `<li><a href="#${id}">${name}</a></li>`).join('')}
      </ul>
      <button class="bar-button bar-where" id="jump-button" type="button" popovertarget="reader-outline">Sections</button>
      ${
        documents
          ? '<button class="bar-button" id="cover" type="button" aria-pressed="false" title="Hide the code and keep its comments; tap a line to show it" hidden>Cover</button>'
          : '<p class="bar-percent" id="percent" title="How far through you are" hidden>0%</p>'
      }
      <button class="bar-button" id="search-button" type="button" title="Search, or just start typing" hidden>Search</button>
    </div>
  </nav>

  <div class="layout">
    <nav class="jump" id="reader-outline" popover aria-label="Sections"${documents ? '' : ' data-fold'}>
      <div class="jump-head">
        <p class="jump-label" id="jump-label">Sections</p>
        <button class="bar-button" type="button" popovertarget="reader-outline" popovertargetaction="hide">Close</button>
      </div>
      <!--sections-->
    </nav>

    <main class="page" id="content" tabindex="-1">
      ${
        documents
          ? ''
          : `<nav class="contents" aria-labelledby="${id}">
        <h2 class="label" id="${id}">${contents}</h2>
        <!--modules-->
      </nav>`
      }
      <!--docs-->
    </main>
  </div>

  <footer class="foot">
    ${foot}
    <a href="#top">Top</a>
  </footer>

  <dialog class="find" id="find" aria-label="Search">
    <div class="find-head">
      <input class="find-input" id="find-input" type="search" role="combobox" aria-expanded="true" aria-autocomplete="list" placeholder="Search" aria-label="Search" aria-controls="find-results" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" />
      <button class="bar-button" id="find-close" type="button">Close</button>
    </div>
    <p class="find-status" id="find-status" role="status">${hint}</p>
    <ol class="find-results" id="find-results" role="listbox" aria-label="Matches"></ol>
  </dialog>
  <!--settings-->
  <!--analytics-->
</body>
</html>
`
}
