# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal brand and content-authority site for ابراهیم زرفشان (Ebrahim Zarfeshan),
a business-systems and AI consultant. Persian, RTL, Next.js 15 App Router.

**All user-facing text is Persian.** Code, comments, commit messages in this file's
conventions, slugs and identifiers are Latin. There is no i18n layer and none is wanted.

## Commands

```bash
npm run db start          # local Postgres on port 55432 — required before dev/build
npm run dev               # http://localhost:3000
npm run build             # reads the database during static generation
npm run typecheck         # tsc --noEmit
npm test                  # vitest, lib/**/*.test.ts only
npm run test:e2e          # playwright; needs a BUILT app already running
npm run db stop
```

`npm run db` proxies `tools/db/pg.ps1` (`init|start|stop|status|psql`). The cluster
lives outside the repo at `C:\Users\Nadimico.com\pg`. Port 55432 is deliberate — it
must not collide with a standard install.

Single test file / single test:

```bash
npx vitest run lib/content/bio.test.ts
npx vitest run -t 'rolls over at Nowruz'
npx playwright test e2e/newsletter.spec.ts --project=desktop
```

Playwright uses the **system Chrome** (`channel: 'chrome'`), not a downloaded
Chromium. It does not start the server; bring one up first:

```bash
npm run build && npx next start -p 3210 > server.log 2>&1 &
npm run test:e2e
```

`server.log` matters: the newsletter specs recover the confirmation token from it,
because tokens are hashed before storage and never appear in a response.

Asset regeneration (rarely needed, all deterministic):
`npm run fonts` · `npm run logo` · `npm run photos` · `npm run renders`

## Architecture

### Public / admin separation is enforced by module, not by discipline

`lib/content/queries.ts` filters `status: PUBLISHED` **and** `publishedAt <= now`
on every read. `lib/admin/queries.ts` does not filter at all — the admin must see
drafts. They are separate modules precisely so a public page cannot accidentally
import a query that leaks unpublished work. Keep them separate.

Scheduled posts go live without a rebuild because the publish filter re-evaluates
`NOW()` per request; `dynamicParams` is on so a slug not present at build time still
renders.

### Auth: three layers, only one is the boundary

1. `middleware.ts` — checks a session **cookie exists**. Edge runtime, no database,
   no signature check. It is a cheap redirect, *not* security.
2. `app/admin/(protected)/layout.tsx` — calls `currentUser()`. **This is the real
   boundary.** The login page sits outside this route group so it cannot redirect to
   itself; it also uses `currentUser()`, not `auth()`, or a disabled account's still-
   valid cookie loops between the two.
3. Every server action (`lib/admin/actions.ts`, `lib/admin/cms-actions.ts`) and the
   media API call `requirePermission()` themselves. Server actions are POST endpoints
   whether or not a page renders their form. Admin pages call `guard(permission)`.

`currentUser()` re-reads the account from the database on every request — the JWT
is only an id. A disabled user or a changed role takes effect immediately.

Roles: ADMIN / EDITOR / AUTHOR, matrix in `lib/admin/permissions.ts` (unit-tested).
The first ADMIN is created via `npm run admin:create`; others in `/admin/users`.
No signup, no email password reset. The last active ADMIN cannot demote themselves.

`DUMMY_HASH` in `lib/auth.ts` must remain a **real** Argon2id hash. A hash-shaped
fake is rejected on parse in a fraction of the time, and the timing gap tells an
attacker which addresses have accounts. Its parameters must match
`tools/db/create-admin.mjs`.

### CMS — site copy, media, pages (docs/CMS.md)

Every visible string on the main pages, every button/link, the menus, footer,
contact channels, projects list and per-page SEO is a **section** in
`lib/cms/registry.ts`: fields + the shipped copy as defaults. Stored in `settings`
as `content:<key>`; read with `await getSection('<key>')` (`lib/cms/content.ts`,
one query per request). `normalize.ts` falls back per field on read and validates
strictly on save; the admin form is generated from the same field list. To add
editable copy: add the field + default to the registry, read it in the component.
Never hardcode a visitor-facing string that already has a section.

