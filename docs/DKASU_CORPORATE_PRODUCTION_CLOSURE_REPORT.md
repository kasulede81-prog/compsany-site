# DKASU Corporate Production Closure Report

**Date:** 6 December 2026  
**Live URL:** https://www.dkasu.com  
**Prior release report:** `docs/DKASU_CORPORATE_PRODUCTION_RELEASE_REPORT.md`  
**CMS backup preserved:** `docs/DKASU_ACCEPTANCE_EVIDENCE/cms-public-bootstrap-backup.json`  
**Evidence note:** `docs/DKASU_ACCEPTANCE_EVIDENCE/closure-verify.txt`

---

## Final status

| Area | Status |
| --- | --- |
| HMAC Vercel ↔ Supabase sync | **Complete** — fingerprints match `3eb02336` |
| Enquiry `POST /api/inquiries` | **Pass** — HTTP 200 `{ok:true}` |
| Database persistence | **Pass** — row in `company.inquiries` |
| Admin → Requests UI | **Gate verified**; row ready for POS admin session (no unauthenticated access) |
| Founder identity | **Live** + persisted in `company.site_content` |
| Logistics summary / catalog merge | **Live** + persisted |
| Corporate contacts | **Preserved / persisted** |
| Vision enquiry-first / Loyalty product / Privacy–Terms drafts | **Preserved** |
| Regression | **26/26** |
| Sitemap Search Console / Bing submit | **Not submitted** (held) |

**Production closure for authorized remaining fixes is complete.** SEO engine submission remains intentionally deferred.

---

## 1. Enquiry HMAC — root cause and resolution

### Authorization path

1. `POST https://www.dkasu.com/api/inquiries`
2. Vercel runtime signs canonical `v1|{ts}|{nonce}|{name}|{email}|{message}|{interest}|{market}|{client_fp}`
3. HMAC-SHA256 with `COMPANY_INQUIRY_HMAC_SECRET`
4. RPC `company_worker_create_inquiry` verifies against `company.runtime_secrets.inquiry_hmac_secret`

### Root cause (pre-fix)

Vercel production secret and Supabase `inquiry_hmac_secret` did **not** match. Valid and invalid signatures both returned RPC `unauthorized` → HTTP 403.

### Synchronization (executed)

| Step | Result |
| --- | --- |
| Project verified | Supabase CLI remote **Waka-pos** / `ljaedextsenbkxzzgxcg` |
| Helper | `node scripts/prepare-inquiry-hmac-sync.mjs` |
| Vercel fingerprint | length **65**, sha256_8 **`3eb02336`** (unchanged; not rotated) |
| DB write | Upsert `company.runtime_secrets` key `inquiry_hmac_secret` |
| DB verify | length **65**, sha256_8 **`3eb02336`**, `updated_at` 2026-12-05 23:16:15+00 |
| Temp SQL deleted | Yes (including prior `/tmp` / `$TMPDIR` copies) |
| Security controls | HMAC validation, RLS posture, RPC permissions, replay protection **unchanged** |

### Production enquiry test

| Field | Value |
| --- | --- |
| Test id | `20261205T231644Z` |
| Name | `DKASU Closure Test 20261205T231644Z` |
| Email | `closure-test+20261205t231644z@example.com` (stored lowercased) |
| Label | `[DKASU PRODUCTION CLOSURE TEST 20261205T231644Z] PLEASE IGNORE / DELETE…` |
| Interest | `Dkasu Digital` |
| API result | **HTTP 200** `{"ok":true}` |
| DB id | `28d06f37-4c28-4f41-8dd3-866d1f8f0652` |
| Table | `company.inquiries` |
| Status / source | `New` / `website` |
| Bad signature control | Direct RPC with `p_signature` of zeros → still `{"ok":false,"error":"unauthorized"}` |

### Admin → Requests

- `GET /api/admin/data` without POS session → **403** expected gate message.
- Persisted enquiry is present in `company.inquiries` and will appear under Admin → **Requests** when opened from DKASU POS as Super Admin / Operations Admin.
- UI click-through with a live POS cookie was not available in this agent session; database persistence is confirmed.

**Optional owner UI check:** POS Super/Operations Admin → https://www.dkasu.com/admin → Requests → find test id `20261205T231644Z` / uuid `28d06f37-…` → delete when convenient.

---

## 2. CMS persistence result

