# max-site

A plain static portfolio. Markdown in, HTML out. One dependency (`marked`), no client-side JavaScript.

## Run it

```
npm install
npm run serve        # builds with drafts and serves http://localhost:3000/max/
npm run build        # published pages only -> dist/max/
```

## Work experience
Each job is one file in `content/experience`. It appears on the home page only, newest `start` first. To add a job, copy a file and edit it; when one ends, change `present` in `period`.

```
---
title: Software Engineer
company: Acme
period: Jan 2027 – present
start: 2027-01
draft: false
---
- What you did.
```

## Recognition and photos
Each award is one file in `content/recognition`. To attach a photo, put it in `static/images/`, then set `image: my-photo.jpg` and describe it in `alt:`. Leave `image:` empty for no photo. Resize large photos first (about 1400px wide is plenty).

## Add content

Create a Markdown file in `content/projects`, `content/writing` or `content/ramblings`. The page is built and listed on the home page automatically.

```
---
title: My post
date: 2026-12-18
summary: One sentence.
draft: false
---
Text here.
```

- `draft: true` keeps a page out of the published build. `npm run serve` still shows it.
- Projects also take `tier: major | short`, `order`, `period`, `stack`. A project with a `url` links out and gets no page of its own.
- Edit the home intro in `content/about.md` and the bottom line in `content/now.md` (update its date).
- Name, links and base path live in `site.json`.

## Deploy (Cloudflare Pages)
1. Push this repo to GitHub.
2. Cloudflare dashboard: Workers & Pages > Create application > Pages > Connect to Git. Pick the repo.
3. Build command: `npm run build`. Build output directory: `dist`.
4. Environment variable: `NODE_VERSION` = `20`.
5. Save and deploy. Every push to `main` redeploys.

The site is served at the root of its domain (`/`). To serve it under `/max/` of another site instead, build with `SITE_BASE=/max npm run build` and copy `dist/max` into that site's output.
