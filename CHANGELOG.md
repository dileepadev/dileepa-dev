# Changelog

All notable changes to this project are documented in this file.

Changes are organized into the following categories:

- **Added:** New features or functionality introduced to the project.
- **Changed:** Modifications to existing functionality that do not add new features.
- **Fixed:** Bug fixes that resolve issues or correct unintended behavior.
- **Removed:** Features or components that have been removed from the project.

## [Unreleased]

- Changes for the next release are available in development branches.

## [v2.1.1] - 2026-12-31

> [!NOTE]
> A new blog post now goes live without a manual step, and Next.js moves to 16.5.3 for its security
> fixes. Nothing changes in the design, the routes or the API. See
> [issue #36](https://github.com/dileepadev/dileepa-dev/issues/36) and
> [issue #37](https://github.com/dileepadev/dileepa-dev/issues/37).

### Changed - v2.1.1

- **`BLOG_CONTENT_REF` names a branch.** Each build resolves it to one commit (`lib/content-ref.ts`),
  reads every post from that commit and names it in the build log. A full SHA still works, and holds
  the site at that commit.
- Next.js 16.3.2 → 16.5.3, with the affected transitive packages. `npm audit` reports no known
  vulnerabilities.

### Fixed - v2.1.1

- **A new post no longer returns 404 while `/blog` lists it.** The list came from the API and the
  body from a commit set by hand in Vercel, so a rebuild on its own fetched the old content again.
- **A rebuild always reads the current post list.** Next's fetch cache outlives a deployment, so a
  new post could stay off `/blog`, the feed and the sitemap for up to a day. The blog reads are now
  cached per content commit.

## [v2.1.0] - 2026-11-01

> [!NOTE]
> The site adopts **design system v2.1.0**. It was designed here first, on real content, and only
> then written down in `dileepadev`
> ([dileepadev#4](https://github.com/dileepadev/dileepadev/issues/4)). The brand drops its hue:
> the accent is the text colour, the logo is `@dileepadev`, and the success state is the only
> colour left. Pages sit in panels beside a profile rail, and Work and Education get pages of their
> own. Visual and structural only: no API, data-model or redirect changes. See
> [issue #27](https://github.com/dileepadev/dileepa-dev/issues/27).

### Changed - v2.1.0

#### Brand

- **Black to white, no hue.** `--brand` is the text colour itself: Ink 100 on Carbon (18.0:1)
  and Paper 900 on Paper (17.3:1). A primary button is a solid ink fill with the page colour as
  its text, and its hover eases toward the background instead of changing hue. One hue spent on
  every signal had stopped signalling; contrast and weight carry emphasis now.
- **Green is a state only.** `--success` (`#23B888` dark, `#087F5B` light) marks a completed action,
  such as a copy tick, and is never used as decoration.
- **The logo is `@dileepadev`.** The `@` is one step muted and the wordmark full contrast, both
  Manrope 500, with no gap. It replaces `dileepadev /.` everywhere: the nav, the rail, the
  generated social cards, the brand page and the terminal banner. The handle is what people
  search, tag and type.
- **New social cards.** `public/og.png` (1200x630) and `og2.png` (1600x900) are a flat split card:
  `@dileepadev`, the name, "AI Engineer" and `dileepa.dev` beside the colour portrait. The old
  cards still carried emerald and the retired lockup.

#### Layout

- **A profile rail beside every page.** From 1024px a sticky rail holds:
  - the photo, with the theme switch on its corner;
  - name and role, and a pulsing availability status;
  - "Get in touch";
  - the navigation as one flowing list of chips, with Contact kept in it;
  - the social links.

  The rail never scrolls on a laptop. The photo gives up height first and stays anchored on the
  face; only a window under ~660px tall scrolls.
- **Contents mode.** On a blog post and on `/brand` the rail becomes the page's table of contents.
  It follows the route, so it renders on the server and nothing jumps.
- **Panels.** Every section, the rail and the footer is a panel at a 32px radius, with padding
  from one `--panel-pad`. Content grids switch on the panel's own width (container queries), not
  the window's, so they fit beside the rail.
- **The floating nav below 1024px.** A 60px capsule one gutter from the top, lined up with the
  panels under it. Its menu groups are "About me" and "Explore", matching the footer.
- **The homepage is the front door:** the hero, About and Contact.
  - Work and Education move to `/work` and `/education`, each opening on a path capsule, a title,
    a count and a lead, with roles and courses as tiles.
  - Short pages end on "Keep exploring": three tiles to related pages.
  - The open-source section left the Work page.
- **The hero** carries the tagline, the lead and three "latest" tiles: the newest post, talk and
  video, each with its date. On a phone the face and name sit above the headline.
- **Section marks.** The two homepage sections carry an app-icon tile in their top-right corner:
  the section's Lucide icon at 4rem, on a top-lit gradient tile over the hero's dot grid - a person
  for About, speech bubbles for Contact.

#### Type

- **A fluid scale, set by role.**
  - Sizes: Display 44-80px at 700; H1 36-56px; H2 28px; a new Lead step (20-26px); H3 19px;
    Body 17px; Small 15px; Label 13px.
  - Every heading is 500, and 700 is used only for the display line and `<strong>`. Display and
    H1 tracking is -0.04em.
- **A third text colour, `--fg-body`,** for every paragraph read sentence by sentence: `#a8a8a8`
  on Carbon (8.6:1), `#4f4f4f` on Paper (7.6:1). It sits a step under the titles and above
  `--fg-muted`, which keeps dates, names and labels. This came from an audit of 8,500 text
  elements across 16 routes, both themes and two widths.
- **Nothing below 13px.** `text-xs` and other off-scale sizes are gone.

#### Shape, edges and focus

- **Three kinds of corner,** after Apple's shape system:
  - Fixed: panel 32, tile 22, block 12, inline 6.
  - Capsule: every control, and a field's 20px corner.
  - Concentric: menu rows 6px inside their tile.
- **An edge means it acts.** Fields take `--border-input` (3:1, WCAG 1.4.11). Buttons, selects and
  interactive chips take `--border-strong`. Labels have no edge.
- **Focus.** A field focuses with a single 2px edge and no halo. Buttons and toggles keep the 3px
  ring, since they have no edge to change.
- **One card shape.** A tile with a meta row, the title as its only link, a line or two and a foot
  of chips is shared by posts, events, communities and the homepage. A card is not a link and
  has no hover; its title is.
- **Every text link carries an arrow:** → on the site, ↗ off it. Prose links keep their underline.

#### Motion

- **Pages cross-fade.** On every change of path, the old page fades out in 160ms and the new one
  fades in over 280ms while rising 6px (React `<ViewTransition>`). The rail and nav stay still,
  and reduced motion swaps at once.
- **The image viewer** opens (220ms, the photo easing up from 96% over 300ms) and closes (200ms)
  at the same pace.
- **One hover timing:** every hover and state change runs at 160ms on one curve, and menus open
  with the same dropdown.
- **Live status dots pulse** ("Open to work", Current, Upcoming). Nav and footer markers don't,
  because they mark a place, not a status.

#### Components and pages

- Buttons gain a 32px action size, and there is one segmented ToggleGroup control. Selects read
  "Status: All" when unfiltered.
- One copy behaviour (`useCopy`) everywhere: the icon becomes a green tick and the label
  "Copied" for two seconds, screen readers hear "Copied to clipboard", and a failure is reported
  in a toast.
- **The back-to-top button's edge is a reading-progress ring,** filling clockwise as the page is
  read.
- Event dates are a date stamp, the day at H2 size over the month and year. Community date
  ranges are pills, with current roles listed first and the rest by their latest end date.
- The page path (`home / blog`) sits in a highlighted capsule; a long slug ends in an ellipsis on
  one line.
- **The 404, 500 and 503 pages** share one terminal card that sizes to its own width and grows
  instead of clipping.
- The footer shows the package version, linked to its release, and marks the current page. The
  curl hint is a command capsule with a copy button.
- **Forms validate in the site's own UI,** not the browser's bubbles. Each message is written
  under its field (`aria-invalid`, `aria-describedby`), focus moves to the first problem, and a
  message clears the moment its field is fixed. The comment form stars its required fields like
  the contact form.
- **Videos show their thumbnails.** Each `/videos` row is a 16:9 thumbnail (YouTube's
  `hqdefault`, cropped so the letterbox bars fall outside the frame) beside the title, date and
  description, with the length on the picture and a play cue on hover. The title stays the one
  link a keyboard reaches. `i.ytimg.com` joins the CSP's `img-src`.
- `/brand` documents the system: the logo, the palette and contrast, type roles, the shape
  system and edge rule, the form controls, every icon the site draws, and the section marks.

#### Blog

- **Wider posts.** The contents moved into the rail, so the article is 862px instead of 594px at
  1440px, and paragraphs keep their 68ch measure.
- **Contents links always land.** Heading ids now come from `github-slugger`, so links to headings
  with an em dash or a slash work. A click holds its highlight until the scroll settles.
- Post images carry their width and height, looked up from Cloudinary at build time, so the page
  no longer shifts as they load.
- Code blocks name their language. Wide tables scroll in their own box.
- "Read next" uses the shared post cards, and series show as names ("Microsoft Foundry").
- Production content is pinned to the blog commit that replaces the text diagrams in four posts
  with images.

#### Terminal profile (`curl -L dileepa.dev`)

- **It leads with the portrait** as a 34x22 quadrant-block image in the 256-colour grey ramp, with
  the studio backdrop cut out. Beside it sits a neofetch-style panel.
- The profile data is current, with clickable links (OSC 8) where the terminal supports them.
- The banner draws `@dileepadev`.

#### Rendering cost ([#31](https://github.com/dileepadev/dileepa-dev/issues/31))

- **A post body compiles once.** Markdown, image sizes and Shiki highlighting are compiled by
  `@mdx-js/mdx` and cached by a hash of the source, so a daily regeneration only evaluates the
  result. The HTML is identical to before.
- **A cold instance reads one post file,** not every post, to render a post page. The empty-set
  guard still fails a wrong-ref build: the post route's `generateStaticParams` lists the content
  once per build.
- **On-demand revalidation:** `POST /api/revalidate` with `Authorization: Bearer
  $REVALIDATE_SECRET` purges the given paths, or every page. It is off until `REVALIDATE_SECRET` is
  set.

#### Machine-readable

- **`llms.txt` is built from the API** in the llmstxt.org format: profile, writing, projects,
  talks, and an Optional section. The new `llms-full.txt` (about 27KB) carries every post, event,
  project, video and community, plus the work history. Both degrade to valid files when the API
  is down. The homepage description and the `/work` and `/education` links are current.
- `README.md` describes the site as it is now: the design system and where it lives, the pages,
  on-demand revalidation, the terminal portrait and neofetch panel, the flags on `/`, and the two
  optional server-only variables (`YOUTUBE_API_KEY`, `REVALIDATE_SECRET`).
- `DESIGN.md` is the v2.1.0 synthesis copied from `dileepadev`; it was still the v2.0 emerald
  contract. `AGENTS.md` carries the v2.1.0 brand rules, the current release, day-long cache windows
  and the three-place photography budget, and stops pointing at the removed asset copies.
- `/brand` matches the site: the photography budget names three places, the icon catalog lists
  the icons the site draws (UserRound and MessagesSquare as the only section marks, Play for the
  video cue), the pillar marks are labelled as assets the site does not use, and light-theme muted
  text reads 5.0:1 like the token sheet.
- Comments describing the v2.0 layout - a 1020px measure, a single accent colour, photographs in
  two places, a design reference file that never existed - now state what the code does. The env
  templates and the commit prompt drop their v2.0.0 and v1.3.0 references.
- `app/brand-tokens.css` and the `docs/` copies are re-vendored from `dileepadev` brand tokens
  v2.1.0, which were written from this site's shipped CSS. They hold current values only; the
  unused `--radius` / `--radius-xl` are gone.
- `github-slugger` and `@mdx-js/mdx` are direct dependencies; both were already installed
  transitively. `next-mdx-remote` is removed.

### Fixed - v2.1.0

- **`curl dileepa.dev?nocolor` works on Vercel** ([#30](https://github.com/dileepadev/dileepa-dev/issues/30)).
  The route behind `proxy.ts`'s rewrite received an empty query there, so every flag on `/`
  (`?nocolor`, `?static`, `?plain`, `?raw`, `?fast`, `?now`, `?nointro`) was ignored and the colour
  intro streamed. The proxy now carries the query in an `x-terminal-query` request header as well,
  and the route reads it when its own query arrives empty.
- **An API outage no longer caches the offline page for a day**
  ([#31](https://github.com/dileepadev/dileepa-dev/issues/31)). A runtime regeneration that finds
  the API down throws instead, so Next keeps serving the last good render; a build still renders
  the offline page, so a deploy never fails because the API blinked.
- **The dev build failed on every route** ("Can't resolve ... internal/font/google/font"). Google
  Fonts answered the two-weight JetBrains Mono request with dynamic URLs that Turbopack's
  `next/font` cannot parse (vercel/next.js#99114). The variable font is now requested instead.
  The same failure could have hit a production deploy.
- **Code blocks no longer mismatch on hydration:** a block's language is settled on the server.
- **A newly added role is listed first.** Roles and education were shown in the API's `order`,
  and a record added in the admin arrives with 0, so the current role landed last on `/work`
  and `/profile` showed the previous job. Both now sort newest first by period, as communities
  do: current first, then the latest end date.
- **Field focus** draws one edge instead of an edge plus a grey halo.
- **The theme switch's scrollbar** changes as the circular reveal reaches it, not before.
- **Event cards** no longer push the events page sideways on a 390px phone, and wide tables in
  posts scroll in place.
- **The footer's current-page marker** works. Its colour utility used to lose to `.footer-meta a`.

### Removed - v2.1.0

- Emerald as an accent, the `dileepadev /.` lockup, and the text-on-emerald tokens.
- The outdated copies of the social covers and pillar icons under `docs/brand/`. Their sources live
  in `dileepadev`'s `docs/brand/`; this repo keeps the brand guide, design system and token sheet
  only.
- The page label that repeated the path and the title over every page.
- Unused styles: the profile window, the hero readout, project cards, `.card`, view tabs, series
  cards, the old event rows, list toolbar, filter status, two-up card grid and project grid, along
  with leftover draft markers and old-palette comments.
- The homepage's terminal-style section marker (`▍ About ────`), hidden on every page since the
  rail layout, with its markup and the `label` and `meta` props that fed it.
- Code nothing used: twenty v1 types in `lib/types.ts`, six subsection copy entries from the old
  Community section, and an unused curl command constant.

## [v2.0.2] - 2026-09-14

> [!NOTE]
> v2.0.1 took the ISR windows to an hour and the render count fell with them,
> but Active CPU kept climbing - because an hour was never measured against the allowance. This
> release sizes the windows from the budget, moves the social cards to build time, and declines
> the crawlers that were the traffic all along. See
> [issue #21](https://github.com/dileepadev/dileepa-dev/issues/21).

### Changed - v2.0.2

- **Every revalidate window is a day, and the number is arithmetic rather than taste.** The site
  prerenders ~150 pages and the traffic reaching them is almost entirely crawlers walking the
  sitemap, so a window of length `w` costs roughly `150 * (24h / w)` regenerations a day. At an
  hour that is ~3,600 a day, ~108,000 a month, and at the ~0.2s of Active CPU a render of this
  app costs, **~6 CPU-hours a month - still over the 4-hour Hobby allowance.** v2.0.1 moved to an
  hour because an hour looked generous next to five minutes; it was never checked against the
  budget. A day is ~150 a day, ~15 CPU-minutes a month, a 16x margin. Applied to `REVALIDATE` in
  `lib/api.ts`, `CONTENT_REVALIDATE` in `lib/content.ts`, and the five route segments that state
  their own - `/sitemap`, `/brand`, `/profile`, `/terminal` and `/blog/rss.xml`. The build now
  reports `1d` on all 39 entries, with no window left shorter.
- **`robots.txt` declines the bulk AI and SEO crawlers by name.** Roughly four humans a day read
  this site against thousands of automated requests, so nearly all the compute ever billed was
  spent rendering pages for crawlers. A day-long window caps what a crawl can cost, but the cap
  still scales with how many distinct pages get walked - declining the broadest crawlers is what
  turns a cap into headroom. **Search and social are deliberately untouched**: Googlebot, Bingbot
  and DuckDuckBot match the default rule, and so do `LinkedInBot`, `Twitterbot`, `Slackbot` and
  `facebookexternalhit`, which fetch the `opengraph-image` when a link is shared - blocking those
  would strip the preview card off every link handed to a recruiter. `Google-Extended` and
  `Applebot-Extended` are declined because each governs AI training only and neither affects
  Google Search or Siri. A `Crawl-delay` of 10 applies to the catch-all rule.
- **Every social card is drawn at build time rather than per request.** A metadata route always
  attempts build-time prerendering, but in a dynamic segment it has no list of slugs to prerender
  for, so all three `opengraph-image` routes bailed to on-demand rendering - visible in the
  v2.0.1 build output as `ƒ /blog/[slug]/opengraph-image`, and caught in production at
  `cache=MISS`. Every card was therefore a Satori layout pass and a resvg PNG encode **per
  request**, which is the most CPU-expensive thing this site can be asked for, and a crawler asks
  for one per post. Adding `generateStaticParams` - the same list each page already prerenders
  from - moves all 59 cards to once per deploy. The build output now reports them as `●`.
  `dynamicParams` stays open on the pages, so a record published since the last build still
  renders its card on demand.
- **The blog card reads `readingTimeMinutes` off the API record instead of the Git body.** It is
  the same number the page already prefers, but reading it meant calling `getPostContent`, which
  loads and parses *every* post to produce one integer - a GitHub tree, 22 raw files and 22
  `gray-matter` parses, spent on one line of a card.

### Fixed - v2.0.2

- **The junk-slug gate runs before the content load, not after it.** v2.0.1 added
  `SLUG_PATTERN` to stop a slug that cannot name a post from re-listing the content repository,
  but placed it *below* `getAllContent()` - which stopped the second full listing and left the
  first one standing. A cold instance asked for `/blog/robots.txt` still pulled a GitHub tree, 22
  raw files and 22 `gray-matter` parses before returning null. Production logs showed it exactly:
  a 404 answered by a serverless invocation logging `[content] 22 posts` on its way out. Parsing
  is CPU, and CPU is what the platform bills; the gate is first now, so such a slug costs a regex
  test. Verified against `next build && next start`: four junk-slug shapes, two cards and a post
  render, and **zero** `[content]` loads.

## [v2.0.1] - 2026-09-08

> [!NOTE]
> The site was over its Vercel Hobby Fluid Active CPU allowance - 4h 49m against 4h - while
> serving roughly four real pageviews a day. Every ISR revalidate window was shorter than the gap
> between two visits, so essentially every request found an expired entry, was served the stale
> body **and** spawned a background regeneration: ~1,500 server renders a day, and ISR saving
> nothing. See [issue #21](https://github.com/dileepadev/dileepa-dev/issues/21).

### Changed - v2.0.1

- **Every revalidate window is an hour.** `REVALIDATE` in `lib/api.ts` held `blog` at 300 and
  `content` and `events` at 900, and a page inherits the *smallest* window of any fetch in its
  tree - so the shortest of them set the window for the busiest routes on the site. Those numbers
  were shorter than the gap between two visits to a personal site, which is the whole failure:
  a window that expires before anyone arrives is never used twice, so the cache entry costs a
  render and returns a stale body. An hour is not a claim about how fresh the content should be,
  it is the point where a window outlives the gap between arrivals. Confirmed in the build output:
  every route now reports `1h` where the table previously ran from `5m` to `15m`.
- **The route segments that pinned their own shorter windows follow.** `app/sitemap/page.tsx` was
  300, and `app/brand/page.tsx`, `app/profile/page.tsx` and `app/terminal/route.ts` were 900. The
  production logs showed them regenerating 65-77 times a day for pages that change a few times a
  year.
- **Reads of the content repository are cached for an hour rather than five minutes.**
  `lib/content.ts` fetched the Git tree and every post body with `revalidate: 300`. Because
  `getAllContent` memoises into a module variable, exactly one page per worker actually performs
  those fetches - and *that* page inherited the five-minute window while every other route got an
  hour. It surfaced as a single blog post building with `5m` beside it, varying with build order,
  and it is invisible unless you read the revalidate column. Safe to lengthen on its own terms:
  the ref is pinned, and content at a pinned ref cannot change.

### Fixed - v2.0.1

- **An unknown blog slug returns `404` again instead of `500`.** `checkApiHealth` probed the API
  with `next: { revalidate: 0 }`, and an uncached fetch inside a route Next is serving from its
  prerender flips the page static → dynamic *at runtime* - which is not a fallback but a thrown
  error and a 500. The probe sat on exactly the path a missing post takes, so every unknown slug
  hit it: `/blog/robots.txt`, `/blog/${1}` and `/blog/blog/<slug>` were 500ing continuously. The
  probe is now cached for thirty seconds, which still catches an outage and cannot de-opt its
  caller.
- **The health probe is gone from `/blog/[slug]`, `/events/[slug]` and `/projects/[slug]`.** It
  had nothing to detect there: `optional()` rethrows anything that is not a 404, so an API outage
  never arrives as a missing record - it fails the render, and ISR goes on serving the last good
  copy. All the probe did on those three routes was turn every 404 into a 500. The index pages
  keep it, where `degradePage` swallows the failure and an empty list genuinely is ambiguous.
- **A slug that cannot name a post costs no network calls.** `getPostContent` fell back to
  `listRemote()` - a GitHub tree listing, one raw fetch per post and a `gray-matter` parse each -
  for anything it could not resolve. That is the right answer for a real post filed somewhere
  unexpected and a wildly expensive one for scanner traffic, which is what actually arrives:
  every probe for `/blog/robots.txt` re-listed the entire content repository. Post slugs are
  `YYYY-MM-DD-title` by the content contract, so a slug that is not is now answered from memory.
  A date-shaped one still gets both the direct read and the rescan behind it, so a post published
  since the last build resolves exactly as before.

## [v2.0.0] - 2026-09-01

> [!NOTE]
> The site absorbs the blog, gains projects and an event gallery, and is rebuilt against the platform design system. Content comes from FastAPI; post bodies come from Git.
> A pre-release review pass over metadata, accessibility, branding and performance. No new
> features; the changes below are corrections to what v2.0.0 already ships.

### Added - v2.0.0

- **The About cards, the speaker biographies and the speaking topics are served by the API.**
  Three blocks of copy that were constants in `lib/constants.ts` and
  `app/profile/_components/ProfileClient.tsx`: the six cards under the About section
  (`GET /pillars`), the two pre-approved bios on the speaker kit (`shortBio` and `fullBio` on the
  about record), and the sessions and talks beside them (`GET /speaking-topics`). Rewording any of
  them was a pull request and a deploy; it is a save in the admin now.
  **The constants stay, as the fallback.** Each block renders from the API where the API has
  anything and from the compiled-in copy where it does not - so the page reads the same before the
  collections are seeded as after, and an outage costs the section its editability rather than its
  content. A card's icon is a name from a closed set the spec declares, resolved to an imported
  component by an exhaustive map in `components/sections/About.tsx`; a name a newer API serves and
  this build does not know draws the default rather than nothing.
- **Security headers on every response**, set in `next.config.ts` so the posture ships with the
  code rather than with the host: a Content-Security-Policy, `X-Content-Type-Options`,
  `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and `Strict-Transport-Security`.
  The site previously sent none of them, while the API has carried a full set since v2.0.0.
  `script-src` keeps `'unsafe-inline'` because Next inlines its hydration payload on every page
  and Microsoft Clarity's loader is an inline bootstrap; removing it needs a per-request nonce,
  which needs middleware on every route, which would make all 109 statically generated pages
  dynamic. It still earns its place by naming the only three script origins the site may load
  from. `connect-src` names the API by reading `NEXT_PUBLIC_API_URL`, so repointing the site
  cannot leave the policy naming the old one. `Strict-Transport-Security` deliberately omits
  `includeSubDomains` - `blog.dileepa.dev` is retired and resolves to a registrar forward with no
  certificate, and the directive would be honoured there too.
  **The policy differs in development, and only there.** React's development build calls `eval()`
  to rebuild callstacks and drive other debugging features, hot module replacement is a WebSocket,
  Turbopack serves some chunks from `blob:` URLs, and `@vercel/analytics` fetches a debug build
  from `va.vercel-scripts.com` rather than the `/_vercel/…` path it uses in production. So
  `'unsafe-eval'`, `blob:`, `ws:`/`wss:` and that one host are added when `NODE_ENV` is
  `development` and never otherwise. React never calls `eval()` in a production build, so
  production keeps the stricter policy and loses nothing by it.
  Both policies were driven in a browser rather than reasoned about. Production: analytics loads,
  `window.gtag` and `window.clarity` are both live, and nothing is blocked. Development: the
  homepage, `/projects`, a project page, `/blog`, a post, `/events` and `/gallery` all report a
  clean console.
- **Post interactions** - a React · Comment · Share action bar under every article, with the
  counts summarised above it. Reactions (four kinds, one per reader, toggled by pressing the same
  one again), a view count de-duplicated per reader per 24 hours by the API, and comments with one
  level of replies that carry the same four reactions. Post pages are static, so all of it is
  fetched in the browser; `PostInteractions` owns the thread because the bar's comment count and
  the comment list are the same data.
- Reactions render as **emoji** rather than a custom icon set. The brand guide allows one accent
  hue and no second, and emoji carry colour as content - like a photograph - without entering the
  palette. Colour appears only once a reader has reacted; until then the trigger is a neutral line
  icon, which is what keeps a page of comments calm.
- Video descriptions on `/videos` and on the homepage, and the search matches them.
- **`/projects` and `/projects/[slug]`** - the projects the API gained in v2.0.0. Featured ones
  appear under Work on the homepage.
- **The blog reader.** `/blog`, `/blog/[slug]`, `/blog/tags/[tag]` and `/blog/rss.xml`, with a
  table of contents, share links, series navigation and "Read next". Post metadata comes from
  the API and post bodies are read from `blog-dileepa-dev` at build time, joined by slug - see
  `content-pipeline.md`. Once a build ships, nothing at runtime can take the blog down.
- **The event gallery** - `/gallery`, and a section on the homepage. A flat grid of
  `events[].photos` across every event, newest first, each tile linking to the event it came
  from. There is no `/photos` resource behind it and there should not be one: a photograph has no
  life of its own away from the event it was taken at, and the caption needs the event's title
  and date to mean anything.
- Sitemap covering the blog, projects and events. JSON-LD `BlogPosting` on posts and
  `schema.org/Event` on event pages.
- The portrait-based favicon set, web manifest, and a 1200×630 Open Graph card, vendored from
  `dileepadev/docs/brand/`.
- `NEXT_PUBLIC_SITE_URL`, so canonical URLs, the sitemap and the RSS feed are composed from the
  origin the app is actually served from.
- **`curl -L dileepa.dev` renders the profile in a terminal.** `proxy.ts` matches `/` and nothing
  else, reads the User-Agent, and rewrites known terminal clients - curl, wget, HTTPie, xh,
  PowerShell - to `app/terminal/route.ts`, which serves `text/plain` with ANSI colour. The route is
  also a stable URL of its own at `/terminal`, for a client the sniffer does not recognise.
  **Nothing a browser sees changed.** An unmatched request falls through `NextResponse.next()` to
  the same prerendered homepage it got before, with no added header and no modified response.
  Crawlers are unmatched by construction: Googlebot, Bingbot and Slack's unfurler all send
  browser-shaped agents, so they index the real page. HTTP *libraries* - `python-requests`,
  `okhttp`, `node-fetch` - are deliberately excluded too. Those are scripts rather than a person at
  a prompt, and handing them a different body than a browser gets is indistinguishable from
  cloaking.
  The content is composed in `lib/terminal.ts` from the same `api.*` calls the homepage uses,
  through the same data cache, so there is no second copy of the profile to keep in sync and the
  output degrades exactly the way the page does - a dead collection costs one section, not the
  response. `lib/ansi.ts` holds the colour and the fixed-width layout; width is measured against
  visible columns rather than string length, because an escape code occupies bytes without
  occupying a column. Emerald stays the only accent, at the Emerald Bright stop: a terminal is a
  dark surface by overwhelming default and its background cannot be detected over HTTP. `?nocolor`
  drops every escape code for anyone that assumption is wrong for.
  **`-L` is part of the advertised command, and not for style.** `curl dileepa.dev` resolves to
  `http://dileepa.dev`, and Vercel answers plaintext HTTP on a custom domain with a `308` to the
  HTTPS origin - at the edge, before any code in this repository runs. curl does not follow
  redirects unless asked, so the bare command prints Vercel's `Redirecting...` body. There is no
  application-level fix; the redirect is not ours to remove. `curl https://dileepa.dev` reaches
  HTTPS directly and needs no flag.
- **A streamed boot sequence, played by default.** `curl -L dileepa.dev` writes its response down
  a chunked stream with pauses between the chunks; curl prints bytes as they land, so the pauses
  become timing. The wordmark types itself in, four boot steps spin and resolve, a bar fills, and
  it settles into the same document the static route serves - about two and a half seconds, then
  exit 0. `lib/terminal-intro.ts`.
  **The trade it makes, stated plainly.** The server cannot tell whether the reader's `stdout` is a
  terminal or a file: curl answers `isatty` locally and sends nothing about it, so
  `curl -L dileepa.dev > profile.txt` is indistinguishable on the wire from a person watching their
  screen, and the animation lands in the file. Playing by default trades that case for the common
  one, and `?static` (or `?fast`, `?now`, `?nointro`) skips it. `?nocolor` implies a skip, because
  someone who turned the escape codes off is piping and should not have to pass two flags to say
  one thing.
  Redraws use carriage returns rather than cursor-up sequences, so a redraw can only overwrite the
  line it is on. Only terminal clients are animated - a browser at `/terminal` gets the document
  at once, since it cannot render a redraw. `lib/terminal-client.ts` now answers "is this a
  terminal?" for both the proxy and the route, so the two cannot drift apart.
- **The masthead is the wordmark drawn large in block characters**, in a double-ruled box, with
  the name, role and status centred beneath it. `lib/wordmark.ts`.
  The brand rule survives the change of scale - the wordmark takes the neutral foreground, the
  `/.` takes emerald, and the two never swap - which is why `renderWordmark` hands back the two
  halves separately instead of one joined string. The font is hand-built on a 6-row body at
  proportional widths rather than borrowed from ANSI Shadow: its 8-to-9-column glyphs put "dileepadev" past
  75 columns before the mark, and widening the document to fit a banner would let the decoration
  set the measure for the content. The six rows are an ascender zone for `d`, `l` and the dot of
  the `i`, four rows of x-height, and a descender for the `p` - the lockup is lowercase everywhere
  else on the platform, and a 5-row block would set it in caps and render the wrong word.
  Glyphs are proportional, not monospaced. `i` is one column of ink and `d` is four, so a fixed
  cell width leaves the `i` with dead columns to its right and the word renders as `di leepadev`:
  two blank columns between `d` and `i`, four between `i` and `l`, from a table that looks regular
  in the source. Each glyph is exactly as wide as its ink and `GAP` is the only space between them,
  so every inter-letter gap is two columns by construction rather than by tuning each cell. The `/.` is a single glyph, because composing it from a slash and a full
  stop puts the inter-letter gap between them and it reads `/ .`.
  In the boot sequence the masthead wipes down one row per frame. A row is written once and never
  touched again, so the block builds itself in place - a left-to-right column fill would mean
  repainting all five rows every frame, which needs cursor-up and reintroduces everything the
  carriage-return-only rule exists to avoid.
- **The static rendering was reworked.** Section headings rule out to the right edge, so every
  section shares a column with the header panel and the colophon instead of trailing off ragged.
  The panel has rounded corners and now carries the name, role, location and an emerald status dot
  - it is the identity card rather than a box with a mark in it. The tool list is separated by
  middots and wrapped by item rather than by word, because word wrapping splits "Claude Code" and
  strands a bare middot at the start of the next line.
- **The footer says the site answers `curl`.** One dim mono line beside the copyright, in
  `components/ui/CurlHint.tsx`, that copies the command when clicked. It sits outside the footer's
  link row on purpose - that row is navigation, and this is not a seventh place to go.
- **One place that composes page metadata**, `lib/metadata.ts`. Next merges metadata per key
  rather than per field, which made hand-written page metadata fail in two directions at once: a
  page that declared no `openGraph` inherited the homepage's entire card, and a page that declared
  one replaced the layout's outright and lost `siteName`, `locale` and the default image with it.
  `pageMetadata()` takes what a page actually knows - a title, a description, a path, optionally an
  image and article dates - and returns the whole set.
- **`Item` takes a `headingLevel`.** An item title is `h3` under a section heading on the homepage
  and `h2` on an index page, where the list is the page and there is nothing between it and the
  `h1`. `.item-title` carries the H3 type step either way, so only the outline changes.
- **A bounded retry on `429`** in the API client, honouring `Retry-After`. The API allows sixty
  requests a minute; a build renders 150 pages across seven workers.
- **`getPostContent` retries a thrown fetch, not just a bad status.** Four builds died in one
  afternoon on ten-second connect timeouts to `api.github.com` and `raw.githubusercontent.com`,
  before any other change on this branch. undici raises `UND_ERR_CONNECT_TIMEOUT` as a
  `TypeError: fetch failed`, so a retry that only inspects `response.ok` never runs.
  `fetchRetrying` in `lib/content.ts` catches the throw as well as retrying `429` and `5xx`, and
  wraps the tree listing, the per-file read and the on-demand read below. A `404` is not
  retried - it is a real answer.
- **A post published since the last build resolves without a redeploy.** `getPostContent` reads
  the file directly from `blog-dileepa-dev` at `BLOG_CONTENT_REF` when the build-time map misses,
  and `/blog/[slug]` reopens `dynamicParams` to let an unknown slug reach it. Both the tree read
  and the direct read carry a 300s `revalidate` rather than the build-time cache, so a slug that
  resolves once does not have to hit GitHub again for five minutes.

### Changed - v2.0.0

- **The link-in-bio page moved from the footer to the Contact section.** `links.dileepa.dev` was
  a row in the footer's Elsewhere column; Projects now occupies that slot, and the link sits
  beside the contact address instead - which is where a reader is already looking for a way
  through. Deliberately not `--brand`: the email above it is that surface's single accent, and a
  second emerald link beside it is exactly the scattering the brand guide rules out. It takes the
  muted body colour and the external arrow every outbound link on the site already gets.
- **The layout reference is implemented, not approximated.** The 760px measure, the floating nav
  pill, the section rhythm, the entry and item grids, the subsection rule and the footer are
  reproduced in `app/globals.css` against the semantic tokens - because "the same layout" is a
  thing that has to keep being true after the next edit. Two deliberate departures, both from
  `design-system.md` §2: the reference's `<style>` block carries v1.0 tokens and a second accent
  hue, and it uses font weights 600 and 800.
- **The homepage is the site.** Everything is a section on it, in the reference's order: hero,
  about, work, education, community, contact. The index pages exist for the full lists.
- **The hero display heading is the tagline, not the name.** What someone does is the useful
  thing to read first; the name belongs beside the portrait, where it identifies the face.
- Section labels are words - "Work" - rather than `01 / work`. Numbering makes the page claim an
  order it does not have and breaks the moment a section is added in the middle.
- **`/sessions` is `/events` again.** The v2.0.0 branch briefly renamed the resource; `/events`
  was already the published URL and the rename bought nothing. `/sessions` redirects, for links
  shared from a preview deployment.
- **Configuration is split by environment** - `.env.development` and `.env.production`, each
  complete on its own, matching how `api-dileepa-dev` splits its. There is deliberately **no
  `.env.local`**: it would override both and reintroduce the "which file won?" question the split
  exists to answer.
- Brand tokens are imported through Tailwind 4 `@theme`; Manrope and JetBrains Mono load through
  `next/font` at weights 400, 500 and 700 only. No hard-coded hex in any component.
- Post bodies are read recursively. Posts are grouped `posts/<year>/<month>/<slug>.md`,
  and the Git trees API with `recursive=1` reads the whole tree in one request rather than one
  per month. The response's `truncated` flag is checked rather than assumed - a silently short
  list looks exactly like posts having been deleted.
- Markdown images render as a plain `<img>` rather than through `next/image`. Posts embed images
  by absolute URL from whatever host they are on, and `next/image` accepts only the hosts in
  `next.config.ts`, which is Cloudinary and nothing else. Routing them through it would make a
  post fail the build for citing a screenshot from someone else's documentation.
- **The two JSON-LD nodes are joined.** `Person` and `WebSite` described the same thing and said
  nothing about each other; they now carry `@id` fragments on the canonical origin and the site
  names the person as its `publisher`. The person gains `alternateName: "dileepadev"` - the handle
  carries as much recognition as the name and now sits in the page title too - plus `address` from
  the about record, and the site declares `inLanguage`.
- **One social card design, everywhere.** The generated per-record cards were a second design
  sitting beside the official cover artwork. `lib/og/card.tsx` now draws the same terminal window -
  same chrome, same lockup, same palette - with the record supplying the command line's path and
  the title. The card's fonts changed with it: JetBrains Mono replaces Manrope in `lib/og/`,
  because the design is entirely mono and two faces rather than four keeps the bundle inside
  `@vercel/og`'s 500KB ceiling.
- **The six About cards carry the brand marks**, not Lucide. `docs/brand/icons/` is the source;
  `components/icons/PillarIcons.tsx` ports the `-symbol.svg` variant, which strokes `currentColor`
  so each mark follows the theme rather than being right on Carbon and a contrast failure on
  Paper. The API's twelve `PillarIcon` names collapse onto the six marks by concept, so a card
  cannot fall back into a different icon system mid-grid.
- **Brand guide §3.2 now says why there is no SVG favicon**, rather than only that the favicon is
  the portrait. A vector mark was built and checked at 16px before being rejected - it is legible,
  so the section's original "smudge" reasoning is not what settles it. One identity across every
  surface does. The note is there so the audit tip that prompted it does not reopen the question.
- **The site title carries the role and the handle**: `Dileepa Bandara - AI Engineer |
  @dileepadev`, where it was 29 characters of a ~60-character result. The handle is last on
  purpose: `dileepadev` is the lockup, the manifest `short_name` and the GitHub org, and the
  `dileepa.dev` domain does not cover it - but "Name (@handle)" is X's and GitHub's own
  profile-title format, and putting it after the name makes a result read as a social profile
  and pushes the strongest keyword out of the front. `AI Engineer` stays title case: it is the
  name of the role, and the brand guide's sentence-case rule has always excepted proper nouns.
  The four documents that state that rule now name this one and draw the line - the role is a
  proper noun, the discipline ("AI engineering") is not.
- **The homepage description is the owner's own sentence**, `taglineDescription` from the about
  record, which is also what renders under the hero. A snippet that matches the first line a
  reader sees on the page beats one written for the snippet, and the previous text was a framing
  invented here from the speaking topics rather than anything the site says about itself.
- **Brand tokens re-vendored at v2.1.0** and `app/globals.css` trimmed to match. The override block
  restored the neutral ramp, the radius scale, the type steps, the control height, the hairline,
  both border weights, the button fill and every derived interaction token - about a hundred
  declarations that the reconciled sheet now sets identically. Four font variables, the two
  `--on-emerald-*` stops and `--track-wide` are what genuinely differ, and all that is left.
- **The 500 and 503 screens are components, not copies.** `app/error.tsx` carried its own inline
  version of both; the 503 there had already lost the gateway-host row the real one shows, and the
  two 500s disagreed on their button copy. Both now render the same components every other route
  renders, and "Go to the homepage" / "Explore the sitemap" read the same everywhere.
- **`/brand` reads the live metadata instead of restating it.** The social-card preview and the
  documented metadata snippet both hard-coded the title and description, and had drifted from the
  real values three times. Both now interpolate `SITE_CONFIG`, so they cannot disagree with what
  the page head actually emits.
- The favicon previews on `/brand` are served as the files themselves rather than through the
  image optimizer - a re-encoded copy of an icon is not the icon on a page whose job is to show
  what ships.
- Tag pages filter the full post set instead of issuing a query per tag, which is sixty-eight
  fewer requests per cold build.
- `README.md` no longer lists Framer Motion or React Icons, neither of which is installed or used.

### Fixed - v2.0.0

- **`NEXT_PUBLIC_API_URL` was used verbatim, so two near-invisible dotenv mistakes would have
  broken every request.** A trailing slash builds `https://api.dileepa.dev//projects`, which the
  API 404s rather than collapsing - the site would render as though every collection were empty,
  with nothing in the console to say otherwise. And because this value is inlined into the browser
  bundle, an `http://` host is not merely a plaintext hop but mixed content on an HTTPS page,
  which browsers block outright: every client-side fetch on the blog - views, reactions, comments
  - would fail with no request sent. `normalizeApiUrl` in `lib/api.ts` strips trailing slashes and
  upgrades remote `http://` to `https://`, leaving `localhost` alone where plaintext is correct.
  The committed values were already right; this makes them not have to be.

- **A collection response is checked before it is unwrapped.** v1 returned a bare array from its
  collection endpoints, and reading `.items` off one yields `undefined` - with the crash landing
  wherever the caller first maps over it, which is a stack trace pointing at a page component for
  a problem two layers away. A wrong `NEXT_PUBLIC_API_URL` now produces an `ApiError` naming the
  endpoint and the likely cause.

- **The two same-site slug redirects are implemented.** Both posts were renamed after
  publication and both old slugs were live long enough to be shared, so
  `2026-08-06-zero-to-agent-microsoft-foundry-series-kickoff` and `2026-02-11-welcome` now
  redirect to their current slugs. The first lived in the blog's deleted `astro.config.mjs` and
  would have gone with it. Both were driven in a browser and return a single hop.
- **`rel=canonical` is composed rather than trusted.** The canonical tag, the Open Graph url, the
  `BlogPosting` JSON-LD, the RSS feed and the sitemap each read `post.canonicalUrl` and fell back
  to a composed URL - five copies of the same expression. That field is stored, and a row written
  before the v2.0.0 URL rewrite still names `blog.dileepa.dev`, a host that is retired rather than
  redirected: a canonical pointing at it asks search engines to prefer a dead URL over the live
  one. `lib/format.ts`'s `postUrl` honours a stored value only when it is already on this origin,
  so the tag is correct whether or not the production rewrite has run.
- **JSON-LD is escaped before it is embedded.** Both structured-data blocks went into the page
  through `JSON.stringify` and `dangerouslySetInnerHTML`. `JSON.stringify` does not escape `<`, so
  a `</script>` anywhere in a title, summary or speaker name would close the tag and let the rest
  parse as HTML. Those fields are admin-written today, which is why this is hardening rather than
  a fix, but the escape belongs in place before one of them is sourced from somewhere else.

- **Every blog post 404'd in a production build while `/blog` listed all eighteen.** Post bodies
  are read from `blog-dileepa-dev` at `BLOG_CONTENT_REF` under `posts/`, and that directory only
  existed on the blog repo's `feat/v2.0.0` branch - on `main` the posts were still Astro content
  at `src/content/posts/*.mdx`. The tree filter matched zero files, `getPostContent` returned
  `null` for every slug, and each post page fell through to `notFound()`. Because post *metadata*
  comes from the API rather than from Git, the index was unaffected, which is what made it look
  like a rendering bug rather than a configuration one. The content move is now on the blog
  repo's `main`.
- **An empty post set now fails the build.** `lib/content.ts` treated zero files as an empty blog
  and carried on, so the failure above shipped as eighteen prerendered 404 pages and a green
  build. It raises an error naming the repository, the ref and the posts directory instead, and
  logs the source and post count on a successful load.
- **`/blog/[slug]` closes `dynamicParams`.** A body cannot be fetched for a slug that was not in
  the set at build time, so an unknown slug cost a live API call and a content lookup before
  404ing - and Next served that 404 as a client-rendered shell with an empty `<body>`. The router
  now rejects the slug and `not-found.tsx` renders on the server.
- **404 pages sit beside the routes that raise them.** `app/blog/[slug]`, `app/projects/[slug]`
  and `app/events/[slug]` each have a `not-found.tsx` naming what is missing, sharing one
  `NotFoundPage` component with the root one so four copies cannot drift.
- **Every preview deployment shipped a broken `og:image`.** `metadataBase` and every absolute URL
  came from `SITE_CONFIG.url`, so a preview described itself with the production origin and its
  card resolved to `https://dileepa.dev/og.png` - a file production does not have while it is
  still serving v1. `METADATA_ORIGIN` follows the deployment on preview and the canonical site
  everywhere else, so a card can be checked before it ships rather than after. `SITE_CONFIG.url`
  keeps its old meaning and its old value for the media kit, the terminal profile, `llms.txt`,
  the sitemap and the feed.
- **The search snippet was too thin to be used.** The homepage title was 29 characters of a
  ~60-character result and the description 63 of ~155, which is short enough that Google composes
  its own. `metaDescription` is separate from `description` because the short line is UI copy -
  the hero falls back to it as a display heading - and a sentence sized for a search result is
  wrong there. The seven index pages' titles and descriptions were lengthened the same way;
  `meta.title` is metadata-only, so no visible heading changed. All eight descriptions are sized
  to the social card's ~125-character truncation rather than the search snippet's ~155: an
  ellipsis through a shared link is a worse failure than an unused half-line in a result.
- **The CSP blocked Vercel's own preview toolbar.** `script-src`, `style-src`, `font-src`,
  `img-src`, `connect-src` and `frame-src` now allow `vercel.live` and the Vercel script and font
  hosts it loads, so the feedback toolbar and Vercel's own preview chrome work on a deployed
  preview rather than only on `next start`.
- **`favicon.ico` sat on a different field colour than every PNG beside it** - `#CBC4BA` where the
  vendored set, and the portrait itself, sit on `#D2D2D2`. Visible in a browser tab next to any
  other surface. It is now built from the vendored `favicon-16x16`, `favicon-32x32` and
  `android-icon-48x48` PNGs packed into one container, so the colour comes from the same source as
  the rest of the set - and it gains 16px and 32px entries where it previously carried one 48px
  image.
- **Twenty-nine of sixty-eight tag pages were empty.** `generateStaticParams` returned
  `encodeURIComponent(tag)` and Next encoded it again, so `"Advanced Git"` arrived as
  `"Advanced%20Git"` after one decode - a string no post carries. The page rendered that as its
  heading and reported that no posts carry the tag. Tags without spaces encode to themselves,
  which is why it looked like missing content rather than an encoding fault.
- **Every index and static page shared the homepage's social card** - same `og:title`, same
  `og:description`, same `og:url` - and **every blog post, project and event shipped with no card
  image at all**. `/profile` put an 800×800 portrait behind `summary_large_image`, which every
  platform crops to 1.91:1.
- **`/404`, `/500` and `/503` were indexable and canonicalised to the homepage.** All three now
  carry their own title, description and canonical, and `noindex` - `/404` excepted, where Next
  reserves the route name and supplies its own; the file records why rather than exporting
  metadata that does nothing.
- **Non-interactive chips showed a hover state.** The `Chip` component was right and the token
  sheet underneath it was not: an unscoped `.chip:hover` reached every chip regardless, and a
  `cursor: default` utility cancels the cursor and nothing else.
- **Heading order skipped a level on every index page** - `h1` straight to `h3`.
- **`/brand` failed contrast in two places and Label in Name in twenty.** The Error and Warning
  swatches set white on their fill (3.9:1 and 3.2:1); a metadata line used `--fg-muted` at 80%
  opacity at 11px (4.2:1). Sixteen ad-hoc type sizes on the page that documents the type scale are
  now `--text-label`. Each swatch's `aria-label` replaced its visible text rather than containing
  it, so the words a reader can see were not the words that activate the control.
- **The LCP image on `/gallery` had no priority hint** and `sizes` understated the tile by a third
  - a 240px variant in a 332px slot. `priority` is deprecated in Next 16 and does not do what
  `fetchPriority` does; both are now used where each belongs.
- Search and comment inputs had neither `id` nor `name`, and the sitemap filter had no accessible
  name at all.
- A cold build silently prerendered empty pages when the API rate-limited it - the exact failure
  `lib/api.ts` was rewritten to stop making silent.
- `"Leveraging"` in a speaking-topic summary, which the brand rules ban.
- `browserconfig.xml` used `#0D0D0D` - the surface stop, not the page foundation the tile shares
  with `theme-color` and the manifest.
- The web manifest's description was a third wording of a sentence that already exists once, and
  it declared no `id`, `scope`, `lang` or `orientation`.
- `robots.txt` allowed the system routes and the API proxy.
- Documentation that had drifted from the code: `AGENTS.md` still described `/blog/[slug]` as
  closed to unbuilt slugs, and the docstring above `dynamicParams = true` still argued for closing
  it; `Subsection`'s comment described an uppercase, accented title that the CSS does not draw.

### Removed - v2.0.0

- **`X-Powered-By: Next.js`** - named the framework on every response, and nothing read it.
- **Blog banners.** Posts carry no image of their own; anything a post shows is an ordinary
  Markdown image in the body. Photographs appear in exactly two places on this site - the hero
  portrait and the event gallery - and keeping that budget small is what makes a page of
  photographs read as a deliberate section rather than decoration.
- **Video thumbnails.** `/videos` lists titles and dates and links out. A wall of YouTube
  thumbnails is neither of the two permitted places, and those images are not on an allowed host.
- **The `mask-icon` link.** It pointed at a PNG, and Safari's pinned-tab icon has to be a
  monochrome SVG carrying a `color` attribute - so the tag added a line to every page's head and
  did nothing. Safari 12 and later use the ordinary favicon regardless.
- `@next/third-parties`, which nothing imports, and a direct `shiki` dependency pinned a major
  version behind the copy `@shikijs/rehype` actually uses - two Shiki installs, one of them dead.

## [v1.3.0] - 2026-03-03

### Added - v1.3.0

- Redesigned personal website **from the ground up** with a stronger visual identity.
- Initialized base project with **Next.js 16**.
- Implemented API-driven content fetching.
- Developed comprehensive key sections: `Navbar`, `Hero`, `About`, `Experience`, `Education`, `Community` (Communities, Events, Video Content, Blog Content), `Connect`, and `Footer`.
- Created dedicated pages: `Home`, `404`, `Communities`, `Events`, `Videos`, and `Blog`.
- Defined and applied a consistent **design system** (spacing, typography, colors).
- Enhanced UI with subtle, performance-friendly animations and micro-interactions.
- Integrated analytics and monitoring suite:
  - **Vercel Web Analytics**
  - **Vercel Speed Insights**
  - **Microsoft Clarity**
  - **Google Analytics**

### Changed - v1.3.0

- Refactored component architecture for better reusability and maintainability.
- Improved visual hierarchy and content readability.
- Optimized responsiveness across all screen sizes.
- Enhanced accessibility with better contrast, focus states, and semantic markup.
- Ensured full parity between **dark** and **light** modes.
- Validated and optimized SEO metadata and social sharing previews.

### Removed - v1.3.0

- Cleaned up unused styles, components, and assets.

## [v1.2.0] - 2026-01-15

### Added - v1.2.0

- Initialized base project using **Next.js 15**.
- Implemented core layout sections: `Navbar`, `Hero`, `About`, `Experience`, `Education`, `Community`, `Connect`, and `Footer`.
- Added API data fetching for dynamic section content.
- Integrated contact form with **email configuration** via Resend.
- Added SEO metadata for improved search visibility.
- Introduced analytics and performance tools:
  - **Vercel Web Analytics**
  - **Vercel Speed Insights**
  - **Microsoft Clarity**
  - **Google Analytics**

### Changed - v1.2.0

- Refactored routing logic to use a **single-page scrollable layout**.
- Updated the **navbar** to support in-page scroll instead of navigation between routes.
- Redesigned **header** and **footer** for improved aesthetics and accessibility.
- Standardized and refined **theme styling** for consistency across components.
- Applied accessibility improvements and layout responsiveness across screen sizes.

### Fixed - v1.2.0

- Resolved layout issues related to **padding and margins** in multiple sections.
- Ensured compatibility and readability in both **dark** and **light** modes.
- chore: Upgrade to 1.1.1 - package.json
- Add Experience Page - Career Break & RSL
- Add Education Page - Postgraduate Education
- Add Media Page - Missing event details
- Add missing achievements
- Add MLSC - NIBM

## [v1.1.0] - 2026-01-15

### Added - v1.1.0

- New font to Inter
- Add pageHeaderTheme

### Changed - v1.1.0

- Update dependencies
  - version [1.0.1 -> 1.1.0]
  - next [13.5.4 -> 14.1.4]
  - react-icons [4.11.0 -> 5.0.1]
  - react-toastify [9.1.3 -> 10.0.5]
  - resend [2.0.0 -> 3.2.0]
  - next-themes [0.2.1 -> 0.3.0]
  - @vercel/analytics [1.1.1 -> 1.2.2]
  - autoprefixer [10 -> 10.0.1]
  - eslint-config-next [13.5.4 -> 14.1.4]
  - tailwindcss [3 -> 3.3.0]
- Update header and footer
- Update home page
- Update experience pag
  - Add Projects section
  - Add Tools & Technologies section
  - Update latest experience data
  - Add new 4 sections
  - Update theme details & ItemCards
  - Update interface & links
- Update about page
- Update about cards
- Add achievements section
- Add section for LinkedIn recommendations
- Update education page
  - Add new cards and layout design
- Update media page
  - Add event highlights
  - Remove banner and log details
- Update connect page
  - Change section layout format
- Update documents
  - Update README.md
  - Remove extra inputs from ISSUE_TEMPLATE/feature_request.md

### Fixed - v1.1.0

- Replace unsupported links
- Experience page missing items
  - Fix WingzDev dates
  - Add missing tools & technologies
  - Fix broken links in communities

## [v1.0.0] - 2026-01-14

### Added - v1.0.0

- Initial production release of the personal website (`v1.0.0`).
- Core layout components: Navigation Bar, Main Body layout, Footer, and Theme Switcher (light/dark mode).
- Primary website sections: Home, About, Education, Experience, Media, and Connect.
- Responsive design across devices and browsers.
- Optimizations for performance, accessibility, and loading speed.

<!-- e.g., -->
<!-- Unreleased -->
<!-- v2.0.0 -->
<!-- v2.1.1 -->
<!-- v2.1.0 -->
<!-- v2.0.2 -->
<!-- v2.0.1 -->
<!-- v1.3.0 -->
<!-- v1.2.0 -->
<!-- v1.1.0 -->
<!-- v1.0.0 -->
<!-- v0.0.1 -->

[Unreleased]: https://github.com/dileepadev/dileepa-dev/branches
[v1.0.0]: https://github.com/dileepadev/dileepa-dev/releases/tag/v1.0.0
[v1.1.0]: https://github.com/dileepadev/dileepa-dev/releases/tag/v1.1.0
[v1.2.0]: https://github.com/dileepadev/dileepa-dev/releases/tag/v1.2.0
[v1.3.0]: https://github.com/dileepadev/dileepa-dev/releases/tag/v1.3.0
[v2.0.0]: https://github.com/dileepadev/dileepa-dev/releases/tag/v2.0.0
[v2.0.1]: https://github.com/dileepadev/dileepa-dev/releases/tag/v2.0.1
[v2.0.2]: https://github.com/dileepadev/dileepa-dev/releases/tag/v2.0.2
[v2.1.0]: https://github.com/dileepadev/dileepa-dev/releases/tag/v2.1.0
[v2.1.1]: https://github.com/dileepadev/dileepa-dev/releases/tag/v2.1.1
