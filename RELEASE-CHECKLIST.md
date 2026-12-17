# CineMax release checklist — partial implementation

- [x] Preserve uploaded verification bytes, separate offline worker and restrict verification script scope. Test existing installed clients before rollout.
- [x] Build, typecheck, lint, runtime dependency audit and local HTTP smoke checks (scripts/check-release.mjs http://localhost:3000 --no-db).
- [x] Test sponsor migration twice with PGlite and reject cap 3.
- [ ] Back up Neon; run migrations/001_sponsor.sql in the Neon SQL editor on staging then production. Verify settings save, dismissal, capped impressions and click reports. Reports are client signals, not verified conversions.
- [ ] Set DATABASE_URL, ADMIN_EMAIL, ADMIN_PASSWORD and a fresh random JWT_SECRET (openssl rand -base64 32). Rotate any historic defaults. Add shared login throttling at the firewall. Test admin login, mutations and logout.
- [ ] Confirm Vercel team/project access, test preview, deploy reviewed changes to cinemaxtv.space. Run node scripts/check-release.mjs from a network with production access. Check old worker migration and use Monetag Verify only after HTTP checks pass.
- [ ] Verify https://cinemaxtv.space/ in Google Search Console and Bing Webmaster Tools using the HTML tag content values as GOOGLE_SITE_VERIFICATION and BING_SITE_VERIFICATION respectively; redeploy, verify, submit https://cinemaxtv.space/sitemap.xml and inspect processing and indexing separately. Request removal of previously indexed private URLs in both consoles.
- [ ] Complete discovery sections, ingestion and editorial workflows, rankings, AI directories, utilities, expanded SEO and IndexNow, analytics safeguards, performance and accessibility work. Run full browser and database regression cycles before production signoff.
