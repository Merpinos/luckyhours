# ChatGPT Handoff — Lucky Hours (Fest Casino Night)

> **Shared Contract:** Always read [`ANTIGRAVITY_HANDOFF.md`](./ANTIGRAVITY_HANDOFF.md) top to bottom before editing any file. After completing every task, update this `chatgpthandoff.md` file with the latest changes, file additions, and verification results so ChatGPT always has current context.

## 1. Project Overview & Guardrails

- **App:** *Lucky Hours — Fest Casino Night* (Vite + React + Supabase).
- **Chips & Compliance:** All balances, stakes, and payouts use **fictional play chips only** (`CHIPS` — no cash value, no currency symbols, no payments, deposits, or cash-outs).
- **True Multiplayer Requirement:** Profiles, chip balances, table seats, leaderboard rankings, and Auto-Roulette round history are stored in Postgres and synchronized across browsers/devices via **Supabase Realtime** (`players`, `table_presence`, `roulette_rounds`).
- **Server-Authoritative Outcomes:** Game RNG, bet validation, and atomic balance updates happen strictly in Postgres `SECURITY DEFINER` RPCs (`play_table_game`, `play_roulette`). Never trust browser-calculated outcomes or fall back to fake local multiplayer.
- **Security:** Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (public anon key) are used in [`src/lib/supabase.js`](./src/lib/supabase.js). Never expose `service_role` keys in frontend code. `.env` is gitignored via [`.gitignore`](./.gitignore).

---

## 2. Current File Map

- [`ANTIGRAVITY_HANDOFF.md`](./ANTIGRAVITY_HANDOFF.md) — Shared source of truth for product scope, technical decisions, and guardrails.
- [`README.md`](./README.md) — Setup instructions for Supabase Anonymous Auth, SQL schema execution, and local Vite dev startup.
- [`supabase/schema.sql`](./supabase/schema.sql) — Full Postgres schema, RLS policies, Realtime publication, and `SECURITY DEFINER` RPC functions.
- [`src/lib/supabase.js`](./src/lib/supabase.js) — Supabase client initialization and `isSupabaseConfigured` guard.
- [`src/main.jsx`](./src/main.jsx) — App root, session restore, anonymous signup (`register_player`), Realtime subscriptions (`players`, `table_presence`, `roulette_rounds`), Lobby (4 tables + live Leaderboard), modal games (`Lucky Coin`, `High Card`, `Dice Duel`), and Auto-Roulette routing.
- [`src/components/RouletteWheel.jsx`](./src/components/RouletteWheel.jsx) — Continuously rotating 37-pocket European single-zero SVG wheel (`requestAnimationFrame` physics), brass deflectors, chrome turret, and counter-rotating ivory ball that drops smoothly into the server-chosen `winningNumber`.
- [`src/components/RouletteTable.jsx`](./src/components/RouletteTable.jsx) — Full Auto-Roulette table UI: recent numbers strip, live winners/seated feed, French Racetrack (`TIER`, `ORPHELINS`, `VOISINS`, `ZERO`, `0–3` neighbors), full betting grid (`0`, `1–36`, columns, dozens, outside bets), hover number highlighting, Web Audio API toggle, Rules & Leaderboard modals, `EMERALD` / `ROYAL` felt theme toggle, and bottom HUD (`BALANCE`, `TOTAL BET`, `UNDO`, `CLEAR`, chip rack `10–500`, `×2 DOUBLE`, `REBET`, `SPIN`, `LOBBY`).
- [`src/components/CasinoAtmosphere.jsx`](./src/components/CasinoAtmosphere.jsx) — 3D-tilted glossy crimson/teal/gold/noir striped poker chips, tumbling playing cards (`A♥`, `A♣`, `♦`, `K♠`), copper/ice-blue geometric foil confetti shards (with win-burst mode), depth-of-field bokeh, and SVG faceted crystal diamond glints.
- [`src/components/CinematicBackground.jsx`](./src/components/CinematicBackground.jsx) — Full-viewport Monte Carlo casino photography backdrop (`emerald-lounge.jpg`) with slow Ken Burns zoom, subtle pointer parallax, chandelier glow, and vignette across Lobby & Auto-Roulette views.
- [`src/components/LoginVideoBackground.jsx`](./src/components/LoginVideoBackground.jsx) — Dedicated login-page (`!player`) full-screen `<video>` background (`autoPlay`, `loop`, `muted`, `playsInline`, `object-fit: cover`), loading [`public/videos/casino-login.webm`](./public/videos/casino-login.webm) with `/videos/casino-login.mp4` fallback, `emerald-lounge.jpg` poster/error fallback, and a deep-emerald/black/warm-gold contrast scrim.
- [`public/videos/casino-login.webm`](./public/videos/casino-login.webm) — Generated `1280×720`, `24 fps`, `192`-frame (8s seamless loop, ~`9.8 MB`) Monte Carlo spinning European roulette wheel & emerald lounge video.
- [`src/components/BarnabyAvatar.jsx`](./src/components/BarnabyAvatar.jsx) & [`src/components/MascotStage.jsx`](./src/components/MascotStage.jsx) — Recurring CSS 3D mascot (**Barnaby**) with mood states (`HAPPY`, `BORED`, `MISSED YOU`, `ANNOYED`, `NERVOUS`, `PANICKING`, `NEUTRAL`, `SAD`), CEO Top Hat hire reward, 2s-throttled / 3s-fading speech bubble, 15s idle detector, and `visibilitychange` reaction.
- [`src/components/RunawayButton.jsx`](./src/components/RunawayButton.jsx) — Primary CTA that dodges the pointer 3 times before settling (`"Fine. You win."`) while keeping keyboard Tab + Enter/Space unobstructed.
- [`src/components/InterviewShowdown.jsx`](./src/components/InterviewShowdown.jsx) — *Hire or Fire* vs rival **VegasByte** (**Rex**): 8 shuffled Lucky Hours questions, typewriter text, difficulty timer, 3-witty combo, `Counter-Question` super move, `localStorage` W/L record, and era-styled offices.
- [`src/components/EraBar.jsx`](./src/components/EraBar.jsx) — Time Machine switcher (`1999`, `2010`, `2077`, `Now` via `document.body` classes) plus quick launches for Interview Showdown and Feedback Ledger.
- [`src/components/FeedbackLedger.jsx`](./src/components/FeedbackLedger.jsx) & [`src/utils/feedback.js`](./src/utils/feedback.js) — Decodes Roman ratings, Unix timestamps in IST, `atob` Base64 profile photos, and reversed comment; renders newest-first cards, custom average rating bar, and Barnaby reactions.
- [`src/utils/mascot.js`](./src/utils/mascot.js) — Mood- and era-aware dialogue pools covering all 7 visitor actions without consecutive repeats.
- [`src/utils/roulette.js`](./src/utils/roulette.js) — European wheel pocket order (`WHEEL_NUMBERS`), red/black/green lookup, racetrack sectors, wheel neighbor helpers, bet coverage highlighting, chip denomination styles, and Web Audio sound synthesizer.
- [`src/style.css`](./src/style.css) — Complete styles for Setup, Welcome, Lobby, Game Modals, Auto-Roulette felt themes (`felt-emerald` & default royal blue), and responsive mobile layouts.
- [`src/assets/emerald-lounge.jpg`](./src/assets/emerald-lounge.jpg) — Emerald casino flat-lay photography blended subtly into the Welcome backdrop, High Card art, VIP `TONIGHT'S SPECIAL` card, and `felt-emerald` surface.

