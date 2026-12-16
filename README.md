# DOME SWEET DOME

[![Bounty badge](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
![Rank badge](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/helloESA/dome-sweet-dome/rank.svg)
![Reward badge](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/helloESA/dome-sweet-dome/reward.svg)

DOME SWEET DOME is a clay-diorama spot-the-difference game entered in
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
on make.fun. Two moon-greenhouse domes grow side by side — same astronaut,
same rover, same Earth in the glass — but the garden has quietly mutated.
Click every difference before the oxygen gauge empties.

**18 domes · 6 biomes · 144 differences · 8 mutation types · 27 prop kinds.**
Every find grows the bloom vine; a full bloom pays **+15s of oxygen**.
Stuck? The solar mirror sweeps a quadrant of one dome. A miss puffs moon
dust and costs 5 seconds.

The scenes are generated clay-diorama plates used identically in both
panels, so there are no accidental differences; each real difference is a
generated prop sprite in the same clay style, mutated by code — swapped,
missing, extra, recolored, moved, mirrored, resized, or lit up — and
grounded with contact shadows under the same glass light.

## Play it

```sh
node serve.ts
```

Then open http://localhost:8080. Plain static files under `game/` — no
build step, no network request, fully offline.

## Controls

- **Click / tap** — mark a difference in either dome
- **Arrow keys + Enter** — move the ring, mark; **Tab** switches dome
- **H** — solar-mirror hint · **P / Esc** — pause · **M** — mute

Daily dome and endless mode included; progress and stars are saved locally.
