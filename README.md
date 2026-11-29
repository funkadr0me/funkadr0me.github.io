# Purna Anantha — portfolio

Built with [Astro](https://astro.build) on the Purna Anantha design system (Paper background, Novela + Basier Circle, claret / oxford / teal).

## Run it

Needs Node.js 22.23.4 or newer (`node -v`).

```sh
npm install      # once
npm run dev      # local site at http://localhost:4321
npm run build    # production build into ./dist
npm run preview  # preview the build
npm run resume:pdf  # reprint the resume PDF (needs Chrome); commit public/Purna-Anantha-Resume.pdf
```

## Where things live

```text
public/
  fonts/              Novela + Basier Circle webfonts (licensed for this one website only)
  favicon.svg
src/
  content/projects/   one Markdown file per project (frontmatter = card; text below = case study page)
  content/writing/    one Markdown file per article (text below = article page; empty = link out)
  content/*.json      site text, experience, awards
  content.config.ts   the Markdown collections' fields (schema)
  data/site.ts        loads everything for the pages
  styles/tokens.css   design tokens (mirror of the design system's tokens.json)
  styles/global.css   base styles
  layouts/BaseLayout.astro
  components/         Nav, Button, Tag, ProjectCard, SectionHeader, Footer
  pages/index.astro   the home page → "/"
  pages/resume.astro  the resume page → /resume/ (content in src/content/resume.json)
  pages/work/[id].astro     case study pages → /work/<file-name>/
  pages/writing/[id].astro  article pages → /writing/<file-name>/
```

- Edit copy in Pages CMS (below) or directly in `src/content/`.
- A project or article with text below its frontmatter gets its own page; with no text it links to `link` instead.
- Project images go in `public/images/` (the CMS uploads them there).
- A new file in `src/pages/` becomes a new page (`about.astro` → `/about`).

## Publishing (GitHub Pages)

The site lives at https://purnadyka.com and deploys from the repository `funkadr0me/funkadr0me.github.io`.
`.github/workflows/deploy.yml` builds and publishes on every push to `main`. The old address, https://funkadr0me.github.io, redirects to the domain.

One-time setup:

1. On GitHub (signed in as funkadr0me), create a **public** repository named exactly `funkadr0me.github.io` (empty — no README).
2. Push this folder to it:
   ```sh
   cd ~/github.com/purna-portfolio
   git init -b main
   git add .
   git commit -m "First version of the portfolio"
   git remote add origin https://github.com/funkadr0me/funkadr0me.github.io.git
   git push -u origin main
   ```
3. On GitHub: repository **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Watch the **Actions** tab; when the run is green the site is live.

### The domain

1. `site` in `astro.config.mjs` is `https://purnadyka.com`. Canonical addresses, shared-link tags, the sitemap, robots.txt and the resume PDF follow it.
2. The domain is registered at Hostinger and its DNS is at Cloudflare, with records set to **DNS only** (not proxied): four A records for `purnadyka.com` → 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153; four AAAA records → 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153; a CNAME for `www` → `funkadr0me.github.io` (check GitHub's Pages docs for the current addresses).
3. Repository **Settings → Pages → Custom domain**: `purnadyka.com`, with **Enforce HTTPS** ticked. No `public/CNAME` file is needed: GitHub ignores it when a workflow publishes the site.
4. The domain is verified under the GitHub account's **Settings → Pages**, so nobody else can claim it; keep that TXT record.
5. The address on the site, `shout@purnadyka.com`, is a forwarding address (Cloudflare Email Routing).

## Editing content (Pages CMS)

1. Go to https://app.pagescms.org and sign in with GitHub.
2. Install the Pages CMS GitHub App on the `funkadr0me.github.io` repository.
3. Open the repository — the editor reads `.pages.yml` and shows Site text, Projects, Writing, Experience, Awards and Resume. The resume PDF is not rebuilt by the CMS: after editing the Resume, run `npm run resume:pdf` locally and commit the new PDF.
4. Edit and save. Each save is a commit to `main`, which triggers a new deploy (about a minute).

## To do

- Project images for the three Bukalapak cards
- Summaries for Careers website and Year End Review 2018
- Link for Year End Review 2018
