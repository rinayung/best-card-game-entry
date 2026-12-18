# best-card-game-entry

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/rinayung/best-card-game-entry/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/rinayung/best-card-game-entry/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Lantern Duel** is a trick-taking card game for festival night: five rounds
against Mira the fox, seven cards a hand, one suit lit as trump. Follow suit,
spend your trumps on the fat tricks, chain streaks for bonus points, and light
three lanterns before Mira does. She sharpens every round — ducking cheap
tricks, trumping only when it pays, and hoarding her strength for the end.
One self-contained HTML file, no dependencies, no network requests,
mouse + touch + keyboard, with hints, sound and confetti.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Or simply open `game/index.html` in any browser — no build step, no dependencies.
Add `?seed=123` for a reproducible shuffle, `?test=1` for the built-in self-test.

## How to play

- Each round you both get 7 cards; one suit (Ember 🔥, Tide 🌊, Grove 🌿 or
  Star ⭐) is trump.
- The leader plays a card; you must follow that suit if you can. Glowing cards
  are legal, dimmed cards are not.
- Highest trump wins the trick, otherwise the highest card of the led suit.
  The winner leads the next trick.
- Every trick is worth 10 points; Aces, Kings, Queens, Jacks and 10s carry
  bonus points, and a streak of 3+ tricks earns extra.
- Win the round to light a lantern. First to 3 lanterns wins the night.
- Keys: `1`–`7` play a card, `←`/`→` + `Enter` choose, `H` hint, `M` mute, `N` new match.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
