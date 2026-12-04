# Lucky Hours — Fest Casino Night

A real-time multiplayer casino night for college fests. Players join with a display name, receive 1,000 fictional chips, sit at shared tables, play three quick games, and compete on a live leaderboard. Chips have no cash value.

## Get the live game running

### 1. Create and configure Supabase

1. Create a Supabase project.
2. In **Authentication → Sign In / Providers**, enable **Anonymous Sign-Ins**.
3. Open **SQL Editor**, paste in [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates player and table-seat data, secure game functions, access policies, and Realtime publication.
4. In **Project Settings → API**, copy the **Project URL** and the public **anon/publishable key**. Do not use the `service_role` or secret key in the browser.

### 2. Start the frontend

```powershell
Copy-Item .env.example .env
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env`, then run:

```powershell
npm install
npm run dev
```

Open the local URL Vite prints. To play from multiple devices, deploy the Vite app to a static host and set the same two environment variables in the host's build settings. Each device/browser gets its own anonymous player session.

## Multiplayer behavior

- Anonymous Supabase Auth keeps a player's identity and balance when they return to the same browser.
- Profile balances, table seats, and leaderboard changes are stored in Postgres and sent to connected clients through Supabase Realtime.
- `join_game_table` assigns shared seats (up to 24 for Auto-Roulette, 6 for the card/coin/dice tables) and removes stale seats. The browser renews its seat while the table is open.
- `play_table_game` and `play_roulette` validate stakes and choices in Postgres, generate outcomes server-side, and update chip balances in the same transaction.
- Auto-Roulette supports straight-up numbers (35:1), dozens/columns (2:1), even-money outside bets (1:1), and French Racetrack call/neighbor bets from 10–5,000 chips per spin, broadcasting results through `roulette_rounds`.
- Lucky Coin, High Card, and Dice Duel use 10–500 chip stakes. A win earns the same amount as the stake; a tie returns the stake.

## If the lobby shows setup instructions

The app will not fake multiplayer when it has no connection. Check that `.env` has the correct project URL and anon key, that Anonymous Sign-Ins are enabled, and that `supabase/schema.sql` ran successfully. Restart `npm run dev` after changing `.env`.
