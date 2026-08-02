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
self-contained HTML/JS page instead, now rendering real 3D geometry with
[Three.js](https://threejs.org/) rather than the flat CSS diorama the first
version used:

- **A Three.js `WebGLRenderer` scene** stands in for the Unity scene: boxed
  low-poly tiles, a two-tone cool/warm platform, an emissive zero-marker
  pillar with its own point light, and an extruded, low-poly runner mesh —
  matching §4 of the original doc (chunky readable forms, flat-ish shading,
  a single key light plus a coloured bounce light, a zero marker that's
  "an art asset that carries a mechanic," not set dressing).
- **Hand-written tweens** (a small `requestAnimationFrame` helper, no
  animation library) stand in for Unity's tween-driven transform and
  `AnimationCurve` work (§3.5–3.6): the walk is a linear step with a bob and
  squash per tile, the mirror is a genuine parabolic arc that crests exactly
  over the zero marker (because `to === -from` for every mirror move, the
  arc's time-midpoint is always x = 0) with a horizontal flip through the
  arc, and losing plays a drop-and-fade.
- **A fixed 3/4 perspective camera** (§4.5) that never moves during a move,
  with a small dolly-in on win and a camera-space nudge on a bad landing —
  the one deliberate exception the original doc calls out.
- **Web Audio oscillators** still synthesize all the SFX in-browser (§6)
  instead of imported audio assets, and the number-line labels are still
  plain HTML chips, positioned every frame by projecting each tile's 3D
  world position into screen space — so they stay pinned to the tiles
  through the camera's push-in/nudge without needing a 3D text mesh.
- **Three.js itself ships vendored and inlined** directly into `index.html`
  (r155, UMD build, MIT-licensed — full text in `vendor/THREE_LICENSE.txt`)
  rather than pulled from a CDN. That keeps the "no build step, no external
  requests" property of the original prototype: open the file straight from
  disk, or from a private/offline machine, and it still renders.
- `LevelData` from the original C# contract is still a plain JS object near
  the top of `index.html` — same shape (`startPosition`, `targetPosition`,
  `moveLimit`, `lineMin/lineMax`, `hand`), easier to read.

The previous flat CSS-only build is kept as `index-2d.html` for reference —
same game, same levels, no WebGL required.

Anything Unity-specific with no web equivalent (ScriptableObjects, baked
lightmaps, ProBuilder meshes) was simply skipped — the artifact that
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
  Start: -5   Target: -3   Moves: 3
  Hand:  [ ×(-1) ]  [ +4 ]  [ -4 ]  [ -1 ]
  Solution (exactly 3 cards, order matters): +4 → -1, ×(-1) → +1, -4 → -3
  Decoy: -1 (walks to -6, right on the edge, and leads nowhere from there)
```

Level 1 can be solved in two moves; level 2 cannot be solved in fewer than
three, verified by brute-forcing every ordering of every subset of the
hand. The mirror is no longer the *last* move — it's sandwiched in the
middle, so the player has to plan a move ahead of it and a move after it,
not just play the flip and stop.

```
Level 3 · Far Side
  Start: -4   Target: +2   Moves: 3
  Hand:  [ ×(-1) ]  [ -5 ]  [ +3 ]  [ -3 ]
  Solution (exactly 3 cards, only one order works): ×(-1) → +4, -5 → -1, +3 → +2
  Decoy: -3 (played before the flip it falls straight off the line at -7;
          played after, it strands the runner one move short of the target)
```

An earlier version of this level used two identical `×(−1)` cards and
required flipping, nudging, and flipping back — mathematically sound (only
one order reached the target) but it played as a trap: the obvious first
move for anyone who'd just solved levels 1–2 was to fire off both flips
back-to-back, which cancels out and wastes two of three moves, making the
level feel unsolvable in practice even though a solution existed. Level 3
now keeps the same "flip first" instinct that worked in levels 1–2 and
rewards it — the flip is still the first move — but the target is far
enough away that closing the gap takes two more cards instead of one, and
picking the wrong one first (`−3` before `+3`) or too early is what
actually punishes you, not the ordering of two identical cards. Confirmed
solvable and requiring exactly 3 cards by the same brute-force check as
level 2.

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

- WebGL initializes and renders with zero console errors headlessly
  (Chromium + `--use-gl=swiftshader`); all three levels were solved
  end-to-end in the 3D build, including the fall/reset path.
- The canvas is sized via a `ResizeObserver` on the world container rather
  than once at load — the hand and HUD are still empty (zero height) at the
  instant `Scene3D.init()` first runs, so a one-shot size read at startup
  captured the *wrong* aspect ratio once the cards rendered and the layout
  shifted; this cropped several tiles off both edges until fixed.
- Three.js is vendored and inlined as a plain string concatenation, not
  via `String.prototype.replace(marker, threeSource)` — the naive version
  silently corrupted the build, because `replace()` treats `$&`/`$1`/etc.
  in the *replacement* string as special patterns, and three.js's own hex
  colour parser uses exactly that syntax (`'#$1$1$2$2$3$3'`) as an
  ordinary string deep in its source. Caught by asserting the file has
  exactly one `<script>`/`</script>` pair after inlining.
- `×(−1)`, `+1`, and every add-card value across all three levels apply
  correctly against hand-worked arithmetic; all three levels were solved
  end-to-end headlessly.
- Difficulty is enforced, not just designed: a small brute-force solver
  (every ordering of every subset of each level's hand) confirms level 1's
  minimum win is 2 cards, and levels 2 and 3 cannot be won in fewer than 3
  — there's no accidental one- or two-card shortcut hiding in the decoys.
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
