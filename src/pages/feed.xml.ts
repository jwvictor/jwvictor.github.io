import type { APIRoute } from 'astro';
import { SITE } from '../data/site';
import { getPosts, postUrl, excerpt } from '../lib/content';

// Atom, like the jekyll-feed it replaces, at the same /feed.xml address.
// Entry ids are exactly what jekyll-feed published (/writing/YYYY/MM/DD/slug, no .html),
// so feed readers don't see the old posts as new.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
  const posts = await getPosts();
  const base = site!.toString().replace(/\/$/, '');
  const updated = posts[0]?.data.date.toISOString() ?? new Date().toISOString();
  const entries = posts
    .map((p) => {
      const url = base + postUrl(p);
      return `  <entry>
    <title type="html">${esc(p.data.title)}</title>
    <link href="${url}" rel="alternate" type="text/html" title="${esc(p.data.title)}" />
    <published>${p.data.date.toISOString()}</published>
    <updated>${p.data.date.toISOString()}</updated>
    <id>${postUrl(p).replace(/\.html$/, '')}</id>
    <author><name>${esc(SITE.fullName)}</name></author>
    <category term="writing" />
    <summary type="html">${esc(excerpt(p, 300))}</summary>
  </entry>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <link href="${base}/feed.xml" rel="self" type="application/atom+xml" />
  <link href="${base}/" rel="alternate" type="text/html" />
  <updated>${updated}</updated>
  <id>/feed.xml</id>
  <title type="html">${esc(SITE.fullName)}</title>
  <subtitle>${esc(SITE.description)}</subtitle>
  <author><name>${esc(SITE.fullName)}</name></author>
${entries}
</feed>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
};
