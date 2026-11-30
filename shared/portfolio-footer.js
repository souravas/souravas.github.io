/* ---------- Footer year ---------- */
(() => {
  const el = document.getElementById("footer-year");
  if (el) el.textContent = new Date().getFullYear();
})();

/* ---------- Footer local time (IST) ---------- */
(() => {
  const el = document.getElementById("footer-time");
  if (!el || typeof Intl === "undefined") return;
  const fmt = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Kolkata",
  });
  const tick = () => {
    el.textContent = ` · ${fmt.format(new Date())} IST`;
  };
  tick();
  setInterval(() => {
    if (!document.hidden) tick();
  }, 30000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) tick();
  });
})();

/* ---------- Contact form (Formspree, mailto fallback) ---------- */
(() => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const button = form.querySelector('button[type="submit"]');
  const label = button ? button.querySelector("span") : null;
  const labelText = label ? label.textContent : "";
  let labelTimer = 0;

  const setLabel = (text, revertAfter) => {
    if (!label) return;
    clearTimeout(labelTimer);
    label.textContent = text;
    if (revertAfter) {
      labelTimer = setTimeout(() => {
        label.textContent = labelText;
      }, revertAfter);
    }
  };

  const mailtoFallback = (name, email, msg) => {
    const subject = encodeURIComponent(`Website contact from ${name}`);
    const body = encodeURIComponent(`From: ${name} <${email}>\n\n${msg}`);
    const href = `mailto:hello.souravas@gmail.com?subject=${subject}&body=${body}`;

    // Open via a synthetic <a> so handler-less devices fall back to whatever
    // the OS does with mailto: links, rather than navigating the page away.
    const a = document.createElement("a");
    a.href = href;
    a.rel = "noopener";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();

    setLabel("Opening your mail app…", 2600);
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const name = (data.get("name") || "").toString().trim();
    const email = (data.get("email") || "").toString().trim();
    const msg = (data.get("message") || "").toString().trim();
    data.set("_subject", `Website contact from ${name}`);

    if (button) button.disabled = true;
    setLabel("Sending…");

    try {
      const res = await fetch(form.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`Formspree responded ${res.status}`);
      form.reset();
      setLabel("Message sent ✓", 4000);
    } catch {
      mailtoFallback(name, email, msg);
    } finally {
      if (button) button.disabled = false;
    }
  });
})();
