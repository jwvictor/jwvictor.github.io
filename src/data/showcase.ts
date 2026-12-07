// Everything the site showcases, in one file. Nothing is featured by design:
// pages list whatever is switched on here, in this order, and the layouts
// work with three items or twelve.
//
//   show   false hides the item everywhere (its page or URL, if any, still works)
//   order  lower comes first within its list

type Showcased = { show: boolean; order: number };

// ---------- Apps. Three equal cards. ----------
export type App = Showcased & {
  slug: string;
  name: string;
  url: string;
  domain: string;
  love: string; // the obsession, in a few words
  line: string; // what it is, one sentence
  status: string;
  icon: string;
  shot?: { src: string; alt: string; w: number; h: number };
  // Its own colours, used only where this app is the subject: a soft tint and a deep companion.
  tint: string;
  deep: string;
};

export const APPS: App[] = [
  {
    show: true, order: 1,
    slug: 'credo', name: 'Credo', url: 'https://credocatholic.app', domain: 'credocatholic.app',
    love: 'The Catholic faith',
    line: 'A daily devotional in the Catholic tradition: the prayers of the Church, in the language she prayed them in, with the Latin taught along the way.',
    status: 'iPhone & Android',
    icon: '/img/apps/credo-icon.webp',
    shot: { src: '/img/apps/credo-today.webp', alt: 'Credo’s Today screen: the day’s reading, scene, conversation and prayer', w: 540, h: 1173 },
    tint: '#f2e6cb', deep: '#6f4e12',
  },
  {
    show: true, order: 2,
    slug: 'parlez', name: 'Parlez', url: 'https://getparlez.com', domain: 'getparlez.com',
    love: 'The French language',
    line: 'For advanced French speakers who are done sounding foreign: it listens to you speak and coaches you toward a Parisian accent.',
    status: 'iPhone',
    icon: '/img/apps/parlez-icon.webp',
    shot: { src: '/img/apps/parlez-compare.webp', alt: 'Parlez comparing your recording of a French line with a native speaker’s', w: 540, h: 1174 },
    tint: '#f6dde5', deep: '#8e3252',
  },
  {
    show: true, order: 3,
    slug: 'cold', name: 'Cold XVI', url: 'https://cold16.com', domain: 'cold16.com',
    love: 'Rap',
    line: 'An app for rapping. Record a verse over a beat and it scores your flow, bar by bar. Long live hip hop.',
    status: 'Public beta, iPhone',
    icon: '/img/apps/cold-icon.webp',
    shot: { src: '/img/apps/cold-hook.webp', alt: 'A Cold XVI video frame breaking down a famous verse bar by bar', w: 640, h: 1138 },
    tint: '#dbe8f3', deep: '#1c5781',
  },
];

// ---------- Lab: experiences. ----------
// Each card shows a short loop of the thing in use, one sentence on what you do,
// and a way in: hosted here (a copy under public/lab/) or out to where it lives.
export type Credit = { text: string; href?: string };
export type Experiment = Showcased & {
  slug: string;
  name: string;
  field?: string; // what it's about, in a word or two
  what: string; // one sentence: what you do
  facts?: string[];
  way: { kind: 'here' | 'out'; href: string; label: string };
  media?: { poster: string; video?: string; alt: string };
  framing?: string; // what it is and isn't, shown on the card
  credits?: Credit[];
};

