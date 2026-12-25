# khizanag.github.io

Personal portfolio and resume site for Giga Khizanishvili, deployed to [khizanag.github.io](https://khizanag.github.io) via GitHub Pages. It pairs static HTML/CSS/JS pages with a React + Vite app for tech-talk presentations.

## Pages

- [Portfolio](index.html) — resume, experience, and project highlights
- [iOS Career Hub](jobs.html) — job search tracker and resources
- [iOS Mastery Roadmap](roadmap.html) — knowledge map for senior iOS developers
- [PSD Study Hub](psd.html) — Professional Scrum Developer certification study tool
- [Projects](projects.html) — every side project with its status, plan, and live commit activity
- [Case study: SwiftUI and Swift 6 migration](case-studies/swift-6-migration.html) — the problem, decision, and result
- [Not found](404.html) — custom 404 page for unknown URLs
- [Presentations](https://khizanag.github.io/presentations/) — scroll-based tech-talk decks, built from `src/presentations/`

The mock interview tool moved to [Interview Lab](https://interview-lab-khizanag.web.app/), which lives in its own `Khizanag/interview-lab` repository.

## Development

```bash
git clone git@github.com:Khizanag/khizanag.github.io.git
cd khizanag.github.io
nvm use
npm ci
```

Run the presentations app locally:

```bash
npm run dev
```

Preview the static pages (portfolio, jobs, roadmap, psd, projects) with any static file server, for example:

```bash
npx serve .
```

## Projects page

`projects.html` reads two files:

- `js/projects/projects.json` — hand-written: one entry per project with its status, progress, milestones, next step, links, and the repos it spans
- `js/projects/github.json` — generated: commits, weekly activity, languages, releases, and the 52-week commit calendar for every listed repo

Edit `projects.json`, then refresh the numbers with an authenticated `gh`:

```bash
node scripts/sync-projects.mjs
```

The script never writes a private repo's URL, and it lists any repo on the account that the page does not cover. Repos deliberately kept off the page go in a local, untracked `.projects-ignore`, one name per line.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
npm run assemble
npm test
```

`node scripts/build-og-card.mjs` regenerates `img/og-card.png`, the social preview card, from the portrait in `img/`; run it after changing the name, title or portrait.

`npm run assemble` reproduces the deploy assembly locally: it stages the shippable files into `_site` and smoke-checks them, exactly as CI does.

`npm test` runs the Playwright smoke suite against that `_site`, so build and assemble it first; every spec runs in both Chromium and WebKit, so install the browsers once with `npx playwright install chromium webkit`.

## Deployment

Pushing to `main` triggers [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): it typechecks, lints, and builds the presentations app, assembles the static pages plus the build output into `_site`, smoke-checks what would ship, runs the browser tests against it, and deploys the result to GitHub Pages.

## Docs

- [CLAUDE.md](CLAUDE.md) — repo conventions and structure
- [Presentation Guide](src/presentations/PRESENTATION_GUIDE.md) — presentations app internals
