// The row at the top of every page but /start: the way back, from Start
// down to the page above this one, then Settings. A page asks for it with
// <!--page-nav:…-->, naming the pages above it in order, as in
// <!--page-nav:start hope-->. The readers' template calls pageNav itself
// (shared/reader/template.js). shared/base/base.css has its styles.
const ABOVE = {
  start: ['/start/', 'Start'],
  hope: ['/hope/', 'Hope'],
  books: ['/books/', 'Books'],
  code: ['/code/', 'Code'],
  systemdesign: ['/systemdesign/', 'System Design'],
}

export function pageNav(above) {
  const links = above.map((page, i) => {
    if (!Object.hasOwn(ABOVE, page)) throw new Error(`[page-nav] there is no page "${page}" to go back to`)
    const [href, name] = ABOVE[page]
    return `<a class="back" href="${href}">${i ? '' : '<span aria-hidden="true">‹ </span>'}${name}</a>`
  })
  return `<header class="page-nav" id="top">
    <nav class="trail" aria-label="Breadcrumb">
      ${links.join('\n      ')}
    </nav>
    <button class="settings-chip" id="open-settings" type="button" aria-haspopup="dialog" aria-controls="settings" hidden>Settings</button>
  </header>`
}

export const fillPageNav = (html) =>
  html.replace(/<!--page-nav:([\w ]+)-->/g, (_, above) => pageNav(above.trim().split(/\s+/)))
