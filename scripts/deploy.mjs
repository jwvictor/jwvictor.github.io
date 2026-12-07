// Release: build here, check the build, publish it to the gh-pages branch.
//
//   npm run deploy
//
// GitHub Pages serves the gh-pages branch as-is ("Deploy from a branch",
// gh-pages, / (root)); a .nojekyll file stops it running Jekyll. There is no CI:
// what this script pushes is what goes live, usually within a minute or two.
//
// Plain git, no extra packages: the built dist/ is committed onto gh-pages with a
// temporary index, so your working tree and current branch are never touched.
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { writeFileSync, rmSync, mkdtempSync, existsSync, statSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, extname } from 'node:path';
import { SITE_URL } from '../site.config.mjs';

const BRANCH = 'gh-pages';
const git = (args, opts = {}) => execFileSync('git', args, { encoding: 'utf8', ...opts }).trim();
const run = (cmd, args) => execFileSync(cmd, args, { stdio: 'inherit' });
const stop = (msg) => { console.error(`\n✗ ${msg}\n`); process.exit(1); };

// 1. Only publish committed source, from master.
const dirty = git(['status', '--porcelain']);
if (dirty) stop(`Uncommitted changes. Commit or stash them first:\n${dirty}`);
const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
if (branch !== 'master' && !process.argv.includes('--any-branch')) stop(`You're on "${branch}". Release from master (or pass --any-branch).`);
const source = git(['rev-parse', '--short', 'HEAD']);

// 2. Build.
console.log(`\n→ Building ${source}`);
run('npm', ['run', 'build']);
writeFileSync('dist/.nojekyll', '');

// 3. Check the fresh build before anything leaves this machine. dist/ is served
// the way Pages serves it (index.html for folders, 404.html for anything missing).
console.log('\n→ Checking the build');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.xml': 'application/atom+xml', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain' };
const DIST = resolve('dist');
const server = createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let f = join(DIST, p);
  if (!f.startsWith(DIST)) { res.writeHead(400).end(); return; }
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  let status = 200;
  if (!existsSync(f)) { f = join(DIST, '404.html'); status = 404; }
  res.writeHead(status, { 'Content-Type': TYPES[extname(f)] ?? 'application/octet-stream' });
  res.end(req.method === 'HEAD' ? undefined : readFileSync(f));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r)); // any free port
const PORT = server.address().port;
// (async, so this process can keep serving while the check runs)
const code = await new Promise((r) => spawn('node', ['scripts/launch-check.mjs', `http://127.0.0.1:${PORT}`], { stdio: 'inherit' }).on('exit', r));
server.close();
if (code !== 0) stop('The launch check failed. Nothing was published.');

// 4. Commit dist/ onto gh-pages and push it.
console.log(`\n→ Publishing to ${BRANCH}`);
try { git(['fetch', 'origin', BRANCH], { stdio: 'ignore' }); } catch {} // absent before the first release
let parent = '';
try { parent = git(['rev-parse', '--verify', '--quiet', `origin/${BRANCH}`]); } catch {}
const tmp = mkdtempSync(join(tmpdir(), 'deploy-'));
const env = { ...process.env, GIT_INDEX_FILE: join(tmp, 'index'), GIT_DIR: resolve(git(['rev-parse', '--git-dir'])), GIT_WORK_TREE: resolve('dist') };
try {
  git(['add', '--all', '--force', '.'], { env, cwd: 'dist' });
  const tree = git(['write-tree'], { env });
  if (parent && git(['rev-parse', `${parent}^{tree}`]) === tree) {
    console.log('\nNothing changed since the last release.');
    console.log(`Live: ${SITE_URL}/\n`);
    process.exit(0);
  }
  const commit = git(['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', `Site build from ${source}`], { env });
  run('git', ['push', 'origin', `${commit}:refs/heads/${BRANCH}`]);
} finally { rmSync(tmp, { recursive: true, force: true }); }

console.log(`\n✓ Published ${source}. Live in a minute or two at ${SITE_URL}/\n`);