export const EXPERIMENTS: Experiment[] = [
  {
    show: true, order: 1,
    slug: 'symmetry', name: 'Symmetry', field: 'Abstract algebra',
    what: 'Turn and flip a square, then build groups, fill in their tables and put proofs in order, across seven short lessons.',
    facts: ['7 lessons', 'Phone or laptop'],
    way: { kind: 'out', href: 'https://symmetry-algebra-319165935572.us-central1.run.app/', label: 'Open the course' },
    media: { poster: '/img/lab/symmetry.webp', video: '/img/lab/symmetry.mp4', alt: 'Symmetry on a phone: a numbered square being rotated and flipped to match three targets' },
    credits: [
      { text: 'Definitions, theorems and some proofs are quoted from Thomas W. Judson, Abstract Algebra: Theory and Applications', href: 'http://abstract.ups.edu/aata/' },
      { text: 'Used under the GNU Free Documentation License', href: 'https://www.gnu.org/licenses/fdl-1.3.html' },
    ],
  },
  {
    show: true, order: 2,
    slug: 'night-read', name: 'Night Read', field: 'Radiology',
    what: 'Work the overnight shift: scroll four real chest CTs, measure what you find, sign each report, then see how four expert radiologists read the same scans.',
    facts: ['4 real chest CTs', 'Phone or laptop', 'About 15 MB of scans'],
    way: { kind: 'here', href: '/lab/night-read/', label: 'Start the shift' },
    media: { poster: '/img/lab/night-read.webp', video: '/img/lab/night-read.mp4', alt: 'Night Read on a phone: scrolling through a chest CT and measuring a nodule with calipers' },
    framing: 'An educational simulation, not medical training or advice. The scans and the experts’ readings are real. The patients’ ages, sexes, histories and case numbers, the hospital and the attending are invented.',
    credits: [
      { text: 'Scans and expert annotations: the LIDC-IDRI collection, The Cancer Imaging Archive', href: 'https://www.cancerimagingarchive.net/collection/lidc-idri/' },
      { text: 'CC BY 3.0', href: 'https://creativecommons.org/licenses/by/3.0/' },
      { text: 'Armato SG III et al., “The Lung Image Database Consortium (LIDC) and Image Database Resource Initiative (IDRI): a completed reference database of lung nodules on CT scans,” Medical Physics 38(2), 2011', href: 'https://doi.org/10.1118/1.3528204' },
    ],
  },
  {
    show: true, order: 3,
    slug: 'bracket-desk', name: 'Bracket Desk', field: 'Mechanical design',
    what: 'Size three metal brackets, then load each one on a test rig until it sags, cracks or passes.',
    facts: ['3 jobs', 'Phone or laptop'],
    way: { kind: 'here', href: '/lab/bracket-desk/', label: 'Take the desk' },
    media: { poster: '/img/lab/bracket-desk.webp', video: '/img/lab/bracket-desk.mp4', alt: 'Bracket Desk on a phone: a bracket sagging on the test rig, then passing' },
    framing: 'An educational approximation built on published textbook beam, stress, bolt and fatigue equations. Not an engineering tool. The company, the people and the prices are invented.',
  },
  {
    show: true, order: 4,
    slug: 'lil-trombone', name: 'Lil Trombone', field: 'Speech synthesis',
    what: 'Press play and a simulated human vocal tract raps an original verse over Robbero’s beat “Unknown Things”, its tongue, lips and soft palate moving on every syllable.',
    facts: ['26 seconds', 'Sound on', 'No recorded voice'],
    way: { kind: 'here', href: '/lab/lil-trombone/', label: 'Press play' },
    media: { poster: '/img/lab/lil-trombone.webp', video: '/img/lab/lil-trombone.mp4', alt: 'Lil Trombone: a pink cross-section of a vocal tract changing shape as the lyrics light up word by word' },
    framing: 'Every sound the voice makes is air pressure moving through 44 virtual tubes. No samples and no recorded voice.',
    credits: [
      { text: 'Vocal tract model and drawing: Pink Trombone by Neil Thapen, MIT licence', href: 'https://dood.al/pinktrombone/' },
      { text: 'Beat: “Unknown Things” by Robbero (ccMixter)', href: 'https://ccmixter.org/files/Robbero/53070' },
      { text: 'CC BY 3.0', href: 'https://creativecommons.org/licenses/by/3.0/' },
      { text: 'Verse and flow: Jason Victor' },
    ],
  },
];

// ---------- Takes: real posts from @jasonthevictor, quoted exactly ----------
export type Take = Showcased & { text: string; date: string };

export const TAKES: Take[] = [
  { show: true, order: 1, text: 'Monads are a psy op', date: '2025-05-10' },
  { show: true, order: 2, text: 'Vibe startup is the new lean startup', date: '2025-06-02' },
  { show: true, order: 3, text: 'you don’t need to learn to code anymore guys, in the future all the complicated AI tech is gonna be built by the sociology majors for some reason', date: '2025-05-09' },
  { show: true, order: 6, text: "few tech products disappoint me as much as Alexa. it's invasive, has a huge error rate, and is totally deficient by the standard of modern AI ... it's basically a kitchen timer that interrupts my music. pointless", date: '2026-09-08' },
  { show: true, order: 7, text: 'smart contracts are the coolest technology ever created that hasn’t found widespread traction', date: '2025-05-05' },
];

// ---------- Posts: listed unless switched off here (by slug). URLs always work. ----------
export const POSTS: Record<string, Partial<Showcased>> = {
  // '<slug>': { show: false },
};

/** The items switched on, in order. */
export const shown = <T extends Showcased>(list: T[]) => list.filter((x) => x.show).sort((a, b) => a.order - b.order);
