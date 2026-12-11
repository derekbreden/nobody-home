# 05 · The Art Director's Hot Seat (Pass 1 → Pass 2)

Pass-1 frames (`21` keyframe stills + `model-sheet.png` + `grawlix-chart.png` + `visual-proof` contact/squint/150px sheets) went into a blank-slate Art Director's Hot Seat pixel audit before rendering a single frame of video.

Pass 1 was **rejected (`DO NOT SHIP`)** with **14 `[HOT-SEAT-BLOCKING]`** and **4 `[HOT-SEAT-POLISH]`** findings. Every single finding was repaired in the animation engine and verified by visual inspection + `visual-proof diff` before/after proofs.

---

## Before / After Visual Diffs

- **Finale Mountain Pull-Back (`S07b`):** [`assets/hot-seat-diff-mountain.png`](assets/hot-seat-diff-mountain.png) (`99.99%` pixel overhaul — eliminated top-edge cream letterbox band, deepened UPA value ladder, bled 4 receding mountain strata cleanly off the right and top-right edges, thinned depth-scaled `• • •` murmurs, and opened generous sky runway around tiny whistling Arthur).
- **Unplug & Ceramic Shatter (`S05c`):** [`assets/hot-seat-diff-unplug.png`](assets/hot-seat-diff-unplug.png) (`98.61%` pixel overhaul — fixed armless bell torso, pipe-cleaner kneeling rear leg, levitating red plug, and sterile 6×3 tile grid).

---

## Resolved `[HOT-SEAT-BLOCKING]` Findings

| # | Area | Pass-1 Defect Caught on Hot Seat | Pass-2 Engine Fix Verified |
|---|---|---|---|
| 1 | **Background & Value** | Sky wash ran out at `y = 86`, leaving a harsh cream top stripe on wide shots; milky `Y ≈ 228` sky swallowed Arthur's chalk-white head/cap under `squint.png`. | Extended sky gradient far above widest camera frustum; stepped sky (`Y ≈ 205`) and warm ground (`Y ≈ 195`) down so Arthur's white face/cap and pure-white UI cards pop `ΔY ≥ 42` in every shot. |
| 2 | **Arthur Arms** | Vertical-Y sleeve outlines collapsed hanging arms into an armless teal bell and z-clipped his white mitten behind the coat. | Built true perpendicular-normal `inkLimb()` tapered sleeves (`-7%` luminance shift `#2E5566`) + crisp cuffs + foreground chalk mittens strictly above coat/pocket/buttons. |
| 3 | **Arthur Kneeling Leg** | Rear kneeling shin shrank to a 6px pipe-cleaner with a knee gap and hovered 10px above ground. | Replaced with equal-width continuous `inkLimb()` thigh + rounded knee cap + shin planted firmly ON `groundY` with grounded cast shadow. |
| 4 | **Cap Squish (`S04b`)** | Cap dropped across his face like a blindfold while his bare cranium poked through the crown; Bubble #2 hovered 45px above him. | Kept paper cap opaque strictly atop his skull (`scaleY 0.44`, `scaleX 1.22`), eyes clearly visible underneath, and dropped Bubble #2 right onto the flattened cap peak. |
| 5 | **Trip Pose (`S01b`)** | Stiff peg-leg balance atop the box betrayed Pose 02 on the model sheet; impact burst fired below the box. | Restored full Pose-02 kinetic airborne windmill scramble with cap arc and aligned impact burst directly to the toe-to-box strike point. |
| 6 | **Face & Mustache (`S05–06`)** | Close-up eyes pinched into `-.-` near the cap brim; nose had an open hook; droopy mustache became a jagged goatee colliding with his collar. | Lowered/enlarged eyes with expressive half-lids & sclera; cleanly blended nose into cheek fill; reshaped sad mustache into a wide curved walrus handlebar strictly above the collar. |
| 7 | **Bubble Shatter (`S05c`)** | Crumbling speech bubble became 18 identical empty white quadrilaterals in a sterile 6×3 grid. | Rendered intact card to a 2× offscreen canvas and shattered it into 11 irregular beveled Voronoi shards carrying real clipped `:( → :) ★!` ink with varied spin, staggered gravity, and dust puffs. |
| 8 | **Unplugged Plug (`S05c–06`)** | Red plug levitated weightlessly against the brown back wall while Arthur's empty hand floated 150px away. | Coupled red plug + exposed silver prongs directly to Arthur's yanked-back fist (`getArthurFrontHandPos()`) with taut cord + electric-pop spark, then dropped it limp onto the floor in `S06`. |
| 9 | **Flap Collision & Sheet** | Right splayed flap speared between Arthur's kneeling legs; model-sheet front flap obscured its own label. | Scooted Arthur 35px right in `S05` and angled the splayed right flap foreground; raised model-sheet bottom baseline to `y = 892` with crisp captions at `y = 1022`. |
| 10 | **Closed Box & Open Flaps** | Closed lid looked like a notched trough with a mystery front vertical slit; open box lacked side flaps. | Rebuilt closed cabinet perspective with meeting seam + front-wrap kraft tape tab; added all 4 folded-out flaps when opened. |
| 11 | **Frame Bonk (`S04a`)** | Towering numbered card stopped 255px short of the top frame edge. | Expanded to 11 crisp rows (`lineHeight 37`) slamming physically into `y ≈ 12px` at `41.4s` with twin cartoon impact ticks & scrollbar. |
| 12 | **Mouth Tails & Brush Ink** | `S01b` burst stabbed through cap; `S02a` apology tail plugged into back of skull; Dialect A `@` looked like `©`; `?` was a crude 5-segment coat hanger. | Re-targeted tails clear of cap toward Arthur's mouth; built variable-width `brushStroke()` glyphs (authentic cursive `@` bowl, smooth calligraphic `?` with solid dot). |
| 13 | **Finale Mountain (`S07b`)** | Pile stopped early at `x ≈ 1730` like a flat warehouse pallet with rigid 0° rows and 90 noisy white `•••` speckles crowding Arthur's nose. | Extended 4 progressively scaled, gently tilted (`±3°`) atmospheric mountain strata infinitely off BOTH the right & top-right edges; thinned depth-scaled `• • •` pills by ~50%; gave tiny whistling Arthur generous clean sky runway. |
| 14 | **Iris Hold (`S08`)** | Tiny 215px porthole buried Arthur under colliding box seams and bubbles. | Staged a balanced `Ø = 396px` golden-ratio iris framing Arthur whistling cleanly against open celadon sky on the left, strolling toward the looming murmuring boxes on the right. |

---

## Resolved `[HOT-SEAT-POLISH]` Items

- Removed stray whistle dead-pixel dot under chin (`S01a`, `S07a`) and emitted `♪` ahead of mouth; deleted stray nose-tip `+` glint (`S06b`).
- Routed `S02b` head-scratch elbow back/outward to preserve Arthur's iconic big-nose profile and separated scratch arcs cleanly from `?`.
- Parented chest pocket & vermilion paintbrush cleanly below collar; varied grass tufts organically across the horizon; bumped `S00`/`S08` subtitles +45% in crisp charcoal ink.
- Added light-slate metallic bezel + crisp flat UPA LED rings to the `3×3` wafer, flared bolted megaphone bell, explicit angled split-flap hinge jam, bolted chassis rail + bus wires, bold teacup-raising cozy companion inside the thought cloud, tightened `:(` / `:)` kerning, and deepened amber `★!` / charcoal `♪` contrast on white cards.

**Pass-2 Sign-Off:** Approved for audio spotting and full 2,448-frame 1080p render.
