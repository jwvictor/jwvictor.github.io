# Releasing the site

The site is built on this machine and published as plain files. There is no CI.

- `master` holds the source.
- `gh-pages` holds only the built site (`dist/` plus `.nojekyll`). GitHub Pages serves it: **Settings → Pages → Deploy from a branch → `gh-pages`, `/ (root)`**.

## Release

```sh
git checkout master   # commit your changes first
npm run deploy
```

`npm run deploy` refuses to run with uncommitted changes or off `master`. It builds, runs the launch check (`scripts/launch-check.mjs`) against the fresh build, and only if that passes commits `dist/` onto `gh-pages` and pushes it. The site is live at https://jwvictor.github.io/ a minute or two later.

The launch check needs the Chrome installed on the Mac (it drives it with `playwright-core`). `npm run check [url]` runs it on its own; with a URL it checks that address, e.g. `npm run check https://jwvictor.github.io`.

Pushing `master` publishes nothing; only `npm run deploy` changes the live site.

## Roll back

- **To an earlier release:** every release is a commit on `gh-pages`. Push an earlier one back:
  ```sh
  git fetch origin gh-pages
  git log --oneline origin/gh-pages          # pick the release to go back to
  git push --force origin <commit>:refs/heads/gh-pages
  ```
- **To the old Jekyll site:** it is kept on the `jekyll-site` branch. In **Settings → Pages**, set the branch to `jekyll-site`, `/ (root)`. Set it back to `gh-pages` to return.

## Adding a custom domain later

1. Put the address in `site.config.mjs` (`SITE_URL`), and replace `https://jwvictor.github.io` in the share tags of `public/lab/night-read/index.html` and `public/lab/bracket-desk/index.html`. Commit, then `npm run deploy`.
2. At the registrar:
   - **Apex** (`example.com`): four `A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153` and `185.199.111.153`. Optionally four `AAAA` records to `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153` and `2606:50c0:8003::153`.
   - **`www`**: a `CNAME` to `jwvictor.github.io`.
3. Add a `public/CNAME` file containing just the domain (with branch deploys, Pages reads it from the published files), commit, and `npm run deploy`. Also enter the domain under **Settings → Pages → Custom domain**. Once the certificate is issued, tick **Enforce HTTPS**.
4. Verify the domain under the account's **Settings → Pages → Verified domains**, so nobody else can claim it.

## Old addresses

Every page the old site served still resolves: the two 2018 posts keep their URLs, `/feed.xml` keeps its address and entry ids, `/assets/myface.png` is kept, and `/about/`, `/projects.html` and the posts that were taken down redirect to their new homes.
