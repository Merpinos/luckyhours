# Fest Casino Night — Build Handoff

## Read before every change

Before making or editing any project file, read this document from top to bottom. Treat it as the shared source of truth for product scope, technical decisions, and the time limit. After a material change, update this file so the next person can pick up cleanly.

## Brief and goal

Build a polished, fully interactive college fest casino-night web game using fictional play chips only. Multiplayer is a core requirement: people on separate browsers/devices must share profiles, chip balances, open tables, table occupancy, and the leaderboard in real time through Supabase. Do not present a local-only simulation as multiplayer.

## Agreed product

- Sign up with a display name and get 1,000 play chips.
- Join live tables with shared seat counts and simple rules.
- Play games and see the chip balance update for every connected player.
- Show a live leaderboard sorted by chip balance.
- Keep the casino-night look bold, festive, and readable on mobile (with a 3D floating crimson/teal chip & tumbling Aces backdrop, copper/ice-blue foil confetti burst on wins, faceted crystal diamond glints, emerald lounge photography asset `src/assets/emerald-lounge.jpg` blended into the welcome, High Card, VIP card, and Emerald felt surfaces, and switchable Emerald Sunlight / Royal Blue felt themes on the Auto-Roulette table).
- No real-money betting, payment, deposits, or cash-out.

## Hackathon drops — implement all eight

These eight drops are part of the same Lucky Hours site. Drops 1–5 are implemented; Drops 6–8 are implemented in this pass. Keep the casino lobby, Auto-Roulette, Supabase multiplayer, and existing visual identity working. The mascot is one recurring character across every drop and every time-machine theme. Before starting each drop, read this file top to bottom; update this checklist as work is completed.

### Drop 1 — The Commentator: introduce the mascot (20 points)

- Create a memorable mascot with a name and a clear personality; show it on the site with a speech bubble. Reuse this same character in every later drop.
- Give at least two different comment lines to each of these visitor actions: clicking a button/link, scrolling to the bottom, typing in a field, hovering an image, copying text, double-clicking, and resizing the window. (The judging minimum is five actions; cover all seven.)
- Never repeat the same line twice in a row for an action. Throttle comments to at most one every two seconds and fade each bubble after three seconds.
- Add a “runaway” behavior to the primary CTA: the first three pointer approaches move the button to a new position and trigger a mascot quip; on the fourth approach it stops moving, says “Fine. You win.”, and works normally.
- Never block keyboard use: tab focus and Enter/Space activation must not move the button or prevent the action. Respect reduced-motion preferences and keep the CTA reachable on mobile.

### Drop 2 — Mood Swings: 3D mascot moods (20 points)

- Create at least four distinct, animated 3D looks for the same mascot: HAPPY (default), BORED (no activity for 15 seconds; the mascot tries to re-engage the visitor), MISSED YOU (react when the visitor switches away and returns), and ANNOYED (after chasing the runaway button).
- Use 3D emoji artwork, a 3D avatar, or a CSS 3D face. Show the current mood name and animate mood changes (bounce, spin, or fade).
- Mood changes must select matching Drop 1 comments (for example, cheerful when happy and sarcastic when bored). Reset the idle timer on mouse movement, keyboard input, and scrolling. Detect tab return with `visibilitychange`.
- Keep mascot reactions accessible and non-blocking; do not interrupt a roulette spin, a bet, or a live multiplayer action.

### Drop 3 — Hire or Fire: Interview Showdown (40 points)

- Invent a rival platform name, visual identity, colors, and its own mascot. The rival mascot is the INTERVIEWER; the Lucky Hours mascot is the CANDIDATE. The rivalry returns in later drops. Keep the conflict playful and verbal, never physical or targeted at real people.
- Build a playable interview game with candidate CONFIDENCE and interviewer PATIENCE meters, both starting at 100. The interviewer asks a question with a typewriter effect; the player has 10 seconds to choose one of three replies.
- Provide at least six questions about Lucky Hours, each with three distinct reply strengths: WITTY (−25 interviewer patience), SAFE (−10 interviewer patience), and CRINGE (−20 candidate confidence). A timeout also reduces candidate confidence; choose and document a consistent penalty.
- Show a reaction and interviewer one-liner after every answer; animate the affected meter (shake or flash). At zero interviewer patience show “YOU’RE HIRED!”; at zero candidate confidence show “We’ll get back to you…”. Both end screens need a working Rematch button.
- Candidate mood follows confidence: confident, nervous, then panicking. Keep all timer/game state isolated so leaving/remounting the view cleans up intervals and typewriter effects.
- Implement at least two extras: shuffle question order each game; a combo for three witty replies in a row that doubles damage; a “Counter-Question” super move unlocked after two witty replies; difficulty modes; persistent win/loss record; or a hire reward (badge/outfit) on the main site. Prefer random questions, combo, and a localStorage record if time allows.

### Drop 4 — The Time Machine (30 points)

