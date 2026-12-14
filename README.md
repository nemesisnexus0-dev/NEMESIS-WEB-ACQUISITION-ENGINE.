# NEMESIS WEB ACQUISITION ENGINE

A free-first MVP for researching Ugandan businesses, tracking prospects, preparing tailored website previews, and drafting personalized outreach.

## Current scope
- Prospect pipeline backed by Supabase.
- Manual prospect entry and qualification.
- Business website preview starter page.
- Cloudflare Worker API starter.
- Outreach remains draft-only until a human reviews and approves it.

## Architecture
- Frontend: static HTML/CSS/JavaScript (no build step).
- API: Cloudflare Workers.
- Database: Supabase Postgres.
- Outreach: Gmail connector/manual draft workflow (not wired into this starter).
- Lead research: manual research initially. Do not assume Apollo prospect discovery is free or available.

## Free-tier rule
Use only services and quotas that are currently free. Check current provider limits before deployment. Never add paid APIs, paid enrichment, or usage-based services without explicit approval.

## Security
- Store the Supabase service-role key only as a Cloudflare Worker secret.
- Never expose service-role keys in browser code, GitHub, or this README.
- Enable RLS on all public tables.
- Do not send outreach automatically. Create drafts for review and require explicit approval before sending.

## Quick start
1. Apply `supabase/schema.sql` to the Supabase project (the initial schema may already be installed).
2. Configure the Worker using `worker/wrangler.toml`.
3. Set Worker secrets with Wrangler:
   `npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY`
4. Set the Supabase URL as a Worker variable in Wrangler configuration.
5. Deploy the Worker with `npx wrangler deploy`.
6. Open `frontend/index.html` locally or publish the frontend as a static Cloudflare Pages site.
7. Set the API base URL in the frontend configuration.

See [DEPLOYMENT.md](DEPLOYMENT.md) for the full checklist.
