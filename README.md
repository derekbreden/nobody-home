# Nobody Home

**Watch the film, explore the interactive Grawlix Lab, and tour the studio at [derekbreden.github.io/nobody-home](https://derekbreden.github.io/nobody-home/).**

*Nobody Home* is a 102-second (`1920 × 1080`, `24 fps`) wordless mid-century cartoon short about a harried little painter, a polite talking cardboard box, and the mountain waiting just down the road.

Inspired by **DePatie–Freleng's "Little Man"** (*The Pink Phink*, 1964) and the **National Film Board of Canada's** boiling-ink shorts (*The Cat Came Back*, *The Big Snit*), the cartoon speaks zero words of English. Instead, it contrasts two dialects of **grawlix** (`*&%;$#<>`):

- **Arthur (Dialect A):** Brief, organic, 8 fps boiling brush-ink bubbles (`#@!*&%!`, `...%&~;`, `~&* ♪ ?`).
- **The Box (Dialect B):** Eerily rigid, non-boiling white UI chat cards prefaced by a `• • •` thinking pill, streaming monospace lists token-by-token with a blinking `▌` cursor, sycophantic icon parroting (`★! [ ♪ ]!`), scrollbars, and cheerful corporate apologies (`:( → :) ★!`) even while being torn apart.

---

## Inside the Studio

```text
nobody-home/
├── writers-room/                     # Story seed, beat sheet, exposure sheet & blank-slate table-read log
│   ├── 01-seed-and-lineage.md        # Derek's dream spark, Big Nose / NFB lineage, title lock
│   ├── 02-beat-sheet.md              # Nine-scene emotional arc & unbroken stage plot
│   ├── 03-exposure-sheet.md          # Frame-accurate 24 fps X-sheet (2,448 frames)
│   └── 04-table-read-notes.md        # 9 blocking mute-test/staging fixes + 4 punch-ups
├── art-director/                     # Visual bible, character locks, grawlix grammar & Hot Seat diffs
│   ├── 01-art-bible.md               # UPA value ladder, 8 fps line boil, off-register gouache palette
│   ├── 02-character-model-sheet.md   # Arthur's 6 locked poses, Hero Box & interior LLM engine spec
│   ├── 03-grawlix-and-emanata.md     # Complete Dialect A vs. Dialect B & flourish taxonomy
│   ├── 04-color-and-camera-script.md # Shot-by-shot camera curves & lighting mood shifts
│   ├── 05-hot-seat-reviews.md        # Pass-1 rejection -> Pass-2 pixel-verified fixes & visual diffs
│   └── assets/                       # Model sheet, grawlix chart, 9-panel storyboard & before/after diffs
├── sound-stage/                      # Foley, Mancini-inspired chamber jazz, spotting & linear master
│   ├── foley-notes.md                # Acoustic palette & sacred comedic silences
│   ├── cue-sheet.json                # ElevenLabs dry studio foley & chamber-jazz score prompts
│   ├── generate_audio.py             # Frame-locked Mickey-Mousing, cardboard token chatter & premix
│   └── master_audio.py               # Studio room-tone glue, constant-gain -16 LUFS master & QA
├── animation/                        # Deterministic 1920x1080 @ 24 fps Canvas2D animation engine
│   ├── timing.json                   # Machine-readable single source of truth for picture & sound
│   ├── stage.html                    # Full-resolution deterministic stage (+ ?play live preview)
│   ├── fonts/                        # Bundled SIL OFL JetBrains Mono (Dialect B UI typography)
│   ├── engine/                       # ink.js, grawlix.js, characters.js, scenes.js, main.js
│   ├── render.mjs                    # Parallel Chrome + FFmpeg bt709 H.264 renderer & stills tool
│   └── build_film.py                 # One-command full pipeline (audio -> master -> stills -> render -> QA)
└── docs/                             # GitHub Pages screening room (derekbreden.github.io/nobody-home)
    ├── index.html                    # Screening room player, chapter bar, Grawlix Lab & studio tour
    ├── styles.css / app.js
    └── assets/                       # Master 1080p MP4, poster, OG card & rendered studio plates
```

---

## Rebuilding Locally

This repository mounts `visual-proof` and `audio-post` from [derekbreden/harness](https://github.com/derekbreden/harness) (`.agents/craft.json`).

```bash
# Live interactive browser preview (?play, ?model, ?grawlix, or ?t=64.8)
node animation/render.mjs --serve

# Render Model Sheet, Grawlix Chart & 21 keyframe stills
node animation/render.mjs --stills

# Full deterministic rebuild (reuses cached ElevenLabs SFX/score; add --regen-audio under lockbox to regenerate)
video-python animation/build_film.py
```

---

## License

- **Code & Animation Engine:** MIT License
- **Story, Art & Film:** Creative Commons Attribution 4.0 International (CC-BY-4.0)
- **Bundled Monospace Font:** JetBrains Mono (SIL Open Font License 1.1)
