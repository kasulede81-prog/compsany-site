# DKASU Corporate Final Acceptance Report

**Date:** 6 April 2026 (local)  
**Runtime under test:** `http://127.0.0.1:3460` (`scripts/dev-company.mjs`)  
**Branch:** `feature/whatsapp-phase1-click-to-chat` (working tree; **no commit/push/deploy**)  
**Prior implementation report:** `docs/DKASU_CORPORATE_SEO_IMPLEMENTATION_REPORT.md`

## Executive verdict

Local acceptance hardening is **complete enough for owner release review**. The corporate site remains a diversified brand surface with SSR public HTML, six divisions + Loyalty, founder page, enquiry/admin paths, 1200×630 OG image, and **26/26** regression tests passing.

**Not authorized / not done:** git commit, push, Vercel deploy, hosted Supabase changes, Search Console submission.

**Blocked tooling:** Lighthouse CLI could not launch Chrome in this environment (`waiting for dynamic debugging port`). Browser visual QA, route matrix, enquiry/admin mocks, and WebFetch external checks were executed instead.

---

## 1. Browser visual QA (executed)

| Viewport | Method | Result |
| --- | --- | --- |
| Desktop ~1440×900 | Cursor browser + CDP device metrics | Homepage hero, nav, six divisions, founder teaser visible. Screenshot: `docs/DKASU_ACCEPTANCE_EVIDENCE/desktop-home.png` |
| Tablet ~768×1024 | CDP metrics + screenshot | Full nav usable; WhatsApp header CTA remains. Screenshot: `docs/DKASU_ACCEPTANCE_EVIDENCE/tablet-home.png` |
| Mobile ~390×844 | CDP metrics | Hamburger **Open menu** → expands Divisions / POS / Computers / Products / About / Founder / Contact. Verified. |
| Logistics page | Browser navigate | Export enquiry fields present (category, quantity, destination, privacy ack). Screenshot: `docs/DKASU_ACCEPTANCE_EVIDENCE/logistics-page.png` |
| Founder page | Browser navigate | H1 Kasule Denis, biography, six division cards. |

### Layout fixes applied during acceptance

1. **HEAD vs GET redirect bug:** `/services/logistic` returned 404 on `HEAD` (curl `-I`). Fixed — redirects and public HTML accept `GET` and `HEAD`.
2. **Local static assets:** `/og-image.png` and `/brand/*` returned 500 locally when Supabase env missing. Fixed — safe public-asset serving from `public/`.
3. **Nav crowding:** tighter `nowrap` nav links, header gap, hide WhatsApp header CTA ≤1100px so Contact is not clipped.
4. **Founder client/SSR gap:** client founder page lacked verified LinkedIn `sameAs`; added to match SSR/schema.

### Residual visual notes (non-blocking)

- Logo artwork still contains historic tagline “Empowering Businesses for a Brighter Tomorrow.” Corporate slogan in page copy is the approved “Connecting Technology…”. Replacing logo artwork is an owner asset decision.
- Mid-width desktop can still feel nav-dense before the 1100px CTA hide; mobile menu is correct.

---

## 2. Public route inspection (executed)

Automated matrix via `handleCompanyRequest` (raw HTML, no browser JS):

| Path | Status | Notes |
| --- | --- | --- |
| `/` … `/terms`, all six divisions, `/loyalty`, `/founder`, `/products` | 200 | Unique titles, canonicals, H1/`#main-content` |
| `/insights`, `/privacy`, `/terms` | 200 | `noindex,follow` |
| `/services/logistic` | **301** → `/services/logistics` | GET and HEAD |
| `/og-image.png`, `/brand/dkasu-logo.png` | 200 | `image/png` |
| `/robots.txt`, `/sitemap.xml` | 200 | Sitemap omits insights/privacy/terms/logistic |
| Unknown path | 404 HTML | `noindex` |

Browser also opened homepage, founder, logistics; mobile menu links present.

---

## 3. SSR vs client consistency (executed)

| Scenario | Result |
| --- | --- |
| Initial HTML without JS dependency | SSR injects header/main/footer into `#app` with corporate copy |
| `/api/public` unavailable | Public HTML still serves defaults (no Supabase call for HTML) |
| Outdated DB site JSON (Namasuba, `support@waka.ug`, POS-centric hero, `DkasuLogistic`) | `mergeSite()` remaps to Conerston Plaza, `info@dkasu.com`, approved hero, `Dkasu Logistics` + full public catalog |
| Founder LinkedIn | Present in SSR + JSON-LD; now also in client founder page after fix |

