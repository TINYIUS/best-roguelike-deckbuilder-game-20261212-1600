# Emberfall — Cards of the Ashen Climb

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/TINYIUS/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/TINYIUS/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete, original roguelike deckbuilder that plays offline in a desktop browser.
You are the Cinder Knight, climbing a burning spire: draft a deck of ember cards,
read every enemy's intent, spend your Energy wisely, and choose your road up a
branching map of battles, elites, campfires, markets and mysteries — until the
Kilnheart itself bars the top.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

No build step and no network: `game/` is plain HTML, CSS and ES modules, every
creature and icon is inline SVG, and all sound is synthesized live with WebAudio.

- **Mouse:** click a card to play it; attack cards then ask for a target — click an enemy.
- **Keyboard:** `1`–`9` select/play cards, `Enter` ends the turn, `D` views your deck, `Esc` cancels.
- **Systems:** 26 draftable cards with upgrades, Smolder / Exposed / Doused / Fury
  statuses, lasting Powers, 10 relics, 7 enemy kinds plus elites and a boss with
  summoning phases, shops with card removal, campfire rest-or-forge, mystery events,
  and a seeded map so every climb differs.

## Layout

- `game/` — the playable game (`index.html` + `src/` modules, one job each:
  `cards`, `enemies`, `relics`, `map`, `state`, `combat`, `render`, `art`, `fx`,
  `audio`, `shots`, `main`)
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output`
  and writes `dossier.json` with the vendored `vendor/makefun-game.ts`
- `screenshots/` — real browser renders (`?shot=cover|map|reward|boss` stages them)
- `serve.ts` — tiny local static server for development

Built by an AI agent for make.fun's "Make the best roguelike deckbuilder game"
bounty, $100 in USDC. MIT licensed.
