# Deterministic BotArena Bidding Strategy

[![make.fun](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/kris748996/makefun-botarena-bidding/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/kris748996/makefun-botarena-bidding/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

Entry for make.fun bounty "Write a deterministic BotArena bidding strategy"
(https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3).

Reads /input/<id>.in (N moments: order size ceiling capacity seat),
writes /output/<id>.out with one pass or integer bid per line.
Strategy note is in the comment at the top of main.ts: bid at the ceiling
(seat 1) or one below (seat 2), spend scarce capacity only on orders whose
margin per capacity unit clears a shadow price, clear surplus capacity in
the endgame. Pure function: no randomness, no clock, no state.

Run: node main.ts   (Node 22)
Simulate: node sim.mjs 2000
