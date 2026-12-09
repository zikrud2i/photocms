# PhotoCMS public pages (static HTML)

These are the pages people see before they log in, rebuilt from the old Gatsby frontend (`photocms/fe`) as plain HTML, CSS and a little JavaScript. There is no build step. Login and sign-up pages are left out on purpose, and the site has no contact page or forms.

## Pages

| File | Content |
| --- | --- |
| `index.html` | Hero (contact sheet + phone: a guest's selfie lights up the photos they're in), how it works, features, event types, privacy, e-album teaser |
| `features.html` | Features for photographers, guests, and agencies/venues, plus the built-in roles |
| `events.html` | Weddings, college, corporate, sports, lounges & hotels, private parties: what each needs and the suggested plan |
| `pricing.html` | Three plans with a monthly/yearly toggle, plus a comparison table |
| `faq.html` | Questions grouped by topic, with search and a topic sidebar |
| `about.html` | Why PhotoCMS exists, what we care about, built by D2i Technology |
| `privacy.html`, `terms.html` | Privacy policy and terms of service (drafts) |
| `e-album-preview.html` | Public e-album shown as a page-turn book (the old app used react-pageflip) |
| `404.html` | Page not found |

## Design

- Colours come from the D2i logo: navy `#0e3b5c` for primary actions and dark sections, marigold `#e9a21b` as the accent, on white and a cool grey `#f3f6f9`. All colours are CSS variables at the top of `assets/css/site.css`.
- Type is Schibsted Grotesk (Google Fonts), with the system font as fallback.
- The header and footer are the same on every page. When you change them, change every HTML file.

## Run locally

```powershell
python -m http.server 5520
```

Then open http://localhost:5520.

## Deploy (Vercel)

`vercel.json` deploys the site as plain static files: no framework, no install step, no build step, served from the repo root. `404.html` is used automatically for unknown URLs. If a deploy still tries to run Python, open Project Settings → Build & Development, set **Framework Preset** to **Other**, and redeploy.

## Before going live

- **Privacy policy and terms**: these are drafts. Have them reviewed by a lawyer, and update the "Last updated" date.
- **Pricing**: plan names, limits and prices are placeholders.
- **Hero claims**: "99% match accuracy" is copied from the old page, and "Free for your first event" follows the Free plan. Confirm both.
- **Images**: the photos are free stock photos from Unsplash (https://unsplash.com/license: free for commercial use, no attribution required), loaded from `images.unsplash.com`. They're good stand-ins, but your own event photos (with the people's consent) will look more genuine. The hero uses one guest's haldi series, so her selfie on the phone "matches" 6 frames on the contact sheet. If you replace them, keep that idea: the selfie and the highlighted frames should show the same person.
- **E-album data**: `e-album-preview.html` shows a fixed sample album. Once the backend is connected, load the photos for the `token` in the URL from `GET /v1/e-album-preview/{token}` (see `assets/js/site.js`).

## Files

```
assets/css/site.css     all styles (tokens at the top)
assets/js/site.js       mobile menu, hero animation + face-match sync, pricing toggle, FAQ search, e-album flipbook
assets/img/logo.png     D2i Technology logo
assets/img/favicon.svg  favicon (icon.png is the old Gatsby icon and is no longer used)
```
