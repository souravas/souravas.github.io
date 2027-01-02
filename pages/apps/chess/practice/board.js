// The board played on, with mouse, touch and keyboard, and the small still ones.
import { PIECES } from './pieces.js'

document.body.insertAdjacentHTML('beforeend', `<svg id="sprite" aria-hidden="true">${PIECES}</svg>`)

export const PIECE = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }
export const color = side => (side === 'w' ? 'White' : 'Black')
export const FILES = 'abcdefgh'
const SVG = 'http://www.w3.org/2000/svg'

function readFen(fen) {
  const map = {}
  fen
    .split(' ')[0]
    .split('/')
    .forEach((row, r) => {
      let f = 0
      for (const c of row) {
        if (/\d/.test(c)) f += +c
        else map[FILES[f++] + (8 - r)] = (c === c.toUpperCase() ? 'w' : 'b') + c.toLowerCase()
      }
    })
  return map
}

// Where a square is drawn, counted from the top left. Black's side is at the bottom when flipped.
function xy(square, flip) {
  const f = FILES.indexOf(square[0])
  const r = +square[1] - 1
  return flip ? [7 - f, r] : [f, 7 - r]
}
const squareAt = (x, y, flip) => (flip ? FILES[7 - x] + (y + 1) : FILES[x] + (8 - y))

// An arrow from one square to another, in an 8 by 8 drawing
function arrow({ from, to, color }, flip) {
  const [x1, y1] = xy(from, flip).map(v => v + 0.5)
  const [x2, y2] = xy(to, flip).map(v => v + 0.5)
  const length = Math.hypot(x2 - x1, y2 - y1)
  const ux = (x2 - x1) / length
  const uy = (y2 - y1) / length
  const neck = length - 0.42
  const points = [
    [0.28, 0.085],
    [neck, 0.085],
    [neck, 0.24],
    [length - 0.02, 0],
    [neck, -0.24],
    [neck, -0.085],
    [0.28, -0.085],
  ].map(([a, b]) => `${(x1 + ux * a - uy * b).toFixed(3)} ${(y1 + uy * a + ux * b).toFixed(3)}`)
  return `<path fill="${color}" fill-opacity=".86" d="M${points.join('L')}z"/>`
}

export function mini(fen, side, marks = [], size = '', arrows = []) {
  const flip = side === 'b'
  let dark = ''
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) dark += `M${x} ${y}h1v1h-1z`
  const marked = marks.map(square => {
    const [x, y] = xy(square, flip)
    return `<path fill="#ffff33" fill-opacity=".5" d="M${x} ${y}h1v1h-1z"/>`
  })
  const pieces = Object.entries(readFen(fen)).map(([square, piece]) => {
    const [x, y] = xy(square, flip)
    return `<use href="#${piece}${size}" x="${x}" y="${y}" width="1" height="1"/>`
  })
  return `<svg class="mini" viewBox="0 0 8 8" aria-hidden="true"><path fill="#ebecd0" d="M0 0h8v8H0z"/><path fill="#739552" d="${dark}"/>${marked.join('')}${pieces.join('')}${arrows.map(a => arrow(a, flip)).join('')}</svg>`
}
export const thumb = op => mini(op.target, op.side, [], '-s')

export class Board {
  pieces = {}
  legal = []
  last = []
  classes = {}
  selected = null
  at = null // the keyboard's square
  squares = {}

