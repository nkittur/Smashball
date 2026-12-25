# The Low Family Christmas

A page of Christmas minigames: https://low-family-christmas.vercel.app

People type their name once. Column A games need two phones and two people talking. Column B games are for one. "For the whole table" is an anonymous guess-whose-secret game and a dance show starring four brothers.

- `public/`: the page. No build step. After editing, run `node stamp.mjs` so phones never mix old and new files.
- `public/pairs.js`: rules and words for the two-person games. `public/solo.js`: the one-person games.
- `api/[action].js`: the only server code. It runs the same partner rules and keeps the scores.
- `db/schema.sql`: the tables.
- `node --test` runs the tests.

Settings on Vercel: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `HOST_PIN`.
