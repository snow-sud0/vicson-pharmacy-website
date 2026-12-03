# Vicson Pharmacy analytics dashboard

A standalone admin dashboard for Vicson Pharmacy. It stores anonymous page views and enquiry-click events in SQLite; enquiries can come from a published Google Sheets CSV. Demo charts and enquiries use synthetic test data only.

## Run locally

1. Install Node.js 22.13 or later (the dashboard uses Node's built-in SQLite module).
2. Copy `.env.example` to `.env.local` and set a private admin password plus a random `SESSION_SECRET` (32 or more characters).
3. Install dependencies with `npm install`.
4. Run `npm run seed` to create the database and synthetic demo records.
5. Run `npm run dev`, then open http://localhost:3000.

The default local admin email is `benson@vicsonpharmacy.ng`; its password is read from `ADMIN_PASSWORD`. Change it before deploying. The session cookie is HTTP-only, SameSite=Lax, and secure in production. Set `NEXT_PUBLIC_APP_URL` to the dashboard origin.

## Connect a Google Sheet

Publish a sheet as CSV and set `SHEET_CSV_URL` in the server environment. The first row must contain `Date,Name,Email,Phone,Message,Label,Contacted`. Accepted dates include ISO format or UK day/month/year format. Accepted labels are HOT, WARM and CHECK. CHECK should be reserved for messages that need pharmacist attention; keep the sheet access limited to intended staff. The dashboard reads the CSV on each refresh and shows the newest 20 rows.

When a CSV URL is configured, the dashboard does not use seeded enquiry records. The sheet must be publicly fetchable as CSV; use a restricted server-side proxy if public publishing is not appropriate.

## Add the tracker to the pharmacy website

The pharmacy website loads `public/vicson-tracker.js` when `VITE_ANALYTICS_ENDPOINT` is set to this app's `/api/track` URL. The tracker script is served from the same app. For a manual install, add this tag to each page, replacing the origin with the deployed dashboard URL:

```html
<script defer src="https://analytics.example.com/vicson-tracker.js" data-endpoint="https://analytics.example.com/api/track"></script>
```

Add `data-vicson-enquire` to each enquiry button or link:

```html
<a href="/contact" data-vicson-enquire>Enquire</a>
```

The tracker asks for analytics consent before recording events. It records path, event time, an anonymous random cookie ID, broad device type, referrer host and page duration in seconds. It does not send names, emails, phone numbers, query strings or form contents. Set `PHARMACY_SITE_ORIGIN` to the exact pharmacy website origin so the endpoint accepts its cross-site events. Serve the dashboard and tracker over HTTPS in production.

## Database and deployment

SQLite keeps this first release simple. Use a persistent disk mounted at `DATABASE_PATH`; do not use an ephemeral serverless filesystem. Back up the database file. For a multi-instance/serverless deployment, migrate to managed Postgres and replace the local database adapter. Build with `npm run build`, then run `npm start` with the environment variables above.

## Security and privacy

Change both sample secrets before deployment. The tracker stores no personal analytics data. Enquiry messages in the Google Sheet can contain personal details, so protect the sheet and dashboard URL. The sample people and activity created by `npm run seed` are synthetic and marked as test records in the UI.
