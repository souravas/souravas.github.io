import { renderMermaidSVG } from 'beautiful-mermaid'
import { escapeHtml, renderNotebook } from '../code/render.js'

// The custom properties the renderer paints a diagram with. style.css sets
// each of them from the page's theme (.diagram-view svg), so keep the two
// lists the same.
const PAINTS = new Set([
  '--bg', '--_text', '--_text-sec', '--_text-muted', '--_text-faint', '--_line', '--_arrow',
  '--_node-fill', '--_node-stroke', '--_group-fill', '--_group-hdr', '--_inner-stroke', '--_key-badge',
])

// Render each diagram at build time, straight into the page, so it works
// offline, needs no Mermaid runtime, and takes the page's theme. The
// renderer works its colours out in a <style> from two it sets in a style
// attribute; both go, because style.css sets the colours and the built
// page's CSP blocks style attributes. So do the data- attributes, which
// only the renderer's interactive mode reads. Each diagram's ids take its
// number, so its arrowheads stay its own. A diagram the page could not
// paint warns in dev and fails the build. Its height goes back with it,
// for its section's estimate (code/render.js).
function renderDiagram(source, topic, plain, n, warn) {
  const svg = renderMermaidSVG(source, { font: 'Arial' })
    .replace(/<style>[\s\S]*?<\/style>\s*/, '')
    .replace(/^(<svg\b[^>]*?)\sstyle="[^"]*"/, '$1')
    .replace(/\sdata-[\w-]+="[^"]*"/g, '')
    .replace(/(\sid="|\shref="#|url\(#)/g, `$1diagram-${n}-`)
  const where = `systemdesign/note.md: the diagram in "${topic}"`
  if (/<style\b|\sstyle="/.test(svg)) warn(`${where} keeps a style, which the page's CSP blocks`)
  const unset = new Set([...svg.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]).filter((paint) => !PAINTS.has(paint)))
  if (unset.size) warn(`${where} is painted with ${[...unset].join(', ')}, which style.css does not set`)
  const name = escapeHtml(topic)
  const html = `<figure class="diagram">
    <div class="diagram-hint" hidden>Scroll sideways to see the full diagram</div>
    <div class="diagram-view" role="group" tabindex="0" aria-label="Diagram for ${name}">
      ${svg.replace(/^<svg\b/, `<svg role="img" aria-label="${name} diagram"`)}
    </div>
    <details class="diagram-source"><summary>Mermaid source</summary>${plain}</details>
  </figure>`
  return { html, height: Number(/^<svg\b[^>]*?\sheight="([\d.]+)"/.exec(svg)?.[1] ?? 0) }
}

export function renderSystem(sources, { warn = () => {} } = {}) {
  let n = 0
  return renderNotebook(sources['note.md'], {
    file: 'systemdesign/note.md',
    warn,
    renderDiagram: (source, topic, plain) => renderDiagram(source, topic, plain, ++n, warn),
  })
}
