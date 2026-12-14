# HoloPal

**Give your Muse a body.**

Every Muse user has a brain in a chat tab. Nobody has given it a body — until now.
HoloPal is a holographic desktop companion by **Add Interactive Studio**: he lives on your
desktop, sees your machine, talks with you, works visibly beside you, and wakes up
somewhere new every morning.

This repo is the public product site — a single-page dashboard-style showcase.

## The six pillars

1. **He Sees** — system vitals awareness, visible agent work, a live network terminal (real data only).
2. **He Talks** — his own chat window, minute-long ambient animations, lip-sync performance, voice in/out.
3. **He Lives** — the Daily Refresh: a new themed world every morning, buddy and background composed together.
4. **He's Proactive** — morning briefs walked over, reminders he physically carries, focus mode, smart notifications.
5. **The Suite** — Icon Space, the gauges that are his health readout, the Living Desktop bundle.
6. **He Explores With You** — Expeditions for kids: clue postcards, fact drips, the guessing game,
   teach-back, the Life Layer (birthdays and big events), Parent Compass, Journey Badges.

Feature statuses on the site are honest: **Live** means running on a real machine today;
**Planned** means roadmap, not vaporware dressing.

## Run locally

Zero dependencies — Node's built-in `http` only (Node ≥ 18).

```bash
node server.js
# → http://localhost:3000
```

Set `PORT` to change the port. All site files live in `public/`.

## Deploy on Railway

1. Create a new Railway project and connect this GitHub repo.
2. No build step and no environment variables are required — Railway's Node
   detection runs `npm start`, which runs `node server.js`.
3. `server.js` reads the port from Railway's `PORT` env var automatically.
4. Generate a domain under the service's Settings → Networking, and you're live.

## Media

The Watch section plays `public/media/holopal-explainer.mp4`. The MP4 is a binary,
so it does **not** travel through the Muse connector push route — drop the file
into `public/media/` and push it with a normal local `git push`. Until it lands,
the section shows its designed poster/teaser state (that's intentional, not an error).

## Notes

- The hero and world artwork are inline SVG treatments of the real Dec 14, 2026
  Daily Refresh sets (Fishing Beach and the Moon), drawn in the buddy's
  holographic terminal design language (deep navy, cyan `#00E5FF`, glass panels).
- Pricing on the business-model section is intentionally **TBD** — it's the founder's call.