- Inline syntax in copy (`lib/cms/tokens.ts`): `*accent*`, `**bold**`, `[a](/b)`,
  newline, `{{years:1380}}`, `{{year}}`. No HTML path. Render with `<Inline>`.
- Hrefs are checked by `isSafeHref` (no `javascript:`/`data:`/`//host`).
- Saving calls `revalidatePath('/', 'layout')` — static pages refresh too.
- Media: bytes in Postgres (`media`), served by `app/media/[id]/[name]`, immutable
  cache. Uploads go through `/api/admin/media` (route handler: actions cap at 1 MB),
  type sniffed from bytes (`lib/media/detect.ts`, SVG refused), re-encoded to WebP
  by sharp, EXIF stripped. In-use files cannot be deleted (`mediaUsage`).
- Free pages: `Page` model, route group `app/(cms)/[slug]` — deliberately *not*
  under `(site)`, whose `loading.tsx` streams a 200 before `notFound()` can set 404.
  A page with slug `privacy`/`terms` replaces that built-in page.
- Articles keep up to 50 `ArticleRevision`s (manual saves only), have cover/alt,
  OG image, canonical URL, noindex; `/admin/preview/*` renders unpublished MDX.
- `AuditLog` gets a row from every admin mutation (`lib/admin/audit.ts`).

### Design tokens are the only source of colour and size

`app/globals.css` defines semantic roles (`--bg`, `--text-muted`, `--border`,
`--accent`, `--solid-bg`…) and `@theme inline` maps them to Tailwind utilities.
Components use `bg-bg-raised`, `text-text-muted`, never a hex value or a raw brand
colour.

Three rules that are easy to break and were broken at least once each:

- **No `left`/`right` in CSS.** Logical properties only. Tailwind's logical utilities
  are `start-*`, `end-*`, `ms-*`, `me-*`, `ps-*`, `pe-*`, `inset-y-*`. The CSS
  property names (`inset-inline-start`, `border-inline-start`) are **not** class
  names and silently produce nothing.
- **Gold is never text on a light background** — 2.10:1, fails AA. It is a surface,
  a rule, or a mark. It *is* allowed as text on `--forest` (4.71:1).
- **Dark sections need `.tone-inverse`**, which redefines the semantic roles for a
  dark ground. Hand-picking colours there produces unreadable muted text.

Tailwind scans source text, so a constructed class name (`bg-${x}`) produces no CSS.
Write the full name.

### v3 redesign — minimal, light, calm

