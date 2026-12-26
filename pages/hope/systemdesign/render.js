import { renderMermaidSVG } from 'beautiful-mermaid'
import { escapeHtml } from '../../../shared/components/page-html.js'
import { renderNotebook } from '../../../shared/reader/markdown.js'

const mastery = {
  path: 'systemdesign/mastery',
  file: 'mastery/note.md',
  title: 'System Design Mastery',
  description: 'Design a URL shortener and explore how distributed systems scale.',
}

const beginners = {
  provider: 'NeetCode',
  path: 'systemdesign/beginners',
  file: 'beginners/Neetcode System Design for Beginners.md',
  title: 'System Design for Beginners',
  description: 'Follow a request through networks, APIs, caches and storage.',
}

const patterns = {
  provider: 'NeetCode',
  path: 'systemdesign/design-patterns',
  file: 'design-patterns/NeetCode Object-Oriented Design Patterns.md',
  title: 'Object-Oriented Design Patterns',
  description: 'Compare 17 design patterns with UML diagrams and Python examples.',
}

const ood = {
  provider: 'NeetCode',
  path: 'systemdesign/ood-interview',
  file: 'ood-interview/NeetCode Object-Oriented Design Interview.md',
  title: 'Object-Oriented Design Interview',
  description: 'Solve 10 interview problems, from chess to elevator scheduling.',
}

// Keep all reader routes available, including bookmarks into Mastery.
export const COURSES = [mastery, beginners, patterns, ood]

const HELLO_INTERVIEW = 'http://hope.local:8765/'

const HIGH_LEVEL = [
  beginners,
  {
    title: 'System Design Fundamentals',
    provider: 'AlgoMaster',
    href: 'https://algomaster.io/learn/system-design/course-introduction',
  },
  {
    title: 'System Design Course',
    provider: 'Hello Interview',
    href: `${HELLO_INTERVIEW}1%20System%20Design/00%20System%20Design%20Course.html`,
  },
  {
    title: 'System Design Mock Interviews',
    provider: 'System Design School',
    href: 'https://systemdesignschool.io/problems',
  },
]

const LOW_LEVEL = [
  patterns,
  ood,
  {
    title: 'Low-Level Design',
    provider: 'Hello Interview',
    href: `${HELLO_INTERVIEW}#low-level-design`,
  },
]

const OTHERS = [
  mastery,
  { title: 'Hello Interview', href: HELLO_INTERVIEW },
  { title: 'AlgoMaster', href: 'https://algomaster.io/' },
  { title: 'System Design School', href: 'https://systemdesignschool.io/' },
]

export function renderCourseList(timeOf) {
  return `
    <div id="courses" class="study-paths">
      <section>
        <h2 id="high-level">High-level design</h2>
        <ol class="steps" role="list" aria-labelledby="high-level">
          ${renderLinks(HIGH_LEVEL, timeOf, 'h3')}
        </ol>
      </section>
      <section>
        <h2 id="low-level">Low-level design</h2>
        <ol class="steps" start="${HIGH_LEVEL.length + 1}" role="list" aria-labelledby="low-level">
          ${renderLinks(LOW_LEVEL, timeOf, 'h3')}
        </ol>
      </section>
    </div>
    <details class="others">
      <summary>Others</summary>
      <ul role="list">
        ${renderLinks(OTHERS, timeOf, 'h2')}
      </ul>
    </details>`
}

function renderLinks(courses, timeOf, heading) {
  return courses
    .map(course => {
      const { title, path, href, provider } = course
      const url = href ?? `/${path}/`
      const details = []
      if (provider) details.push(escapeHtml(provider))
      if (path) details.push(`${escapeHtml(timeOf(course))}<span class="read" data-read="${url}"></span>`)
      return `
      <li>
        <a class="entry${path ? ' course' : ''}" href="${escapeHtml(url)}">
          <div>
            <${heading}>${escapeHtml(title)}</${heading}>
            ${details.length ? `<p>${details.join(' · ')}</p>` : ''}
          </div>
          ${path ? `<progress max="100" value="0" aria-label="${escapeHtml(title)}"></progress>` : ''}
        </a>
        ${
          path
            ? `<details class="progress-menu" hidden>
          <summary aria-label="Reading options for ${escapeHtml(title)}">•••</summary>
          <button class="reset-progress" type="button" aria-label="Reset progress for ${escapeHtml(title)}">Reset progress</button>
        </details>`
            : ''
        }
      </li>`
    })
    .join('\n')
}

