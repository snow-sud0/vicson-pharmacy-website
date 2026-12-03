# Project setup (read first)

- This is a **standalone dashboard project**, separate from the pharmacy website repo (my teammate owns the website).
- Read `REFERENCE.md` and the images in `/reference` for the visual direction.
- Before writing code: find and install a suitable design skill for a polished dashboard UI (review it before installing), then write the design plan and **wait for my approval**.
- Generate a small tracker snippet that can be pasted into any website.

---

## 1. Context

Build an admin dashboard for the pharmacy website I already built. The admin (the pharmacy owner) uses it to see how many people visit the website each day and each month, and to see where enquiries are coming from.

- Business: Vicson Pharmacy, Uselu, Lagos Road, beside GT Foods, Benin City
- Admin: Mr Benson Umuenyen, owner and pharmacist
- Hours: Mon-Sat 7am-9pm, Sun 2pm-6pm
- Website purpose: show services, hours, delivery within Benin City, and an **Enquire** button that opens the enquiry form
- The dashboard must work on **desktop and mobile**, with a polished, sleek UI

**Hard rule from the PRD:** no medical advice, no drug recommendations and no stock confirmation anywhere in the dashboard copy. It is an operations and analytics tool only.

## 2. Design direction (follow closely)

**Reference:** the attached Dribbble "Event Management Dashboard" by Outcrowd. Match its feel:
- Soft pastel gradient backgrounds that blend into the page, not flat fills
- Frosted, glass-like panels with large rounded corners (16-24px) and very subtle borders
- Floating pill-shaped top navigation with the active tab filled dark
- Clean stat tiles with big numbers, a bar chart with one highlighted bar, and small status chips
- Lots of whitespace, small refined type, modals and toasts in the same style (Success and Error toasts, a Notifications panel, a Profile panel with Change Password)

**Theme: green-led, not the reference's purple.** Replace the lilac/pink wash with greens.

| Token | Value | Use |
|---|---|---|
| green-900 | `#0F3D2E` | Active nav pill, headings, highlighted bar |
| green-600 | `#1F8A5B` | Primary buttons, links, main chart series |
| green-300 | `#A8E0C2` | Secondary series, hover states, chips |
| green-100 | `#E4F6EC` | Light green panel tint, gradient end |
| beige-100 | `#F5F0E6` | Warm background accent in the gradient |
| white | `#FFFFFF` | Cards, inputs |
| warning | `#E0A526` | "Waiting" or attention chips |
| danger | `#D64545` | Errors, destructive actions |

- Page background: a soft diagonal gradient from white through light green to a hint of beige. Cards sit on top as translucent white with a light blur.
- Green is the dominant colour. Beige is a small accent only. Keep text contrast accessible (WCAG AA).

**Design skill to apply (frontend-design principles):**
- Make deliberate choices for this brief rather than generic defaults. Before coding, write a short design plan (palette, type, layout, principles) and check it does not read like a generic SaaS template.
- Typography: pick one or two distinct typefaces on purpose (not the usual default stack), with a clear type scale and sentence case labels. Avoid ALL-CAPS eyebrow labels above every heading, and avoid accenting a single word in a heading.
- Do not chop everything into identical cards with the same radius and shadow. Vary hierarchy: the hero chart is larger, secondary panels quieter.
- Spend boldness in one place: the main visitors chart is the memorable element. Everything else stays calm.
- Motion only where it answers an action (opening a modal, switching the date range, toast confirmation), plus one subtle page-load moment for the stat numbers. Respect `prefers-reduced-motion`.
- Copy: plain, specific, active voice. Buttons say what they do ("Save changes", "Export CSV"). Empty states tell the admin what to do next. Errors say what went wrong and how to fix it, without apologising.
- Quality floor: responsive down to 360px, visible keyboard focus, accessible contrast, harmonious palette.

## 3. Pages and features

Floating top nav (becomes a bottom tab bar or menu on mobile): **Overview, Visitors, Enquiries, Notifications, Profile**.

