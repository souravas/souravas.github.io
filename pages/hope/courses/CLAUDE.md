# /courses

- The online courses Sourav is taking, as cards in [index.html](index.html): Udemy, then two Coursera courses (How to Learn and Well-Being). Add a course or a platform there as another `<li>` like it; when they want sorting, give the list `section.course-group`s with an `h2` each, as /code and /systemdesign have.
- It is the Courses card on [/hope](../hub/CLAUDE.md). It shares [groups.css](../groups.css) with the /code and /systemdesign hubs, so a card for another site shows "Open ↗", and a lone or odd last card takes the whole row ([directory.css](../directory.css)).
- [main.js](main.js) only loads the shared Settings dialog, which keeps the appearance in `learn-settings` like every Hope page. It has no service worker: it only links to other sites.
