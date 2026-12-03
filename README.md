# Digital Heroes web-to-print (assignment build)
## Setup
1. NEW Supabase project -> SQL editor -> run `supabase/schema.sql`. Auth -> disable "Confirm email" for easy testing.
2. NEW Vercel account -> import this repo -> add env vars from `.env.example` (service role key is secret; never commit).
3. Sign up in the app, then in SQL: `update profiles set role='admin' where email='YOU';`
## Decisions (PRD was silent)
- Tax: prices are tax-inclusive at 18%. Payment: test-mode stand-in (no real gateway). Price is recomputed on the server.
- Designer stores simple JSON (text objects in mm); PDF generated server-side with pdf-lib, with bleed. Shrink-to-fit down to 6pt.
- Only admins download print files; approval gate enforced in the API. Customers get receipts.
- Not built yet: logo/file upload, PNG output, email notifications, Stripe, Xero export.
