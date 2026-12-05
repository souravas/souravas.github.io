import assert from "node:assert/strict";
import { test } from "node:test";
import { openTabs, visitCandidate } from "./launch.js";

test("an invalid port or IP address stays editable, with or without a scheme", () => {
  for (const query of ["localhost:65536", "https://example.com:99999/", "192.168.1.256", "http://[::1"]) {
    const candidate = visitCandidate(query);
    assert.deepEqual(candidate.hrefs, [], query);
    assert.equal(candidate.sure, true);
    assert.equal(candidate.typed, true);
  }
});

test("valid local and web addresses keep their scheme and wait for confirmation", () => {
  for (const [query, href] of [
    ["localhost:65535", "http://localhost:65535/"],
    ["192.168.1.1/setup", "http://192.168.1.1/setup"],
    ["http://[::1]:3000/", "http://[::1]:3000/"],
    ["http://nas:5000", "http://nas:5000/"],
    ["example.com?ref=x", "https://example.com/?ref=x"],
  ]) {
    const candidate = visitCandidate(query);
    assert.deepEqual(candidate.hrefs, [href], query);
    assert.equal(candidate.sure, true);
    assert.equal(candidate.typed, true);
  }
});

test("ambiguous domains rank below search and ordinary text stays a search", () => {
  assert.equal(visitCandidate("node.js").sure, false);
  assert.equal(visitCandidate("y lofi"), null);
});

test("retry skips successful tabs until the whole launch completes", () => {
  const hrefs = ["a", "b", "c"];
  const attempts = [];
  const tabs = [];
  let allowed = new Set(["b"]);
  function openTab(href) {
    attempts.push(href);
    if (!allowed.has(href)) return null;
    const tab = { opener: {} };
    tabs.push(tab);
    return tab;
  }

  let pending = openTabs(hrefs, null, openTab);
  assert.deepEqual(pending.blocked, ["a", "c"]);
  allowed = new Set(["a"]);
  pending = openTabs(hrefs, pending, openTab);
  assert.deepEqual(pending.blocked, ["c"]);
  allowed = new Set(["c"]);
  assert.equal(openTabs(hrefs, pending, openTab), null);
  assert.deepEqual(attempts, ["a", "b", "c", "a", "c", "c"]);
  assert.ok(tabs.every((tab) => tab.opener === null));
});

test("choosing a different bookmark starts its own launch", () => {
  const pending = openTabs(["a", "b"], null, () => null);
  const attempts = [];
  const next = openTabs(["c", "d"], pending, (href) => {
    attempts.push(href);
    return null;
  });
  assert.deepEqual(attempts, ["c", "d"]);
  assert.deepEqual(next.blocked, attempts);
});
