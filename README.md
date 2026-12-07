# jwvictor.github.io

Jason Victor's personal site, live at https://jwvictor.github.io/. Static [Astro](https://astro.build), no client framework, no trackers, no CI: it is built on your own machine and published with one command.

## Setup (once per machine)

Needs Node 22.12 or newer and Google Chrome (the pre-release check drives it).

```sh
git clone https://github.com/jwvictor/jwvictor.github.io.git
cd jwvictor.github.io
npm install
```

## Day to day

```sh
npm run dev          # live-reloading local site at http://localhost:4321
npm run build        # the static site, into dist/
npm run preview      # serve dist/ locally, as it will be published
npm run check [url]  # the launch check (links, old URLs, share tags, accessibility); default http://localhost:4329
npm run deploy       # build, check, publish. See "Publishing" below
```

## What to edit for common changes

| To change | Edit |
|---|---|
| Name, email, X / GitHub / LinkedIn links, the track record | `src/data/site.ts` |
| The three apps (name, line, link, icon, screenshot, colours) | `APPS` in `src/data/showcase.ts`; images in `public/img/apps/` |
| Lab experiences | `EXPERIMENTS` in `src/data/showcase.ts` (see below) |
| The tweets on Read ("Takes") | `TAKES` in `src/data/showcase.ts`. Quote them exactly as posted, with their date |
| Essays | Markdown files in `src/content/writing/`, named `YYYY-MM-DD-slug.md`, with `title` and `date` in the front matter. The URL becomes `/writing/YYYY/MM/DD/slug.html` and the post joins the feed |
| Hide an essay from the list (its URL keeps working) | `POSTS` in `src/data/showcase.ts`: `'<slug>': { show: false }` |
| Home page copy | `src/pages/index.astro`; the four "doors" come from `src/lib/doors.ts` |
| Story chapters, the 50-word bio, the facts list | `src/pages/story/index.astro` |
| The photo | `public/img/jason.webp` (Story, 920 px square), `public/img/jason-avatar.webp` (tweet avatar, 96 px), `public/img/jason-victor-photo.jpg` (the "Download photo" file) |
| The share image used when a link is posted | `public/og.png` (1200×630). `node scripts/shots.mjs --og` regenerates it from the home page while a preview is running |
| Colours, type, spacing | `src/styles/global.css` |
| Footer, nav, page `<head>` and share tags | `src/layouts/Base.astro` |

Every item in `showcase.ts` has `show` (false hides it everywhere) and `order` (lower comes first). Pages list whatever is switched on, so adding or hiding an item needs no layout changes.

### Adding a Lab experience

1. Add an entry to `EXPERIMENTS` in `src/data/showcase.ts`: `slug`, `name`, `field`, one sentence in `what`, a few `facts`, and a `way` in:
   - `{ kind: 'out', href, label }` for something hosted elsewhere, or
   - `{ kind: 'here', href: '/lab/<slug>/', label }` for something hosted on this site, with its files under `public/lab/<slug>/` (it must load nothing from other domains).
2. Card media in `public/img/lab/`: `<slug>.webp` (poster) and `<slug>.mp4` (a short muted loop, phone-shaped, a few hundred KB).
3. Credits and licences go in `credits`; what it is and isn't goes in `framing`.

## Publishing

`master` holds the source. The `gh-pages` branch holds only the built site, and GitHub Pages serves it (Settings → Pages → Deploy from a branch → `gh-pages`, `/ (root)`). Pushing `master` publishes nothing; the site changes only when you run:

```sh
git checkout master   # with your changes committed
npm run deploy
```

It refuses to run with uncommitted changes or off `master`, builds, runs the launch check against the fresh build, and only if that passes pushes the build to `gh-pages`. The site updates a minute or two later. Push `master` too, so the source on GitHub matches what is live.

Roll-backs and adding a custom domain: see [DEPLOY.md](DEPLOY.md).

## Old addresses

The previous Jekyll site lives on the `jekyll-site` branch. Its URLs still work here: the 2018 posts keep their addresses, `/feed.xml` keeps its address and entry ids, `/assets/myface.png` is kept, and `/about/`, `/projects.html` and the retired posts redirect (`src/pages/about/`, `src/pages/projects.astro`, `public/writing/`).
