# Vicson Pharmacy Website

Official Vicson Pharmacy website — group capstone project.

Responsive React and TypeScript website for Vicson Pharmacy. Built with Vite and Tailwind CSS 4. The homepage is intentionally focused on the pharmacy website; it does not include a dashboard, chatbot, product catalogue, or unverified stock information.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Install and run

```bash
npm install
npm run dev
```

Vite prints the local URL (usually `http://localhost:5173`). To check types and create a production build, run `npm run build`. Use `npm run preview` to serve that build locally.

## Hero video

The hero uses `public/videos/vicson-pharmacy-hero.mp4` when motion is allowed. Its warm-sage CSS background remains visible if the video is unavailable or reduced motion is enabled. Supporting images are configured in `src/config/media.ts` and loaded lazily from `public/images/pharmacy-products.jpg`, `public/images/baby-care.jpg`, and `public/images/pharmacist-consultation.jpg`.

## Project structure

```text
src/
  assets/       # Imported static assets (when approved)
  components/   # Shared site components
  sections/     # Homepage sections
  styles/       # Global styles and design tokens
  utils/        # Shared helpers (as needed)
  App.tsx
  main.tsx
```

## Design and accessibility

Design tokens live in `src/styles/index.css` using Tailwind CSS theme variables. Use the shared spacing rhythm and responsive CSS conventions in that file. `SectionReveal` provides restrained viewport-triggered reveals and respects the reduced-motion preference; smooth scrolling is also disabled for reduced-motion users. Keep content and section components small so work can be split cleanly between contributors.

### Motion and third-party UI

- Lenis provides smooth scrolling and anchor offsets.
- GSAP, ScrollTrigger, and `@gsap/react` provide scoped, scroll-triggered transitions.
- `src/components/react-bits/SplitText.tsx` is the React Bits SplitText implementation used by the hero title. Its source and license notice are recorded in `THIRD_PARTY_NOTICES.md`.

## Business details

Vicson Pharmacy, Uselu, Lagos Road, beside GT Foods, Benin City, Edo State, Nigeria. Monday–Saturday 7 AM–9 PM; Sunday 2 PM–6 PM. Delivery within Benin City. WhatsApp: +234 813 389 0901.

## Admin dashboard and analytics

The pharmacy website is a Vite app. The standalone admin dashboard lives in [`admin/`](admin/README.md) and runs as its own Next.js app. To develop the dashboard, follow its README from the `admin` folder.

Copy `.env.example` to `.env.local`. Set `VITE_ANALYTICS_ENDPOINT` to the dashboard's `/api/track` URL to enable consent-based anonymous analytics. Locally, `/api/enquiry` is proxied to the admin app on port 3000. In production, set `VITE_ENQUIRY_API_URL` to the dashboard origin ending in `/api/enquiry`. Configure the real `N8N_WEBHOOK_URL` only in the dashboard's server environment; the example URL is a placeholder and the real URL is never included in the website bundle.
