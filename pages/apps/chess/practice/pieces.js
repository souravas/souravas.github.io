/* Chess pieces drawn for this app in a flat, outlined style. Each one is a 104 x 104 symbol: #wp, #bn, ...
   #wp-s and so on are for boards the size of a thumbnail: no shading, a heavier line, and much quicker to draw. */
export const PIECES = (() => {
  const BASE = 'M22 93V86Q22 77 31 76Q52 73.500 73 76Q82 77 82 86V93Z'
  const ball = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`
  // parts: outlines drawn back to front. shade: the darker side, clipped to the part it sits in.
  const SHAPES = {
    p: [
      {
        d: 'M43 58C43 69 40 73.500 33 78C27 82 25 86 25 93H79C79 86 77 82 71 78C64 73.500 61 69 61 58Z',
        shade: 'M43 58H62V62C50 62 46 62 43 63ZM58 58C59 72 68 78 69 93H80V80L62 70V58Z',
      },
      { d: 'M42 46H62L68.500 53Q70 58.500 65 59H39Q34 58.500 35.500 53Z', shade: 'M40 46H64V50Q52 54 40 50Z' },
      { d: ball(52, 36.5, 14), shade: 'M60 20C64 32 62 44 50 51L70 52V20Z' },
    ],
    r: [
      { d: 'M34 40H70L74 76H30Z', shade: 'M33 40H71L75 77H67C67 62 64 52 57 47H33Z' },
      { d: BASE },
      {
        d: 'M26 19Q30 17 35.500 17L37.500 26.500H45.500L46 16.500Q52 15.800 58 16.500L58.500 26.500H66.500L68.500 17Q74 17 78 19L76 36Q75 41.500 69 41.500H35Q29 41.500 28 36Z',
        shade: 'M73 16L70 42H80V16Z',
      },
    ],
    n: [
      {
        d: 'M32 76C34 66 45 62 50 53C52 49.500 52 47 50.500 44.500C47.500 50.500 42.500 53 37 53.500C32.500 54 33 59.500 29 61C23 61.500 15.500 58 15 53C14.700 49 19 45.500 22 40C25 34.500 26 29 30 25C33.500 21.500 36.500 19.500 37.300 15.500C38 12 39 10 40.700 10C42.500 10 46 15 50 18.300C70 18.500 82 33 82 51C82 60 79 68 77 76Z',
        shade: 'M64 18C76 36 74 60 58 77H84V18ZM54 38C54 46 50 50 46 52L52 54L50.500 44.500Z',
        eye: 'M36 33.500C36 30.500 39 28.500 42 29C44.500 29.500 44.500 33 42 34C40 34.800 37.500 34.500 36 33.500Z',
      },
      { d: BASE },
    ],
    b: [
      {
        d: 'M45.500 22A9 9 0 1 1 59.500 20C52 28 47.500 39 47 53.500H56.500C56.800 42 58.500 32 62 25C71.500 33 77.500 44 77.500 55C77.500 64 73.500 71 67 76H37C30.500 71 26.500 64 26.500 55C26.500 40 34 30 45.500 22Z',
        shade: 'M70 30C74 50 68 68 52 77H80V30ZM57 9C60 15 56 21 50 26C45 35 43.500 46 44 54H48V40L62 20V8Z',
      },
      { d: BASE },
    ],
    q: [
      {
        d: 'M21 40L37 51.500L40 24L52 47.500L64 24L67 51.500L83 40L71.500 76H32.500Z',
        shade: 'M80 42C74 58 64 70 50 77H74L86 40Z',
      },
      { d: ball(20, 35, 8.7), shade: 'M25 26C26 33 23 40 16 43H30V26Z' },
      { d: ball(84, 35, 8.7), shade: 'M89 26C90 33 87 40 80 43H94V26Z' },
      { d: ball(40.5, 19, 8.7), shade: 'M45.500 10C46.500 17 43.500 24 36.500 27H50V10Z' },
      { d: ball(63.5, 19, 8.7), shade: 'M68.500 10C69.500 17 66.500 24 59.500 27H73V10Z' },
      { d: BASE },
    ],
    k: [
      {
        d: 'M46 8H58V14.500H65V26H58.500L59.500 33.500C66 29.500 74 27.500 80 30C88 33.500 91.500 41 91.500 49C91.500 58.500 84 66 73 76H31C20 66 12.500 58.500 12.500 49C12.500 41 16 33.500 24 30C30 27.500 38 29.500 44.500 33.500L45.500 26H39V14.500H46ZM44.500 47.500C40 43 34 42.500 31 45C28 48 29 52 32 55L40 63H44.500ZM59.500 47.500V63H64L72 55C75 52 76 48 73 45C70 42.500 64 43 59.500 47.500Z',
        shade: 'M86 30C88 50 76 66 56 77H94V30Z',
      },
      { d: BASE },
    ],
  }
  const LOOK = {
    w: { body: '#f9f9f9', shade: '#d2d0ce', light: '#ffffff', line: '#3e3c39' },
    b: { body: '#5b5958', shade: '#474544', light: '#8b8987', line: '#252422' },
  }
  let out = '',
    clips = '',
    id = 0
  for (const [side, c] of Object.entries(LOOK))
    for (const [name, parts] of Object.entries(SHAPES)) {
      out += `<symbol id="${side}${name}" viewBox="0 0 104 104">`
      for (const { d, shade, eye } of parts) {
        const clip = `pc${++id}`
        // light edge first, then the body nudged down and right, then the shaded side, then the outline
        clips += `<clipPath id="${clip}"><path clip-rule="evenodd" d="${d}"/></clipPath>`
        out += `<g clip-path="url(#${clip})"><path fill="${c.light}" d="M0 0h104v104H0z"/><path fill="${c.body}" fill-rule="evenodd" stroke="${c.body}" d="${d}" transform="translate(2.400 2.600)"/>${shade ? `<path fill="${c.shade}" d="${shade}"/>` : ''}</g>
        ${eye ? `<path fill="${c.line}" d="${eye}"/>` : ''}<path fill="none" stroke="${c.line}" stroke-width="2.4" stroke-linejoin="round" d="${d}"/>`
      }
      out += `</symbol><symbol id="${side}${name}-s" viewBox="0 0 104 104"><g fill="${c.body}" fill-rule="evenodd" stroke="${c.line}" stroke-width="6.5" stroke-linejoin="round">${parts.map(({ d }) => `<path d="${d}"/>`).join('')}</g></symbol>`
    }
  return `<defs>${clips}</defs>${out}`
})()