---

## 3. Supabase Schema & RPC Contract ([`supabase/schema.sql`](./supabase/schema.sql))

### Tables (RLS enabled, `SELECT` granted to `authenticated`, published to `supabase_realtime`)
- `public.players` (`id`, `display_name`, `balance` default `1000`, `created_at`, `updated_at`)
- `public.table_presence` (`player_id`, `table_id` in `'auto-roulette' | 'lucky-coin' | 'high-card' | 'dice-duel'`, `updated_at`)
- `public.roulette_rounds` (`id`, `player_id`, `display_name`, `winning_number` `0..36`, `total_bet`, `total_payout`, `net_delta`, `created_at`)

### RPC Functions (`SECURITY DEFINER`, `set search_path = public, auth, pg_temp`)
1. `register_player(p_display_name text)` — Trims/normalizes name (`2–20` chars) and inserts player once (`ON CONFLICT (id) DO NOTHING`) so returning players never reset to 1,000 chips.
2. `join_game_table(p_table_id text)` — Acquires `pg_advisory_xact_lock(hashtext(p_table_id))`, cleans up seats older than 90 seconds, enforces seat limits (`6` seats for `lucky-coin`/`high-card`/`dice-duel`; `24` seats for `auto-roulette`), and upserts `table_presence`.
3. `heartbeat_game_table()` — Renews `updated_at` every 25 seconds while a table is open.
4. `leave_game_table()` — Deletes caller's `table_presence` row.
5. `play_table_game(p_table_id text, p_stake integer, p_choice text)` — Validates stake (`10–500`), checks table presence, locks player row `FOR UPDATE`, resolves `lucky-coin` / `high-card` / `dice-duel` in SQL, and updates balance atomically.
6. `play_roulette(p_bets jsonb)` — Validates a JSON object of bet keys (`straight:0..36`, `red`, `black`, `even`, `odd`, `low`, `high`, `dozen:1..3`, `col:1..3`), enforces per-spot (`10–5,000`) and total-bet (`10–5,000`) limits plus balance sufficiency under `FOR UPDATE`, draws `0..36` in Postgres, settles payouts (`36x` straight, `3x` dozen/column, `2x` even-money), updates balance atomically, and logs to `roulette_rounds`.

