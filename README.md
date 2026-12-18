# ميدان — Midan

منصّة ألعاب تعليمية عربية للأطفال من ٦ إلى ١٢ سنة. موقع ثابت (GitHub Pages) + واجهة API على Express/Mongoose.

Arabic-first learning games site for children aged 6–12. Static front end (GitHub Pages) plus an Express + Mongoose API that mounts on the shared Node service.

## الصفحات · Pages

| الصفحة | What it is |
| --- | --- |
| `index.html` | Hero (3D card stack), pillars, journeys, games, live demo question, how it works, parent report, quotes, FAQ, CTA |
| `journeys.html` | The eight learning journeys with stages and per-journey game counts |
| `games.html` | All 24 games with subject chips, age filter and search |
| `play.html` | Two playable games: numbers challenge (10 questions, timer, streak, stars) and memory match (12 cards, 3D flips) |
| `schools.html` | School/parent tabs, three plans, enquiry form that writes to the API |
| `privacy.html`, `terms.html` | Children's-data privacy and terms, both bilingual |
| `404.html` | Not-found page |

## التشغيل محليًا · Run locally

```bash
python3 -m http.server 8000     # site at http://localhost:8000
```

## الباك إند · Back end

`server/midan.js` is self-contained: an Express router plus Mongoose models for
journeys, games, enquiries and play sessions, with validation, a honeypot, a
small in-memory rate limit, an admin token for the enquiry inbox, and `seed()`.

```js
const midan = require('./midan');
app.use('/api/midan', midan);          // models ride on the shared mongoose connection
await midan.seed();                     // idempotent upsert of 8 journeys + 24 games
```

Set `MIDAN_ADMIN_TOKEN` to enable `GET /enquiries` and `PATCH /enquiries/:id`.
`server/seed.json` holds the seed content (generated from `assets/js/data.js`).

The front end expects the API at `https://instinct-api.vercel.app/api/midan`
(see `assets/js/config.js`). If the mount is missing or unreachable, the site
keeps working from local data and tells the visitor honestly that the request
was saved on the device instead of sent.

## التصميم · Design

- Palette: deep blue `#0B3C5D` / `#12547F`, sand `#F8F0E1` / `#EFDFC6`, coral `#E2654A`.
- Type: Tajawal (display) and IBM Plex Sans Arabic (body), self-hosted woff2, no network font call.
- Logo: `assets/img/mark.svg` — a rounded square (the *midan*, the square/plaza) with a sand path and a coral goal dot; reads at 24 px and doubles as the favicon.
- Motion: scroll reveals, count-ups, 3D card stack with pointer parallax, 3D memory-card flips, card tilt. All of it respects `prefers-reduced-motion`.
- No frameworks, no build step. ~48 KB CSS, ~40 KB JS, 188 KB fonts.

## ملاحظات · Notes

- All copy, names, quotes and contact details are demo content for the portfolio build; replace them before a real launch.
- The enquiry form and game scores are the only things that write to the server; nothing else leaves the browser.
