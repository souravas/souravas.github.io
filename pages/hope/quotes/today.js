// /quotes: the day's quote and the week before it, on the page at first
// paint. The quotes-note plugin in build/documents.js inlines this file
// after the page's controls, with the collection in the JSON block just
// before it. A module script runs only once the whole page is parsed,
// often after the browser has painted, so the quote would flash in.
// main.js takes over through self.quotes. The build swaps the CSP's
// 'unsafe-inline' for this script's hash.
//
// Which quote is the day's: day d, counted in local calendar days from
// 1 January 1970 so that a date shows the same quote on every device,
// shows the quote at (d × step) mod n in its pool, where n is the pool's
// size and step the whole number nearest n × 0.618 that shares no factor
// with n. Every quote then comes round once in n days, and quotes that
// are neighbours in the note (a section's quotes) fall on days far apart.
// The pool is the section picked last time, saved under "quotes", or
// every quote. Adding or removing a quote changes n, and so the quote of
// every day, past ones included.
self.quotes = (() => {
  const find = id => document.getElementById(id)
  const { sections, quotes } = JSON.parse(find('quotes-data').textContent)

  const dayOf = date => Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5)
  const gcd = (a, b) => (b ? gcd(b, a % b) : a)
  const stepFor = n => {
    let step = Math.max(1, Math.round(n * 0.618))
    while (gcd(step, n) !== 1) step++
    return step
  }
  // A section's quotes, or every quote for -1, as indexes into quotes.
  const pool = section => quotes.flatMap((quote, i) => (section < 0 || quote[2] === section ? [i] : []))
  // The day's quote out of a pool of indexes.
  const ofDay = (indexes, day) => indexes[(day * stepFor(indexes.length)) % indexes.length]

  // A day is a date at midnight UTC, whatever the time zone here.
  const format = options => {
    const { format } = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options })
    return day => format(day * 864e5)
  }
  const iso = day => new Date(day * 864e5).toISOString().slice(0, 10)
  const number = format({ day: 'numeric' })
  const weekday = format({ weekday: 'long' })
  const month = format({ month: 'long', year: 'numeric' })
  const shortWeekday = format({ weekday: 'short' })
  const shortMonth = format({ month: 'short' })

  // Short quotes are set large and long ones small (style.css), so that
  // most take about the same room.
  const fit = words => 1 + [22, 45, 85, 140, 210].filter(length => words.length > length).length

  const element = (name, className, ...children) => {
    const made = document.createElement(name)
    if (className) made.className = className
    made.append(...children)
    return made
  }

  // Put a day's quote on the stage, and the days before it underneath, as
  // many as asked for but none far enough back to show a quote twice.
  const paint = (section, day, before = 7) => {
    const indexes = pool(section)
    const [words, by, s] = quotes[ofDay(indexes, day)]
    find('stage').dataset.fit = fit(words)
    find('date').dateTime = iso(day)
    find('day-number').textContent = number(day)
    find('day-name').textContent = weekday(day)
    find('day-month').textContent = month(day)
    find('quote-text').textContent = words
    find('quote-who').textContent = by
    find('quote-section').textContent = sections[s]

    const count = Math.min(before, indexes.length - 1)
    const rows = Array.from({ length: count }, (_, i) => {
      const past = day - i - 1
      const [words, by] = quotes[ofDay(indexes, past)]
      const time = element('time', '', shortWeekday(past) + ' ', element('b', '', number(past)))
      time.dateTime = iso(past)
      if (month(past) !== month(day)) time.append(' ' + shortMonth(past))
      const button = element('button', '', time, element('span', 'words', words), element('span', 'by', by))
      button.type = 'button'
      button.dataset.day = past
      return element('li', '', button)
    })
    find('days').replaceChildren(...rows)
    find('earlier').hidden = count === indexes.length - 1
  }

  let section = -1
  try {
    const saved = JSON.parse(localStorage.getItem('quotes'))?.section
    if (sections.includes(saved)) section = sections.indexOf(saved)
  } catch {}
  find('section').value = section < 0 ? '' : String(section)

  const day = dayOf(new Date())
  paint(section, day)
  return { sections, quotes, dayOf, pool, ofDay, paint, section, day }
})()
