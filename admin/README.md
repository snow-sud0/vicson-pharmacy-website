# Vicson Pharmacy analytics dashboard

A standalone admin dashboard for Vicson Pharmacy. It stores anonymous analytics and login throttling in Neon Postgres and reads enquiries from a private Google Sheet through a server-side service account.

## Run locally

1. Install Node.js 22.13 or later.
2. Create a Neon Postgres database and copy its connection string to `DATABASE_URL`.
3. Copy `.env.example` to `.env.local` and set `ADMIN_EMAIL` (valid, at most 254 characters), `ADMIN_NAME` (2–120 characters), a unique `ADMIN_PASSWORD` (at least 12 characters), and a random `SESSION_SECRET` (at least 32 characters). `ADMIN_PHONE` is optional and defaults to an empty string.
4. Install dependencies with `npm install`.
5. Run `npm run seed` only for a development database to add synthetic analytics records.
6. Run `npm run dev`, then open http://localhost:3000.

Run `npm run build` to check the production app and `npm run test:tracker` to verify section hash changes and Enquire clicks are recorded without customer details.

The first admin account is initialized on the first login request only when the `admins` table is empty. Set `ADMIN_EMAIL`, `ADMIN_NAME` (2–120 characters), and `ADMIN_PASSWORD` to the intended account details; `ADMIN_PHONE` is optional. There are no built-in identity or password defaults. The initialization hashes the configured password and does not update or replace an existing account on later requests. Changing these environment variables after initialization does not change the stored email, profile, or password. Use the authenticated profile and password settings to update the name, phone, and password. The current profile page does not support changing the login email; handle an email change through a controlled account migration. The session cookie is HTTP-only, SameSite=Lax, and secure in production. Set `NEXT_PUBLIC_APP_URL` to the dashboard origin.

## Connect a private Google Sheet

The dashboard reads enquiries through the authenticated Google Sheets API. It does not use a published CSV URL. Create a Google service account with read-only Sheets access, share the private enquiry spreadsheet with its `client_email` as a Viewer, and set `GOOGLE_SERVICE_ACCOUNT_JSON`, `GOOGLE_SHEET_ID`, and `GOOGLE_SHEET_RANGE` in the dashboard's server environment. Keep the JSON credential private; never use a `NEXT_PUBLIC_` or `VITE_` variable for it.

The first row must contain `Date,Name,Email,Phone,Message,Label,Contacted`. Accepted dates include ISO format or UK day/month/year format. Accepted labels are HOT, WARM and CHECK. CHECK should be reserved for messages that need pharmacist attention. The dashboard reads the sheet on each refresh and shows the newest 20 rows.

The n8n workflow should accept `{ name, email, phone, business, message }`, append each enquiry to this same sheet, and return a successful webhook response only after processing completes. Set its active production webhook URL as `N8N_WEBHOOK_URL`, and its Header Auth API key as the sensitive server-side `N8N_API_KEY` variable. The relay sends `x-api-key` only from the server; never put this key in a `VITE_` or `NEXT_PUBLIC_` variable. It sends a non-empty `message`, defaulting a blank customer message to `General enquiry`. The public form sends to the dashboard's rate-limited `/api/enquiry` relay. For local development, Vite proxies `/api/enquiry` to `localhost:3000`; in production set `VITE_ENQUIRY_API_URL` to the dashboard origin ending in `/api/enquiry`. Set `PHARMACY_SITE_ORIGIN` to the exact website origin.

## Add the tracker to the pharmacy website

The pharmacy website loads `public/vicson-tracker.js` when `VITE_ANALYTICS_ENDPOINT` is set to this app's `/api/track` URL. The tracker records in-page section navigation as `section_view` events when the URL hash changes. For a manual install, add this tag to each page, replacing the origin with the deployed dashboard URL:

```html
<script defer src="https://analytics.example.com/vicson-tracker.js" data-endpoint="https://analytics.example.com/api/track"></script>
```

Add `data-vicson-enquire` to each enquiry button or link:

```html
<a href="/contact" data-vicson-enquire>Enquire</a>
```

The tracker asks for analytics consent before recording events. It records path, event time, an anonymous random cookie ID, broad device type, referrer host and page duration in seconds. It does not send names, emails, phone numbers, query strings or form contents. Set `PHARMACY_SITE_ORIGIN` to the exact pharmacy website origin so the endpoint accepts its cross-site events. Serve the dashboard and tracker over HTTPS in production.

## Database and deployment

The dashboard uses Neon Postgres through Neon's serverless HTTP driver, so visits and login throttling persist across Vercel function instances. Set `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_NAME`, `ADMIN_PASSWORD`, and `SESSION_SECRET` in the dashboard's Vercel project before its first login request. `ADMIN_PHONE` is optional. Database initialization uses only `CREATE TABLE IF NOT EXISTS` and `CREATE INDEX IF NOT EXISTS`; it is idempotent and does not drop or delete existing data. Set Google service-account and n8n values in the dashboard's server environment; set `VITE_ANALYTICS_ENDPOINT` and `VITE_ENQUIRY_API_URL` in the website project. Never seed the production database: the seed command creates synthetic test visits.

## Security and privacy

Change the sample admin password and session secret before deployment. The tracker stores no personal analytics data. The enquiry sheet remains private; only the server-side service account can read it and the dashboard API requires an admin session. The public form relay accepts requests only from the configured website origin and limits each connection to five submissions per 15 minutes. Login throttling is tracked separately by normalized account and source IP: five failed attempts lock an account for 15 minutes, while the IP limit is 30 failed attempts per 15 minutes to reduce lockouts for people sharing a network. Demo visitors created by `npm run seed` are synthetic and marked as test activity in the UI.
