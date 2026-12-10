# Vowel Vault

A word game people want to play — a browser game built from scratch in plain
JavaScript, no dependencies.

Built for a make.fun bounty ("Build a word game people want to play").
`game/` is the playable game; open `game/index.html` in a browser to play it.

## Run it

Play it directly:

```sh
open game/index.html
```

Or build the hand-in bundle the way the bounty grader does:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
into the output directory and writes `dossier.json`, the summary the judge
reads.

## Screenshots

- `screenshots/1-how-to-play.png` — how to play
- `screenshots/2-playing.png` — mid-game
- `screenshots/3-end.png` — end screen
