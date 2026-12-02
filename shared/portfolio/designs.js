// The portfolio's designs, in the order the footer's switcher lists them,
// each with the renderer that turns the résumé into its sections. A new
// design is a line here, its folder's name in vite.config.js's PAGES, and
// its index.html with the portfolio markers (see render.js).

import { editorial } from './editorial.js'
import ledger from '../../v2/render.js'
import controlRoom from '../../v3/render.js'

const SEND = '<button class="btn btn-primary magnetic" type="submit">\n<span aria-live="polite">Send message</span>\n<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>\n</button>'

export const DESIGNS = [
  { page: 'v1', name: 'Editorial', render: editorial({ numbered: true, container: true, arrows: true, icons: true, button: SEND }) },
  { page: 'v2', name: 'Systems Ledger', render: ledger },
  { page: 'v3', name: 'Control Room', render: controlRoom },
  { page: 'v4', name: 'Postmark', render: editorial({ vocabulary: true }) },
  { page: 'v5', name: 'Sunday', render: editorial({ vocabulary: true }) },
]
