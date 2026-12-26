// The portfolio's designs, in the order the footer's switcher lists them,
// each with the renderer that turns the résumé into its sections. A new
// design needs this entry, an index.html with portfolio markers and
// its folder name in worker/design.js. The build derives routes here.

import { editorial } from './editorial.js'
import ledger from '../../pages/portfolio/v2/render.js'

const SEND =
  '<button class="btn btn-primary" type="submit">\n<span aria-live="polite">Send message</span>\n<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>\n</button>'

export const DESIGNS = [
  {
    page: 'v1',
    name: 'Editorial',
    render: editorial({ numbered: true, container: true, arrows: true, icons: true, button: SEND }),
  },
  { page: 'v2', name: 'Systems Ledger', render: ledger },
  { page: 'v3', name: 'Postmark', render: editorial() },
  { page: 'v4', name: 'Sunday', render: editorial() },
]