The v3 redesign (1405/07/24, from the owner's five-page reference pack) replaced
the night-ground v2 look: light paper, forest-green bands, soft white cards
(`.card-v3`), one forest button (`Button variant="brand"`, `"gold"` on dark
bands). Five pages and a five-link nav: خانه · درباره من · پروژه‌ها · یادداشت‌ها ·
تماس. `/consult` still exists, out of the nav, because the chatbot's knowledge
(`lib/chat/knowledge.ts`) quotes it.

- **Hero** (1405/09) is the owner's real portrait at his desk
  (`home-hero-portrait`, graded from `brand-source/photos/IMG_0242.jpeg` by
  `tools/photos/grade-hero.mjs`, which pulls the LED blue-violet cast to warm
  grey), on the end side, masked into the dark burgundy ground (`.hp-portrait`);
  on phones it fills the top and fades down to the copy. It replaced a generated
  office scene whose gold light sweep, dust motes, blur-in and drift read as
  AI-made — do not bring those back. No scrim over the face. **No 3D in the
  hero.** HeroArt is no longer mounted anywhere (the closing band went calm).
- **Brand sheet v5** (`brand-source/logo-sheet-v5.webp`, 1405/09, burgundy and
  champagne) replaced v4's emerald: deep burgundy `#6A0D2B` (token `forest`),
  dark burgundy `#2A0611` (`forest-deep`), champagne `#D8B385` (`gold`), cream
  `#F6EFE6` (`paper`). The token *names* are v4's on purpose — no component
  changed. The ribbon logo (`brand-source/logo-main-v5.webp`) is cut by
  `tools/logo/cut-v5.mjs` (`npm run logo`): a dark tile on light grounds, a keyed
  cut on dark ones; favicons are PNG tiles. The 3D monogram is the *old* mark's
  outlines, so `HeroStage` is not mounted any more; the raster mark floats on
  HeroArt's slab instead. Notes below on v4's vector/3D logo are historical.
  v4 was: Deep Emerald `#0F4D3F`, Warm Gold `#D4AF6B`, Warm
  Ivory `#F8F4EC`, Charcoal `#1F2937`. Solid `bg-gold`/`bg-forest`/
  `bg-forest-deep` carry the sheet's metallic gold / emerald gradients
  (`--metal-*`, § BRAND FINISH in globals.css); tints stay flat. The raster
  logo is cut by `tools/logo/crop-sheet.mjs`; the vector outlines in
  `monogram-shapes.ts` feed the 3D scene and the SVG favicons
  (`npm run logo`).
- **Image pack**: `public/site-images/`, placed only via `lib/content/photos.ts`
  (page mastheads, topic pages, projects without a CMS image — marked
  «تصویر مفهومی»). `photos.test.ts` checks every declared size against its file.
- **Hero art** (`components/site/home/HeroArt.tsx`, now mounted in the home
  CTA band, not the hero) is one inline SVG: isometric
  slab, the EZ monogram, four floating glass cards, nodes and lines. Motion is CSS
  only (`.ha-*` in globals.css §13) and all of it stops under reduced motion.
  Colours come from tokens; shades for solids are `.fill-sand-d1`, `.fill-gold-d1`…
  (`color-mix` of the palette) — never a raw hex.
- **3D hero** sits on top of that SVG: `HeroStage` lazy-loads three.js
  (`hero-scene.ts`) when the hero is near the viewport and the browser is idle,
  and extrudes the monogram from hand-traced outlines (`monogram-shapes.ts`).
  The five pieces fly in and assemble; then the mark sways, follows the
  pointer, spreads apart on hover/scroll, spins on tap. The SVG is the poster
  and the fallback (no WebGL, Save-Data, low memory, lost context); after the
  first frame `data-stage="3d"` hides only its slab+monogram (`.ha-core`).
  Reduced motion draws one still 3D frame. Materials read the tokens at
  runtime (no hex) and re-read them when the theme flips. The four floating
  cards around the mark were removed at the owner's request (1405/07/26); the
  mark is lacquered green with gold edges, lit by a small baked studio
  (`studioScene()`), after the RCA site's logo.
- **3D beyond the hero** (all lazy, all with a static fallback, all pausing
  off-screen; shared helpers in `components/site/three/` — `gate.ts` has no
  three.js and is the only part client islands may import, `kit.ts` is for the
  scene modules):
  - *Pillars* ("از شفافیت تا هوشمندی", reworked 1405/09/17, owner's pick)
    are a **growth line** on one screen (`Pillars.tsx`, `.pg-*`): the steps
    side by side, each picture larger than the one before (60% → 100%),
    standing on one hairline, number · tag, title and line under it, a dashed
    gold arc to the next. They arrive in order via `data-reveal` stagger, then
    float gently; phones stack them, no stagger. The pictures are the
    **owner's own 3D renders**, one per CMS `kind` (`PILLAR_PHOTOS` in
    `lib/content/photos.ts`; transparent WebP in
    `public/site-images/pillar-*.webp`, originals in `brand-source/pillars/`):
    gears under a magnifying glass, a database under a shield, a robot with
    AI. Replace a picture by swapping its file, not by building a figure.
    The earlier three-screen sticky scroll (PillarsJourney) was rejected.
  - *Projects* on the homepage are a **build plan** (`ProjectsBlueprint`,
    1405/09, owner's pick): a tab per project, the chosen one's real screen
    with numbered pins beside its parts (CMS `projects.modules`; pins measured
    in `PROJECT_PINS`, `project-shots.ts`). Each tab paints the section in the
    product's own palette (`[data-product]`, § BLUEPRINT in globals.css — the
    only place those product colours live). Progress bars show only where the
    CMS states a number (0 = none): no invented percentages. Phones get the
    picture, title, one overall bar and the link — nothing else; instead of
    the tab row (which scrolled sideways) they get a pager — the current
    name between previous/next, dots under it — and a swipe on the board
    turns the page (owner, 1405/09/17). Labels: `prevLabel`/`nextLabel`.
    Reworked 1405/09/17: the heading on the page.s paper and the product-
    coloured board a rounded card at the Container.s width, like the services
    picture (not a full-bleed band);
    the plan (status, name, one line, numbered part rows) on the reading side,
    the screen in a browser frame over a glow of the product's colour with the
    app's phone in front. **Every project carries numbered marks** — on the
    desktop shot, or one per phone for a phone-only app (`PHONE_PINNED`); a
    test checks one mark per listed part. The parts light in turn; pointing at
    a row lights its mark and the other way round. Product names are Persian
    («تاما», not TAMA — a migration fixed the saved copy).
  - *Articles* on the homepage (reworked 1405/09/17, owner's pick) are a
    management-magazine front page: the newest piece large — its own cover
    (uploaded in the article editor) or, without one, a typographic burgundy
    cover with the title — and the next ones as a plain list beside it.
    `home.articles.count` is featured + list (default 5). A lone second
    piece gets a smaller cover card instead of a one-row list. Phones: the
    featured picture and title, then one button (`moreLabel`) to /articles. The 3D topic
    renders are no longer used on the homepage.
  - Renders live in `public/renders/`, made by `npm run renders`
    (`tools/render/`); `lib/content/renders.ts` picks them. Homepage only —
    article pages keep their generated covers.
- **Sound**: the header's sound toggle was removed at the owner's request
  (1405/09). `lib/sound.ts` stays, but nothing calls `restoreSound`/`setSound`
  any more, so it is never enabled and the scenes' `play*` calls are silent.
- Keep three.js out of the first-load bundle — import it only from the
  `*-scene.ts` modules and `three/kit.ts`.
- **Homepage close** (1405/09/17, owner's pick): `CtaCalm` via
  `<CmsCta section="home.cta" calm />` — on the paper between two hairlines,
  a centred gold rule, one large line, one sentence, the burgundy button and a
  text link to /services. No box, no 3D, no glow. about/projects keep the
  forest `CtaBand`.
- **Inner pages** open with `PageBand` (forest, grid, one line of lead); closing
  invitation is `CtaBand`. Gold *type* is allowed only on forest.
- **Logo**: `public/brand/ez-monogram*.webp` are cut by `tools/logo/cut-v5.mjs`;
  `Logo` renders the mark and the Persian name only — no Latin name, no
  "Management × AI" subline (owner, 1405/09: English on an all-Persian page reads
  as decoration).
- **Header** (1405/09) is a floating glass bar (`.glass-bar`, § GLASS HEADER).
  `HeaderTone` samples what is under it and sets `data-tone`: dark glass with
  paper type and the gold button over any `.tone-inverse` section, light glass
  elsewhere. A page whose `#main` opens with a `.tone-inverse` element lets it
  run up under the header (`margin-block-end: -6rem` via `:has()`), and a
  PageBand in that spot pads its top by 6rem. A new page that opens with a dark
  section gets this for free; one that opens light keeps a normal strip.
- **Projects** are the CMS section `projects.items`, mapped by `getProjects()` in
  `lib/content/projects.ts`. Their **real screenshots** (1405/09) are in
  `lib/content/project-shots.ts`, keyed by slug, files in
  `public/projects/screens/` (desktop 1600×1000, phone 585×1266 — a full phone screen; sizes checked by
  `project-shots.test.ts`). They were taken from each product's own repo running
  locally on **fictional demo data** — never screenshot real staff, customers or
  figures. `ShotFrames.tsx` draws them in a browser window / phone bezel
  (`.sf-*`; the phone bezel is sized in `cqi`, so it scales with its width).
  Each product's page shows them (see *Project pages*). A project without
  shots falls back to its CMS image.
- **Project pages** (1405/09/18, owner's pick): `/projects/<slug>` is one
  product on **one screen, no scroll** on a laptop or larger
  (`app/(site)/projects/[slug]/page.tsx`, `.pjd-*`): the name, a tagline in
  the product's colour, one or two sentences, up to three labels, one button,
  previous/next; opposite, its screens (`ProjectViewer`) with small labelled
  buttons to switch them, the customer phone over the browser's far corner (a
  phone-only app: three phones, the chosen one in the middle). The ground is
  the product's palette (`[data-product]`, § BLUEPRINT). Copy: new
  `projects.items` fields `tagline`/`lead`/`features` (one per line)/`cta`,
  shared labels in `projects.page`. Screens: `PROJECT_VIEWS` in
  `project-shots.ts` (separate from `PROJECT_SHOTS`, whose files the homepage
  marks are measured on). The picture is the page (owner, 1405/09/19): copy
  takes a quarter, no breadcrumb or labels. `/projects` (1405/09/19) has no
  masthead or closing band: on a laptop it is `ProjectsShowcase` (`.psc-*`) —
  a track one screen tall per product with a sticky stage, the products
  rising in turn into one large browser window, the ground cross-fading to
  each palette, a numbered list to jump; phones get product-coloured cards
  (`ProjectTile`). The homepage roadmap and the about
  page's «امروز می‌سازم» picture link to the product shown (the about cycle
  holds still under the pointer). **Phones** (owner: too busy) get name,
  line, one picture (main screen only — no phone over it, no switcher), the
  sentence, a full-width button, the neighbours; no breadcrumb, status or
  labels. Phone cards on /projects: name, line, picture, an arrow. Rejected:
  a long scrolling project page.
- **Contact** (1405/09, owner's pick of three mockups) is **two halves on one
  screen** (`.ct-*`): the desk portrait on the dark ground with the title, the
  lead and the four channels as small tiles (a channel's `short` text replaces
  a long value — the LinkedIn URL; migration `20261212090000_contact_halves`),
  and the form on paper, the subject as one-press buttons instead of a
  select. It runs up under the header; the form half is a little wider so the
  glass stays light. Phones stack them with no type over a picture: a small
  round portrait beside the title, the channels as four icons. Form →
  `/api/contact`, stored as a `Lead`. No phone, no address anywhere (removed
  on purpose). Rejected: a letter-shaped form, a bento of channel tiles.
- **Homepage services** (1405/09) are a picture, not cards: `ServicesMap`
  shows the owner's photograph of a processor on a circuit board
  (`brand-source/services/chip.webp`, generated to his prompt with a blank
  lid), with the real logo **engraved** in the lid by `tools/photos/chip-logo.mjs`
  → `public/site-images/services-chip-v2.webp` (bump the version on change).
  The picture sits at the Container's width with rounded corners, right under
  the heading, and does not move — no tilt, no lean. (Edge to edge was tried:
  it ran taller than a 1920 screen, hid two of the services below the fold,
  and upscaled the 1586px photo; the hero stays the only full-bleed block.) Four glowing traces run to four
  gold pads — one per service, in *no order* (the owner was explicit, so no
  numbers). **No text beside it** (owner's call). The chip stays seated (a
  rising lid was rejected); a band of gold light crosses the lid every few
  seconds (`.sm-sheen`). An SVG in the photo's own pixels (`ROUTES`,
  measured from the traces) lights one trace at a time — the traces take turns
  until the visitor picks one. **Each pad carries its service's name, always
  on show** (`.sm-label`; under the picture as two-column chips on phones) —
  an unlabelled version hid the services and was reworked on review. Pressing
  a pad, trace or name opens a small burgundy/gold card beside the pad (a
  sheet from the foot on a phone) with the title, the problem and the request
  button; outside press / Esc / close shut it. The card is positioned from the
  pad's measured rect and rendered outside the stage. Copy: `home.services`
  (`closeLabel`). No flags, no hint line. «AI» glows on the small black IC
  left of the chip (`AI_CHIP`, owner asked for it back 1405/09/17); pressing
  it opens the assistant (`aiLabel`). Two earlier self-rendered maps were rejected as toy-like — keep
  the photograph. `askAssistant()` (`components/site/chat/events.ts`) still
  opens the chat with a question; the chat's knowledge lists the services.
- **Experience strip** (1405/09): `Experience` is one slim burgundy band under
  the services — a small round portrait (`portrait-square.jpg`, owner's pick), one CMS line (`home.experience.line`,
  `{{years:…}}` keeps the number live), a «درباره من» link. It replaced a full
  section that repeated the header link and the hero photo (owner: too much).
  On a phone the line is hidden: only the portrait and the link. On wide
  screens the strip carries the owner's figures (`home.metrics`, computed from
  start years) instead of the line; the separate figures section was removed
  (owner, 1405/09/17: it repeated the strip).
- **Article list** (1405/09, owner's pick of three mockups) is a **table of
  contents** (`ArticleIndex`, `.ai-*`), on /articles, its pages and
  /topics/<slug>: the title large, the lead, the topic chips, then one row per
  piece between hairlines — number (running on across pages), title, first
  topic, reading time. On a laptop with a mouse, pointing at a row floats the
  article's own cover beside it, tilted, over the topic/time columns; a piece
  without a cover shows none. No masthead picture, no cards, no references
  box. Topic pages keep the small breadcrumb (it carries the JSON-LD).
  Rejected: a magazine front (the homepage already has one), an author column.
- **Article page** (1405/09, owner's pick of three mockups): `/articles/<slug>`
  opens in two halves on the first screen (`.ar-*`) — topic · minutes, title,
  lead, byline on the reading side, the article's own cover opposite (none
  without one: the title takes the width, no generated stand-in). Then the
  body with a sticky rail on the reading-start side: the contents with the
  current section lit, and share icon buttons (`ShareRow`); the gold reading
  rail stays on the body's own wrapper. Closes with one author line and
  «خواندن بعدی» as `ArticleIndex` rows. No visible breadcrumb (its JSON-LD
  stays), no references box, no cards.
- **Services** (`/services`, in the nav; reworked 1405/09, owner's pick of
  several mockups) are **picture panels** (`ServicesPanels`, `.svp-*`), one
  per CMS service (`services.*`, `getServices()` in `lib/content/services.ts`),
  on the dark burgundy ground: on a laptop side by side, one open (wider, with
  its copy) and the rest narrow strips — picture and short name only. A press
  or keyboard focus opens a panel; a resting mouse opens it after a short
  intent delay, **side-by-side layout only** (stacked, the layout shift under
  a still pointer cascade-opened panel after panel). Phones stack them: a
  closed one is its name beside a small square of its picture (a strip cut
  from a tall picture showed only a rope end — owner, 1405/09), and the open
  one grows that square into its picture. Closed panels' copy is `inert`. The
  open panel: the old pain struck through in gold (`pain`), the short name
  (`short`), one sentence (`line`), up to three chips (`chips`) and the
  request button; the longer copy (audience, problem, outputs, duration,
  price) is folded under «جزئیات این خدمت» in the request dialog
  (`ServiceRequestForm`). Saved copy got the new fields from migration
  `20261210090000_service_panels`. The dialog is portalled to `<body>`: a
  `<dialog>` inherits the dark band's tokens where it sits.
  The pictures (`image`, CMS-replaceable) are **one symbol per service, red
  for the problem and gold for the way out** (owner: "like the threads", and
  nothing the homepage shows). Three are the **owner's own renders**
  (`brand-source/services/*-owner.webp`, 1024×1536): a cracked red sphere
  opening on gold gears (diagnosis), a car key on a cord that turns from red
  twine to gold wire (TAMA), red threads into a glass block with a gold brain
  and gold lines out (AI); systems is the threads photograph itself.
  `tools/photos/service-panels.mjs` re-encodes them
  (`public/site-images/service-*-v<n>.webp`; bump the version on change — and
  locally `rm -rf .next/cache/images`, next/image caches by URL). Rejected on
  the way: device mockups, a clipboard report, a tablet chat (too literal),
  the homepage's pillar renders and TAMA screens, and self-drawn thread
  symbols (a knot, stage rings, a neuron — "نه بابا این چیه"). Deep-linkable with
  `?service=<slug>` (the homepage `ServicesPreview` buttons use it). The form
  posts to **`/api/leads`** — a body with `service` takes the services branch:
  `serviceRequestSchema` (Iranian mobile in Persian or Latin digits, normalised
  to `09…`), honeypot, its own limit (5/hour/address), the slug checked against
  the CMS list, stored as a `Lead` with `source: 'services'` and the service
  title. Every lead has a `source` (services | consult | contact);
  `/admin/leads` is the one inbox, with a tab per source.
- **About** (1405/09/18, owner's pick after a run of mockups) is **one
  screen, no scroll** on a laptop or larger: a bento of five tiles sized by
  priority (`app/(site)/about/page.tsx`, grid 12 × 2 rows, height
  `100svh − header`). The desk portrait fills the tall tile with the short
  slogan (`about.band.title`, the h1) at its foot and the «۲۵+ سال تجربه»
  badge; the road as plain bars (one per `about.path` milestone, from its
  start year to today, anchored at today's side); the turning point (lead +
  a gold-struck word + the bold line, over the owner's picture of tangled
  threads becoming gold lines — `about.turning.image`, mirrored so in RTL the
  tangle comes first; original in `brand-source/about/`); today's roles with
  what he builds today (`about.building`: the projects' real desktop screens
  crossfading in `ShotCycle`, the count of shown projects, a link to
  /projects; laptop and up only — phones skip it) — it replaced a roles
  list that repeated the bars (owner, 1405/09/18); the credentials as short
  marks (`mark`/`caption`). The chess board is a fifth bar whose start year
  is not known yet: `yearPending` on a milestone shows the row with no
  number and an empty dashed track — never a guessed duration. Untick it
  and enter the year in the admin once the owner has it. Phones stack the tiles.
  No path timeline, learning, field example or closing CTA on the page any
  more — those sections stay in the CMS for the chatbot. Rejected on the way:
  3D pies/orbits, a chess board, a gantt, evaluator dots, any chart in the
  turning-point tile, generated 3D role icons. The gold strike over the old
  belief is drawn when the tile arrives (`html.js [data-shown] .ab-strike`).
- Biography copy (CMS sections `about.*`) feeds /about, the JSON-LD *and* the
  chatbot — change it once, in the admin.

Scroll reveals: add `data-reveal` (optionally `style={{'--d': i}}` for stagger).
`RevealObserver` marks them with a `data-shown` **attribute**, never a class —
a class on a not-yet-hydrated streamed element is a hydration mismatch and a
re-render would strip it. Any page rendered outside `app/(site)/layout.tsx`
that uses `SectionHead` or `data-reveal` must mount `<RevealObserver />`
itself (the 404 does), or the content stays invisible.

The UI/UX Pro Max skill is installed in `.claude/skills/ui-ux-pro-max` for
visual work: `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain <ux|style|color|…>`.

### The gold marker

The brand's signature device, recovered from the original brand guide's page
graphics. It appears as a section-head rule (`.gold-marker`), and as the article
reading-progress bar in `components/ui/ReadingProgress.tsx` — pure CSS
`animation-timeline: scroll()`, zero JavaScript, with a static fallback.

The hero entrance is the only orchestrated animation on the site.
`prefers-reduced-motion` removes it entirely rather than shortening it.

### Content pipeline

Articles are MDX stored in the `Article.body` column, compiled per request by
`next-mdx-remote/rsc`. `lib/content/mdx.ts` strips HTML comments first — MDX parses
`<!-- -->` as JSX and fails. The component allowlist lives in `components/ui/mdx.tsx`;
anything not listed does not render.

Seed articles carry a `DRAFT:` marker comment and render a visible
`<DraftNotice>` banner. **They are placeholder text and must be rewritten before the
site is shown to anyone.**

### Numbers on the site are computed, never written down

`lib/content/bio.ts` derives every duration from its start year
(`yearsSince(1380)`), so "۲۵ سال" cannot silently go stale at Nowruz. CMS copy
keeps this: metric lists store a start year, prose uses `{{years:1380}}`. `lib/format.ts`
`faNum()` disables locale grouping — the `fa-IR` default renders `1380` as `۱٬۳۸۰`,
which is wrong for a year. Both are covered by tests; do not "simplify" them back
into literals.

The site states no claim without a number or a field example behind it. Sections with
no real data (trust block, `/resources`) render an empty state rather than filler.
See `docs/OPEN-QUESTIONS.md` for what is still missing and why.

### Forms

Zod schemas in `lib/validation.ts` run on the client for the message and again on the
server for the protection. Every mutating route: rate limit → honeypot → validate.

The **honeypot is deliberately permissive** in the schema and handled in the route,
which returns a normal success. Rejecting it with a 422 naming the field tells the bot
which input to skip next time.

Rate limiting is in Postgres (`lib/rate-limit.ts`), keyed by a hash — no raw IP or
address is ever stored. Same for analytics: the session hash includes the date, so it
rotates at midnight and cannot be joined across days.

### Email

`lib/mailer.ts` has two drivers. `console` (default) prints to the terminal and is
enough to exercise the whole double opt-in loop. `smtp` needs a real domain — gmail
cannot carry SPF/DKIM for this brand and confirmation mail lands in spam.

Confirm and unsubscribe use **separate** tokens; only SHA-256 hashes are stored.
Unsubscribe is a POST behind a button, because mail scanners pre-fetch links and a GET
would unsubscribe people who never clicked. Confirm is a GET (it is opened from an
email client) and is safe to replay.

### Search

Postgres has no Persian stemmer, so `to_tsvector('persian', …)` does not exist.
`app/api/search/route.ts` uses `pg_trgm` similarity plus `ILIKE`. The extension is
created by `prisma/init/01-extensions.sql`; on a pre-existing volume it must be added
by hand or search 500s.

## Verification tools

`tools/audit/` runs against a live server and prints findings; each exits non-zero on
failure.

```bash
node tools/audit/measure.js http://localhost:3210/ 360 390 768 1440 1920   # overflow + the offending element
node tools/audit/shot.js    http://localhost:3210/ ./shots 390 1440        # THEME=dark also works
node tools/audit/seo.mjs    http://localhost:3210                          # metadata, JSON-LD, sitemap, RSS
node tools/audit/flow.mjs   http://localhost:3210 server.log               # newsletter + leads end to end
node tools/audit/admin.mjs  http://localhost:3210                          # auth boundary probing
```

All browser tooling uses `--headless=new`. The old `--headless` mode renders RTL
pages incorrectly and produces shifted, clipped screenshots of layouts that are
actually fine — it caused a bug hunt for an overflow that did not exist.

## Environment

Copy `.env.example` to `.env`. `AUTH_SECRET` must be a fresh 32-byte random value.
`NEXT_PUBLIC_SITE_URL` feeds canonical URLs, sitemap, OG image URLs and email links —
it is `http://localhost:3000` until a domain exists.

`.mcp.json` is gitignored: it is dev-tool config for an unrelated project.

## Platform notes

Windows. Two traps that cost real time:

- **PowerShell 5.1 reads a BOM-less script as CP1252.** A UTF-8 em-dash in a `.ps1`
  file decodes into a stray double quote and the parser fails far from the real line.
  Keep `tools/**/*.ps1` **ASCII only**.
- **Piping `pg_ctl start` hangs.** The postmaster inherits the pipe and holds it open,
  so the shell waits for the database to shut down. `pg.ps1` uses `Start-Process` with
  `-W` and polls `pg_isready` instead. `pkill` does not kill Node on Windows either —
  use `taskkill //PID <pid> //F`.

## Documentation

- `docs/DESIGN-PLAN.md` — palette with measured contrast ratios, type scale, the
  signature element, and the anti-patterns this design deliberately avoids
- `docs/OPEN-QUESTIONS.md` — every placeholder, every default taken without an answer,
  and the reasoning behind the non-obvious decisions
- `docs/DEPLOY.md` — Docker deployment and a troubleshooting table
- `docs/CMS.md` — the admin: what is editable, roles, media rules, how it works
