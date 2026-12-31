# AGENTS.md

Canonical instructions for AI coding agents working in this repository.

> This file is the **single source of truth**. `CLAUDE.md` and
> `.github/copilot-instructions.md` intentionally contain only tool-specific notes and point
> back here. Add shared rules **here only** - duplicating them causes drift and contradictory
> guidance.

## What this is

`dileepa-dev` is the main website at **[dileepa.dev](https://dileepa.dev)** - a Next.js App
Router site that renders portfolio content pulled from `api.dileepa.dev`.

It is the **central platform**: the blog, Projects, events and the gallery all live here, and
it is the design reference for the whole platform. **Design system v2.1.0 was designed here
first** and then written down in `dileepadev`; `admin-dileepa-dev`, `links-dileepa-dev` and
`dileepadev.github.io` adopt it from there. A shortcut taken here propagates to every app.

v2.1.1 is the current release (issues **#36** and **#37**). `package.json` is at `2.1.1`. Release checklists
live in the release's GitHub issue, not in a file.

[TODO.md](TODO.md) holds this repo's current slice. The cross-repository roadmap lives in
`dileepadev/TODO.md`.

**Caching is load-bearing here, and the numbers are not arbitrary.** Every ISR window on the
site is a day: `REVALIDATE` in `lib/api.ts`, `CONTENT_REVALIDATE` in `lib/content.ts`, and the
route segments that state their own. Shorter windows than the gap between two visits make every
request find an expired entry and spawn a regeneration; at 300-900s the site rendered ~1,500 pages
a day for ~4 human pageviews and went over its Vercel Hobby Fluid Active CPU allowance. **Do not
shorten a revalidate window without a reason that survives that arithmetic.** Freshness comes
from on-demand revalidation (`POST /api/revalidate`, authorised by `REVALIDATE_SECRET`), not from
smaller numbers.

## Layout

Every row below is built. The table is a map of where things live, not a plan.

| Path | Status |
| --- | --- |
| `app/page.tsx` | **Built.** The homepage *is* the site - hero, about, work, education, community, contact |
| `app/globals.css` | **Built.** The layout reference, reproduced against the semantic tokens |
| `app/{communities,events,videos,projects,gallery}/` | **Built.** Index pages for the full lists |
| `app/blog/` | **Built.** A real reader - bodies from Git, metadata from the API, joined by slug |
| `components/sections/` | **Built.** Navbar, Hero, About, Work, Education, Community, Contact, Footer |
| `components/ui/` | **Built.** Container, Section, Card, Button, Badge, Chip, Lockup, ThemeToggle, EntryList, ItemList, Gallery, EmptyState |
| `lib/api.ts` | **Built.** The FastAPI client, plus `getHomepageData()` and `getGallery()` |
| `lib/api-schema.ts` | **Generated** from `openapi.json` by `npm run api:types`. Never edited by hand |
| `lib/api-types.ts` | **Built.** Names the generated shapes; the only file that reaches into `api-schema.ts` |
| `lib/content.ts` | **Built.** Post bodies, read from Git at build time from one commit (`lib/content-ref.ts` resolves the branch), with a direct per-slug read at runtime for anything published since. Fails the build on an empty post set |

## Toolchain

- Node + npm. `npm install`, then `npm run dev` (port 3000; `npm run dev -- -p 4000` to change).
- `npm run build` · `npm run start` · `npm run lint` · `npm run typecheck` · `npm run format:check`.
- Next.js App Router with React Server Components. Default to server components; add
  `"use client"` only where a hook or a browser API actually requires it.
- Tailwind CSS 4 via `@tailwindcss/postcss` - configured in CSS, not in a `tailwind.config.js`.
- Deploys on Vercel: `main` → `dileepa.dev`, `dev` → `preview.dileepa.dev`. Pushing to either
  deploys immediately.
- Configuration is split by environment, the way `api-dileepa-dev` splits it:
  `.env.development` is what `next dev` loads and `.env.production` is what `next build` and
  `next start` load. Copy each from its `*.example`. There is deliberately **no `.env.local`** -
  it would override both and reintroduce the "which file won?" question the split exists to
  answer. `NEXT_PUBLIC_API_URL` is the API base.

Target versions: Next.js **16.5.x**, React **19.2.x**, Tailwind **4.3.x**,
`@types/node` **^22**. `admin-dileepa-dev` must land on exactly the same Next and React
versions - version drift between the two apps is the thing v2.0.0 exists to end.

## Coding standards

- Match the style already in the file you're editing.
- TypeScript throughout. No `any` - if a shape is unknown, model it.
- Components are PascalCase files; barrel exports via `index.ts` per folder. Route-local
  components live in `_components/` inside the route.
- Comments explain *why*, not *what*.
- Site copy and config live in `lib/constants.ts`, not inline in components. Copy the owner
  edits - the About cards, the speaker bios, the speaking topics - comes from the API; what
  stays in `lib/constants.ts` is the fallback rendered when the API answers with nothing.
- Images go through `next/image`. A new remote host must be added to `remotePatterns` in
  `next.config.ts` or the image fails at runtime, not at build.
- **`priority` on an image is deprecated in Next 16.** Its replacements are not interchangeable:
  `loading` / `preload` / `priority` decide lazy-vs-eager, and `fetchPriority` only sets the
  hint. `fetchPriority="high"` on its own leaves the LCP image lazily loaded. Where `loading` is
  already set, pair it with `fetchPriority`; where it is not, `preload` is the replacement.
- **Page metadata is composed by `pageMetadata()` in `lib/metadata.ts`, not written per route.**
  Next replaces the layout's `openGraph` wholesale when a page declares one and inherits it
  wholesale when a page does not, so hand-written page metadata silently produces either the
  homepage's card or a card with no image. Add a route by calling the helper.
- **`SITE_CONFIG.url` and `METADATA_ORIGIN` are different values and are not interchangeable.**
  `SITE_CONFIG.url` is the site's identity - always `dileepa.dev` - and is what the media kit,
  the terminal profile, `llms.txt`, the sitemap and the feed print. `METADATA_ORIGIN` is the
  origin the running deployment is served from, and is what `metadataBase`, the canonical,
  `og:url` and `og:image` resolve against. A preview that describes itself with the production
  origin points its card at another site: that is how every preview shipped an `og:image` of
  `https://dileepa.dev/og.png` while production was still v1 and had no such file.
- **Three icon conventions, and they do not mix.** Lucide for interface controls, `SocialIcons.tsx`
  for third-party brand marks, `PillarIcons.tsx` for the six About-card marks. The pillar marks are
  brand assets: the source is `docs/brand/icons/` in the `dileepadev` repository (this repo keeps
  no copy), and the app ports the `-symbol.svg` variant
  because it strokes `currentColor` and therefore follows the theme.
- **There is no `og:logo`.** Open Graph defines twenty-three properties and that is not one of
  them; audit tools ask for it anyway. The logo a search engine reads is `Person.image` in the
  JSON-LD in `app/layout.tsx`, which is the portrait - the same image the favicon is. Do not add
  the tag to satisfy a checker.
- **The social cards.** `public/og.png` (1200x630) and `og2.png` (1600x900) are the v2.1.0 flat
  split card: `@dileepadev`, the name, "AI Engineer" and `dileepa.dev` beside the colour portrait.
  The source artwork and the social covers live in `dileepadev`'s `docs/brand/`; this repo keeps
  no copy. The per-record cards that `lib/og/card.tsx` generates still draw the earlier terminal
  window, in the v2.1.0 palette - bringing them onto the split card is open work.
- **The favicon is the portrait at every size, and there is no SVG one.** Audit tools flag the
  missing SVG favicon; leave it flagged. The identity is a photograph, so a vector would have to
  be the `@` mark - a second design in the tab while every other surface shows the face - and an
  SVG wrapping a base64 PNG is the same pixels a third larger with none of SVG's benefits. Brand
  guide §3.2 records both, so it does not get re-litigated. The set is vendored from
  `dileepadev/docs/brand/favicon/`.
- **`SITE_CONFIG.description` is UI copy, `SITE_CONFIG.metaDescription` is the search snippet.**
  The short one is the hero's fallback heading, the footer line, the terminal profile and the web
  manifest; the long one is the only thing a `<meta name="description">` or a card should carry.
- **Every `meta.description` sits in 110-125 characters.** Two consumers, two limits: a search
  snippet runs to roughly 155, a social card truncates around 125. Write to the card - an
  ellipsis through the middle of a shared link reads worse than an unused half-line in a search
  result. Under about 100 and Google discards it and composes its own from the page.

## Brand rules - v2.1.0

Tokens come from `dileepadev/docs/brand/brand-tokens.css`, vendored here as
`app/brand-tokens.css` and mirrored for the doc set as `docs/brand-tokens.css`. Import them;
never re-declare values.

> [!IMPORTANT]
> The sheet is **brand tokens v2.1.0**, written from what this site ships. This site is the
> reference: when the `dileepadev` docs and the shipped CSS disagree, check the site first, then
> fix the docs there and re-copy. Never patch the vendored copy in place. If you find yourself
> re-declaring a token in `globals.css`, the sheet is the thing to change.

- **No brand hue.** The accent is the text colour (`--brand`). Colour appears only as a state:
  `--success` (the copy tick, a sent message), `--error`, `--warning`.
- Three text steps: `--fg` titles, `--fg-body` running text, `--fg-muted` dates, names, labels.
- Corners are fixed (panel, tile, block, inline), capsule (every control and field) or
  concentric. An edge means it acts: fields `--border-input`, buttons and acting chips
  `--border-strong`, labels none.
- The logo is `@dileepadev`: the `@` in `--fg-muted`, the wordmark in `--fg`, both Manrope 500.
- Manrope (display + UI) and JetBrains Mono (code, dates, metadata) via `next/font`.
- Weights **400, 500, 700 only**. No 600. Every heading is 500; 700 is the display line and
  `<strong>` only. Nothing below 13px.
- Sentence case everywhere - headings, buttons, nav, labels. Proper nouns keep their case, and
  **the role is one: `AI Engineer`**, wherever it is a label (the site title, `jobTitle`, the
  hero role line, the terminal profile). The discipline stays lowercase: "AI engineering", and
  "an AI engineer" in prose. A blanket find-and-replace over this distinction breaks it.
- Every text link carries an arrow: → on the site, ↗ off it.
- No hard-coded hex in components. If you're typing `#`, you're doing it wrong.
- Banned in copy, without exception: *passionate about, leveraging, cutting-edge, revolutionize,
  game-changing, unlock, seamless, AI enthusiast, thought leader, journey, humbled to announce,
  10x.* The list appears twice on purpose - as a comment in `lib/constants.ts` and rendered on
  `/brand` - so a grep for one of these words hits those two places and nothing else.
- Item titles in a list are headings, and which level depends on what is above them: `h3` under a
  section heading on the homepage, `h2` on an index page where the list *is* the page. `Item`
  takes `headingLevel` for this; the type step does not change either way.

## Testing

There is no test suite. Before calling a change done:

- `npm run lint` and `npm run build` both clean.
- Check the page in both light and dark themes - the brand has different accent stops per
  theme and a component that looks right in one can fail contrast in the other.
- Check mobile width. The site is content-first and most regressions show up at narrow widths.
- If the change touches API data, verify against a real API response, not a mock. Every fetch
  in `lib/api.ts` fails soft to `null`/`[]`, so a broken endpoint renders an empty section
  rather than an error - silence is not success.

## Docs

- Update `README.md` when routes, sections, or the stack change.
- `CHANGELOG.md` gets categorised entries (Added, Changed, Fixed, Removed) at release time.
- Keep [TODO.md](TODO.md) current - it is this repo's slice of the platform roadmap.

## Git workflow

- Branches: [BRANCH_NAMING_GUIDELINES.md](BRANCH_NAMING_GUIDELINES.md). `main` and `dev` are
  protected; never commit to them directly.
- Commits: [COMMIT_MESSAGE_GUIDELINES.md](COMMIT_MESSAGE_GUIDELINES.md) - if the work traces to
  a GitHub issue, reference it (`fixes #12`, `refs #12`); don't invent an issue number if none
  was given. v2.0.0 work traces to `refs #15`.
- PRs: [PULL_REQUEST_GUIDELINES.md](PULL_REQUEST_GUIDELINES.md)
- Versioning: [VERSIONING.md](VERSIONING.md) - SemVer, bumped in `package.json` at release.

## Secrets

- Real values live in `.env.development` and `.env.production` (both gitignored) - never in a
  `*.example` template, never committed.
- Anything prefixed `NEXT_PUBLIC_` ships to the browser. Do not put a secret behind that prefix.
- Analytics IDs (Google Analytics, Microsoft Clarity) are public by nature; API keys are not.

## Gotchas

- **`blog.dileepa.dev` is retired, not redirected.** The links pointing at it were updated at
  their source, so no redirect layer exists and none is planned. Two **same-site** slug rules do
  survive and are easy to lose: the legacy Part 1 slug, and `2026-02-11-welcome` →
  `2026-02-10-welcome`. The map is `dileepadev/docs/architecture/redirects.md`.
- **An empty post set fails the build, deliberately.** `lib/content.ts` filters a whole-repo tree
  down to `BLOG_CONTENT_POSTS_DIR`, so a ref that does not carry that directory yields zero files
  rather than an error - and because post *metadata* comes from the API, `/blog` goes on listing
  every post while every `/blog/[slug]` falls through to `notFound()`. That is a build which
  prerenders eighteen 404 pages and reports success, and it is what a ref pointing at the
  pre-v2.0.0 blog tree did. `assertNotEmpty` turns it into a failure that names the ref and the
  directory. **Do not soften it into a warning.**
- **Every dynamic route resolves an unbuilt slug, and that is recent.** `/blog/[slug]` was closed
  (`dynamicParams = false`) while post bodies could only come from the commit the build read: a slug missing
  at build time had no body to fetch at runtime either. `getPostContent` now falls back to reading
  the file directly from the content repo, so the route is open and a post published after the
  last build resolves without a redeploy. `/projects/[slug]` and `/events/[slug]` were never
  closed - they are published from the admin and must resolve without a rebuild. The cost, on all
  three, is that a genuinely unknown slug 404s from the client: Next serves an on-demand
  `notFound()` as a client-rendered shell, correct status and empty `<body>`, where a slug the
  router rejects would have rendered `not-found.tsx` on the server.
- **An uncached fetch inside a prerendered route is a 500, not a fallback.** `next: {
  revalidate: 0 }` (and `cache: "no-store"`) flips a page static → dynamic *at runtime*, which
  Next answers by throwing. `checkApiHealth` did exactly this, and because it sat on the path a
  missing record takes, every unknown `/blog/[slug]` answered 500 instead of 404 - scanner
  traffic hit it continuously. The probe is cached for thirty seconds now. **If a server render
  needs live data, it needs a short window, not a zero one.**
- **The health probe belongs on the index pages and nowhere else.** `/blog/[slug]`,
  `/events/[slug]` and `/projects/[slug]` had it and it had nothing to detect: `optional`
  rethrows anything that is not a 404, so an outage never arrives as a missing record - it fails
  the render, and ISR goes on serving the last good copy. On the index pages `degradePage`
  swallows the failure, so an empty list genuinely is ambiguous and the probe earns its place.
  **Do not add it back to a detail route.**
- **A slug that cannot name a post must not reach the network.** `getPostContent` used to fall
  back to a full `listRemote()` - a tree listing, one raw fetch per post, a `gray-matter` parse
  each - for anything it could not resolve, so every probe for `/blog/robots.txt` re-listed the
  content repository. Post slugs are `YYYY-MM-DD-title` by contract; `SLUG_PATTERN` gates on it.
- **A post page is static; three things on it are not.** Reactions, views and comments are fetched
  in the browser by `PostInteractions`, which owns the comment thread - the action bar's count and
  the comment list are the same data, and fetching it twice is waste nobody notices. Anything else
  added to a post should be built, not fetched.
- **Engagement fails silently; comments do not.** A reader who loses a view counter has lost
  nothing, so the bar renders without it. A reader who typed a paragraph and pressed a button is
  owed an answer, so a failed comment says so and keeps the text. Share is never withheld - it
  needs nothing from the API.
- **Reaction glyphs are emoji, and that is a brand decision.** The palette has no hue. Emoji
  carry colour as *content*, like a photograph, without entering the palette; a custom colour icon
  set would mean inventing four brand hues and hard-coding hex.
  If you change one, check it on the **dark** theme - that is how 🎓 was caught rendering
  near-black and replaced with 📚.
- **`remotePatterns` is Cloudinary and nothing else.** Every image the platform serves goes
  through `POST /uploads`, so a second host would mean an image had bypassed the one path holding
  the credentials. The consequence is that anything *not* from Cloudinary - a Markdown image in a
  post, a preview of a URL someone just typed, a YouTube thumbnail on `/videos` - must use a plain
  `<img>`, not `next/image`, and its host needs a place in the CSP's `img-src`.
- **Photographs appear in exactly three places**: the portrait, the event gallery and the video
  thumbnails on `/videos`. That is the whole image budget. Adding a fourth is a design-system
  change, not a component change.
- **`/events`, not `/sessions`.** The resource was briefly renamed on this branch and the rename
  is reverted; `/sessions` redirects for links shared from a preview deployment.
- **Failure is a decision, not a default.** `degrade` returns a fallback and logs which endpoint
  produced it; `optional` returns `null` on a 404 and rethrows anything else. The v1 client
  resolved everything to `null` or `[]`, so a broken endpoint rendered an empty section and looked
  like missing content.
- **A 200 is not proof of shape.** v1 returned bare arrays from its collection endpoints;
  `assertPage` rejects one rather than letting `undefined.map` surface inside a page component.
- **`period` on experience, education and community is free text**, not a date. Nothing sorts on
  it, and nothing should start.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
