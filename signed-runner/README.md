# Signed Runner — Prototype

A signed-number puzzle where you move a runner along a number line by playing
arithmetic cards, and multiplying by −1 mirrors you across zero.

**Play it:** open `index.html` in any browser (or serve the folder statically —
no build step, no dependencies).

## The hypothesis

> Does representing multiplication by −1 as a physical mirror across zero
> produce a visible "aha" moment in a middle-school player within 60 seconds
> of first contact?

Everything in this build exists to test that hypothesis. It ships as three
levels with a level-select and clear on-tile number labels, added on top of
the original one-level scope so it reads well for students in a classroom
setting rather than only as a hypothesis-test artifact. There is still no
menu, no save, and no localisation — see "Cut list" below.

## Why the web instead of Unity

The original production document targeted Unity/URP/WebGL. That toolchain
isn't available in this environment, so the prototype is built as a single
self-contained HTML/CSS/JS page instead:

- **DOM + CSS transforms/animations** stand in for Unity's tween-driven
  transform and animation curves (§3.5–3.6 of the original doc).
- **Web Audio oscillators** synthesize the five SFX in-browser (§6) instead
  of imported audio assets — this keeps the whole prototype to one file with
  zero external asset dependencies, which is arguably a better fit for a
  weekend prototype than a Unity project would have been.
- **CSS gradients/shapes** stand in for the low-poly art pass (§4) — flat
  colour, chunky silhouettes, a single lit "zero marker," cool/warm ground
  tint either side of zero.
- `LevelData` from the original C# contract is a plain JS object at the top
  of `index.html` — same shape (`startPosition`, `targetPosition`,
  `moveLimit`, `lineMin/lineMax`, `hand`), easier to read.

Anything Unity-specific with no web equivalent (ScriptableObjects, ambient
light baking, ~~ProBuilder~~ meshes) was simply skipped — the artifact that
mattered was the *decision*, not the engine feature, and those decisions are
preserved below.

## The core decision: Model B, not Model A

There were two candidate models for what `×(−1)` does:

- **Model A — direction state.** `×(−1)` flips which way the runner faces;
  subsequent additions move in the faced direction.
- **Model B — position mirror.** `×(−1)` multiplies the runner's *position*
  by −1, reflecting it across zero.

**This build ships Model B.** Model A feels more like a platformer, but it's
mathematically dishonest — it silently redefines addition as
direction-dependent, which is not what multiplying by −1 does. Model B is
exactly the operation it claims to be: standing at −3 and multiplying by −1
puts you at +3, and the arc animation crossing zero is a literal picture of
the arithmetic. `currentPosition` is the single source of truth; the
runner's screen position is derived from it every time, never the reverse.

## Pedagogical note

This level targets the misconception that multiplying by a negative is a
rule about signs rather than an operation with a spatial meaning. Students
who have memorised "negative times negative equals positive" frequently
cannot answer "where does −3 go when you multiply it by −1?" This level
makes that question physical.

## The levels

```
Level 1 · Mirror
  Start: -3   Target: +4   Moves: 2
  Hand:  [ ×(-1) ]  [ +1 ]  [ -2 ]
  Solution: ×(-1) → +3, then +1 → +4
  Decoy: -2 (leads to -5, one tile from falling off)
```

The player's first instinct is to walk (`+1`), the familiar verb — but two
moves of walking can't cover −3 to +4, and the `−2` decoy tempts a wrong
first move that strands the runner near the edge. The only tool that closes
the distance is the flip. Landing on +3 after the mirror should make the
solution to the last move obvious — that's the moment the hypothesis is
testing for.

```
Level 2 · Overshoot
  Start: -5   Target: +6   Moves: 3
  Hand:  [ ×(-1) ]  [ +1 ]  [ -3 ]  [ +4 ]
  Solution: ×(-1) → +5, then +1 → +6
  Decoys: -3 (walks straight off the line, -8, immediate fall — punishes
          the "just walk" instinct harder than level 1 did), +4 (looks
          promising but strands the runner at -1 with no way back in the
          remaining moves)
```

A second pass at the same core insight with bigger numbers and a harsher
decoy, to see whether the "aha" from level 1 actually transfers or was a
one-off.

