[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/seannbeez/turkey-run-game-01-v3/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/seannbeez/turkey-run-game-01-v3/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# GOBBLE DASH — The Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/seannbeez/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/seannbeez/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete turkey escape game for the [make.fun turkey-run-game-01 challenge](https://make.fun/c/turkey-run-game-01) ($250 pool, free entry). The farmer wants you for Thanksgiving dinner and the oven is already hot at 450°F — sprint through 7 stages from the farmyard to Freedom Road, outrun the farmer, dodge falling carving knives, rolling pumpkins, lasso grabs and oven fire-blasts, and don't get carved.

## How to play

- **SPACE / ↑ / W** — jump (fences, pumpkins, mud)
- **↓ / S** — slide (under oven fire-blasts)
- **SHIFT** — dash (through knives and lassos, brief invulnerability)
- **H** — hide in a haystack when the prompt shows (limited uses; the farmer searches, then loses you)
- **Click** the PLAY button, draft cards, or the RUN AGAIN button; **1/2/3** pick a draft card
- **M** mute · **P** pause · **R** restart

## The chase

- **7 STAGES** — Farmyard → Barn → Cornfield → Orchard → Creek Crossing → Farmhouse Kitchen → Freedom Road. Each stage is longer and faster than the last.
- **GAP meter** — the farmer chases from behind. Hits shrink the gap, clean dodges grow it. GAP 0 = CAUGHT.
- **4 FARMER PHASES** — Stroll → Chase → Search (after you hide) → Corner (kitchen finale: faster, knives fly).
- **6 HAZARDS** — carving knives, rolling pumpkins, fences, mud puddles, farmer lassos, oven fire-blasts.
- **PICK 1 OF 3 draft** between stages from **9 UPGRADES** in 3 sets (SWIFT / SNEAK / FEAST) with a Set Bonus line at 2 of a set.
- **12 FEATS**, corn (+score) and golden feather (+150, combo) pickups, **3 LIVES**, **5 HIDE SPOTS** (haystacks), combo scoring and a Rank S victory scorecard.
- **5-second hook** — press PLAY and you are running. Attract mode runs behind the title screen.
- **Sound** — fully procedural Web Audio: gobbles, footsteps, knife whooshes, oven roar, pickup chimes, victory jingle. No audio files, no network.

## Play it

Serve `game/` with any static server and open `game/index.html` in desktop Chrome:

```sh
node serve.ts --port 8081
# open http://localhost:8081
```

Deterministic screenshots: `?shot=start|play|hide|end&seed=1` (the PICK 1 OF 3 draft screen still runs between stages — it is just not a screenshot). Autopilot play-test: `?auto=1` (it genuinely plays and clears stage 1 with 2+ lives). `window.__game` exposes the live state (`screen`, `score`, `lives`, `stage`, `gap`) for testing.

## v2 changes

- Every warning banner is dark navy text on a bright cream pill with a thick border, readable at 300px; the farmer phase badge (STROLL / CHASE / SEARCH / CORNER) renders on the topmost layer above the farmer's head.
- Draft and end modals sit below the top bar, which stays fully visible.
- Stage 1 fairness: no lasso throws on stage 1 (lasso and knife never share a window), slower spawns, slower/wider-aimed knives; the oven gives a 0.5s telegraph (aim line + warning glow + pill) before it fires.
- New hide screenshot: cornfield hide & seek (stage 3) — turkey peeking out of the haystack (head + tail visible), farmer SEARCHING with a `?` badge.

## v3 changes (visual upgrade, built on v2)

- **Cover (kitchen climax)**: farmer big and in front blocking the path with a raised carving knife, CORNER badge at 30px, ONE big callout (the banner); the telegraph pill is hidden in the cover shot while the 0.5s aim line + glow stay.
- **Hide shot is now stage 3 Cornfield** — a mid-game stage that looks clearly different from the farmyard title and the kitchen cover.
- **New `game/src/backdrop.js`** — one distinct backdrop per stage: windmill (farmyard), plank-wall barn interior with hayloft + lantern, corn-stalk frame (cornfield), apple orchard, creek footbridge, a real kitchen interior (tiled backsplash, window, pie shelf, hanging pans, WANTED poster), freedom signpost.
- **New `game/src/fx.js`** — contact shadows, run dust, knife trails, oven glow pulse, vignette.
- **Art**: turkey with panic (cornered) / smug (escaping) faces; farmer with apron + carving knife in hand; turkey 1.7x, farmer 1.25x, knives 1.25x, pumpkins 1.15x; slim HUD (184px side panels); title turkey/farmer bigger; confetti on the Escaped screen; end screen names all 12 feats.
- **Feel**: SPOTTED! cue when the farmer picks up the trail after searching; gold burst + dodge sound on near-misses; hit sound, pickup chimes, oven roar + telegraph beeps now actually wired; hit shake already in place. M mute still toggles all audio.
- **Kept from v2**: navy-on-cream warning pills, top bar 100% visible, Stage 1 fairness, 0.5s oven telegraph, autopilot clearing Stage 1 with 3/3 lives.

## Structure

- `game/index.html` — canvas shell, full-bleed viewport
- `game/src/config.js` — stages, hazards, upgrades, feats, palette, seeded RNG
- `game/src/art.js` — ink-outlined drawing primitives (turkey, farmer, oven, knife, props)
- `game/src/world.js` — stages, spawning, pickups, collisions, scoring
- `game/src/farmer.js` — farmer AI: Stroll / Chase / Search / Corner
- `game/src/fairnessScheduler.js` — Stage 1 fairness: no lasso, slower spawns, slower/wider knives
- `game/src/ovenTelegraph.js` — 0.5s oven fire-blast telegraph (aim line + glow + pill)
- `game/src/hideSpotSystem.js` — haystack hide staging + HIDDEN indicator
- `game/src/render.js` — the running scene (sky, parallax farm, backdrop, ground, hazards, topmost badges)
- `game/src/backdrop.js` — one distinct backdrop per stage (incl. real kitchen interior)
- `game/src/fx.js` — shadows, dust, knife trails, oven glow, vignette
- `game/src/hud.js` — framed 4-zone HUD, title, draft and end screens
- `game/src/audio.js` — procedural Web Audio SFX + music loop
- `game/src/input.js` — keyboard + mouse dispatch
- `game/src/shots.js` — deterministic `?shot=` states
- `game/src/main.js` — game loop, physics, autopilot, draft flow
- `main.ts` — entrypoint: copies `game/` + `screenshots/` to `/output`, writes `dossier.json`
- `serve.ts` — local static server for play-testing

Everything runs offline from its own files — zero external network calls, no cookies, no service worker, no `eval` / `new Function`.

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?ref=ebv85brk&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
