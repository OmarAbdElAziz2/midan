# Midan API — mounting

```js
// server.js of the shared service
const midan = require('./apps/midan/midan');
app.use('/api/midan', midan);

// once, after mongoose.connect()
await midan.seed();   // 8 journeys + 24 games, upsert, safe to re-run
```

Files: `midan.js` (router + models + seed) and `seed.json` (content). Both must
sit together — `seed()` reads `./seed.json`.

Environment: `MIDAN_ADMIN_TOKEN` (enables the enquiry inbox). Optional: nothing
else; the router uses the host's mongoose connection.

MongoDB database: `midan` (or the host's default). Collections:
`midanjourneys`, `midangames`, `midanenquiries`, `midansessions`.

## Endpoints

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/` | service meta |
| GET | `/health` | `{ok, db}` — no DB needed to answer |
| GET | `/meta` | subjects, age bands, levels |
| GET | `/journeys` | `?subject=&age=&limit=` |
| GET | `/journeys/:slug` | journey + its games |
| GET | `/games` | `?subject=&age=&q=&limit=&skip=` |
| GET | `/games/:slug` | one game |
| GET | `/games/:slug/scores` | `?period=week&limit=8` top scores |
| POST | `/games/:slug/sessions` | `{score, correct, total, durationMs, level, locale}` → `201 {id, rank}` |
| GET | `/stats` | public counters |
| POST | `/enquiries` | school/parent enquiry → `201 {ok, id}`; `422` with `fields` on validation |
| GET | `/enquiries` | admin (`x-admin-token`) |
| PATCH | `/enquiries/:id` | admin: `{status}` |

Validation: name ≥ 2, email regex, phone ≥ 8 digits, consent required,
honeypot field `trap`, 6 writes per IP per 10 minutes.