---

## 4. Administration persistence (safe local mock — executed)

Hosted records were **not** modified.

Mocked POS Super Admin session + RPC:

- `POST /api/admin/content` with founder/slogan/legal fields → **200 `{ ok: true }`**
- Upsert payload included `founderName: Kasule Denis`, `legalName: WAKA Marketplace Limited`, `linksVersion: 2`
- `GET /api/admin/data` returned inquiries list (admin **Requests** tab source) and site founder fields

**How admins manage content in production**

1. Open `/admin` from DKASU POS while signed in as Super Admin or Operations Admin (cookie `dkasu_pos_admin`).
2. **Website** tab — hero, about, contacts, founder fields, slogan, legal name; Save → `company_admin_upsert_site_content`.
3. **Services** — per-division title/summary/website edits.
4. **Requests** — stored enquiries from `company_worker_create_inquiry`; status/owner/follow-up via `company_admin_update_inquiry`.
5. ChatGPT `ADMIN_EMAIL` alone still cannot mutate.

**Production reconciliation after deploy:** one authenticated Website save to stamp approved facts into CMS JSON (preferred over SQL).

---

## 5. Migration / schema review (executed)

File: `supabase/migrations/20260406_corporate_brand_content_defaults.sql`

**Conclusion:** **No schema or RPC changes are necessary** for this release. Persistence uses existing site JSON + existing upsert RPC. The SQL file is procedural documentation only. **Do not apply** to hosted Supabase unless separately authorized (and even then admin UI save is preferred).

---

## 6. Enquiry flow (executed)

| Step | Result |
| --- | --- |
| Validation failure | 400 with clear message |
| Honeypot | Existing short-circuit preserved (prior suite) |
| Logistics contextual fields | Folded into signed `p_message` (phone, org, category, quantity, destination) |
| Successful submit | 200 `{ ok: true }` only when RPC returns `ok` |
| Admin visibility | Inquiries appear in admin bootstrap → **Requests** |
| Email delivery | **Not invented** — storage via HMAC-signed RPC only; no outbound mailer in this runtime |

Division pages: Digital / Consultants / Logistics have contextual forms; others link to `/contact?interest=…`.

---

## 7. Performance & accessibility (partial)

| Check | Status | Evidence |
| --- | --- | --- |
| Lighthouse CLI | **Blocked** | Chrome launcher failed repeatedly (`waiting for dynamic debugging port`) |
| Browser a11y structure | **Passed (manual)** | Skip link, one H1, nav landmark, `#main-content`, mobile menu `aria-expanded` |
| Reduced-motion CSS | Present | `prefers-reduced-motion` rules |
| WCAG AA formal audit | **Not executed** | Do not claim conformance |
| Core Web Vitals field/lab scores | **Not measured** | Do not claim LCP/INP/CLS targets met |

Owner should run Lighthouse locally after preview:

```bash
npx lighthouse http://127.0.0.1:3460/ --view
```

---

## 8. Social sharing image (executed)

| Item | Detail |
| --- | --- |
| Canonical file | `public/og-image.png` |
| Dimensions | **1200 × 630** PNG (verified via `sips` / `file`) |
| Composition | Approved logo + cream/dark/orange brand colours + slogan + WAKA line + www.dkasu.com |
| Status flag | `ogImageStatus: ready_1200x630` in `lib/corporate/facts.mjs` |
| Evidence copy | `docs/DKASU_ACCEPTANCE_EVIDENCE/og-image-1200x630.png` |
| Founder photo | **Not generated** (correctly omitted) |

---

## 9. External website links (executed)

| URL | Result | Notes |
| --- | --- | --- |
| https://pos.dkasu.com | **Reachable** (WebFetch 200 content) | Product site live; product support phone/email differ from corporate — do not auto-replace |
| https://computer.dkasu.com | **Reachable** | Catalog live |
| https://loyalty.dkasu.com | **Reachable** | Loyalty product |
| https://vision.dkasu.com | **Failing / unstable** | WebFetch **HTTP 500**; earlier direct probe sometimes 200 with tiny HTML. URL retained in config; do not claim healthy. **No unrelated repo changes.** |
| https://www.dkasu.com | Production still on **pre-acceptance** build until owner deploy | `/services/logistic` not yet 301 in production |