// The custom properties the renderer paints a diagram with. style.css sets
// each of them from the page's theme (.diagram-view svg), so keep the two
// lists the same.
const PAINTS = new Set([
  '--bg',
  '--_text',
  '--_text-sec',
  '--_text-muted',
  '--_text-faint',
  '--_line',
  '--_arrow',
  '--_node-fill',
  '--_node-stroke',
  '--_group-fill',
  '--_group-hdr',
  '--_inner-stroke',
  '--_key-badge',
])

// What a screen reader calls each kind of diagram, by the word its Mermaid
// source starts with. With its topic, it tells apart two diagrams under one
// heading, such as a class diagram and the flowchart beside it.
const KINDS = {
  flowchart: 'flowchart',
  graph: 'flowchart',
  sequenceDiagram: 'sequence diagram',
  classDiagram: 'class diagram',
  stateDiagram: 'state diagram',
  'stateDiagram-v2': 'state diagram',
  erDiagram: 'entity-relationship diagram',
}

// Render each diagram at build time, straight into the page, so it works
// offline, needs no Mermaid runtime, and takes the page's theme. The
// renderer works its colours out in a <style> from two it sets in a style
// attribute; both go, because style.css sets the colours and the built
// page's CSP blocks style attributes. So do the data- attributes, which
// only the renderer's interactive mode reads. Each diagram's ids take its
// number, so its arrowheads stay its own. A class diagram's composition
// and aggregation diamonds come anchored by their outer point, which puts
// them inside the owning class's box, drawn over them; anchored by the
// inner point, each sits on its line against the box. An entity's
// attribute with two keys is written as Mermaid writes it, "PK, FK", and
// the renderer, which splits keys on spaces, gets them that way. A diagram
// the page could not paint warns in dev and fails the build. Its height
// goes back with it, for its section's estimate (shared/reader/markdown.js).
function renderDiagram(source, topic, plain, n, file, warn) {
  const drawn = /^\s*erDiagram\b/.test(source)
    ? source.replace(/\b(PK|FK|UK)\s*,\s*(?=(?:PK|FK|UK)\b)/g, '$1 ')
    : source
  const svg = renderMermaidSVG(drawn, { font: 'Arial' })
    .replace(/<style>[\s\S]*?<\/style>\s*/, '')
    .replace(/^(<svg\b[^>]*?)\sstyle="[^"]*"/, '$1')
    .replace(/(<marker id="cls-(?:composition|aggregation)"[^>]*?\srefX=")0"/g, '$112"')
    .replace(/\sdata-[\w-]+="[^"]*"/g, '')
    .replace(/(\sid="|\shref="#|url\(#)/g, `$1diagram-${n}-`)
  const where = `${file}: the diagram in "${topic}"`
  if (/<style\b|\sstyle="/.test(svg)) warn(`${where} keeps a style, which the page's CSP blocks`)
  const unset = new Set([...svg.matchAll(/var\((--[\w-]+)/g)].map(m => m[1]).filter(paint => !PAINTS.has(paint)))
  if (unset.size) warn(`${where} is painted with ${[...unset].join(', ')}, which style.css does not set`)
  const name = escapeHtml(topic)
  const kind = KINDS[/^\s*([\w-]+)/.exec(source)?.[1]] ?? 'diagram'
  const html = `<figure class="diagram">
    <button class="tool expand" type="button" aria-haspopup="dialog">Expand diagram ↗&#xFE0E;</button>
    <div class="diagram-hint" hidden>Scroll sideways to see the full diagram</div>
    <div class="diagram-view" role="group" tabindex="0" aria-label="${kind[0].toUpperCase()}${kind.slice(1)} for ${name}">
      ${svg.replace(/^<svg\b/, `<svg role="img" aria-label="${name} ${kind}"`)}
    </div>
    <details class="diagram-source"><summary>Mermaid source</summary>${plain}</details>
  </figure>`
  return { html, height: Number(/^<svg\b[^>]*?\sheight="([\d.]+)"/.exec(svg)?.[1] ?? 0) }
}

// A paragraph that opens on one of these words is a worked example, which
// style.css sets apart.
const EXAMPLE = /<p>(?=(?:<(?:strong|em)>)*(?:example|scenario|walkthrough|for example)\b)/gi

export function renderSystem(source, { file, warn = () => {} }) {
  let n = 0
  const page = renderNotebook(source, {
    file,
    warn,
    renderDiagram: (source, topic, plain) => renderDiagram(source, topic, plain, ++n, file, warn),
  })
  return { ...page, html: page.html.replace(EXAMPLE, '<p class="example">') }
}
