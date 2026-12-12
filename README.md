# Lanternfall — Keeper of the Hollow Tide

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/wenwijaya/lanternfall-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/wenwijaya/lanternfall-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder that runs offline in a desktop browser from
its own static files. You are the last keeper of a lighthouse the sea forgot.
Draft a deck of ember, glass and tide cards, chart ten haunted rooms across a
branching map, read every creature's telegraphed intent, and keep the light
alive until dawn — or feed the Hollow Keeper.

![Combat: a hand of cards, 3/3 Energy, three enemies showing their intents](screenshots/1-combat.jpg)
![The branching room map, ending at the Hollow Keeper](screenshots/2-map.jpg)

## The run

- **Ten floors, one chart.** Each floor branches: fog battles, elite horrors,
  strange event rooms, keeper rests, the Tide Market, sunken caches — and the
  Hollow Keeper waiting at floor 10. Only glowing rooms are reachable, and
  the road you travelled stays lit behind you.
- **Honest intents.** Every creature shows its exact next move — attack
  (with hit count and riders), defend, buff or debuff — so every turn is a
  small puzzle: block the big hit, kill the buffer, or race them down.
- **A deck that becomes yours.** 32 cards across attacks, skills and powers,
  with poison, weak, vulnerable, strength, thorns, exhaust and upgrades.
  Draft 1 of 3 after every fight (or skip to stay lean), buy and *remove*
  cards at the market, upgrade at rest, and bend the rules with 10 relics
  and a belt of potions.
- **Seeded and scored.** Every run is reproducible from its seed (type one on
  the title screen or pass `?seed=`), with three difficulties — Calm Sea,
  Storm Tide, Abyssal Dark — and a best-crossing record kept locally.
- **All procedural.** Creatures, card art, icons and sound are drawn and
  synthesised in code (inline SVG + WebAudio). No network request, no
  external files, no build step.

## How to play

| Input | Action |
|---|---|
| Click a card, then a creature | Play a targeted card |
| Click a card | Play an untargeted card immediately |
| `1`–`9` | Select / play the card in that hand slot |
| `Space` or `E` | End turn |
| `Esc` | Cancel targeting / close a panel |
| `D` | View your deck |
| `H` | Help |
| `M` | Mute |

You draw 5 cards and gain 3 Energy each turn. Block absorbs damage and
resets at the start of your turn; poison ticks through block; weak cuts
attack damage by 25%; vulnerable raises damage taken by 50%.

## Run it

Play in a desktop browser — serve the `game/` folder with any static server:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Hand the entry in (copies `game/` + `screenshots/` to the output directory
and writes `dossier.json` with the vendored make.fun library):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Deterministic screenshot scenes of the game's own code are available as
`?shot=combat`, `?shot=map`, `?shot=reward`, `?shot=boss` and `?shot=shop`.

## Layout

- `main.ts` — the hand-in program (Node 22, standard library only)
- `vendor/makefun-game.ts` — make.fun's dossier library, copied unchanged
- `game/index.html` — the page; loads `game/src/style.css` and the modules below
- `game/src/data-cards.js` — card, relic and potion catalogue
- `game/src/data-enemies.js` — creatures, their move cycles, and event rooms
- `game/src/engine.js` — map generation, combat, rewards, shop, rest, events
- `game/src/render.js` — every screen: title, map, combat, reward, shop, end
- `game/src/art.js` — procedural SVG icons and creature silhouettes
- `game/src/audio.js` — synthesised WebAudio sound effects
- `game/src/rng.js` — seeded randomness (one seed, one tide)
- `game/src/main.js` — boot, input, enemy-phase sequencing, screenshot scenes
- `screenshots/` — real renders of the game at 1280×900

## License

MIT — see [LICENSE](LICENSE).
