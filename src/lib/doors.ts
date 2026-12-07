import { APPS, EXPERIMENTS, TAKES, shown } from '../data/showcase';
import { getPosts, postUrl } from './content';

// The four doors on the home page. Each one peeks at what's behind it, taken
// from whatever is switched on in data/showcase.ts, so nothing is featured by design.
export type Door = {
  key: 'use' | 'play' | 'read' | 'who';
  title: string;
  sub: string;
  href: string;
  peek:
    | { kind: 'apps'; apps: { name: string; icon: string }[] }
    | { kind: 'text'; label: string; text: string }
    | { kind: 'facts'; facts: string[] };
};

const list = (names: string[]) =>
  names.length <= 2 ? names.join(' and ') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

export async function getDoors(): Promise<Door[]> {
  const apps = shown(APPS);
  const toy = shown(EXPERIMENTS)[0];
  const take = shown(TAKES).find((t) => t.text.length < 140);
  const post = (await getPosts())[0];

  const toys = shown(EXPERIMENTS).length;
  const labSub = toys ? `${toys} ${toys === 1 ? 'thing' : 'things'} to play` : 'Things to play with';

  return [
    {
      key: 'use', title: 'Use my apps', href: '/apps/',
      sub: list(apps.map((a) => a.name)),
      peek: { kind: 'apps', apps: apps.map((a) => ({ name: a.name, icon: a.icon })) },
    },
    {
      key: 'play', title: 'Play in the lab', href: '/lab/', sub: labSub,
      peek: toy
        ? { kind: 'text', label: toy.field ? `${toy.name} · ${toy.field}` : toy.name, text: toy.what }
        : { kind: 'text', label: 'Lab', text: 'Whatever I got curious about, made into something you can play with.' },
    },
    {
      key: 'read', title: 'Read what I think', href: '/writing/', sub: 'Takes and essays',
      peek: take
        ? { kind: 'text', label: 'On X', text: `“${take.text}”` }
        : { kind: 'text', label: 'Latest essay', text: post?.data.title ?? '' },
    },
    {
      key: 'who', title: 'Who is this guy?', href: '/story/', sub: 'The story, from Dartmouth to now',
      peek: { kind: 'facts', facts: ['Cloudmetrx → Lime Brokerage, 2013', 'Routefire → Coinbase, 2021', 'A.B. Computer Science, Dartmouth'] },
    },
  ];
}

export { postUrl };
