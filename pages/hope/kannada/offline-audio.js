// Use the worker's page cache so it can serve ranges and retire obsolete clips.
// Commit a few at a time. A retry (even after a reload) skips completed batches.
export async function saveAudio(cache, urls, progress) {
  const held = new Set((await cache.keys()).map(request => request.url));
  const pending = urls.filter(url => !held.has(url));
  progress(urls.length - pending.length);
  while (pending.length) {
    const batch = pending.splice(0, 4);
    await cache.addAll(batch);
    progress(urls.length - pending.length);
  }
}

export async function initOfflineAudio() {
  const cache = await caches.open("kannada");
  const urls = [...new Set(Array.from(document.querySelectorAll(".callout-listen audio"), audio => audio.src))];
  if (!urls.length) return;

  const row = document.createElement("div");
  row.className = "offline-audio";
  row.innerHTML = `<button type="button" class="settings-chip">Download offline audio</button>
    <span role="status"></span>`;
  const [button, status] = row.children;
  const held = new Set((await cache.keys()).map(request => request.url));
  const saved = urls.filter(url => held.has(url)).length;
  const show = count => {
    button.hidden = count === urls.length;
    status.textContent = button.hidden
      ? `All ${count} recordings are available offline.`
      : `${count} of ${urls.length} recordings saved`;
  };
  if (saved) show(saved);
  else status.textContent = `${urls.length} recordings · about 5 MB`;
  button.onclick = async () => {
    button.disabled = true;
    button.textContent = "Downloading…";
    try {
      await saveAudio(cache, urls, show);
    } catch {
      button.textContent = "Resume download";
      status.textContent = "Check your connection and available storage. Saved recordings are kept.";
      button.disabled = false;
    }
  };
  document.querySelector("#settings .settings-head").after(row);
}
