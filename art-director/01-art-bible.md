# 01 · Art Bible — *Nobody Home*

## Aesthetic Thesis: DePatie–Freleng × NFB Canada × Clinical Chat Card

*Nobody Home* pairs the warm, human imperfection of mid-century ink-and-gouache animation with the uncanny clinical rigidity of a modern LLM chat interface:

1. **The Living World Boils (`8 fps` Line Boil on `24 fps` Motion):**
   Every hand-drawn ink outline on Arthur, the ground horizon, the cardboard box, the mountain, and Arthur's human speech bubbles updates its deterministic micro-wobble every 3 frames (`floor(frame / 3)`). Like Cordell Barker's *The Cat Came Back* (NFB, 1988) or Hawley Pratt's *The Pink Phink* (DePatie–Freleng, 1964), even a silent hold breathes.
2. **Off-Register Gouache Fills:**
   Color fills sit `(+2px, +2px)` organically offset inside their hand-inked contours, evoking painted acetate cels and silkscreen mid-century illustration.
3. **The Box's Speech Does NOT Boil:**
   Every `• • •` thinking pill, monospace grawlix card, scrollbar, and blinking `▌` cursor emitted by the box is mathematically rigid, crisp `#FFFFFF`, cool-slate bordered, and rendered in `JetBrains Mono Bold`. The visual contrast between warm boiling ink and sterile un-boiling UI *is* the satire.
4. **Open Paper Stage (55–65% Negative Space):**
   Warm cotton paper (`#F5EFE1`) with subtle fiber grain and floating pastel UPA washes (`#D9E5E9` sky band, `#ECE2CC` ground plane) guarantees that silhouettes, emanata, and soaring grawlix walls read cleanly at both 1080p theater scale and `150px` mobile thumbnails.

---

## Locked Color Palette

| Role | Hex | Luminance & Usage |
|---|---|---|
| Cotton Paper Ground | `#F5EFE1` | Primary stage background + subtle fiber texture & edge warmth |
| UPA Sky Wash | `#D8E4E8` | Floating soft rectangular/organic watercolor wash behind upper stage |
| Horizon Ochre Band | `#EAE0C9` | Soft ground wash below `y = 780` |
| India Ink (Primary Line) | `#1E1D1B` | All boiling hand-ink outlines, Arthur's mustache, dot eyes, brows |
| Arthur Face & Hands | `#FFFDF7` | Iconic chalk-ivory luminance pop (*Pink Phink* Big Nose lineage) |
| Paper Painter's Cap | `#FFFFFF` / `#D6D0C2` | Crisp folded origami-paper painter's cap (readable even at `zoom 0.24`) |
| Arthur Painter's Smock | `#3D6B7D` / `#2B505E` | Deep dusty Prussian-teal — unmistakable silhouette against `#F5EFE1` |
| Arthur Trousers & Shoes | `#2B3038` / `#7C5338` | Dark charcoal legs + warm tan rounded shoes |
| Pocket Paintbrush Accent | `#D84B36` / `#C48F58` | Vermilion-dipped brush poking out of smock pocket (nod to *The Pink Phink*) |
| Kraft Cardboard (Front / Side / Inside) | `#CFA068` / `#B4844F` / `#7E5933` | Warm corrugated box faces + `#E8D0A4` translucent kraft tape |
| LLM Wafer & Metal | `#26343B` / `#DCE3E5` | Cold dark slate PCB + brushed-steel flip-drum housing |
| LLM Matrix LEDs | `#45D9C8` / `#F2B84B` | Pulsing cyan & amber neural nodes (`3×3` grid) |
| Power Plug Accent | `#D94632` / `#F4C542` | Bright vermilion plug + gold `⚡` battery socket |
| Arthur Angry Burst Tint | `#FCE6DF` / `#D4442E` | Warm coral-vermilion wash for `#@!*&%!` exclamation |
| LLM Chat Card | `#FFFFFF` / `#2D3D46` / `#1E2B33` | Clinical white card, rigid slate border, JetBrains Mono ink + `#E8A829` `★!` & `#2B9E75` `✓` |

---

## Stroke & Scaling Rules

- **Base ink weight at `zoom 1.0`:** `3.4px` primary silhouette, `2.2px` interior details (fold lines, pocket, corrugation), `1.6px` secondary scuffs & motion lines.
- **Screen-space minimum stroke clamp:** During `S07b` zoom-out (`zoom 1.0 → 0.24`), every ink stroke clamps to `max(baseWidth, 1.6 / zoom)` in world units so screen strokes never drop below `1.6px` or shimmer/alias.
- **Atmospheric mountain simplification:** Foreground mountain boxes carry full corrugation and tape detail; mid-slope boxes drop interior detail; summit clusters simplify into clean stepped kraft-ochre silhouettes washed gently into `#DED3BE` haze.
