// The résumé the four portfolio designs show, in one place. The portfolio
// plugin in build/documents.js renders it into v1–v4 in dev and in the build,
// so a change made here reaches every design: edit it here, never in a
// page.
//
// Text is plain, with three marks: **bold**, *italic* (the headline's
// accent, the one place it is used) and [53%] for a measured outcome, which
// each design sets as a metric. A bullet says what was built, then what it
// changed. Write the build-stamp tokens (__YEARS__, __YEARS_WORD__ and
// the rest, see build/metadata.js) wherever the years are counted, never the
// number.

export const resume = {
  name: 'Sourav',
  // The name on the PDF résumé, which the structured data gives as an
  // alternate name, so a search for either finds the site.
  fullName: 'Sourav A S',
  title: 'Senior Software Engineer',
  // Whether the designs say Sourav is open to new roles: what each one
  // holds between its <!--portfolio:available--> markers ("Available for
  // new opportunities", v2's "Open to new work" stamp and the like).
  // false takes all of it off all four.
  available: true,
  location: 'India',
  workModes: 'Remote / Hybrid / On-site',
  email: 'hello.souravas@gmail.com',
  // As shown, as dialled, and as schema.org writes it.
  phone: { text: '+91 95264 44907', tel: '+919526444907', schema: '+91-9526-444-907' },
  github: { url: 'https://github.com/souravas', handle: 'souravas' },
  linkedin: { url: 'https://www.linkedin.com/in/souravas/', handle: 'souravas' },
  resumePdf: '/assets/resume.pdf',
  // Formspree endpoint the contact form posts to (the CSP allows it).
  form: 'https://formspree.io/f/xgoblndl',
  photo: { src: '/assets/profile.webp', width: 640, height: 640 },

  // The hero's headline, in the lines v1 breaks it into; the other designs
  // run the lines together.
  headline: ['Senior software engineer', 'building backends that', 'cut *manual work*.'],
  lead: "I'm **Sourav**. I build warehouse software at Tata 1mg: SKU tracking, stock audits and order assignment, in Ruby on Rails and Python.",
  about: [
    'Most of my work is **REST APIs**, **database performance** and **backend automation**, across both monoliths and microservices. I take it from design and query plans through queues and deploys to observability.',
    'I lean toward clean, maintainable code and outcomes I can measure: shorter turnaround times, less manual work, fewer tickets.',
  ],
  // The About section's key facts, after the current role, which comes
  // from the first job.
  facts: [
    ['stack', 'Python · Rails · AWS · K8s'],
    ['based', 'India · open to remote'],
  ],
  contactNote:
    'Got a role, a problem, or just curious about my work? Drop a line — I read everything that lands in my inbox.',

  // Newest first. A job without `end` is the current one.
  jobs: [
    {
      org: 'Tata 1mg',
      url: 'https://www.1mg.com/',
      logo: '/assets/1mg.webp',
      role: 'SDE III',
      mode: 'Hybrid',
      start: '2022-10',
      bullets: [
        'Designed and built a QR-code SKU tracking system for warehouse operations, cutting order turnaround time by [1.3 hours] and QC manpower by [53%], and saving [₹500,000] a month.',
        'Built real-time backend validation for the QR codes, removing manual intervention and cutting errors by [25%].',
        'Led the backend design of a tiered **SKU audit system** with configurable scope (SKU, category or bin). It auto-corrects minor deviations, escalates high-variance mismatches, and runs on full-warehouse, high-velocity and high-risk-category cadences.',
        'Developed automated order assignment over Server-Sent Events (SSE), cutting picker idle time by [40%].',
        'Built REST APIs in Ruby on Rails and Python (Sanic), and optimized database performance.',
      ],
    },
    {
      org: 'Tata Health',
      url: 'https://www.linkedin.com/company/tatahealth',
      logo: '/assets/tata_health.webp',
      role: 'Software Engineer',
      mode: 'Remote',
      start: '2021-12',
      end: '2022-09',
      bullets: [
        'Designed and built an idempotent database-migration tool for microservices, cutting DevOps tickets by [70%] and centralizing PostgreSQL and MySQL migrations.',
        'Built automated author tracking from Git commits, with email notifications for errors, improving deployment reliability.',
        'Developed a rule-based mental-health module for condition diagnosis and symptom-severity classification, raising user visits by [10%].',
        'Led backend development for the consumer and provider platforms, optimizing the microservices and improving API performance with better queries.',
      ],
    },
    {
      org: 'Pelatro',
      url: 'https://www.pelatro.com/',
      logo: '/assets/pelatro.webp',
      role: 'Software Engineer',
      mode: 'On-site',
      start: '2019-06',
      end: '2021-11',
      bullets: [
        'Developed an internal profile-configuration interface (Angular, Spring Boot, PostgreSQL) with TDD-built REST APIs that automate field creation, cutting manual configuration time by [80%].',
        'Built a configuration-driven ETL tool in Core Java that transforms data by flexible rules, cutting development time by [60%].',
        'Integrated Apache Kafka for real-time data processing, in a modular object-oriented design.',
      ],
    },
  ],

  // Four outcomes from the bullets above, which Systems Ledger (v2) sets
  // in a band of large figures.
  outcomes: [
    ['−53%', 'QC manpower'],
    ['−70%', 'DevOps tickets'],
    ['−80%', 'Manual config time'],
    ['−40%', 'Picker idle time'],
  ],

  // `label` is the small caption over a group; `short` is the heading
  // Systems Ledger uses where it differs from `title`.
  skills: [
    {
      label: 'programming · web',
      title: 'Languages & APIs',
      items: ['Python', 'Ruby on Rails', 'REST API', 'Java', 'Spring Boot', 'JavaScript', 'HTML & CSS'],
    },
    { label: 'cloud · infra', title: 'Cloud & Infra', items: ['AWS', 'Docker', 'Kubernetes', 'Kafka', 'Linux'] },
    { label: 'databases', title: 'Databases', items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Elasticsearch'] },
    {
      label: 'practice · approach',
      title: 'How I work',
      short: 'Practice',
      items: ['System Design', 'Microservices', 'TDD', 'Query Optimization', 'Backend Automation', 'Observability'],
    },
  ],
  // The topics the structured data lists under knowsAbout.
  knowsAbout: [
    'Python',
    'Ruby on Rails',
    'REST APIs',
    'Java',
    'Spring Boot',
    'JavaScript',
    'AWS',
    'Docker',
    'Kubernetes',
    'Apache Kafka',
    'Linux',
    'PostgreSQL',
    'MySQL',
    'MongoDB',
    'Elasticsearch',
    'Backend Development',
    'Microservices',
    'Database Performance Optimization',
  ],

  // `icon` names one of the logos in render.js.
  certifications: [
    {
      title: 'AWS Certified Solutions Architect — Associate',
      issuer: 'Amazon Web Services',
      date: 'Nov 2024 → Nov 2027',
      url: 'https://www.credly.com/badges/362b5b69-0043-4d71-a50d-0f904d90a381/linked_in_profile',
      icon: 'aws',
    },
    {
      title: 'Software Engineer',
      issuer: 'HackerRank',
      date: 'Jan 2025',
      url: 'https://www.hackerrank.com/certificates/b68104bff25e',
      icon: 'hackerrank',
    },
    {
      title: 'Problem Solving — Intermediate',
      issuer: 'HackerRank',
      date: 'Jan 2025',
      url: 'https://www.hackerrank.com/certificates/daa8afc85ee8',
      icon: 'hackerrank',
    },
    {
      title: 'Algorithmic Toolbox',
      issuer: 'Coursera',
      date: 'Feb 2025',
      url: 'https://www.coursera.org/account/accomplishments/verify/YI0FLK5Q1BNZ',
      icon: 'coursera',
    },
  ],

  // Newest first. `schemaName` is the name the structured data gives, where
  // it differs.
  education: [
    {
      name: 'NSS College of Engineering, Palakkad',
      url: 'https://www.nssce.ac.in/',
      logo: '/assets/nss.webp',
      degree: 'BTech · Computer Science',
      when: 'Aug 2015 — Mar 2019',
      college: true,
    },
    {
      name: 'Jawahar Navodaya Vidyalaya',
      schemaName: 'Jawahar Navodaya Vidyalaya (JNV)',
      url: 'https://www.navodaya.gov.in/',
      logo: '/assets/jnv.webp',
      degree: 'High School',
      when: '2008 — 2015',
    },
  ],

  // The page's title and descriptions, for the tab, search results and
  // link previews.
  meta: {
    title: 'Sourav — Senior Software Engineer · Backend Systems & APIs',
    description:
      'Senior Software Engineer (__YEARS__ years) shipping REST APIs, optimizing databases, and automating backends. Python · Rails · AWS · Kubernetes · PostgreSQL.',
    summary:
      'Senior Software Engineer with __YEARS__ years of experience in backend development: REST APIs, database performance, and backend automation across monoliths and microservices.',
    site: 'Portfolio of Sourav, a Senior Software Engineer specializing in backend development, REST APIs, and system optimization.',
    imageAlt: 'Sourav — Senior Software Engineer building backends that cut manual work.',
  },
}
