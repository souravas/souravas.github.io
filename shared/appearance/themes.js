// The personal pages' themes. Most are editor themes in their published
// colours, with a few in-between greys filled in. The rest were made here.
//
// A theme is its name and three lists. Grounds: the page, the darker ground
// of code and outlines, the track and quiet borders, the stronger borders,
// the hover border, then the text, body and quiet inks. Hues: red, orange,
// yellow, green, cyan, blue, purple and pink. Roles: the hues of the accent
// (Pomodoro's Focus), its Break and the second heading, with anything the
// theme sets apart. Code takes a hue by name, or a colour of its own.
// appearance.js lifts a colour too faint to read, so these stay as published.

const HUES = ['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'purple', 'pink']
const CODE = {
  keyword: 'purple',
  string: 'green',
  function: 'blue',
  number: 'orange',
  type: 'yellow',
  param: 'red',
  operator: 'cyan',
  comment: 'muted',
}

const title = word => word[0].toUpperCase() + word.slice(1)

function theme(name, grounds, hues, [focus, rest, second], { scheme = 'dark', code, accents, more = [] } = {}) {
  const [bg, deep, line, rule, edge, text, body, muted] = grounds.split(' ')
  const hue = Object.fromEntries(hues.split(' ').map((color, i) => [HUES[i], color]))
  const inks = { ...hue, text, body, muted }
  const pick = value => inks[value] ?? value
  // Two hues can share a colour, which makes one swatch.
  const named = Object.entries(hue).filter(([, color], i, all) => all.findIndex(([, c]) => c === color) === i)
  return {
    name,
    scheme,
    bg,
    deep,
    line,
    rule,
    edge,
    text,
    body,
    muted,
    focus: pick(focus),
    break: pick(rest),
    second: pick(second),
    hue,
    code: Object.fromEntries(Object.entries({ ...CODE, ...code }).map(([role, value]) => [role, pick(value)])),
    colors: [...(accents ?? named.map(([word, color]) => [title(word), color])), ...more],
  }
}

// Families share their hues, and most of their inks, across grounds.
const MOCHA = '#f38ba8 #fab387 #f9e2af #a6e3a1 #94e2d5 #89b4fa #cba6f7 #f5c2e7'
const MOCHA_ROLES = {
  code: { param: '#eba0ac', operator: '#89dceb' },
  more: [
    ['Lavender', '#b4befe'],
    ['Sapphire', '#74c7ec'],
  ],
}
const TOKYO = '#f7768e #ff9e64 #e0af68 #9ece6a #7dcfff #7aa2f7 #bb9af7 #ff9cc2'
const tokyoCode = comment => ({ code: { type: '#2ac3de', param: 'yellow', operator: '#89ddff', comment } })
const EVERFOREST = '#e67e80 #e69875 #dbbc7f #a7c080 #83c092 #7fbbb3 #d699b6 #d699b6'
const EVERFOREST_ROLES = {
  code: {
    keyword: 'red',
    string: 'cyan',
    function: 'green',
    number: 'purple',
    param: 'text',
    operator: 'orange',
    comment: '#859289',
  },
}
const GRUVBOX = '#fb4934 #fe8019 #fabd2f #b8bb26 #8ec07c #83a598 #d3869b #d3869b'
const GRUVBOX_ROLES = {
  code: { keyword: 'red', function: 'cyan', number: 'purple', param: 'blue', operator: 'text', comment: '#928374' },
}
const rosepine = (pine, rose) => ({
  code: {
    keyword: pine,
    string: 'yellow',
    function: rose,
    number: 'yellow',
    type: 'cyan',
    param: 'purple',
    operator: 'muted',
    comment: '#6e6a86',
  },
})

export const DEFAULT_THEME = 'tokyonight'

export const THEMES = {
  catppuccin: theme(
    'Catppuccin Mocha',
    '#1e1e2e #181825 #313244 #45475a #585b70 #cdd6f4 #bac2de #9399b2',
    MOCHA,
    ['purple', 'green', 'blue'],
    MOCHA_ROLES,
  ),
  macchiato: theme(
    'Catppuccin Macchiato',
    '#24273a #1e2030 #363a4f #494d64 #5b6078 #cad3f5 #b8c0e0 #939ab7',
    '#ed8796 #f5a97f #eed49f #a6da95 #8bd5ca #8aadf4 #c6a0f6 #f5bde6',
    ['purple', 'green', 'blue'],
    { code: { param: '#ee99a0', operator: '#91d7e3' } },
  ),
  frappe: theme(
    'Catppuccin Frappé',
    '#303446 #292c3c #414559 #51576d #626880 #c6d0f5 #b5bfe2 #949cbb',
    '#e78284 #ef9f76 #e5c890 #a6d189 #81c8be #8caaee #ca9ee6 #f4b8e4',
    ['purple', 'green', 'blue'],
    { code: { param: '#ea999c', operator: '#99d1db' } },
  ),
  mochadeep: theme(
    'Mocha Deep',
    '#11111b #0b0b13 #242536 #363749 #50526a #cdd6f4 #bac2de #9399b2',
    MOCHA,
    ['purple', 'green', 'blue'],
    MOCHA_ROLES,
  ),

  tokyonight: theme(
    'Tokyo Night',
    '#1a1b26 #16161e #292e42 #3b4261 #545c7e #c0caf5 #a9b1d6 #737aa2',
    TOKYO,
    ['blue', 'green', 'purple'],
    tokyoCode('#565f89'),
  ),
  tokyostorm: theme(
    'Tokyo Night Storm',
    '#24283b #1f2335 #323850 #3b4261 #545c7e #c0caf5 #a9b1d6 #737aa2',
    TOKYO,
    ['blue', 'green', 'purple'],
    tokyoCode('#5f6996'),
  ),
  tokyomoon: theme(
    'Tokyo Night Moon',
    '#222436 #1e2030 #2f334d #3b4261 #545c7e #c8d3f5 #b0bbdf #828bb8',
    '#ff757f #ff966c #ffc777 #c3e88d #86e1fc #82aaff #c099ff #fca7ea',
    ['blue', 'green', 'purple'],
    { code: { type: '#65bcff', param: 'yellow', operator: '#89ddff', comment: '#636da6' } },
  ),
  tokyodeep: theme(
    'Tokyo Night Deep',
    '#0c0e14 #08090d #1f2335 #303650 #4a5273 #c0caf5 #a9b1d6 #737aa2',
    TOKYO,
    ['blue', 'green', 'purple'],
    tokyoCode('#565f89'),
  ),

  rosepine: theme(
    'Rosé Pine',
    '#191724 #14121d #26233a #403d52 #524f67 #e0def4 #c0bdd8 #908caa',
    '#eb6f92 #ebbcba #f6c177 #9ccfd8 #9ccfd8 #31748f #c4a7e7 #eb6f92',
    ['purple', 'green', 'green'],
    rosepine('#31748f', '#ebbcba'),
  ),
  rosepinemoon: theme(
    'Rosé Pine Moon',
    '#232136 #1d1b2d #393552 #44415a #56526e #e0def4 #c0bdd8 #908caa',
    '#eb6f92 #ea9a97 #f6c177 #9ccfd8 #9ccfd8 #3e8fb0 #c4a7e7 #eb6f92',
    ['purple', 'green', 'green'],
    rosepine('#3e8fb0', '#ea9a97'),
  ),

  kanagawa: theme(
    'Kanagawa Wave',
    '#1f1f28 #16161d #2a2a37 #363646 #54546d #dcd7ba #c8c093 #938aa9',
    '#e46876 #ffa066 #e6c384 #98bb6c #7aa89f #7e9cd8 #957fb8 #d27e99',
    ['blue', 'green', 'purple'],
    { code: { number: 'pink', type: 'cyan', param: '#b8b4d0', operator: '#c0a36e', comment: '#727169' } },
  ),
  kanagawadragon: theme(
    'Kanagawa Dragon',
    '#181616 #12120f #282727 #393836 #625e5a #c5c9c5 #b3b5ae #9e9b93',
    '#c4746e #b6927b #c4b28a #8a9a7b #8ea4a2 #8ba4b0 #8992a7 #a292a3',
    ['yellow', 'green', 'blue'],
    { code: { number: 'pink', type: 'cyan', param: '#a6a69c', operator: 'red', comment: '#737c73' } },
  ),

  everforesthard: theme(
    'Everforest Hard',
    '#272e33 #1e2326 #374145 #414b50 #4f5b58 #d3c6aa #c3bda7 #9da9a0',
    EVERFOREST,
    ['green', 'cyan', 'cyan'],
    EVERFOREST_ROLES,
  ),
  everforest: theme(
    'Everforest Medium',
    '#2d353b #232a2e #3d484d #475258 #56635f #d3c6aa #c3bda7 #9da9a0',
    EVERFOREST,
    ['green', 'cyan', 'cyan'],
    EVERFOREST_ROLES,
  ),
  everforestsoft: theme(
    'Everforest Soft',
    '#333c43 #293136 #434f55 #4d5960 #5d6b66 #d3c6aa #c3bda7 #9da9a0',
    EVERFOREST,
    ['green', 'cyan', 'cyan'],
    EVERFOREST_ROLES,
  ),

  gruvboxhard: theme(
    'Gruvbox Hard',
    '#1d2021 #161819 #32302f #504945 #665c54 #ebdbb2 #d5c4a1 #a89984',
    GRUVBOX,
    ['yellow', 'cyan', 'cyan'],
    GRUVBOX_ROLES,
  ),
  gruvbox: theme(
    'Gruvbox Medium',
    '#282828 #1d2021 #3c3836 #504945 #665c54 #ebdbb2 #d5c4a1 #a89984',
    GRUVBOX,
    ['yellow', 'cyan', 'cyan'],
    GRUVBOX_ROLES,
  ),
  gruvboxsoft: theme(
    'Gruvbox Soft',
    '#32302f #282828 #45403d #504945 #665c54 #ebdbb2 #d5c4a1 #a89984',
    GRUVBOX,
    ['yellow', 'cyan', 'cyan'],
    GRUVBOX_ROLES,
  ),

  onedark: theme(
    'One Dark Pro',
    '#282c34 #21252b #353b45 #434a56 #5c6370 #d7dae0 #abb2bf #8b929e',
    '#e06c75 #d19a66 #e5c07b #98c379 #56b6c2 #61afef #c678dd #e06c75',
    ['blue', 'green', 'purple'],
    { code: { comment: '#7f848e' } },
  ),
  dracula: theme(
    'Dracula',
    '#282a36 #21222c #363949 #44475a #565a73 #f8f8f2 #c6c8d6 #8e96c4',
    '#ff5555 #ffb86c #f1fa8c #50fa7b #8be9fd #8be9fd #bd93f9 #ff79c6',
    ['purple', 'green', 'pink'],
    {
      code: {
        keyword: 'pink',
        string: 'yellow',
        function: 'green',
        number: 'purple',
        type: 'cyan',
        param: 'orange',
        operator: 'pink',
        comment: '#6272a4',
      },
      more: [['Foreground', '#f8f8f2']],
    },
  ),
  nord: theme(
    'Nord',
    '#2e3440 #272c36 #3b4252 #434c5e #4c566a #eceff4 #d8dee9 #9da8bd',
    '#bf616a #d08770 #ebcb8b #a3be8c #8fbcbb #81a1c1 #b48ead #b48ead',
    ['#88c0d0', 'green', 'blue'],
    {
      code: {
        keyword: 'blue',
        function: '#88c0d0',
        number: 'purple',
        type: 'cyan',
        param: 'body',
        operator: 'blue',
        comment: '#616e88',
      },
      more: [['Ice', '#88c0d0']],
    },
  ),
  nightowl: theme(
    'Night Owl',
    '#011627 #010e1a #0e2a3f #1d3b53 #37597a #d6deeb #b4c3d6 #89a4bb',
    '#ef5350 #f78c6c #ecc48d #c5e478 #7fdbca #82aaff #c792ea #ff8fb1',
    ['blue', 'green', 'purple'],
    { code: { string: 'yellow', type: '#ffcb8b', param: '#d7dbe0', comment: '#637777' } },
  ),
  palenight: theme(
    'Palenight',
    '#292d3e #22263a #363b52 #444a66 #5f678a #dfe3ee #bfc7d5 #939bc0',
    '#ff5370 #f78c6c #ffcb6b #c3e88d #89ddff #82aaff #c792ea #ff8fb8',
    ['purple', 'green', 'blue'],
    { code: { param: '#7986e7', comment: '#697098' } },
  ),
  nightfox: theme(
    'Nightfox',
    '#192330 #131a24 #29394f #39506d #51688a #dfdfe0 #c3c7cc #8b9bb0',
    '#c94f6d #f4a261 #dbc074 #81b29a #63cdcf #719cd6 #9d79d6 #d67ad2',
    ['blue', 'green', 'cyan'],
    { code: { param: 'cyan', operator: '#aeafb0', comment: '#738091' } },
  ),
  terafox: theme(
    'Terafox',
    '#152528 #0f1c1e #22393d #2d4f56 #4a6d74 #e6eaea #cbd9d8 #8fa9ab',
    '#e85c51 #ff8349 #fda47f #7aa4a1 #a1cdd8 #5a93aa #ad5c7c #cb7985',
    ['cyan', 'green', 'yellow'],
    { code: { function: '#73a3b7', param: 'cyan', operator: 'body', comment: '#6d7f8b' } },
  ),
  ayumirage: theme(
    'Ayu Mirage',
    '#242936 #1f2430 #323846 #434a5c #5f687c #dedbd2 #c3c0b8 #8f9bad',
    '#f28779 #ffa659 #ffcd66 #d5ff80 #95e6cb #73d0ff #dfbfff #f28779',
    ['yellow', 'green', 'blue'],
    {
      code: {
        keyword: 'orange',
        function: 'yellow',
        number: 'purple',
        type: 'blue',
        param: 'purple',
        operator: '#f29e74',
        comment: '#6e7c8f',
      },
    },
  ),
  ayudark: theme(
    'Ayu Dark',
    '#10141c #0d1017 #1e232e #303745 #4d5666 #dad7ce #bfbdb6 #8b93a1',
    '#f07178 #ff8f40 #ffb454 #aad94c #95e6cb #59c2ff #d2a6ff #f07178',
    ['yellow', 'green', 'blue'],
    {
      code: {
        keyword: 'orange',
        function: 'yellow',
        number: 'purple',
        type: 'blue',
        param: 'purple',
        operator: '#f29668',
        comment: '#5a6673',
      },
    },
  ),
  githubdimmed: theme(
    'GitHub Dimmed',
    '#22272e #1c2128 #373e47 #444c56 #636e7b #cdd9e5 #adbac7 #8b98a5',
    '#f47067 #f69d50 #daaa3f #8ddb8c #76e3ea #6cb6ff #dcbdfb #fc8dc7',
    ['blue', 'green', 'green'],
    {
      code: {
        keyword: 'red',
        string: '#96d0ff',
        function: 'purple',
        number: 'blue',
        type: 'orange',
        param: 'body',
        operator: 'blue',
        comment: '#768390',
      },
    },
  ),
  poimandres: theme(
    'Poimandres',
    '#1b1e28 #171922 #2a2e3d #3b4054 #506477 #e4f0fb #a6accd #868cad',
    '#d0679d #fffac2 #fffac2 #5de4c7 #89ddff #add7ff #91b4d5 #fcc5e9',
    ['green', 'blue', 'blue'],
    { code: { number: 'green', type: 'text', param: 'text', operator: 'purple', comment: '#767c9d' } },
  ),
  flexoki: theme(
    'Flexoki',
    '#100f0f #0a0909 #282726 #403e3c #575653 #e6e4d9 #cecdc3 #9f9d96',
    '#d14d41 #da702c #d0a215 #879a39 #3aa99f #4385be #8b7ec8 #ce5d97',
    ['cyan', 'green', 'yellow'],
    {
      code: {
        keyword: 'green',
        string: 'cyan',
        function: 'orange',
        number: 'purple',
        param: 'blue',
        operator: '#878580',
        comment: '#878580',
      },
    },
  ),
  vesper: theme(
    'Vesper',
    '#101010 #0a0a0a #232323 #343434 #505050 #ffffff #c4c4c4 #a0a0a0',
    '#ff8080 #ffc799 #ffc799 #99ffe4 #99ffe4 #a0a0a0 #c4c4c4 #ff8080',
    ['orange', 'green', 'green'],
    {
      code: { keyword: 'muted', function: 'orange', param: 'text', operator: 'muted', comment: '#8b8b8b' },
      accents: [
        ['Peach', '#ffc799'],
        ['Mint', '#99ffe4'],
        ['Red', '#ff8080'],
        ['White', '#ffffff'],
      ],
    },
  ),

  lamplight: theme(
    'Lamplight',
    '#16120e #110e0a #2a231b #40362a #6b5b48 #ead9bf #cbb99f #998871',
    '#d9776a #dd8f5b #e3c27a #a9b37a #8fb3a1 #9db0bd #c09bb0 #d99a8c',
    ['#e8b168', 'green', 'green'],
    { code: { keyword: '#e8b168', param: 'pink', operator: 'muted' }, more: [['Amber', '#e8b168']] },
  ),
  ember: theme(
    'Ember',
    '#1a1213 #140d0e #2e2122 #473435 #735556 #ecd5c9 #cfb3a9 #a08279',
    '#e8746b #e89a5f #dfb872 #b0ab78 #9fb0a2 #a9a7b8 #c899ad #e59a97',
    ['#f08a6c', 'green', 'yellow'],
    { code: { keyword: '#f08a6c', param: 'pink', operator: 'muted' }, more: [['Coral', '#f08a6c']] },
  ),
  moss: theme(
    'Moss',
    '#121611 #0d110c #232a21 #374033 #5c6a56 #dfe3cf #bcc4ac #8b9580',
    '#d98374 #d9a066 #d8c07a #a9c47f #86bfa0 #8fb3bd #b8a3c4 #d19ba8',
    ['green', 'cyan', 'orange'],
    { code: { keyword: 'green', string: 'cyan', param: 'pink', operator: 'muted' } },
  ),
  deepsea: theme(
    'Deep Sea',
    '#0c171c #081115 #18282f #294049 #4c6b77 #d7e6e6 #aec3c6 #7c969c',
    '#e28279 #e3a36f #ddc27e #8fc79a #6fc3c1 #7fb4dd #b3a5dc #d99bb8',
    ['cyan', 'green', 'blue'],
    { code: { keyword: 'cyan', param: 'pink', operator: 'muted' } },
  ),
  graphite: theme(
    'Graphite',
    '#131418 #0e0f12 #27282f #393b45 #626575 #f6f6fa #c0c1cb #9799a8',
    '#ff8f9c #ffb795 #ecd08a #8cdaba #8fd6e0 #91caff #bcb4ff #ff9ab4',
    ['purple', 'green', 'blue'],
  ),
  black: theme(
    'Black',
    '#000000 #0a0a0a #1c1c1c #2a2a2a #3a3a3a #f5f5f5 #a3a3a3 #767676',
    '#ff7d66 #f7a072 #f4c06a #a9c9a4 #6fd3c8 #82b4ff #b8b1ff #f59ac0',
    ['purple', 'green', 'blue'],
    { more: [['White', '#e5e5e5']] },
  ),
  aubergine: theme(
    'Aubergine',
    '#251c29 #1d1520 #382b3e #514057 #6c5472 #f4e9f1 #d7c2d2 #ad95aa',
    '#f08a94 #ffb489 #e9d18f #abd6ca #9fd0dc #a9bdf0 #d5b2f0 #f5a5b9',
    ['orange', 'green', 'purple'],
  ),
  midnight: theme(
    'Midnight',
    '#0b1120 #070c17 #202c42 #374663 #687fa8 #edf4ff #c1cee3 #92a3c0',
    '#ffa6a0 #ffbd8a #f2d58a #8be0a4 #67e8c9 #93c5fd #c4b5fd #ffa6c4',
    ['blue', 'cyan', 'purple'],
  ),
  espresso: theme(
    'Espresso',
    '#1c1714 #15110e #362b24 #534138 #91786a #fff3e1 #dfcbb9 #b09b8b',
    '#e89a8c #e7b98a #e6cf8f #b9cf96 #a5cabb #a9bfd0 #cdb0cf #eeaaaa',
    ['orange', 'green', 'green'],
    { more: [['Cream', '#fff3e1']] },
  ),
  // Greys, but for a trace of red and green where they mean wrong and right.
  ink: theme(
    'Ink',
    '#101010 #0a0a0a #262626 #424242 #777777 #fafafa #cecece #a0a0a0',
    '#e0a8a8 #d0d0d0 #dcdcdc #a8cfae #b4b4b4 #c4c4c4 #e8e8e8 #cccccc',
    ['purple', '#bcbcbc', '#bcbcbc'],
    {
      code: { string: '#bcbcbc', type: 'text', param: 'body', operator: 'muted' },
      accents: [
        ['Silver', '#e8e8e8'],
        ['Grey', '#bcbcbc'],
        ['White', '#ffffff'],
      ],
    },
  ),

  paper: theme(
    'Paper',
    '#faf6eb #f2ecdd #e7dfcf #d0c5af #ad9e86 #322c25 #564c40 #6c6154',
    '#9c3427 #884322 #785715 #4c612e #2f6663 #375779 #6a4a7c #8e3a58',
    ['orange', 'green', 'blue'],
    { scheme: 'light', more: [['Ink', '#433a34']] },
  ),
  glacier: theme(
    'Glacier',
    '#eff6fb #e4eef5 #dae6ee #becfdd #90a9bb #182d42 #3c5266 #536679',
    '#9b3340 #8a4a1d #6f5a10 #2c6a45 #19635d #245699 #534889 #8e3752',
    ['blue', 'cyan', 'purple'],
    { scheme: 'light', more: [['Slate', '#425467']] },
  ),
  blossom: theme(
    'Blossom',
    '#fcf1f4 #f6e6eb #eedde3 #d9c2cc #b297a3 #362533 #584354 #715b6a',
    '#9b3340 #89462e #775417 #376053 #2b6470 #3f5793 #63468b #93385d',
    ['pink', 'purple', 'purple'],
    { scheme: 'light', more: [['Mulberry', '#664056']] },
  ),
  sage: theme(
    'Sage',
    '#f1f5ef #e5ede3 #d4e1d3 #b7c9b8 #73917a #192e22 #394f42 #536956',
    '#94362f #804224 #6c5a15 #356448 #2a6560 #395071 #5d4a80 #843852',
    ['green', 'orange', 'blue'],
    { scheme: 'light' },
  ),
}

// The picker's headings, in order. Every theme is under one.
export const FAMILIES = {
  Catppuccin: ['catppuccin', 'macchiato', 'frappe', 'mochadeep'],
  'Tokyo Night': ['tokyonight', 'tokyostorm', 'tokyomoon', 'tokyodeep'],
  'Rosé Pine and Kanagawa': ['rosepine', 'rosepinemoon', 'kanagawa', 'kanagawadragon'],
  Everforest: ['everforesthard', 'everforest', 'everforestsoft'],
  Gruvbox: ['gruvboxhard', 'gruvbox', 'gruvboxsoft'],
  'More editor themes': [
    'onedark',
    'dracula',
    'nord',
    'nightowl',
    'palenight',
    'nightfox',
    'terafox',
    'ayumirage',
    'ayudark',
    'githubdimmed',
    'poimandres',
    'flexoki',
    'vesper',
  ],
  'Made for this site': [
    'lamplight',
    'ember',
    'moss',
    'deepsea',
    'graphite',
    'black',
    'aubergine',
    'midnight',
    'espresso',
    'ink',
  ],
  Light: ['paper', 'glacier', 'blossom', 'sage'],
}

// Themes dropped for a near twin. A choice saved under one of them opens
// in the twin's own colours.
export const MERGED = { porcelain: 'glacier', sandstone: 'paper' }