---

## 10. SEO surfaces (executed)

- Unique titles/descriptions/canonicals for published routes  
- JSON-LD Organization / Brand / Person (Kasule Denis + alternateName) / Services / SoftwareApplication  
- Sitemap indexable-only; robots Allow `/`, `/brand/`, `/og-image.png`; Disallow `/admin`, `/api`  
- Legacy logistic redirect local **301**  
- Raw HTML includes corporate body without JS  

---

## 11. Privacy & Terms legal review flags

Pages accurately describe:

- Enquiry fields stored via backend RPC  
- No passport/bank document uploads on public forms  
- WhatsApp handled on WhatsApp’s platform  
- Admin auth via POS roles  
- Consultants / Logistics limitation language  

**Outstanding before indexing / final legal publication**

1. Counsel review of `/privacy` and `/terms`  
2. Confirm retention period, lawful basis, and cross-border processing language if required  
3. Confirm whether product sites’ separate privacy notices must be linked  
4. Keep `noindex` until legal sign-off  

---

## 12. Git separation (executed)

### Intended corporate release set

**Modified**

- `.gitignore`
- `lib/whatsapp.mjs`
- `public/og-image.png`
- `scripts/test-company-runtime.mjs`
- `server/company-app.mjs`
- `server/seo.mjs`
- `worker/ui/admin.js`
- `worker/ui/public.js`
- `worker/ui/style.css`

**New (corporate)**

- `lib/corporate/**`
- `server/ssr-public.mjs`
- `supabase/migrations/20260406_corporate_brand_content_defaults.sql`
- `docs/DKASU_APPROVED_CORPORATE_FACT_SHEET.md`
- `docs/DKASU_CORPORATE_BRAND_GUIDELINES.md`
- `docs/DKASU_CORPORATE_SEO_IMPLEMENTATION_REPORT.md`
- `docs/DKASU_FOUNDER_AND_COMPANY_PROFILE_SYNC_PACKAGE.md`
- `docs/DKASU_90_DAY_SEARCH_VISIBILITY_PLAN.md`
- `docs/DKASU_CORPORATE_RELEASE_AND_ROLLBACK_PLAN.md`
- `docs/DKASU_CORPORATE_FINAL_ACCEPTANCE_REPORT.md` (this file)
- `docs/DKASU_ACCEPTANCE_EVIDENCE/**` (screenshots + OG copy)

### Exclude from corporate commit (pre-existing / unrelated)

- `docs/COMPANY_PRODUCTION_PREFLIGHT_REPORT.md`
- `docs/DKASU_CORPORATE_IMPLEMENTATION_PROMPT.md`
- `docs/DKASU_DOMAIN_CUTOVER_PLAN.md`
- `docs/DKASU_MESSAGING_*`, `docs/DKASU_META_*`, `docs/DKASU_WHATSAPP_*`
- `tmp-brand/`
- `.venv-accept/` (gitignored)
- Pre-existing ahead commit `983bcf1` (WhatsApp messaging docs) — keep separate unless owner wants a combined branch history rewrite (**do not**)

`server/generated-assets.mjs` remains build output (gitignored); produced by `npm run build` on CI/Vercel.

---

## 13. Regression suite (executed)

```text
npm test
→ ok: true
→ passed: 26
→ failed: 0
```

Re-run after acceptance fixes: **26 passed, 0 failed**.

---

## 14. Exact production deployment / reconciliation / rollback

### Prerequisites

1. Owner approval to commit/push/deploy.  
2. Vercel env present: `POS_SUPABASE_URL`, `POS_SUPABASE_ANON_KEY`, `COMPANY_INQUIRY_HMAC_SECRET` (≥32 chars).  
3. Optional legal sign-off before removing privacy/terms `noindex`.

### Suggested commit scope (when authorized)

