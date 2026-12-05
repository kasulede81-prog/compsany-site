# DKASU Corporate Production Release Report

**Date:** 6 December 2026 (EAT) / 5 December 2026 (UTC verification window)  
**Live URL:** https://www.dkasu.com  
**Reference:** `docs/DKASU_CORPORATE_FINAL_ACCEPTANCE_REPORT.md`

---

## Final production readiness verdict

**Corporate website production release is LIVE and accepted for public brand presentation**, with documented operational follow-ups.

| Area | Status |
| --- | --- |
| Corporate routes, SSR HTML, divisions, founder, loyalty, products, contact | **Pass** |
| SEO (canonicals, JSON-LD, robots, sitemap, OG image) | **Pass** (after sitemap hotfix) |
| Legacy `/services/logistic` GET + HEAD redirect | **Pass** (301 → `/services/logistics`) |
| Regression suite | **26/26 pass** |
| Vision product site health | **Not healthy** (HTTP 5xx); corporate enquiry CTA used instead |
| Privacy / Terms | **Draft + noindex** (not finalized legal policies) |
| Hosted CMS admin reconcile | **Pending owner authenticated save** |
| Customer enquiry API persistence | **Fail** — RPC returns unauthorized (HTTP 403); HMAC/config sync required |
| Sitemap Search Console submission | **Not submitted** (held per release rules) |
| Lighthouse lab scores | **Not measured** (Chrome launcher blocked in this environment) |

**Rollback not executed.** Public corporate content, SEO surfaces, and redirects are healthy. Enquiry storage is an infrastructure secret-sync issue (Vercel `COMPANY_INQUIRY_HMAC_SECRET` present; Supabase RPC rejects signatures). WhatsApp and email remain available contact channels. Do not treat Vision’s reserved URL as a verified healthy destination.

---

## 1. Git commit and branch

| Item | Value |
| --- | --- |
| Release branch | `release/corporate-website-2026-04` |
| Corporate release commit | `219f06d` — *Release DKASU corporate brand expansion and advanced SEO.* |
| Merge to `main` (corporate) | `4928851` — *Merge release/corporate-website-2026-04 into main for DKASU corporate production release.* |
| Sitemap hotfix commit | `f7bc4f9` — *Fix production sitemap by preferring dynamic SEO routes.* |
| Hotfix merge to `main` | `03d0b89` — *Merge sitemap hotfix from release/corporate-website-2026-04 into main.* |
| Excluded unrelated commit | `983bcf1` (messaging architecture / unrelated work) — **not** included |
| Remote | `origin` → `https://github.com/kasulede81-prog/compsany-site.git` |
| Production baseline used | `origin/main` at pre-release `b4cb93b`, then release merges above |
| Unrelated working tree | Preserved via stash `wip-before-corporate-release` / `wip-docs-before-sitemap-hotfix`; messaging docs remain untracked |

---

## 2. Production deployment identifier

| Item | Value |
| --- | --- |
| Vercel project | `compsany-site` (existing; **no new project**) |
| Current production deployment | `dpl_HSXPHgBm7Zd5QvFBMMxxL8sbN6kq` |
| Production alias | https://www.dkasu.com (also `dkasu.com`, `compsany-site.vercel.app`) |
| Inspector | https://vercel.com/denis16/compsany-site/HSXPHgBm7Zd5QvFBMMxxL8sbN6kq |
| Corporate deploy before sitemap hotfix | `dpl_BCK9jShmSD3SwAyfXpLzS9Lye9d4` |
| **Prior production (rollback target)** | `dpl_FqFaaLNv3D1QaE2DYeRhV9b6rc8f` |
| DNS | Unchanged |

### Environment variables verified present (names only; values not exposed)

- `POS_SUPABASE_URL`
- `POS_SUPABASE_ANON_KEY`
- `COMPANY_INQUIRY_HMAC_SECRET`
- `ADMIN_EMAIL`

`/api/health` reports: `ok: true`, `supabaseConfigured: true`, `hmacConfigured: true`, `backend: supabase`.

---

## 3. Production test evidence

Evidence file: `docs/DKASU_ACCEPTANCE_EVIDENCE/production-verify.txt`  
CMS pre-reconcile backup: `docs/DKASU_ACCEPTANCE_EVIDENCE/cms-public-bootstrap-backup.json`

