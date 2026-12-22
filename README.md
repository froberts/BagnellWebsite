# Bagnell Custom Metalworks website

Static website built with Astro. The only dynamic part is the quote form, which runs as a Cloudflare Pages Function.

## Folders
- `Photos/` – original photos and videos. **Never modified.**
- `build-media/` – generated working copies, contact sheets and `classification.json` (can be rebuilt).
- `scripts/` – photo pipeline (`publish-videos.mjs` compresses the approved videos; `process-photos.mjs`, `contact-sheets.mjs`, `classify.mjs`, `pick-sheets.mjs`, `publish-media.mjs`, `report.mjs`).
- `scripts/curated.json` – **the short list of about 40 photos shown on the site** (finished products and best welds). Edit it, then run `node scripts/publish-media.mjs` to change the site. `PHOTO-SORTING.md` still describes the full 330-photo sort.
- `site/` – the website itself.
- `PHOTO-SORTING.md` – which photos went where and which are held back.
- `OWNER-QUESTIONS.md` – list to send to the shop owner.

## Run it
```
cd site
npm install
npm run dev        # http://localhost:4321
npm run build      # output in site/dist
```

## Settings the shop can change (`site/src/data/`)
- `site.json` – **`steelEnabled`** (turns the steel area on/off), contact info, hours, featured photos.
- `pricing.json` – handrail prices. Today the estimate offers aluminum cable railing only, in five colors. To offer another material, style, color or finish, set its `"enabled"` to `true`. **All numbers are placeholders.** Set `"placeholder": false` after real prices are in.
- Both are editable at `/admin` once Decap CMS is connected to a GitHub repo (see below).

## What the steel switch does
OFF: steel nav link, steel pages and albums, steel sitemap entries, and the steel option in the quote forms disappear. `/steel/` shows a short "on hold" page marked noindex. ON: everything returns. A change takes effect after the site rebuilds (about a minute on Cloudflare Pages).

## Before launch
1. Phone, hours, service area and social links are confirmed; the email and street address are deliberately NOT shown on the site. Replace the placeholder street address and site URL (and `public/robots.txt`).
2. Set real handrail prices in `pricing.json`.
3. Confirm held-back photos (see `PHOTO-SORTING.md`) and customer/people permissions.
4. Get the owner's answers in `OWNER-QUESTIONS.md`; fill the About page and certifications **only with confirmed facts**.
5. Create a GitHub repo and set `repo:` in `site/public/admin/config.yml`; connect Cloudflare Pages to it; set up the GitHub OAuth for `/admin`.
6. In Cloudflare Pages set environment variables: `RESEND_API_KEY`, `QUOTE_TO_EMAIL`, `QUOTE_FROM_EMAIL`, optional `TURNSTILE_SECRET` (and `turnstileSiteKey` in `site.json`). Verify the sender domain in Resend.
7. Send a test quote end to end; check the owner email, the customer confirmation and the thank-you page.
8. Add Google Analytics / Search Console and a Google Business Profile.
9. Staff review: this is public-facing content, so have the owner approve it before it goes live.
