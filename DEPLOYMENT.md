# Deployment checklist

## 1. Supabase
- Confirm the project is on a free plan and check its current quotas.
- Apply `supabase/schema.sql` only if the tables do not already exist.
- Keep RLS enabled.
- The Worker uses the service-role key server-side; never put it in frontend code.
- Review the RLS policies before exposing any user-facing write endpoints.

## 2. Cloudflare Worker
- Install Node.js and Wrangler locally.
- From `worker/`, run `npm install`.
- Update `wrangler.toml` with the Worker name and your Supabase project URL.
- Add the service-role key using `npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY`.
- Deploy using `npx wrangler deploy`.
- Test `GET /health` before connecting the dashboard.

## 3. Frontend
- Open `frontend/index.html` locally for a basic preview.
- Set `API_BASE_URL` in `frontend/app.js` to the deployed Worker URL.
- Publish the `frontend/` directory to Cloudflare Pages if the current free plan and limits suit your use.

## 4. Outreach safety
- This starter does not send emails.
- Research the business and verify contact details.
- Generate a personalized draft, inspect it, and approve the recipient and content.
- Send only after explicit approval.

## 5. Free-only operating rule
Cloudflare, Supabase, Gmail, Apollo, domain registration, and any AI/API usage can have plan limits or paid features. Confirm the current plan and quotas before enabling a feature. A free account does not imply unlimited use.