- Add a visible era switcher with **1999**, **2010**, **2077**, and **Now**. Switching era restyles the whole site while preserving the same content, routes, live data, and game state.
- 1999: Comic Sans or Times, tiled background, blinking/scrolling banner, “You are visitor #000042”, and pixelated mascot.
- 2010: glossy gradient buttons, drop shadows, Web 2.0 badges, and shiny mascot.
- 2077: dark neon palette, glowing borders, futuristic font, and hologram/cyborg mascot.
- Now restores the normal Lucky Hours design. Put one era class on `body` (for example, `era-1999`, `era-2010`, `era-2077`; remove all era classes for Now) and scope era CSS to it.
- Every era must remain readable, responsive, keyboard accessible, and usable for Supabase-backed roulette, table games, and the interview. If the interview is in view, style it as a pixel office in 1999 and a neon office in 2077.
- The mascot’s dialogue changes with the era; include the 1999 line “Hold on, this is loading on dial-up…” and similarly era-fitting 2010/2077 lines.

### Drop 5 — The Feedback Ledger (20 points)

- Decode the supplied legacy feedback records and show cards with profile photo, star rating, readable IST date, and comment; sort newest first.
- Ratings are Roman numerals out of V. Render them as stars and compute the average yourself (no chart libraries); show that average as stars or a hand-built bar.
- Timestamps are Unix seconds. Convert and format them as readable dates in India Standard Time (Asia/Kolkata).
- Each photo field is a URL encoded as Base64. Decode it in JavaScript (`atob`) before rendering it as the user’s profile photo. Handle a bad URL/image with an accessible fallback.
- One comment is reversed; detect and reverse it before display so it reads normally.
- The mascot reacts briefly to each feedback card. Its overall mood follows the average: **HAPPY** at average ≥4, **NEUTRAL** at average ≥3 and <4, **SAD** below 3. This resolves the brief’s overlapping “4 or more” / “3 to 4” thresholds.
- Use this exact dataset (`rating;unixSeconds;base64PhotoUrl;comment`):

```text
III;1796235900;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLW93bC8xMjA=;Used it at 2 AM. It judged me silently. Still useful.
IV;1795870800;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLW1vbS8xMjA=;My mom found this site. Now she uses it more than me.
V;1796262600;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLWJvc3MvMTIw;Found what I needed faster than my excuses.
II;1795967100;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLXNwaW4vMTIw;.won sdneirf tseb era I dna rennips gnidaol ehT
V;1796112600;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLWVuZW15LzEyMA==;Recommended it to my enemies. Now they're productive.
```

### Drop 6 — Hostile Takeover (30 points)

- After a random delay of 30–60 seconds from page load, trigger a coordinated site breakdown that lasts about five seconds. Animate at least four visible pieces of the actual app UI shaking, tilting, cracking, or falling away; keep the Supabase session and game data intact.
- Then let the Drop 3 rival, **VegasByte**, take over with Rex, its own colors, name, and a cheeky “Don’t worry, we fixed it” tagline. Show Barnaby visibly trapped and in the new **SCARED** mood, pleading for help in his speech bubble.
- Provide a small fair hint from Barnaby and at least one hidden rescue action (secret word, key combo, or click spot). Recommended: hint “My name is the key”; typing **BARNABY** rescues him. Keep an accessible alternate keyboard path.
- On rescue, reverse the breakdown animation so the site elements fly back into place, free Barnaby, return him to **HAPPY**, and restore normal navigation/game play. Clean up all timers and key listeners on rescue/unmount. Avoid blocking a database spin/payout transaction.

### Drop 7 — The Bouncer (10 points)

- Before the visitor can use any site screen or game, have Barnaby switch to security and ask a short quiz/riddle about Lucky Hours. Example: “What does every new player get?” Answer: **1,000 chips**.
- Accept reasonable formatting variants (e.g. “1000”, “1,000”, “1000 chips”). On correct answer, show Barnaby stepping aside with a welcome line, save the pass for the current browser session, and reveal the site.
- On a wrong answer, reject the visitor with varied funny lines (at least three; do not repeat one twice in a row) while keeping the tone friendly.
- After three wrong answers, lock the gate for 15 seconds and show a visible, updating countdown. Reset attempts after the lock expires. Clean up the interval on unmount.
- The gate must work on keyboard and mobile, announce errors/countdown to assistive technology, and never expose a clickable path around the gate.

### Drop 8 — Roast My Form (10 points)

- Add a real, usable form experience to Lucky Hours (for example, a “Leave a review” form in Feedback Ledger). Every validation error must be both a playful roast of the invalid input and a specific fix; never insult the person, their looks, background, or identity.
- Implement at least four distinct validation checks with distinct roast-and-fix messages: empty required field, length too short/long, wrong format (use email or phone), and a number outside its allowed range. Validate on submit or input; clearly identify the field and correction.
- While any validation error is present, show Barnaby in a new 3D **SMUG** face/mood and deliver the error roast through his speech bubble. Clear the error as its field becomes valid.
- A valid submission must succeed, show a genuine compliment in Barnaby’s bubble, and return his mood to **HAPPY**. Make the submit outcome visible and usable, not a dead-end demo form.
- Preserve the Drop 5 decoded archive; add new submissions separately (persist locally if no backend table is available) and make clear which entries are legacy vs. visitor-submitted.
- Keep the form accessible with labels, inline error text, `aria-invalid`/`aria-describedby`, keyboard submission, and reduced-motion support.

