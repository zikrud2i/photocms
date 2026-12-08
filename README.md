# PhotoCMS public pages (static HTML)

These are the pages people see before they log in, rebuilt from the old Gatsby frontend (`photocms/fe`) as plain HTML, CSS and a little JavaScript. There is no build step. Login and sign-up pages are left out on purpose.

## Pages (same set as the old app)

| File | Old Gatsby page | Content |
| --- | --- | --- |
| `index.html` | `src/pages/index.js` + `layouts/PublicLayout.js` | Landing hero: "Share Event Photos using Face Recognition", the Face Recognition / Privacy First / Sell Photos cards, "99% Accuracy · Try For Free" |
| `pricing.html` | "Pricing" nav link (was never built) | Three plans with a monthly/yearly toggle, plus a comparison table |
| `faq.html` | "FAQ" nav link (was never built) | Questions grouped by topic, with search |
| `e-album-preview.html` | `src/pages/e-album-preview/[shareToken].js` | Public e-album shown as a page-turn book (the old app used react-pageflip) |
| `404.html` | `src/pages/404.js` | Page not found |

The header matches the old one: logo, then Home / Pricing / FAQ. The Login and Register Now buttons are removed.

## Differences from the old landing page

- The hero video was loaded from a third-party site. It is replaced by a CSS phone mockup that plays a short loop: selfie, shutter flash, then "Your photos".
- The three card icons were also third-party images. They are now inline SVG.

## Run locally

```powershell
python -m http.server 5520
```

Then open http://localhost:5520.

## Deploy (Vercel)

`vercel.json` deploys the site as plain static files: no framework, no install step, no build step, served from the repo root. `404.html` is used automatically for unknown URLs. If a deploy still tries to run Python, open Project Settings → Build & Development, set **Framework Preset** to **Other**, and redeploy.

## Before going live

- **Pricing**: plan names, limits and prices are placeholders.
- **Hero claim**: "99% Accuracy" is copied from the old page. Confirm it is still accurate.
- **Images**: they come from `picsum.photos`. Replace them with real photos, including the selfie in the phone mockup.
- **E-album data**: `e-album-preview.html` shows a fixed sample album. Once the backend is connected, load the photos for the `token` in the URL from `GET /v1/e-album-preview/{token}` (see `assets/js/site.js`).

## Files

```
assets/css/site.css   all styles (Tailwind-like palette: red-500 accents, gray-100 hero)
assets/js/site.js     mobile menu, hero animation start, pricing toggle, FAQ search, e-album flipbook
assets/img/           logo and favicon from the old repo
```
