# jwvictor.github.io

Jason Victor's personal site. Static [Astro](https://astro.build), no client framework, no trackers.

```sh
npm install
npm run dev                         # http://localhost:4321
npm run build && npx astro preview  # the static build in dist/
npm run deploy                      # build, check, publish (see DEPLOY.md)
```

## Where things live

- `src/data/site.ts`: name, links, the track record.
- `src/data/showcase.ts`: the apps, Lab experiences, takes and posts the pages list, each with `show` and `order`.
- `src/content/writing/`: posts, Jekyll file names kept. URLs stay `/writing/YYYY/MM/DD/slug.html`.
- `src/pages/feed.xml.ts`: Atom feed at `/feed.xml`, same entry ids as the old jekyll-feed.
- `src/pages/about/`, `src/pages/projects.astro`, `public/writing/`: the old addresses, redirecting.
- `public/lab/`: the Lab experiences hosted on this site.
- `scripts/launch-check.mjs`: links, old URLs, third-party requests, page weight, share tags, accessibility.
- `scripts/shots.mjs`: screenshots of the built site; `--og` regenerates `public/og.png`.
