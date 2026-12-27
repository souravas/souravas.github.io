// Text as a search compares it: without case, accents, apostrophes or
// punctuation, so "dont" finds "Don’t".
export const normalize = text =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\p{M}'’]/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()

// The same for a search that marks its matches in the text: every character
// stays one character, so a place in one is the same place in the other.
// Punctuation stays as well, because code is searched by it, but _ and - count
// as spaces, so "two sum" finds two_sum.
export const fold = text =>
  text
    .replace(/[\u00C0-\u024F]/g, letter => letter.normalize('NFD')[0])
    .toLowerCase()
    .replace(/[_-]/g, ' ')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
