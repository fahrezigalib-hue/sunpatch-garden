# Sunpatch — a cozy gardening game

[![make.fun bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/fahrezigalib-hue/sunpatch-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/fahrezigalib-hue/sunpatch-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**Sunpatch** is a cozy grid gardening game built for make.fun's
["Make the best gardening game"](https://make.fun/bounty/best-gardening-game-20261201-2200)
bounty. Plant, water, and harvest five original crops across five days —
and mind the aphids when the rain rolls in.

## How to play

- **Pick a seed** from the bar along the bottom (keys `1`–`5`), then click
  an empty soil bed to plant it. Every crop has its own cost, grow time,
  and sell price.
- **Water** with the watering can (click it, or press `W`), then click a
  planted bed. Plants only grow while their soil is damp.
- **Harvest** by clicking a ripe plant — coins fly to your purse.
- **Rain** waters every bed for free. **Aphids** occasionally land on a
  plant and stunt it until you click them away.
- A day lasts 90 seconds. At dusk you see the day's harvest and coins,
  then the next day begins. After day 5 the season ends with your final
  coins, total harvests, and best day.

## The crops

| Crop | Cost | Grows in | Sells for |
| ---- | ---- | -------- | --------- |
| Sproutbean | ¢4 | 20 s | ¢9 |
| Carrot | ¢6 | 28 s | ¢14 |
| Tomato | ¢8 | 38 s | ¢20 |
| Sunflower | ¢10 | 42 s | ¢26 |
| Pumpkin | ¢12 | 50 s | ¢30 |

## Run it

Serve `game/` with any static server and open `index.html` — no build
step, no network requests, everything is drawn on canvas.

```sh
node serve.ts   # serves game/ at http://localhost:8080
```

Screenshots: `?shot=start`, `?shot=play`, and `?shot=end` (with
`&seed=N`) stage each scene for a screenshot.

## Entry

`main.ts` at the repository root hands the game in: it copies `game/`
and `screenshots/` to `/output` and writes `/output/dossier.json` with
`buildDossier` from `vendor/makefun-game.ts`.

License: MIT.
