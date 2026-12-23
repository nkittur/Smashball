# MOMWICH

Rate the sandwich. Rate your mom. Crown a winner. Live at https://momwich.vercel.app

- `public/`: the app, plain HTML/CSS/JS with no build step. `eggs.js` holds the 14 Easter eggs (spoilers), `games.js` and `maze.js` the minigame behind each.
- `api/[action].js`: the one serverless function. All data goes through it.
- `lib.js`: rubrics, ranking and awards. Run `npm test`, which also has bots play every minigame.
- `db/schema.sql`: Supabase tables. RLS is on with no policies, so only the server can read or write.

Server settings (Vercel environment variables): `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `HOST_PIN`.
A daily cron calls `/api/state` so the free database sees regular activity.

Deploy from this folder: `vercel deploy --prod`

Before deploying, run `node stamp.mjs`. It tags script URLs with a version so phones never mix old and new files.