### Route matrix (HEAD)

All returned **200**: `/`, `/founder`, `/products`, `/contact`, `/services`, six division paths, `/services/loyalty`, `/privacy`, `/terms`, `/og-image.png`.

### Content / navigation

- Homepage: brand hero, six divisions, Loyalty callout, founder teaser, Conerston Plaza / WAKA facts (browser + WebFetch + `vercel curl` SSR).
- Desktop nav: Divisions, DKASU POS, Computers, Products, About, Founder, Contact.
- Mobile (~390×844): hamburger **Open menu** present.
- Founder `/founder`: Kasule Denis / Denis Kasule, LinkedIn sameAs, six business areas.
- Loyalty: `/services/loyalty` (product page under POS portfolio).
- Vision `/services/vision`: primary path is corporate `/contact` enquiry; reserved URL note retained; **not** presented as a verified healthy website.
- Privacy / Terms: visible **Draft — legal review required**; `robots` `noindex,follow`.
- Admin `/admin`: sign-in gate reachable (POS / ChatGPT admin paths); no unauthenticated CMS mutation.

### Redirects

| Method | Path | Result |
| --- | --- | --- |
| GET | `/services/logistic` | **301** → `/services/logistics` |
| HEAD | `/services/logistic` | **301** → `/services/logistics` |

### Raw HTML without JavaScript

SSR injects corporate `#app` content with titles, canonicals, and body copy (confirmed via `vercel curl` on homepage and division pages).

### Regression

`node scripts/test-company-runtime.mjs` → **passed: 26, failed: 0** (run before hotfix commit and again after local handler reorder).

---

## 4. CMS reconciliation status

| Step | Status |
| --- | --- |
| Hosted SQL migrations | **Not applied** (none required) |
| Schema / RPC changes | **None** |
| Pre-reconcile backup of `GET /api/public` | **Saved** → `docs/DKASU_ACCEPTANCE_EVIDENCE/cms-public-bootstrap-backup.json` |
| Public bootstrap already includes | Approved hero, founder fields, Conerston Plaza, `info@dkasu.com`, Digital / Consultants / Logistics service rows, Vision `websiteVerified: null` |
| Residual CMS drift | `divisions` still lists legacy `DkasuLogistic` / slug `logistic` / “In production”; some service summaries still older marketing strings. SSR `mergeSite()` remaps public HTML; admin save still recommended to stamp approved JSON. |
| Authenticated admin reconcile | **Not completed in this session** (no owner POS Super Admin cookie available to the release agent) |

### Exact owner steps (authorized administration interface)

1. Sign in to **DKASU POS** as **Super Admin** or **Operations Admin**.
2. Open the company admin entry that sets cookie `dkasu_pos_admin`, then visit https://www.dkasu.com/admin.
3. Confirm `/api/admin/status` shows an authorized role (ChatGPT `ADMIN_EMAIL` alone must not mutate).
4. Open the **Website** tab. Confirm/adjust: hero, about, contacts (Uganda + Italy), founder name/title/bio/LinkedIn, slogan, legal name `WAKA Marketplace Limited`.
5. Open **Services**. For each primary division ensure display names, summaries, and website URLs match the approved fact sheet. Keep Vision URL `https://vision.dkasu.com` but do **not** mark it verified healthy while it returns 5xx. Prefer enquiry CTA until the Vision property is healthy.
6. **Save** (calls existing `company_admin_upsert_site_content`). Do not run hosted SQL.
7. Verify: reload https://www.dkasu.com/api/public and spot-check homepage + one division page.
8. Optional: open **Requests** and delete any synthetic release-test rows if they appear after enquiry HMAC is fixed.

---

## 5. Enquiry verification

| Check | Result |
| --- | --- |
| Form UI on `/contact` | Present (fields, privacy ack, honeypot) |
| Labeled test payload via API | `POST /api/inquiries` → **HTTP 403** `{"error":"Unable to submit inquiry right now."}` (maps to RPC `unauthorized` / `expired` / `replay`) |
| Browser submit (same labeled text) | Same user-visible error: *Unable to submit inquiry right now.* |
| Requests visibility | **Not verified** — no successful insert |
| Genuine customer records | **Not modified** |

