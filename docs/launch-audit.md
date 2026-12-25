# Launch audit: techstartups.gg redesign

Production readiness for the `feat/hifi-redesign` site before it replaces the live techstartups.gg. Evidence is from 2026-12-13: `check.mjs` against the live site and the noindex review preview, and `curl`, axe and Playwright against a local production build of this branch (real data). Items marked **Marco** need the live Vercel project, DNS or registrar, which only Marco holds.

Production today: Vercel project `techstartups-website` in Marco's team, built from his fork `Dmarcotrigiano/techstartups-website`; his Cloudflare also builds each commit (OpenNext config in this repo).

## Must

| ID | Item | Status | Evidence | Fix |
|---|---|---|---|---|
| H1 | HTTPS on apex and www | pass | live: 200 at www, Let's Encrypt cert, 64 days left | |
| H2 | One host, one permanent hop | fail (Marco) | live: `techstartups.gg` → www is **307** (temporary), path and query kept | Vercel → Domains → techstartups.gg → redirect to www, **308 Permanent**. Backup in code: `next.config.ts` redirects any request with host `techstartups.gg` to www with a 308 (local: `Host: techstartups.gg /company/goodwatch?ref=x` → 308 `https://www.techstartups.gg/company/goodwatch?ref=x`) |
| H3 | HSTS ≥ 1 year | pass | live `max-age=63072000`; app now sends the same on every host (no includeSubDomains: subdomain ownership unknown) | |
| H4 | Cert expiry monitored | unknown (Marco) | Let's Encrypt no longer emails | uptime tool with SSL alert |
| H5 | Plan allows commercial use | unknown (Marco) | Marco's Vercel plan not visible | Hobby is non-commercial; a community site with no sales is usually fine |
| H6 | Platform aliases not indexed | fixed | live `techstartups-website.vercel.app` is a 200 duplicate with no noindex and no canonical. Now every host except `www.techstartups.gg` gets `X-Robots-Tag: noindex` (next.config `missing: host`), and every page has a www canonical | |
| S1 | nosniff | fixed | local: `X-Content-Type-Options: nosniff` | |
| S2 | Frame protection | fixed | local: `X-Frame-Options: DENY`, CSP `frame-ancestors 'none'` | |
| S6 | No secrets in client or git | pass | only `NEXT_PUBLIC_DISCORD_URL` and `NEXT_PUBLIC_HIFI_SAMPLES` ship; `.env*` ignored | |
| S7 | Framework patched | fixed | Next 15.5.10 had critical advisories (request smuggling in rewrites, image cache DoS, others); now **15.5.29**. Remaining `npm audit` items: mongoose 8 / mongodb 6 (fix needs mongoose 9, a major upgrade; the site only reads and never passes visitor input into a query), sharp via Next | follow-up: mongoose 9 |
| S8 | Supported Node | fixed / Marco | `.node-version` was 20.17.0 (Node 20 ended Apr 2026); now `22` (Cloudflare reads it) | Marco: Vercel project → Settings → Node.js 22.x or 24.x |
| T1 | Production indexable | pass by design | `noindex` only when `NEXT_PUBLIC_HIFI_SAMPLES=1` or `VERCEL_ENV=preview`; production has neither. Local production build: `robots: index, follow` | Marco: do **not** set `NEXT_PUBLIC_HIFI_SAMPLES` |
| T2 | robots.txt | fixed | live: 404. Now: `Allow: /`, `Disallow: /api/`, `Sitemap: https://www.techstartups.gg/sitemap.xml`; review hosts get allow-only, no sitemap | |
| T3 | Googlebot, Bingbot allowed | pass | robots allows all | |
| T4 | Sitemap: canonical 200 URLs | fixed | live: 60 URLs all on the apex (each a 307). Now 60 URLs on www: home, directory, privacy + all 57 company slugs (checked unique, none empty); lastmod from the newest post or profile change; regenerates hourly instead of only at deploy | |
| T5 | Self canonical on every page | fixed | live: none. Preview had `/index` on home and `/_not-found` on 404s. Now `/`, `/directory`, `/privacy`, `/company/<slug>` each self-canonical on www; 404s have none | |
| T6 | Real 404 | pass | `/nope` and `/company/not-a-company` both 404 with the new page | |
| T7 | Key text in server HTML | pass | pages prerender; company names and posts in HTML | |
| T8 | Every page linked | pass | footer → directory, privacy; directory → every company with a website; the 12 without websites are in the sitemap | |
| T9, T10 | Search Console, Bing | unknown (Marco) | needs a DNS TXT record on techstartups.gg | verify the Domain property, submit the sitemap, import into Bing |
| P1 | Unique titles | fixed | home `Tech Startups: Discord Community for Startup Founders`, `Company Directory \| Tech Startups`, `<Company> \| Tech Startups`, `Privacy Policy \| Tech Startups`, `Page not found \| Tech Startups` | |
| P2 | Unique descriptions | fixed | directory had home's; company descriptions ran to 372 chars. Now each route has its own; company text clipped at a word to ≤155 | |
| P3 | lang, viewport | pass | `lang="en"`, `width=device-width` | |
| P6 | Open Graph per page | fixed | live: none. Now title, description, url, type, image on every route; company pages use their own generated card | |
| P9 | Favicon readable small | fixed | old favicon: dark grey globe, invisible on dark tabs. Now white globe on a `#0a0a0a` tile: `favicon.ico` (16/32/48), `icon.svg` | |
| D2 | Markup matches page | pass | breadcrumbs match the visible back link and page | |
| A1, A2 | Snippets and AI search bots | pass | no nosnippet; robots allows all; live probe 200 for OAI-SearchBot, Claude-SearchBot, PerplexityBot | |
| A3 | No CDN bot blocking | unknown (Marco) | user-agent probe passes; Cloudflare's AI Crawl Control matters only if Cloudflare ever fronts www | |
| V3–V6 | LCP, images, third parties, CLS | pass (prior record) | design-director audit and integration pass; no third-party scripts | |
| X1 | axe clean | pass on inner pages; home: 1 issue (motion session) | axe 4 at 1440 and 390: `/directory`, `/company/goodwatch`, `/privacy`, `/nope` 0 violations. `/`: color-contrast ×5 in Inside Server channel and thread labels | home contrast: motion session |
| X2 | Keyboard | pass | first Tab on inner pages = "Skip to content"; focus outlines visible | |
| X7 | 320 px, no sideways scroll | pass | 0 px overflow at 390 on every template; 404 checked at 320 | |
| X10 | No overlay widget | pass | none | |
| E2 | SPF | pass | `v=spf1 include:spf.efwd.registrar-servers.com ~all` (Namecheap forwarding) | |
| E4 | DMARC | fail (Marco) | no record at `_dmarc.techstartups.gg` | the domain sends no mail: `_dmarc TXT "v=DMARC1; p=reject; rua=mailto:<an inbox Marco reads>"` |
| E3 | DKIM | n/a | no service sends mail as techstartups.gg; forwarding only | |
| M4, M5 | Rollback, live = latest commit | Marco | Vercel Instant Rollback in Marco's project | after deploy, check `/` title reads "Tech Startups: Discord Community for Startup Founders" |
| M1–M3 | Uptime, alerts | unknown (Marco) | | free UptimeRobot on `/` and `/directory` |
| K1, K2 | Domain lock, 2FA | unknown (Marco) | Namecheap registrar | |
| C2 | Privacy policy linked | pass | footer on every page, dated Aug 31 2026 | |
| C4 | Cookie banner decision | pass | no analytics, no cookies, fonts self-hosted: no banner needed | revisit if analytics are added |
| Q1 | No broken links or assets | pass with note | locally, post media 503 because `DISCORD_BOT_TOKEN` is not set here; production must set it (below) | |
| R1 | Old URLs keep working | pass | live site has the same 60 paths; hash bookmarks handled by the motion session | |

