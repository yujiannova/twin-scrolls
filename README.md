# Twin Scrolls 双卷寻异

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yujiannova/twin-scrolls/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yujiannova/twin-scrolls/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

Entry for [Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) on make.fun.

Two xianxia night-market scrolls hang side by side, painted twice — almost.
The moon loses a bite, the roof cat slips away, a tea banner quietly becomes
a wine shop, one lantern turns teal. Three scrolls (Lantern Lane, Moon
Market, Cloud Bazaar) hide 7, 9 and 11 differences. Click a difference on
either panel and a gold ring marks it on both while the big counter of
differences remaining falls; a firefly hint circles one you missed, wrong
clicks cost five seconds, and every find climbs a pentatonic ladder of
plucked strings.

## Play

Serve `game/` with any static file server and open `index.html` in a desktop
browser. No network requests, no build step.

- Click either panel where the two scrolls disagree
- H spends a firefly hint (−50 points), R restarts the scroll
- 1–3 choose a scroll, M mutes the strings

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.