---

## 4. Known Setup & Review Notes for ChatGPT

1. **Database Migration Required on Existing Supabase Projects:** Because `auto-roulette`, `roulette_rounds`, and `play_roulette(jsonb)` were added to [`supabase/schema.sql`](./supabase/schema.sql), any existing Supabase project must re-run `supabase/schema.sql` in the SQL Editor. Until then, the frontend detects the missing table/RPC and shows a clear setup banner (`schemaMissing`) rather than faking spins locally.
2. **Sign-In Flow:** Fixed an earlier missing `Coins` import from `lucide-react` in [`src/main.jsx`](./src/main.jsx). Upon sign-in, players automatically enter `Auto-Roulette` and can switch to the 4-table Lobby anytime via the `LOBBY` button.
3. **Build Status:** Verified with `npm run build` (`vite build` succeeded cleanly, bundling `dist/index.html`, CSS, JS, `emerald-lounge.jpg`, and `dist/videos/casino-login.webm` at `9,835,063` bytes).
4. **Open Items / Suggested Review Focus:**
   - Review SQL constraints & edge cases in `play_roulette(jsonb)` (e.g., `roulette_rounds` retention/pruning if a fest runs thousands of spins, and `table_presence` seat caps vs. `ANTIGRAVITY_HANDOFF.md` wording).
   - Verify live end-to-end two-browser Realtime sync against a configured Supabase instance (`npm run dev` with `.env` populated and Anonymous Sign-Ins enabled).

---

## 5. Task Log (Updated After Every Task)

- **Auto-Roulette Frontend & SQL RPC (`schema.sql`, `RouletteWheel.jsx`, `RouletteTable.jsx`)**: Built continuously rotating 37-pocket European roulette wheel, interactive felt & racetrack, Realtime `roulette_rounds`, and atomic `play_roulette(jsonb)` RPC.
- **Pinterest Visual Integration (`CasinoAtmosphere.jsx`, `emerald-lounge.jpg`, `style.css`)**: Added 3D floating crimson/teal/gold/noir striped poker chips, tumbling Aces, foil confetti burst, faceted crystal diamond glints, and switchable `EMERALD` / `ROYAL` roulette felt themes.
- **Cinematic Background & All 5 Hackathon Drops (`CinematicBackground.jsx`, `BarnabyAvatar.jsx`, `MascotStage.jsx`, `RunawayButton.jsx`, `InterviewShowdown.jsx`, `EraBar.jsx`, `FeedbackLedger.jsx`)**: Implemented Monte Carlo backdrop, Barnaby 3D mascot with 7 visitor actions & 4+ moods, Runaway CTA, *Hire or Fire* vs VegasByte's Rex, Time Machine (`1999`/`2010`/`2077`/`Now`), and *The Feedback Ledger*.
- **Login Page Video Background (`LoginVideoBackground.jsx`, `public/videos/casino-login.webm`)**: Generated 1280×720 seamless-looping roulette `.webm` video and wired it specifically onto the login (`!player`) screen with poster fallback and zero changes to the login form, auth logic, or other pages.
- **Drops 6–8** (`BouncerGate.jsx`, `HostileTakeover.jsx`, `RoastMyForm.jsx`, `main.jsx`, `EraBar.jsx`, `MascotStage.jsx`, `style.css`): Added the Lucky Hours security quiz gate (15-second lock after three misses), automatic random-delay VegasByte/Rex takeover with rescue/reverse restoration, and the accessible roast form with Barnaby `SMUG`/`HAPPY` reactions and local persistence. Build succeeds with `npm run build`; end-to-end Supabase/browser behavior still needs a manual demo pass.
- **Git Initialization & Remote Status (`luckyhours`)**: Initialized local Git repository on branch `main`, verified `.env`, `node_modules/`, and `dist/` are excluded via `.gitignore`, and created the initial local commit. Remote creation/push to GitHub (`luckyhours`) is awaiting `gh auth login` authentication.