## Should and nice

| ID | Item | Status | Evidence |
|---|---|---|---|
| S3 | CSP | fixed | enforced in production: `default-src 'self'`, scripts and styles self + inline (Next needs inline), images and media any https, `connect-src 'self'`, `frame-src 'none'`, `object-src 'none'`, `frame-ancestors 'none'`. No violations on any page |
| S4 | Referrer and Permissions policies | fixed | `strict-origin-when-cross-origin`; camera, mic, geolocation, topics off |
| S5 | Header hygiene | pass | `poweredByHeader: false` kept; COOP same-origin added |
| T12 | Error and 404 pages noindex | fixed | 404 `noindex, follow`, no canonical, no og:url |
| T13 | No obsolete robots lines | pass | |
| P4 | One h1 per page | pass | 1 on each template |
| P7 | Twitter large card | pass | `summary_large_image` everywhere |
| P10 | apple-touch-icon and SVG icon | fixed | 180×180 PNG, `icon.svg` |
| P11 | Branded 404 | fixed | new design, "Page not found", directory and home actions, Discord link |
| P12 | Error page without stack trace | fixed | `app/error.tsx` (retry, home, Discord), `app/global-error.tsx` |
| P13 | Manifest | fixed | `/manifest.webmanifest`, 192 and 512 icons, `#0a0a0a` |
| P14 | Per-page share images | fixed | each company gets a 1200×630 card (name, one-line summary, brand lockup), prerendered at build, ~60–80 KB |
| D4 | WebSite markup | ready, needs one line on home | `SiteStructuredData` in `app/structured-data.tsx` (Organization + WebSite); add `<SiteStructuredData />` inside `app/page.tsx` |
| D5 | BreadcrumbList | fixed | company pages: Home › Company Directory › Company |
| X11 | Skip link | fixed on inner pages and 404; home needs it in the header | |
| S16 | security.txt | skipped | needs an email inbox and yearly renewal; community uses Discord for contact |
| H9 | CAA | Marco, nice | `CAA 0 issue "letsencrypt.org"` |
| A8 | llms.txt | skipped | Google ignores it |

