# 04 · Writers' Room Table-Read Notes & Revisions

Blank-slate review of Draft 1 (`01-seed-and-lineage.md`, `02-beat-sheet.md`, `03-exposure-sheet.md`) caught **9 `[BLOCKING]` defects** and proposed **3 `[PUNCH-UP]` visual gags**. All 9 blocking defects and all 3 punch-ups were adopted into **Locked Draft 2** before locking `animation/timing.json`.

---

## Resolved `[BLOCKING]` Findings

| # | Shot | Critique | Locked Draft 2 Resolution |
|---|---|---|---|
| 1 | `S00` | Blinking `• • •` on the title card spoiled the LLM reveal before frame 108 and broke internal consistency. | Title-card box is now completely inert corrugated cardboard. First `• • •` waits for `S03a`. Title card tightened from `4.5s` → `3.5s`. |
| 2 | `S01c→S02a` | On mute, Arthur apologizing to a box he never heard or saw made no logical sense. | Box's echo pops behind Arthur's head (`S01c`) with a tiny sound-tickle line reaching his ear; his ear twitches in polite social autopilot *without looking back*. In `S02a` he keeps eyes bashfully averted, waves backward over his shoulder, and mutters `...%&~;` while walking right. |
| 3 | `S03b–S04b` | Streaming grawlix lacked a blinking block cursor (`▌`), and 4-char punctuation echoes weren't visually readable at speed. | Added crisp monospace chat-card frame + blinking `▌` cursor to all box streams. Arthur now embeds one unmistakable hand-drawn pictograph (`♪` in `S04a`, jagged `!` in `S04b`), which the box instantly sanitizes and parrots back (`★! [ ♪ ]!`, `✓ [ ! ]!`). |
| 4 | `S05b` | Torn box's apology looked identical to earlier chatter; 5 gadgets made the interior feel cluttered instead of pathetically empty. | Box apology opens with unmistakable corporate-helpful `:( → :) ★!` + bullets. Interior stripped to stark empty cardboard holding one isolated compact contraption dead-center: a 3×3 pulsing neural-net wafer, an oversized single-window mechanical flip-drum clicking `* → % → $`, a tiny speaker cone, and one chunky bright-red plug in a `⚡` socket. |
| 5 | `S01a–S01b` | Walk-in (`364 px/s`) read as a power-walk; 4-frame trip scramble was a blur. | Arthur enters at `x=240` toward box at `x=880` over `3.8s` (~168 px/s relaxed whistling stroll). Trip expanded to 10 frames of cartoon hangtime with delayed crooked cap-drop + `0.4s` simmer before `#@!*&%!`. |
| 6 | `S02a` | Visuals vs. sound cue contradicted (`2.0s` gap vs. `0.5s`). | Locked exact timestamps: Arthur mumbles `14.5–15.7s`; box murmurs `16.1–17.1s`; Arthur takes **two oblivious autopilot steps** (`16.7–17.7s`), then freezes dead-stop on step three (`17.7s`). |
| 7 | `S04b→S05a` | Angry steam puffs + fighting sleeves at `49.8s` clashed violently with beaming eagerly to open the lid at `53.4s`. | Replaced anger with affectionate overwhelmed comedy: Bubble #2 bonks his paper cap down over his eyes; he pushes his cap up with a wry *"whoa, easy pal—let's talk face-to-face"* gesture and eagerly pops the tape. |
| 8 | `S05b→S05c` | Tearing the side walls *after* already seeing the exposed wafer inverted Arthur's psychology. | Reordered cleanly: `S05a` opens top flaps smiling → smile dies; `S05b` tears front wall, then left & right walls (even peeking under a fallen flap!) in desperate disbelief hoping his tiny friend is hiding; `S05c` naked wall-less wafer cheerfully apologizes (`:( → :) ★!`) → Arthur deadpan-yanks the red plug. |
| 9 | `S01b→S02a→S06b`, `S05b`, `S07b–S08` | Screen-direction collision (Arthur walking through the box), `zoom 1.72` too distant for interior details, and `zoom 0.13` breaking 1080p pixel/stroke math. | Locked consistent stage plot: Arthur trips **over** the box onto its **right** side (`S01b`), walks right away (`S02a`), tiptoes back left to crouch on its right (`S03–S06a`), and strolls cleanly right (`S06b`). Pushed `S05b–S05c` to a tight proscenium insert (`zoom 2.45`) so the open box fills ~45% of frame width. Capped `S07b` pull-back at `zoom 0.24` with screen-space stroke clamping (`>= 1.6px`) and non-linearly scaled mountain `• • •` pops. Expanded `S08` iris hold to `1.15s` for one complete `• • •` cycle. |

---

## Adopted `[PUNCH-UP]` Visual Gags

1. **`S04a–S04b` Fourth-Wall Frame-Bonk & Cap-Squish:** The box's towering numbered wall literally hits the top margin of the 1080p frame with a tiny ink scrollbar along its right edge; Bubble #2 physically slaps down onto Arthur's bubble and nudges his painter's cap down over his eyes.
2. **`S05c` Mid-Flip Freeze & Chalk-Crumb Bubble:** Yanking the red plug freezes the blinking cursor `▌` and stalls the flip-drum halfway between symbols (`#` hanging mid-flap) before the half-streamed bubble fractures and crumbles into a tidy little ink-dust heap on the paper floor.
3. **`S06b` Mute-Visible Blessed Silence:** Before smiling, Arthur sweeps his eyes slowly upward across the vast, completely empty cream paper sky where the monstrous chat walls used to loom.
4. **`S07b` Stray-Whistle Stadium Wave:** Arthur's stray drifting `♪` note floats ahead to the foot of the box mountain, waking one nearest box (`• • •`), which triggers a cascading stadium wave of blinking `• • •` pills rippling all the way up the Himalayan summit — and `S08`'s iris closes directly on that very first box blinking one final cheeky `• • •`.
