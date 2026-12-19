// Use local calendar dates so a DST transition never drops a day.
export function localDate(d = new Date()) {
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,"0"), String(d.getDate()).padStart(2,"0")].join("-");
}

export function week(container, records, { max, describe }) {
  const now = new Date();
  const days = Array.from({length:7}, (_,i) => new Date(now.getFullYear(), now.getMonth(), now.getDate()-6+i));
  const values = days.map(d => records[localDate(d)] ?? 0);
  const peak = max || Math.max(1, ...values);
  container.replaceChildren(...days.map((day, i) => {
    const item = document.createElement("li");
    const value = values[i];
    const label = day.toLocaleDateString("en", { weekday:"short" });
    const meter = document.createElement("span");
    meter.style.setProperty("--fill", Math.min(100, value / peak * 100) + "%");
    item.title = day.toLocaleDateString() + " · " + describe(value);
    item.setAttribute("aria-label", item.title);
    item.append(String(value), meter, label);
    return item;
  }));
  return values;
}