## Checklist for Marco

Production is Marco's Vercel project `techstartups-website` (team `dmarcotrigianos-projects`), built from his fork's `main`; it changes only when he syncs the fork. DNS is at Namecheap.

**Vercel → techstartups-website → Settings → Environment Variables (Production):**

| Variable | Value | Without it |
|---|---|---|
| `MONGODB_URI` | the bot database URI with `/verification_bot` before the `?` (read-only use) | build fails (`lib/env.ts` requires it) |
| `NEXT_PUBLIC_DISCORD_URL` | `https://discord.gg/startups` | every Join button falls back to the old preview invite |
| `DISCORD_BOT_TOKEN` | a bot token. Best: a separate bot invited with only View Channels (no intents, no other permissions). Verify Tech Bot's own token also works but gives the website host more power than it needs | post images and videos on company pages return 503; Live Builders Updates and Events stay empty |
| `DISCORD_GUILD_ID` | `1176974285131223091` (optional) | read from the invite instead |
| `NEXT_PUBLIC_HIFI_SAMPLES` | **leave unset** | if set to 1: sample events and stories show and every page is marked noindex |

**Vercel settings:** Domains → `techstartups.gg` redirect to www as **308 Permanent** (today 307). Build and Development → Node.js 22.x or 24.x (20 is end of life).

**Namecheap DNS:** `TXT _dmarc` = `v=DMARC1; p=reject; rua=mailto:<an inbox you read>` (the domain sends no mail). Optional `CAA 0 issue "letsencrypt.org"`.

**After the deploy:** `/` title reads "Tech Startups: Discord Community for Startup Founders"; Search Console Domain property (DNS TXT), submit `https://www.techstartups.gg/sitemap.xml`, import into Bing.

## Cloudflare Workers build

Pushes to the org repo's `main` also run Cloudflare Workers Builds (worker `website`, serves no traffic). Checked on this branch in Linux (WSL, the same OS Cloudflare builds on):

- **Build:** `npm run worker:build` passes; `wrangler deploy --dry-run` uploads 10.2 MiB, **2.3 MiB gzipped** (free-plan limit 3 MiB, paid 10 MiB). On Windows the dry run fails only because a `resvg.wasm?module` file name is illegal there.
- **Next 15 is past its support window:** OpenNext refuses every Next 15 release after 2026-10-21 (a date check, not a code problem), so main's next Workers build would fail whatever this branch does. `worker:build` now passes `--dangerouslyUseUnsupportedNextVersion`; if Cloudflare's build command calls `npx opennextjs-cloudflare build` directly rather than `npm run worker:build`, add the same flag there. The real fix is Next 16 (follow-up).
- **Runtime in local workerd:** home, directory, company, privacy, robots, sitemap (60 URLs), manifest and icons return 200; unknown URLs 404; headers, CSP and the 308 apex redirect all apply. Mongoose connects (nodejs_compat). The first request to each database page took about 45 s locally (cause not traced; later hits 5 ms).
- **Won't run on Workers:** the company share card (`opengraph-image`) reads its font and art from disk, which Workers lacks: 500 there. Post-media proxy needs `DISCORD_BOT_TOKEN` like on Vercel. Neither matters while Vercel is the host; if Cloudflare ever serves traffic, load the card's assets by import instead of `readFile`.
- **Fixed for Vercel along the way:** file tracing had left the card's font and SVGs out of its serverless function, so the hourly refresh and any company added after a deploy would have failed there too. `outputFileTracingIncludes` now ships them (verified in the Linux trace).

## Runs

- 2026-12-13: live 18 pass, 11 warn, 8 fail (must: nosniff, frame-protection, robots, sitemap, sitemap-urls, canonical, open-graph, dmarc). Preview before this branch: 26 pass, 8 warn, 6 fail (expected noindex plus nosniff, frame-protection, sitemap, sitemap-urls, canonical). This branch, local production build: every code-side must passes; open items are Marco's (H2 308, E4 DMARC, S8 Node setting, T9/T10 search consoles).