**Owner action required:** align Vercel `COMPANY_INQUIRY_HMAC_SECRET` with the secret expected by Supabase `company_worker_create_inquiry`, then resubmit a clearly labeled `[DKASU PRODUCTION RELEASE TEST …]` enquiry and confirm it appears under Admin → **Requests**. Until then, customers should use WhatsApp (`+256 765 146 177`) or email (`info@dkasu.com` / `intl@dkasu.com`). Product-specific support contacts on POS / Computer / Loyalty sites remain unchanged.

---

## 6. SEO verification

| Surface | Result |
| --- | --- |
| Canonical URLs | Present on sampled pages (e.g. `/`, `/founder`, `/privacy`) |
| JSON-LD | Organization (WAKA), Brand (DKASU), Person (Kasule Denis), Services, SoftwareApplication / ComputerStore as applicable |
| `robots.txt` | Dynamic: Allow `/`, `/brand/`, `/og-image.png`; Disallow `/admin`, `/api`; Sitemap line present |
| `sitemap.xml` | Dynamic corporate set including `/founder`, `/services`, Digital, Consultants, Logistics, Loyalty; omits privacy/terms/insights/logistic |
| OG image | https://www.dkasu.com/og-image.png → **200** `image/png` (~73 563 bytes); meta tags point at this URL |
| Hotfix note | Stale `public/sitemap.xml` previously shadowed the generator; removed + handlers reordered in `f7bc4f9` |
| Search engine sitemap submit | **Not done** |

---

## 7. Remaining issues

1. **Enquiry HMAC / RPC unauthorized (403)** — blocks stored enquiries and Requests verification until secrets match.
2. **Vision site** — `vision.dkasu.com` returns HTTP 5xx; URL preserved; corporate enquiry is the safe CTA; Vision repository **not** modified.
3. **Privacy & Terms** — drafts pending legal approval; remain `noindex`.
4. **CMS division row drift** — legacy logistics id/slug in raw bootstrap `divisions`; reconcile via admin save.
5. **Lighthouse / CWV** — not measured here; do not invent scores.
6. **Founder photograph** — not generated (correct).
7. **Logo artwork** still carries historic tagline text inside the image asset (owner asset decision).
8. **Sitemap submission** deferred until owner confirms enquiry fix (and optionally CMS save).

---

## 8. Rollback instructions

Previous known-good production deployment before this corporate cutover:

- **Deployment id:** `dpl_FqFaaLNv3D1QaE2DYeRhV9b6rc8f`

To restore that deployment without rewriting git history:

```bash
# Promote the prior production deployment (Vercel dashboard or CLI)
vercel rollback dpl_FqFaaLNv3D1QaE2DYeRhV9b6rc8f --yes
# Or in Vercel UI: Project → Deployments → select dpl_FqFaaLNv3D1QaE2DYeRhV9b6rc8f → Promote to Production
```

CMS JSON backup for manual restore comparison: `docs/DKASU_ACCEPTANCE_EVIDENCE/cms-public-bootstrap-backup.json` (restore only via admin UI / existing upsert RPC — **do not** apply ad-hoc SQL unless separately authorized).

Git: release artifacts remain on `release/corporate-website-2026-04` and `main`; do not force-push.

---

## 9. Safety compliance checklist

| Rule | Observed |
| --- | --- |
| No new Vercel project / unnecessary DNS | Yes |
| No hosted SQL migrations | Yes |
| No Vision repository changes | Yes |
| No fictional founder photo | Yes |
| Product-specific support contacts preserved | Yes |
| Privacy/Terms not presented as final | Yes |
| Vision not claimed healthy | Yes |
| No sitemap submit before verification | Yes |
| Unrelated commit `983bcf1` excluded | Yes |
| No force-push / history rewrite | Yes |

---

## 10. Verdict summary

https://www.dkasu.com is serving the approved DKASU corporate production release (`main` @ `03d0b89` / deployment `dpl_HSXPHgBm7Zd5QvFBMMxxL8sbN6kq`) with passing route, SSR, SEO, redirect, and regression evidence.

**Conditional follow-ups before treating the release as fully closed operationally:** sync enquiry HMAC with Supabase and confirm a labeled test enquiry in Requests; complete one authenticated CMS Website/Services save; keep Privacy/Terms draft; keep Vision enquiry-first until that property is healthy; submit sitemaps only after those checks.
