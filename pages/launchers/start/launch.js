const BARE_ADDRESS = /^(?<host>localhost|(?:\d{1,3}\.){3}\d{1,3}|(?:[\w-]+\.)+[a-z]{2,})(?<port>:\d+)?(?<path>[/?#]\S*)?$/i;
const KNOWN_TLD = /\.(com|org|net|io|dev|app|ai|co|in|me|gg|xyz|edu|gov|info|tv|fm|to|ly|page|site|tech|cloud|uk|us|eu|de)$/i;

// Explicit HTTP(S) addresses can have any host, including a LAN name or IPv6.
// Without a scheme, "node.js" also looks like an address, so prefer a search
// unless the TLD, a path or a port makes the intent clearer.
export function visitCandidate(query) {
  let href = query;
  let sure = true;
  if (!/^https?:\/\/\S*$/i.test(query)) {
    const parts = BARE_ADDRESS.exec(query)?.groups;
    if (!parts) return null;
    const local = /^(localhost|[\d.]+)$/i.test(parts.host);
    href = `${local ? "http" : "https"}://${query}`;
    sure = Boolean(local || parts.port || parts.path?.startsWith("/") || /^www\./i.test(parts.host) || KNOWN_TLD.test(parts.host));
  }
  try {
    return { typed: true, hrefs: [new URL(href).href], label: `visit ${query}`, sure };
  } catch {
    // Keep a mistyped address in the field. Google is still available with ↓.
    return { typed: true, hrefs: [], label: "check address", sure: true };
  }
}

// The prompt, the bookmark and its group button each reuse their launch's
// hrefs array. Repeating the same launch retries only its blocked tabs.
export function openTabs(hrefs, pending, openTab = (href) => window.open(href, "_blank")) {
  const remaining = pending?.hrefs === hrefs ? pending.blocked : hrefs;
  const blocked = remaining.filter((href) => {
    // noopener would return null even on success. Detach each opened tab here.
    const tab = openTab(href);
    if (!tab) return true;
    tab.opener = null;
    return false;
  });
  return blocked.length ? { hrefs, blocked } : null;
}