### Shared acceptance checklist

- [x] All eight drops are reachable from the existing site and have responsive layouts.
- [x] The same mascot (**Barnaby**, Velvet Pit Boss Owl) appears throughout with CSS 3D moods (`HAPPY`, `BORED`, `MISSED YOU`, `ANNOYED`, `NERVOUS`, `PANICKING`, `NEUTRAL`, `SAD`) and mood-aware/era-aware dialogue.
- [x] Drop 1: 7 visitor actions (`click`, `scrollBottom`, `typing`, `hoverImage`, `copy`, `dblclick`, `resize`), non-repeating lines, 2s throttle, 3s bubble fade, and keyboard-safe `RunawayButton` (3 pointer dodges, 4th settles with `"Fine. You win."`).
- [x] Drop 2: 15s idle `BORED` timer and `visibilitychange` `MISSED YOU` reaction with 3D animations.
- [x] Drop 3: *Hire or Fire — Interview Showdown* vs rival **VegasByte** (**Rex**), 8 shuffled Lucky Hours questions, 10s/12s/7s difficulty timer, typewriter questions, 3-witty combo, `Counter-Question` super move, `localStorage` win/loss record, and CEO Top Hat reward on Barnaby.
- [x] Drop 4: Time Machine (`era-1999`, `era-2010`, `era-2077`, `Now` on `document.body`) restyling the whole site including the interview office and mascot while keeping Supabase games playable.
- [x] Drop 5: *The Feedback Ledger* decoding Roman ratings (`I–V`), Unix seconds in `Asia/Kolkata` (IST), `atob` Base64 profile photos with fallback, reversed comment repair, newest-first sorting, custom rating bar (`3.8 / 5.0`), and mascot reactions (`NEUTRAL` overall mood).
- [x] Drop 6: automatic random-delay hostile takeover, animated app sections, VegasByte/Rex takeover, trapped `SCARED` Barnaby, hinted rescue, and restoration.
- [x] Drop 7: site-wide riddle gate, three varied wrong-answer roasts, 15-second visible lock after three misses, and a welcoming pass.
- [x] Drop 8: feedback form with empty, length, email, and number-range roast-and-fix validation; `SMUG` Barnaby while invalid; local save and happy success response.
- [x] Drop 6–8 timers/listeners clean up; takeover preserves Supabase state and does not alter game RPCs.
- [x] `npm run build` succeeds after Drops 6–8.
- [x] Cinematic Monte Carlo luxury casino background (`CinematicBackground.jsx`) using `src/assets/emerald-lounge.jpg` on lobby/table views, plus a dedicated login-page `<video>` background (`LoginVideoBackground.jsx`) powered by the generated 1280×720 seamless-looping roulette video `public/videos/casino-login.webm` with poster fallback while preserving all Supabase auth, Realtime, and game flows.

## Technical decisions

- Frontend: Vite + React.
- Multiplayer/backend: Supabase Auth (anonymous player sessions), Postgres, RPC functions, and Realtime Postgres changes.
- Required local configuration: `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, copied from `.env.example` and filled from the Supabase project.
- Required backend setup: run `supabase/schema.sql` in the Supabase SQL editor. Never put a service-role key in the browser.
- Enable Anonymous Sign-Ins under Supabase Authentication so players can join with a display name without creating a password.
- The frontend must show a clear setup/connection state when Supabase is not configured or cannot be reached; don't silently fall back to local pretend multiplayer.
- Games: Auto-Roulette (full European single-zero table with continuously rotating wheel, racetrack call/neighbor bets, inside/outside bets via `play_roulette` RPC and live `roulette_rounds` history), Lucky Coin (heads/tails), High Card (higher/lower), and Dice Duel (over/under 7); outcomes and balance changes are calculated by SQL RPC, not trusted to the browser.

## Product and implementation guardrails

- All chips are fictional points with no cash value.
- Never reset returning players to the starting balance on sign-in.
- Validate stake and game choices in SQL, and update balances atomically.
- Table occupancy is shared and should expire stale seats after disconnects.
- Joining a full table must be checked under a Postgres transaction lock so simultaneous joins cannot exceed six seats.
- Keep Realtime subscriptions narrow and clean them up on unmount.
- Do not expose the Supabase service-role key in frontend code.
- Read this file before every change and keep it current.

## Demo flow

1. Configure Supabase and sign up on one device/browser.
2. Open the same app on a second device/browser with another display name.
3. Show both players at a shared table and on the same live leaderboard.
4. Play a round on either device and show the balance/rank updating on both.
