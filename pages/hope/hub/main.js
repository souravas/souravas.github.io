import { registerOffline } from '../../../shared/components/offline.js'
import '../../../shared/appearance/theme-dialog.js'
import { readSettings } from '../../../shared/appearance/appearance.js'
import { initProgressResets } from '../../../shared/reader/reading-progress.js'

registerOffline('/hope')

function dashboard() {
  const entries = Object.entries(readSettings('learn-reading')).filter(([, item]) => Number.isFinite(item?.percent))
  for (const path of ['books', 'systemdesign', 'kannada']) {
    const link = document.querySelector('.resources a[href="/' + path + '/"]')
    const meta = link.querySelector('small') || document.createElement('small')
    const places = entries.filter(([url]) => url.startsWith('/' + path + '/'))
    const done = places.filter(([, p]) => p.percent >= 100).length
    meta.textContent =
      path === 'kannada'
        ? places.map(([, p]) => (done ? 'Finished' : Math.max(1, p.percent) + '% read')).join('')
        : places.length
          ? places.length - done + ' in progress · ' + done + ' finished'
          : ''
    link.append(meta)
  }
  // Reading records only keep the latest visit. Count recent titles, not study days.
  const week = entries.filter(([, p]) => Date.now() - p.at < 7 * 86400000).length
  const activity = document.getElementById('activity')
  activity.hidden = !week
  activity.textContent = 'Last 7 days · ' + week + (week === 1 ? ' title' : ' titles') + ' visited'
}
initProgressResets()
dashboard()
addEventListener('readingreset', dashboard)
addEventListener('storage', dashboard)
addEventListener('pageshow', dashboard)
