import { setTimeout as delay } from 'node:timers/promises'
import { checkHosting } from './hosting.js'

// Give edge caches a short window to pick up a newly deployed version.
for (let attempt = 1; attempt <= 4; attempt++) {
  try {
    await checkHosting('https://souravas.com')
    break
  } catch (error) {
    if (attempt === 4) throw error
    console.warn(error.message)
    await delay(10000)
  }
}
