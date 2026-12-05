# DKASU Corporate Production Closure Report

**Date:** 6 December 2026  
**Live URL:** https://www.dkasu.com  
**Prior release report:** `docs/DKASU_CORPORATE_PRODUCTION_RELEASE_REPORT.md`  
**CMS backup preserved:** `docs/DKASU_ACCEPTANCE_EVIDENCE/cms-public-bootstrap-backup.json`

---

## Final status (honest)

| Area | Status |
| --- | --- |
| Founder identity (approved LinkedIn reconstruction) | **Live** on production |
| Logistics / legacy `divisions` override protection | **Live** |
| Corporate contacts | **Preserved** |
| Vision enquiry-first / Loyalty as POS product / Privacy–Terms drafts | **Preserved** |
| Regression | **26/26** |
| Enquiry `POST /api/inquiries` | **Still failing (HTTP 403)** — blocked on owner Supabase HMAC sync |
| Admin → Requests test row | **Not verified** (no successful insert) |
| Sitemap Search Console submit | **Not submitted** |

**Closure is complete for website content/SEO/CMS merge behaviour.**  
**Operational closure of enquiry storage is blocked** until the owner runs the Supabase secret sync below. This report does **not** claim an unverified enquiry success.

---

## 1. Enquiry failure — root cause

### Authorization path

1. Browser / `vercel curl` → `POST https://www.dkasu.com/api/inquiries`
2. Vercel Node runtime (`server/company-app.mjs` → `createInquiry`)
3. Canonical payload: `v1|{ts}|{nonce}|{name}|{email}|{message}|{interest}|{market}|{client_fp}`
4. Signature: HMAC-SHA256 hex using env `COMPANY_INQUIRY_HMAC_SECRET`
5. RPC: `POST {POS_SUPABASE_URL}/rest/v1/rpc/company_worker_create_inquiry` with anon key
6. Postgres function verifies HMAC against `company.runtime_secrets` key `inquiry_hmac_secret`, ±300s timestamp window, nonce replay table

### Evidence of mismatch (no secret values disclosed)

| Probe | Result |
| --- | --- |
| `GET /api/health` | `hmacConfigured: true`, `supabaseConfigured: true` |
| Vercel production env | `COMPANY_INQUIRY_HMAC_SECRET` present; length **65**; sha256_8 fingerprint **`3eb02336`** |
| Direct RPC with Vercel-signed payload | HTTP 200 body `{"ok":false,"error":"unauthorized"}` |
| Direct RPC with deliberately wrong signature | Same `unauthorized` |
| Mapped website response | HTTP **403** `Unable to submit inquiry right now.` |

Interpretation: Supabase **has** a secret row (missing/short secret would return `server_misconfigured` → HTTP 503). The Vercel signing secret **does not match** the DB `inquiry_hmac_secret`. Not a code bypass issue; not RLS weakened; signature verification correctly rejects.

### Resolution required (owner — privileged dashboard)

Do **not** disable HMAC, broaden RPC grants, or add a public write endpoint.

**Option A — align DB to current Vercel secret (recommended for fastest restore)**

1. On this machine (already prepared once during closure):

```bash
cd "/Users/denis/Documents/ChatGPT/dkasu company/sites/dkasu-workspace"
node scripts/prepare-inquiry-hmac-sync.mjs
```

2. Open the printed `sqlPath` file locally (mode 0600 under `/tmp` / `$TMPDIR`).  
   Confirm the script JSON shows `vercelFingerprintSha8` = `3eb02336` (or the new fingerprint if Vercel was rotated).
3. Supabase Dashboard → project **Waka-pos** (`ljaedextsenbkxzzgxcg`) → **SQL Editor**.
4. Paste and run the SQL file contents (upsert into `company.runtime_secrets`).
5. Confirm verify query: `len >= 32` and `sha8` equals the script fingerprint.
6. Delete the SQL file from disk.
7. Submit a clearly labeled test on https://www.dkasu.com/contact, e.g.  
   `[DKASU PRODUCTION CLOSURE TEST <timestamp>] PLEASE IGNORE / DELETE.`
8. Sign in via DKASU POS Super/Operations Admin → https://www.dkasu.com/admin → **Requests** and confirm the row.

**Option B — rotate both sides**

```bash
openssl rand -hex 32   # copy once; do not commit or paste into chat
```

1. Vercel → project `compsany-site` → Settings → Environment Variables → set Production `COMPANY_INQUIRY_HMAC_SECRET` → Redeploy.
2. Supabase SQL Editor:

```sql
insert into company.runtime_secrets (key, value)
values ('inquiry_hmac_secret', '<PASTE SAME SECRET>')
on conflict (key) do update
  set value = excluded.value, updated_at = now();
```

3. Retest enquiry + Requests as above.

