import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'writing'>;

const pad = (n: number) => String(n).padStart(2, '0');

/** Jekyll's slug: the file name without its YYYY-MM-DD- prefix. */
export const postSlug = (p: Post) => p.id.replace(/^\d{4}-\d{2}-\d{2}-/, '');

/** The path under /writing/ without extension, from the post's date in UTC (as GitHub Pages built it). */
export const postPathParam = (p: Post) => {
  const d = p.data.date;
  return `${d.getUTCFullYear()}/${pad(d.getUTCMonth() + 1)}/${pad(d.getUTCDate())}/${postSlug(p)}`;
};

/** Exactly the URL the Jekyll site served: /writing/YYYY/MM/DD/slug.html */
export const postUrl = (p: Post) => `/writing/${postPathParam(p)}.html`;

export async function getPosts() {
  const posts = await getCollection('writing');
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** First real paragraph of a post, as plain text, for descriptions and the index. */
export function excerpt(p: Post, max = 180) {
  if (p.data.description) return p.data.description;
  const paras = (p.body ?? '')
    .split(/\n\s*\n/)
    .map((s) => s.trim())
    .filter((s) => s && !/^(#|_|\*By|!\[|```|\[Read)/.test(s) && !/^_.*_$/.test(s));
  const text = (paras[0] ?? '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= max) return text;
  return text.slice(0, max).replace(/\s+\S*$/, '') + '…';
}

export const fmtDate = (d: Date, opts: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' }) =>
  d.toLocaleDateString('en-US', { ...opts, timeZone: 'UTC' });
