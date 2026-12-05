// /chess: the rapid rating on Chess.com on its way to the goal, the
// other ratings on Chess.com and Lichess, and the Lichess puzzle of the
// day. The accounts and the goal are attributes of the page's .goal
// section; ratings.js reads the answers.
//
// The numbers of the last visit, saved under "chess", show at once, and
// the page then asks both sites again. Chess.com is asked one request
// after another, as its API asks: the current ratings, the list of
// monthly archives, then the months themselves, newest first, until the
// chart has its games or MONTHS months have been read. A saved month is
// used as it is once it was read two days or more after it ended, by
// when all its games are in (complete in ratings.js). Any other month is
// asked for again: the current month always, and the one before it
// until it has been read that late, so games played after the last
// visit of a month still reach the chart. Lichess is asked alongside.
// When Chess.com does not answer, the saved numbers stay up with a line
// saying when they are from.
//
// The chart draws the rating after each of the last GAMES rated rapid
// games, a step across for each game, under a dashed line at the goal.
// It is drawn at the size it is shown, again whenever that changes.
import "../../../shared/theme-dialog.js";
import { chartPoints, chessComStats, complete, lichessPerfs, monthOf, rapidGames, tally } from "./ratings.js";

const accounts = document.querySelector(".goal").dataset;
const CHESS_COM = accounts.chesscom;
const LICHESS = accounts.lichess;
const GOAL = Number(accounts.goal);
const GAMES = 100;
const MONTHS = 4;
const STORE = "chess";

const $ = (id) => document.getElementById(id);
const thisYear = new Date().getFullYear();
const monthYear = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const dayMonth = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long" });
const dayMonthYear = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });
const stamp = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

// { user, stats, lichess, months: { "2026/11": games }, read: { "2026/11":
// when that month was read }, at }, where at is when Chess.com last
// answered in full. Another account's numbers are left behind.
let data = {};
try {
  const saved = JSON.parse(localStorage.getItem(STORE));
  if (saved?.user === CHESS_COM) data = saved;
} catch {}

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({ ...data, user: CHESS_COM }));
  } catch {
    // The page still shows this visit's numbers.
  }
}

async function getJson(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return response.json();
}

// The chart's games: the latest GAMES across the saved months, oldest first.
const recent = () => Object.keys(data.months ?? {}).sort().flatMap((month) => data.months[month]).slice(-GAMES);

function renderRatings() {
  const { rapid, best, bestAt, blitz, bullet, puzzles } = data.stats ?? {};
  $("rapid").textContent = rapid ?? "—";
  $("to-go").textContent = rapid == null ? "" : rapid < GOAL ? `${GOAL - rapid} to ${GOAL}` : `${GOAL} reached`;
  $("best").textContent = best ? `Best ${best}, ${monthYear.format(bestAt * 1000)}` : "";

  const others = [];
  if (blitz) others.push(["Blitz", blitz]);
  if (bullet) others.push(["Bullet", bullet]);
  if (puzzles) others.push(["Puzzles, best", puzzles]);
  for (const perf of data.lichess ?? []) {
    const title = perf.provisional ? `Provisional, after ${perf.games} games` : `${perf.games} games`;
    others.push([`Lichess ${perf.name.toLowerCase()}`, `${perf.rating}${perf.provisional ? "?" : ""}`, title]);
  }
  $("others").replaceChildren(...others.map(([label, value, title]) => {
    const item = document.createElement("div");
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    term.textContent = label;
    detail.textContent = value;
    if (title) detail.title = title;
    item.append(term, detail);
    return item;
  }));
  $("others-section").hidden = !others.length;
}

const SVG = "http://www.w3.org/2000/svg";
const svgNode = (name, attributes) => {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
  return node;
};

function renderTrend() {
  const chart = $("trend");
  const caption = $("trend-caption");
  const games = recent();
  if (!games.length) {
    chart.replaceChildren();
    caption.textContent = data.months ? "No rated rapid games in the last few months." : "";
    return;
  }
  const width = chart.clientWidth;
  const height = chart.clientHeight;
  const ratings = games.map(([, rating]) => rating);
  const { points, goal } = chartPoints(ratings, GOAL, width, height);
  const [lastX, lastY] = points.at(-1);
  const label = svgNode("text", { class: "goal-label", x: width - 8, y: goal - 6, "text-anchor": "end" });
  label.textContent = GOAL;
  chart.setAttribute("viewBox", `0 0 ${width} ${height}`);
  chart.setAttribute("aria-label", `Rapid rating over these games, from ${ratings[0]} to ${ratings.at(-1)}, below a line at ${GOAL}`);
  chart.replaceChildren(
    svgNode("line", { class: "goal-line", x1: 0, x2: width, y1: goal, y2: goal }),
    label,
    svgNode("polyline", { class: "rating-path", points: points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ") }),
    svgNode("circle", { class: "rating-dot", cx: lastX, cy: lastY, r: 3.5 }),
  );
  const first = new Date(games[0][0] * 1000);
  const since = (first.getFullYear() === thisYear ? dayMonth : dayMonthYear).format(first);
  const { win, loss, draw } = tally(games);
  caption.textContent = `The last ${games.length} rated rapid games, since ${since}: ${win} won, ${loss} lost, ${draw} drawn.`;
}

function render() {
  renderRatings();
  renderTrend();
}

async function refresh() {
  const lichess = getJson(`https://lichess.org/api/user/${LICHESS}`).then(lichessPerfs);
  let answered = true;
  try {
    data.stats = chessComStats(await getJson(`https://api.chess.com/pub/player/${CHESS_COM}/stats`));
    renderRatings();
    const { archives = [] } = await getJson(`https://api.chess.com/pub/player/${CHESS_COM}/games/archives`);
    const months = {};
    const read = {};
    let count = 0;
    for (const [i, url] of [...archives].reverse().entries()) {
      if (i === MONTHS || count >= GAMES) break;
      const month = monthOf(url);
      if (data.months?.[month] && complete(month, data.read?.[month])) {
        months[month] = data.months[month];
        read[month] = data.read[month];
      } else {
        read[month] = Date.now();
        months[month] = rapidGames(await getJson(url), CHESS_COM);
      }
      count += months[month].length;
    }
    data.months = months;
    data.read = read;
    data.at = Date.now();
  } catch {
    answered = false;
  }
  try {
    data.lichess = await lichess;
  } catch {
    // The saved Lichess numbers, if any, stay.
  }
  save();
  render();
  $("status").textContent = answered ? ""
    : data.at ? `Chess.com didn’t answer, so these are from ${stamp.format(data.at)}.`
    : "Chess.com didn’t answer. Reload to try again.";
}

render();
refresh();
new ResizeObserver(renderTrend).observe($("trend"));

// The puzzle's frame takes a light or dark background: the theme's.
const puzzle = $("puzzle");
let scheme;
function framePuzzle() {
  const next = getComputedStyle(document.documentElement).getPropertyValue("--scheme").trim() === "light" ? "light" : "dark";
  if (next === scheme) return;
  scheme = next;
  puzzle.src = `https://lichess.org/training/frame?theme=brown&bg=${scheme}`;
}
framePuzzle();
new MutationObserver(framePuzzle).observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
