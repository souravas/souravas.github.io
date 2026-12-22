// /quotes: the day's quote, on the page at first paint. The quotes-note
// plugin in build/documents.js inlines this file after the page's controls,
// with the collection in the JSON block just before it. A module script
// runs only once the whole page is parsed, often after the browser has
// painted, so the quote would flash in. main.js takes over through
// self.quotes. The build swaps the CSP's 'unsafe-inline' for this
// script's hash.
//
// Which quote is the day's: day d, counted in local calendar days from
// 1 January 1970 so that a date shows the same quote on every device,
// shows the quote at (d × step) mod n in its pool, where n is the pool's
// size and step the whole number nearest n × 0.618 that shares no factor
// with n. Every quote then comes round once in n days, and quotes that
// are neighbours in the note (a section's quotes) fall on days far apart.
// The pool is the section picked last time, saved under "quotes", or
// every quote. Adding or removing a quote changes n, and so the quote of
// every day after it.
self.quotes = (() => {
  const { sections, quotes } = JSON.parse(document.getElementById("quotes-data").textContent);

  const dayOf = (date) => Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const stepFor = (n) => {
    let step = Math.max(1, Math.round(n * 0.618));
    while (gcd(step, n) !== 1) step++;
    return step;
  };
  // A section's quotes, or every quote for -1, as indexes into quotes.
  const pool = (section) => quotes.flatMap((quote, i) => (section < 0 || quote[2] === section ? [i] : []));
  // The day's quote out of a pool of indexes.
  const ofDay = (indexes, day) => indexes[(day * stepFor(indexes.length)) % indexes.length];

  const text = document.getElementById("quote-text");
  const who = document.getElementById("quote-who");
  const meta = document.getElementById("quote-meta");
  // Put quote i on the stage, labelled as the day's when it is.
  const paint = (i, today) => {
    const [words, by, section] = quotes[i];
    text.textContent = words;
    who.textContent = by;
    meta.textContent = today ? `${sections[section]} · Today` : sections[section];
  };

  let section = -1;
  try {
    const saved = JSON.parse(localStorage.getItem("quotes"))?.section;
    if (sections.includes(saved)) section = sections.indexOf(saved);
  } catch {}
  document.getElementById("section").value = section < 0 ? "" : String(section);

  const day = dayOf(new Date());
  const shown = ofDay(pool(section), day);
  paint(shown, true);
  return { sections, quotes, dayOf, pool, ofDay, paint, section, day, shown };
})();