```
Level 3 · Two Mirrors
  Start: -2   Target: -3   Moves: 3
  Hand:  [ +5 ]  [ ×(-1) ]  [ ×(-1) ]  [ -1 ]
  Solution A (2 moves): +5 → +3, then ×(-1) → -3
  Solution B (3 moves): ×(-1) → +2, ×(-1) → -2 (back to start), then -1 → -3
```

Two unrelated cards both say `×(−1)` — deliberately. Solution B is a bonus
insight for a player who tries the flip twice: mirroring twice is the
identity operation, so the two flips cancel out and only the `−1` card
actually moves you. Either solution wins; finding both is the "double
aha."

## Rules

1. The runner occupies one integer position on a number line from −6 to +6.
2. Each card is single-use: playing it applies its operation and consumes
   one of the available moves for that level.
3. Win: position equals the target with moves left ≥ 0. The next level
   loads automatically after a short celebration beat (wrapping back to
   level 1 after level 3).
4. Lose: moves run out and position ≠ target, or the runner ends up outside
   [−6, +6] ("falls"). Either way, the *same* level auto-resets after the
   feedback beat — losing does not skip you ahead.
5. The level-select row (top-left) and the level title are the only pieces
   of navigational text in the UI; a green dot marks a level already
   solved this session. Every tile on the line is labeled with its signed
   integer, and the runner's current tile is highlighted in the runner's
   own colour, so a player can read their exact position and calculate the
   next move instead of only tracking relative motion. Card faces
   (`×(−1)`, `+1`, `−2`, …) and the move pips remain the only other glyphs
   on screen.

## What was verified

- `×(−1)`, `+1`, and every add-card value across all three levels apply
  correctly against hand-worked arithmetic; all three levels were solved
  end-to-end headlessly, including level 3's two distinct solutions.
- Win, lose-by-moves-exhausted, and reset are all reachable and correct,
  per level.
- Auto-advance after a win loads the correct next level (and wraps 3 → 1);
  manually jumping via the level-select buttons mid-session rebuilds the
  line, hand, and move pips correctly for the target level.
- A synchronous double-click/rapid re-click on a card cannot double-apply an
  operation or desync the visual position from the logical one — this was
  the single most likely bug called out in the original design doc (§3.3,
  §9) and was specifically tested with a same-tick double `.click()`.
- Reset returns to a clean state: full pips, fresh hand, runner back at the
  start tile, no leftover animation classes.
- Greyscale/no-sound legibility: win and lose are visually distinct without
  audio (confetti + push-in vs. desaturate + drop), matching §5.4.
- Number labels use a fixed-contrast dark chip behind white text on every
  tile regardless of the underlying cool/warm/target tint, and the current
  tile's label is enlarged and recoloured to match the runner, so the
  position is legible at a glance for a student audience.

## Cut list (non-goals — do not reopen without a reason)

No main menu, settings, or pause beyond the level-select row. No save
across browser sessions (solved-level dots reset on reload). No tutorial
text or voiceover. No mobile-specific touch build (desktop click and mobile
tap both work, but nothing was tuned for it). No localisation. No music —
short synthesized SFX only.

## Backlog (cut ideas)

- A `×n` card for `n ≠ −1` (would need division/undo consideration for
  reversibility).
- Persisting solved-level state (e.g. `localStorage`) across reloads.
- A move-count "par" indicator distinct from the hard move limit, to reward
  efficient solutions without punishing exploration.
- Haptic feedback for the mobile case.
- A minimal end-of-run share card (not a screen — literally just the
  silent capture described in the original brief).

## Playtest protocol (unfilled — run before treating the hypothesis as validated)

Five people minimum, "guerrilla test" style:

1. Hand them the build. Say nothing except "play this."
2. Start a timer. Do not answer questions — write down every one asked, each
   is a design bug.
3. Record: time to first card played, time to first flip, time to solve,
   and whether they reacted visibly/audibly at the moment the mirror
   animation resolves.
4. The hypothesis passes if at least three of five have a visible or
   audible reaction at that moment.

| # | Time to first card | Time to first flip | Time to solve | Reaction at flip? | Notes |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |

## Post-mortem template (fill in after playtesting)

- What was the hypothesis, and did it hold?
- What did playtesters do that wasn't predicted?
- What was cut that, in hindsight, should have shipped?
- What shipped that, in hindsight, should have been cut?
- If there's a level two, what should it teach?
