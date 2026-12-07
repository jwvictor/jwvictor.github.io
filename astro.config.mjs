// @ts-check
import { defineConfig } from 'astro/config';
import { SITE_URL } from './site.config.mjs';

// Static output only, so the built `dist/` can be served by GitHub Pages.
// `preserve` keeps file names as written: about/index.astro -> /about/,
// projects.astro -> /projects.html, which is what the old Jekyll URLs need.
export default defineConfig({
  site: SITE_URL, // set in site.config.mjs, which is where a custom domain goes
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'preserve' },
  markdown: { shikiConfig: { themes: { light: 'github-light', dark: 'github-dark-dimmed' } } },
});