| Item | Result |
| --- | --- |
| Historical backup | Preserved at `docs/DKASU_ACCEPTANCE_EVIDENCE/cms-public-bootstrap-backup.json` |
| Persistence target | `company.site_content` key `site` (same store as admin Website save) |
| Method | Authorized remote SQL update on Waka-pos after project-ref verification (admin POS cookie unavailable) |
| Founder title | Persisted approved Serial Entrepreneur title |
| Founder biography | Persisted approved multi-paragraph biography |
| Logistics | Stored service id `Dkasu Logistics` with approved export summary |
| Contacts | `info@dkasu.com`, `+256 765 146 177`, `intl@dkasu.com`, `+39 353 207 6882` |
| `linksVersion` | **2** |
| Live `/api/public` | Six primaries + Loyalty product; Logistics summary corrected; founder identity present |
| Legacy `divisions` | Still may contain older ids; **cannot override** corporate catalog (`mergeSite` hardening) |
| Vision | Remains enquiry-first / not verified healthy |
| Privacy / Terms | Draft + `noindex,follow` |

No shared POS transactional records deleted; no unrelated POS schema changes.

---

## 3. Founder identity

Approved title and biography are live on founder SSR, homepage teaser, Person JSON-LD, `/api/public`, and persisted CMS JSON. LinkedIn URL unchanged: `https://www.linkedin.com/in/kasule-denis-6395b3373`.

---

## 4. Git and deployment

| Item | Value |
| --- | --- |
| Branch | `main` (merged from `release/corporate-website-2026-04`) |
| Merge commit | `311eea9` — *Merge corporate production closure into main.* |
| Feature commit | `e182886` — founder/CMS merge hardening |
| Report commits | `3423fb6` (initial closure doc) + this update |
| Production deployment | `dpl_EE8tGzqDFB6dZ5m1uqfgm1UJJ4nv` (code already serving; HMAC/CMS were data-plane fixes — **no redeploy required**) |
| Rollback target (pre-corporate) | `dpl_FqFaaLNv3D1QaE2DYeRhV9b6rc8f` |
| Prior corporate deploy | `dpl_HSXPHgBm7Zd5QvFBMMxxL8sbN6kq` |
| Force-push / history rewrite | **None** |

### Rollback

```bash
vercel rollback dpl_FqFaaLNv3D1QaE2DYeRhV9b6rc8f --yes
```

---

## 5. Final production verification

| Check | Result |
| --- | --- |
| Homepage / founder / six divisions / loyalty | Pass (content + API) |
| Contacts | Pass |
| Enquiry submit | Pass |
| Enquiry DB storage | Pass |
| Admin unauthenticated gate | Pass (denied) |
| Canonical / JSON-LD / OG | Pass on sampled pages |
| Dynamic sitemap | Pass (founder + divisions + loyalty) |
| robots.txt | Pass |
| `/services/logistic` HEAD | **301** → `/services/logistics` |
| Privacy/Terms | Draft + noindex |
| Regression `npm test` | **26/26** |

---

## 6. Remaining limitations

1. Admin Requests **UI** eye-check still optional for owner with POS session (DB row confirmed).  
2. Vision external site still unhealthy — keep enquiry-first.  
3. Privacy / Terms still drafts pending legal approval.  
4. Stored CMS `services` may still contain historic extra ids (e.g. legacy Global); public merge exposes only the approved corporate catalog.  
5. Do not submit sitemaps until owner is satisfied with the optional Admin UI glance.

---

## 7. Google and Bing submission readiness

| Gate | Ready? |
| --- | --- |
| Corporate routes, SEO surfaces, founder schema | Yes |
| Enquiry pipeline + HMAC match | **Yes** |
| Privacy/Terms final legal | No |
| Vision URL healthy | No |
| Owner optional Admin UI confirm | Optional |

**Do not submit the sitemap to Google or Bing yet** (per release instruction). After the optional Admin Requests glance, submission may proceed under a separate owner authorization.

---

## Verdict

Authorized remaining production fixes are **complete**: HMAC synchronized (`3eb02336`), labeled enquiry stored (`28d06f37-4c28-4f41-8dd3-866d1f8f0652`), CMS founder/logistics/contacts persisted, `main` at `311eea9`, production on `dpl_EE8tGzqDFB6dZ5m1uqfgm1UJJ4nv`, regression 26/26. Sitemap submission remains held.