```bash
cd "/Users/denis/Documents/ChatGPT/dkasu company/sites/dkasu-workspace"
npm test
git add \
  .gitignore \
  lib/corporate \
  lib/whatsapp.mjs \
  public/og-image.png \
  scripts/test-company-runtime.mjs \
  server/company-app.mjs \
  server/seo.mjs \
  server/ssr-public.mjs \
  worker/ui/admin.js \
  worker/ui/public.js \
  worker/ui/style.css \
  supabase/migrations/20260406_corporate_brand_content_defaults.sql \
  docs/DKASU_APPROVED_CORPORATE_FACT_SHEET.md \
  docs/DKASU_CORPORATE_BRAND_GUIDELINES.md \
  docs/DKASU_CORPORATE_SEO_IMPLEMENTATION_REPORT.md \
  docs/DKASU_FOUNDER_AND_COMPANY_PROFILE_SYNC_PACKAGE.md \
  docs/DKASU_90_DAY_SEARCH_VISIBILITY_PLAN.md \
  docs/DKASU_CORPORATE_RELEASE_AND_ROLLBACK_PLAN.md \
  docs/DKASU_CORPORATE_FINAL_ACCEPTANCE_REPORT.md \
  docs/DKASU_ACCEPTANCE_EVIDENCE
# then commit only after explicit owner authorization
```

### Deploy (when authorized)

```bash
git push -u origin HEAD   # only if authorized
# Vercel production deploy for the www.dkasu.com project (dashboard or CLI), only if authorized
```

### Post-deploy verification checklist

1. `curl -sI https://www.dkasu.com/services/logistic` → **301** `/services/logistics`  
2. `curl -s https://www.dkasu.com/ | rg "main-content|Kasule Denis|Conerston Plaza"`  
3. `curl -sI https://www.dkasu.com/og-image.png` → 200 `image/png`  
4. Sitemap includes `/founder` and `/services/logistics`; excludes `/insights`  
5. Admin: POS session → Website Save once → confirm public `/api/public` contacts  
6. Submit test enquiry → appears in Admin → Requests  
7. Submit sitemap in GSC/Bing only after smoke passes  

### Database reconciliation

- **No hosted SQL required.**  
- One admin Website save to persist founder/slogan/legal/contacts (`linksVersion` 2).  

### Rollback

1. Redeploy previous Vercel deployment for the company project.  
2. If CMS JSON was saved, restore prior site JSON from backup/admin history if available; read-path remaps still protect legacy ids.  
3. Do not force-push.  

### Local preview

```bash
npm test
npm run build
PORT=3460 node scripts/dev-company.mjs
# open http://127.0.0.1:3460/
```

---

## Unresolved blockers / owner follow-ups

1. **vision.dkasu.com** returns HTTP 500 via WebFetch — fix in Vision property (separate authorization).  
2. **Lighthouse** not measured here — run on owner machine / CI with Chrome.  
3. **Legal review** for Privacy/Terms before index.  
4. **Founder photograph** still missing (correctly not invented).  
5. **Production deploy** still required for live SEO/redirect benefits.  
6. Specialized sites still show product-specific contacts (`support@waka.ug`, alternate WhatsApp on POS) — document for later cross-repo sync; do not silently overwrite.  

---

## Files intended for release

See §12 intended set. Exclude messaging/meta/tmp-brand and unrelated untracked docs.

---

## Acceptance summary table

| # | Task | Status |
| --- | --- | --- |
| 1 | Browser visual QA desktop/tablet/mobile | **Passed** (with screenshots) |
| 2 | Inspect/fix public routes | **Passed** (+ nav/asset/redirect fixes) |
| 3 | SSR/client/API-fail/outdated DB | **Passed** |
| 4 | Admin persist founder/corporate fields | **Passed** (local mock; no hosted writes) |
| 5 | Migration necessity | **No schema/RPC changes needed** |
| 6 | Enquiry flow + admin Requests | **Passed** (no email invented) |
| 7 | Lighthouse | **Blocked** — report measured alternative a11y checks |
| 8 | 1200×630 OG image | **Passed** |
| 9 | External links | **Passed with Vision failure reported** |
| 10 | SEO surfaces | **Passed** |
| 11 | Privacy/Terms legal flags | **Documented** |
| 12 | Git separation | **Documented** |
| 13 | Regression suite | **26/26 passed** |
| 14 | Deploy/rollback instructions | **Documented** |

**Awaiting separate owner authorization before commit, push, deploy, or hosted database operations.**