### Production enquiry test result (this session)

| Field | Value |
| --- | --- |
| Test id / label | `[DKASU PRODUCTION CLOSURE TEST …]` attempted via API |
| HTTP | **403** |
| Body | `{"error":"Unable to submit inquiry right now."}` |
| Requests visibility | **Not available** — insert did not succeed |

---

## 2. CMS synchronization result

| Check | Result |
| --- | --- |
| Backup preserved | Yes — `cms-public-bootstrap-backup.json` unchanged as historical snapshot |
| `site.services` on live `/api/public` | Six primaries + Loyalty; Logistics summary no longer references DkasuLogistic |
| Legacy `divisions` | Still returns older ids (incl. `DkasuLogistic`) from DB — **cannot override** public catalog after merge hardening |
| `linksVersion` | Remains ≥ 2 via `mergeSite` |
| Website verification flags | Corporate catalog authoritative (Vision remains unverified / enquiry-first) |
| Founder fields on `/api/public` | Forced to approved identity on every bootstrap merge |

**Admin persistence:** Public surfaces no longer depend on stale CMS founder/logistics strings. Optional owner save (Website + Services) still recommended to persist the approved founder text into stored site JSON for admin editors:

1. DKASU POS → Super Admin / Operations Admin  
2. https://www.dkasu.com/admin  
3. Website tab → confirm founder title/bio → Save  
4. Services → confirm Logistics summary → Save  

No hosted SQL migrations; no shared POS records deleted.

---

## 3. Founder identity synchronization

Approved title and multi-paragraph biography are live on:

- `/founder` SSR + client  
- Homepage leadership teaser  
- `lib/corporate/facts.mjs` / site defaults  
- `mergeSite` → `/api/public`  
- Person JSON-LD `jobTitle`  
- Founder route metadata description  
- Admin defaults (`worker/ui/admin.js`)

LinkedIn URL preserved: `https://www.linkedin.com/in/kasule-denis-6395b3373`  
No invented awards/statistics beyond the owner-approved text.

---

## 4. Corporate contacts (preserved)

| Channel | Value |
| --- | --- |
| Uganda phone / WhatsApp | +256 765 146 177 |
| Corporate email | info@dkasu.com |
| International email | intl@dkasu.com |
| Italy phone | +39 353 207 6882 |

Personal telephone not published; no extra private residential data.

---

## 5. Deployment / git / regression

| Item | Value |
| --- | --- |
| Final deployment id | `dpl_EE8tGzqDFB6dZ5m1uqfgm1UJJ4nv` |
| Previous corporate deploy | `dpl_HSXPHgBm7Zd5QvFBMMxxL8sbN6kq` |
| Rollback target (pre-corporate) | `dpl_FqFaaLNv3D1QaE2DYeRhV9b6rc8f` |
| Git branch | `release/corporate-website-2026-04` |
| Git commit | `e182886` — *Sync approved founder identity and harden corporate CMS merge.* |
| Regression | **passed: 26, failed: 0** |

### Rollback

```bash
vercel rollback dpl_FqFaaLNv3D1QaE2DYeRhV9b6rc8f --yes
# or promote that deployment in the Vercel UI
```

For content-only rollback of this closure deploy, promote `dpl_HSXPHgBm7Zd5QvFBMMxxL8sbN6kq` instead.

---

## 6. Remaining limitations

1. Enquiry HMAC DB sync pending owner SQL (blocker above).  
2. Vision external site still unhealthy — keep enquiry-first.  
3. Privacy / Terms remain drafts + `noindex`.  
4. Legacy `divisions` table still contains older logistics row (harmless to public merge).  
5. Production release **report** commit may still need merge into `main` if not already merged; code hotfix `e182886` is on the release branch and deployed via Vercel CLI.  
6. Lighthouse scores not claimed.

---

## 7. SEO submission readiness

| Gate | Ready? |
| --- | --- |
| Corporate routes, canonicals, JSON-LD, dynamic sitemap/robots, OG | Yes |
| Founder Person schema updated | Yes |
| Enquiry pipeline healthy | **No** — finish HMAC sync first |
| Privacy/Terms legal final | No — keep noindex |
| Vision URL as healthy sameAs destination | No |

**Do not submit the sitemap to Google or Bing until enquiry HMAC sync is verified and the labeled test appears under Requests.**

---

## Verdict

Production website content closure for founder identity, logistics copy, contacts, and CMS merge safety is **done** on deployment `dpl_EE8tGzqDFB6dZ5m1uqfgm1UJJ4nv` (commit `e182886`).

**Enquiry authorization remains an open owner action** (Supabase `inquiry_hmac_secret` must match Vercel). Until that completes, treat customer contact as WhatsApp/email and do not mark SEO submission ready.
