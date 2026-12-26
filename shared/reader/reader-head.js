// Match the enhanced layout during parsing. Once modules have run, the
// reader owns this class on <body>. A failed module leaves the inline
// contents visible, just as they are without JavaScript.
document.documentElement.classList.add('has-outline')
document.addEventListener(
  'DOMContentLoaded',
  () => {
    document.documentElement.classList.remove('has-outline')
  },
  { once: true },
)
