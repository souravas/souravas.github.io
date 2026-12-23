// A missing personal link should lead back to its collection. Never launch
// an opener automatically, even when the missing URL starts with its name.
const parents = {
  books: ['/books/', 'Browse books'],
  systemdesign: ['/systemdesign/', 'System design courses'],
  code: ['/code/', 'Code'],
  courses: ['/courses/', 'Courses'],
  hope: ['/hope/', 'Study hub'],
  learn: ['/hope/', 'Study hub'],
  kannada: ['/kannada/', 'Kannada'],
  quotes: ['/quotes/', 'Quotes'],
}
const section = location.pathname.split('/')[1]
const personal = ['fit', 'pomodoro', 'chess', 'cloud', 'invest', 'ipo', 'downloads', 'start']
const parent = Object.hasOwn(parents, section) ? parents[section] : personal.includes(section) && ['/start/', 'Start']
if (parent) {
  const link = document.createElement('a')
  link.href = parent[0]
  link.textContent = parent[1]
  document.querySelector('nav').prepend(link)
}
