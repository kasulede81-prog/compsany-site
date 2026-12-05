# DKASU Corporate Release & Rollback Plan

**Scope:** Local implementation + final acceptance hardening are complete for owner review.  
**Acceptance evidence:** `docs/DKASU_CORPORATE_FINAL_ACCEPTANCE_REPORT.md`  
**Restriction:** Do not push, deploy to Vercel, apply hosted Supabase migrations, change DNS/credentials, or submit sitemaps without separate owner authorization.

## Local preview

```bash
cd "/Users/denis/Documents/ChatGPT/dkasu company/sites/dkasu-workspace"
npm test          # build + runtime tests
npm run dev       # build + local company server
```

Open http://localhost (port printed by `scripts/dev-company.mjs`).  
Public HTML includes SSR body in `#app` even with JS disabled.

## Deployment prerequisites (when authorized)

1. Owner review of this release package and fact sheet.  
2. Legal review of `/privacy` and `/terms` before removing `noindex`.  
3. Confirm Vercel env still has `POS_SUPABASE_URL`, `POS_SUPABASE_ANON_KEY`, `COMPANY_INQUIRY_HMAC_SECRET`.  
4. `npm test` green on release commit.  
5. Optional: admin save of Website content so CMS JSON `linksVersion` ≥ 2 and Namasuba/`support@waka.ug` are overwritten in DB.  
6. Do **not** apply `supabase/migrations/20260406_corporate_brand_content_defaults.sql` to hosted DB unless explicitly approved (file is procedural; prefer admin UI save).  
7. Production smoke: `/`, `/founder`, `/services/logistics`, 301 `/services/logistic`, `/api/public`, enquiry POST, admin login via POS session.  
8. Submit sitemap only after smoke passes.

## Rollback

1. Redeploy previous known-good Vercel deployment for the company project.  
2. If CMS JSON was saved with new defaults, restore prior `public_content` from backup / admin history if available; application also remaps legacy division ids at read time.  
3. DNS should remain on www; no DNS change is part of this release.  
4. Do not force-push git history.

## Git

- Branch at implementation time: `feature/whatsapp-phase1-click-to-chat` (dirty working tree with corporate changes).  
- **No commit/push created by this implementation** unless separately authorized.