### Overview
- Greeting: "Hello, Mr Benson" with today's date
- Stat tiles with change vs previous period (up/down chip):
  - Visitors today
  - Visitors this month
  - Enquire button clicks
  - Enquiries submitted
- Main chart: **Visitors over time**, bar chart, with a toggle for **Today (hourly) / 7 days / 30 days / This month / Custom range**. The highest bar is highlighted dark green, others white and light green.
- Small panels: top pages, device split (mobile vs desktop), peak hours, traffic sources
- Recent enquiries list (latest 5) with a status chip (HOT / WARM / CHECK, Contacted yes/no), linking to Enquiries

### Visitors
- Daily and monthly views, calendar-style date picker, compare to previous period
- Unique visitors vs total page views, average time on site
- Table of daily numbers, sortable, with **Export CSV**

### Enquiries
- Read the private Google Sheet through the authenticated server-side Sheets API (columns: Date, Name, Email, Phone, Message, Label, Contacted)
- Counts for total, HOT, WARM, CHECK, waiting now, and the oldest waiting lead
- Latest 20 rows, newest first, with search and filter by label and contacted status
- Auto-refresh every 60 seconds, with a "Last updated" time
- Empty state: "No entries yet" with a short line on how enquiries appear here
- Show health-related (CHECK) enquiries with a clear attention style so the pharmacist sees them first

### Notifications
- Panel like the reference: new HOT or CHECK enquiry, enquiry waiting over 2 hours, daily visitor milestone, Clear all

### Profile
- Name, email, phone, Change Password modal, Log out
- Simple admin login screen (email and password) in the same visual style

## 4. Functional requirements

- **Tracking:** add a lightweight page-view tracker snippet for the pharmacy website (page path, timestamp, anonymous visitor ID in a cookie, device type, referrer, Enquire-button click event). No personal data in analytics. Honour a basic cookie notice.
- **Backend/data:** use Next.js API routes, Neon Postgres for persistent Vercel storage, and a private server-side Google Sheets connection for enquiries. Provide the tracking endpoint, aggregation queries (by hour, day, month), and a development-only seed script with realistic **test data**.
- **Auth:** single admin account, hashed password, session cookie. Protect all dashboard routes.
- **Stack:** React (Next.js preferred), TypeScript, Tailwind CSS, a charting library (Recharts or similar). Components should be reusable (StatTile, GlassPanel, PillNav, Chip, Toast, Modal, DateRangeToggle).
- **States:** loading skeletons, empty states, error states with retry, and success/error toasts in the reference style.
- **Responsiveness:**
  - Desktop: floating pill nav, multi-column grid, big chart
  - Tablet: two columns
  - Mobile (360px+): single column, stat tiles in a horizontal scroll or 2x2 grid, chart readable and scrollable, tables become stacked cards, touch targets at least 44px
- **Accessibility:** keyboard navigable, visible focus rings, aria labels on charts and icon buttons, reduced motion support.
- **Performance:** fast first load, lazy-load charts.

## 5. Process for Codex

1. Write the short design plan first (tokens, type, layout with an ASCII wireframe for desktop and mobile) and critique it against this brief.
2. Scaffold the project, set up Tailwind theme tokens from the palette above.
3. Build the shared components, then the Overview page, then the other pages.
4. Add tracking endpoint, aggregation and seed data.
5. Test at 360px, 768px and 1440px, and fix layout issues.
6. Provide a README: setup, environment variables, how to add the tracker snippet to the pharmacy website, and how to deploy.

## 6. Acceptance checklist

- [ ] Palette is green-led (green, light green, white, small beige accent) with a soft gradient like the reference
- [ ] Admin can see visitors per day and per month, with a chart and a table
- [ ] Enquiries page shows the Google Sheet data and refreshes every 60 seconds
- [ ] Works cleanly on phone and desktop
- [ ] Login protects the dashboard
- [ ] No medical advice or stock confirmation wording anywhere
- [ ] Test data only, no real customer data
