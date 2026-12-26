import '../../../shared/appearance/theme-dialog.js'
import { registerOffline } from '../../../shared/components/offline.js'
import { initProgressResets } from '../../../shared/reader/reading-progress.js'

// Old bookmarks to sections of the original /systemdesign reader.
if (location.hash && !document.getElementById(location.hash.slice(1))) {
  location.replace(`/systemdesign/mastery/${location.hash}`)
}

initProgressResets()
registerOffline('/systemdesign')