  // onMove gets a move from `legal`, and onTap a square, while `taps` is on
  constructor(root, flip, onMove, onTap) {
    Object.assign(this, { root, flip, onMove, onTap })
    root.className = 'board'
    root.tabIndex = 0
    root.setAttribute('role', 'application')
    root.setAttribute(
      'aria-label',
      'Chess board. Use the arrow keys to move between squares and Enter to pick up and place a piece.',
    )
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const el = document.createElement('div')
        el.className = (x + y) % 2 ? 'square dark' : 'square'
        el.style.left = x * 12.5 + '%'
        el.style.top = y * 12.5 + '%'
        root.append((this.squares[squareAt(x, y, flip)] = el))
      }
    this.svg = document.createElementNS(SVG, 'svg')
    this.svg.setAttribute('class', 'arrows')
    this.svg.setAttribute('viewBox', '0 0 8 8')
    this.live = document.createElement('div')
    this.live.className = 'hidden-text'
    this.live.setAttribute('aria-live', 'polite')
    root.append(this.svg, this.live)
    root.addEventListener('pointerdown', e => this.down(e))
    root.addEventListener('keydown', e => this.key(e))
    root.addEventListener('blur', () => this.cursor(null))
  }

  // legal: the moves that may be played now, as chess.js lists them. taps: whether any other square may be tapped
  set({ fen, last = [], legal = [], classes = {}, arrows = [], taps = false }) {
    const want = readFen(fen)
    const now = {}
    const spare = []
    for (const [square, piece] of Object.entries(this.pieces)) {
      if (want[square] === piece.code) now[square] = piece
      else spare.push(piece)
    }
    // Move the pieces there are, so they slide to their new squares.
    for (const [square, code] of Object.entries(want)) {
      if (now[square]) continue
      const i = spare.findIndex(piece => piece.code === code)
      const piece = i < 0 ? this.add(code) : spare.splice(i, 1)[0]
      this.place(piece.el, square)
      now[square] = piece
    }
    for (const piece of spare) piece.el.remove()
    Object.assign(this, { pieces: now, legal, last, classes, taps, selected: null })
    this.root.classList.toggle('live', legal.length > 0 || taps)
    this.svg.innerHTML = arrows.map(a => arrow(a, this.flip)).join('')
    this.paint()
  }
  add(code) {
    const el = document.createElement('div')
    el.className = 'piece'
    el.innerHTML = `<svg viewBox="0 0 104 104"><use href="#${code}"/></svg>`
    this.root.append(el)
    return { code, el }
  }
  place(el, square) {
    const [x, y] = xy(square, this.flip)
    el.style.transform = `translate(${x * 100}%, ${y * 100}%)`
  }
  paint() {
    const targets = this.selected ? this.legal.filter(m => m.from === this.selected) : []
    for (const [square, { classList }] of Object.entries(this.squares)) {
      const move = targets.find(m => m.to === square)
      classList.toggle('last', this.last.includes(square))
      classList.toggle('selected', square === this.selected)
      classList.toggle('cursor', square === this.at)
      classList.toggle('to', !!move)
      classList.toggle('capture', !!move?.captured)
      for (const name of ['bad', 'hint', 'zone']) classList.toggle(name, !!this.classes[name]?.includes(square))
    }
  }

  can(square) {
    return this.legal.some(m => m.from === square)
  }
  select(square) {
    this.selected = square
    this.paint()
  }
  try(to) {
    const move = this.legal.find(m => m.from === this.selected && m.to === to)
    this.select(null)
    if (move) this.onMove(move)
    return !!move
  }
  under(e) {
    const box = this.root.getBoundingClientRect()
    const x = Math.floor(((e.clientX - box.left) / box.width) * 8)
    const y = Math.floor(((e.clientY - box.top) / box.height) * 8)
    return x < 0 || y < 0 || x > 7 || y > 7 ? null : squareAt(x, y, this.flip)
  }
  down(e) {
    if (e.button || !(this.legal.length || this.taps)) return
    const from = this.under(e)
    if (this.selected && this.legal.some(m => m.from === this.selected && m.to === from)) {
      e.preventDefault()
      this.try(from)
      return
    }
    if (!this.can(from)) {
      this.select(null)
      if (this.taps) {
        e.preventDefault()
        this.onTap(from)
      }
      return
    }
    const again = this.selected === from
    const { el } = this.pieces[from]
    const box = this.root.getBoundingClientRect()
    const half = box.width / 16
    const done = new AbortController()
    let dragged = false
    this.select(from)
    const move = ev => {
      if (!dragged && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 5) return
      dragged = true
      el.classList.add('dragged')
      el.style.transform = `translate(${ev.clientX - box.left - half}px, ${ev.clientY - box.top - half}px)`
    }
    const stop = ev => {
      done.abort()
      if (!dragged) {
        if (again) this.select(null)
        return
      }
      const to = ev.type === 'pointerup' ? this.under(ev) : null
      const ok = this.legal.some(m => m.from === from && m.to === to)
      this.place(el, ok ? to : from)
      el.getBoundingClientRect() // put it there at once, before the slide is back on
      el.classList.remove('dragged')
      if (ok) this.try(to)
      else this.paint()
    }
    addEventListener('pointermove', move, done)
    addEventListener('pointerup', stop, done)
    addEventListener('pointercancel', stop, done)
  }

  cursor(square) {
    this.at = square
    this.paint()
    if (!square) return
    const code = this.pieces[square]?.code
    this.live.textContent = code ? `${square} ${color(code[0])} ${PIECE[code[1]]}` : `${square} empty`
  }
  key(e) {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (step) {
      e.preventDefault()
      e.stopPropagation()
      if (!this.at) {
        this.cursor(this.flip ? 'e7' : 'e2')
        return
      }
      const [x, y] = xy(this.at, this.flip).map((v, i) => Math.min(7, Math.max(0, v + step[i])))
      this.cursor(squareAt(x, y, this.flip))
    } else if ((e.key === 'Enter' || e.key === ' ') && this.at) {
      e.preventDefault()
      if (this.selected && this.selected !== this.at && this.try(this.at)) return
      if (this.taps && !this.can(this.at)) {
        this.onTap(this.at)
        return
      }
      this.select(this.can(this.at) && this.selected !== this.at ? this.at : null)
    } else if (e.key === 'Escape') this.select(null)
  }
}
