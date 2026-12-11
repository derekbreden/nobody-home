# Sound Stage & Foley Notes — *Nobody Home*

## Acoustic Thesis: Mancini Chamber Jazz × Dry Cartoon Foley × Cardboard Token Chatter

Zero English words are ever spoken. Every beat is carried by four clean, non-competing acoustic layers:

1. **Acoustic Chamber-Jazz Score (`score_stroll`, `score_curious`, `score_finale`):**
   Generated via ElevenLabs `/v1/music` in an intimate dry mid-century chamber-jazz palette (`Eb major / C minor`, ~108 BPM, plucked upright pizzicato double-bass, cheeky dry wooden clarinet, light jazz brushes — zero vocals, zero electronic synth). Deliberately ducked/stopped completely at the four sacred comedic/emotional silences:
   - `S02b` Mid-stride freeze (`17.7–22.8s`)
   - `S05a–c` Smile-drop & interior reveal (`53.2–69.2s`)
   - `S06` Disappointment & blessed empty-sky silence (`69.2–79.2s`)
   - `S08` Iris hold button (`98.45s`)
2. **Organic Studio Foley & Non-Verbal Character Noises:**
   Dry close-miked ElevenLabs `/v1/sound-generation` clips for Arthur's expressive cartoon vocalizations (spluttered trip grunt, sheepish apology mumble, puzzled *"hmmm?"*, warm friendly chuckle-greeting, overwhelmed stammer, deep weary sigh, quiet wry *"hmph"*) and tactile cardboard/paper foley (hollow box bump/slide, gentle double-knock, crisp packing-tape rip, corrugated cardboard wall rips, electrical plug snap, dry ceramic/chalk crumble).
3. **Frame-Locked Mickey-Mousing & Cardboard Token Chatter:**
   Synthesized deterministically at `48 kHz` directly against `animation/timing.json`:
   - Footsteps synced to Arthur's exact walk-cycle contacts
   - Warm breathy whistled 2-bar stroll tune (`♪`) in `S01a` and `S07a–b`
   - Hollow cardboard-resonated token chatter (bandpass `420–2100 Hz` formant pips timed strictly to each revealed monospace glyph!)
   - Three-dot marimba thinking pulse (*bloop-bloop-bloop*) on every `• • •` pill — and cascading in a whimsical stereo stadium wave across the Himalayan mountain (`91.8–97.5s`)
   - Woodwind *plink!* (`?`), warm celesta *ding!* (`💡`), frame-bonk rubbery *boink!*, cap-squish soft thump, hollow deflated bassoon note (`53.2s`), pitch-down electrical power-off whine (`66.3s`), lonely solo bassoon phrase (`69.8s`), soap-bubble *pop!* (`72.4s`), and classic dry clarinet/bassoon *ba-dum!* end button (`99.8s`).
4. **Broadcast Linear Master (`audio-post verify` Gated):**
   Continuous stereo-decorrelated warm studio room tone (`-54 dBFS` across the entire `102.0s` timeline — zero digital black silence), gentle shared room glue, constant-gain linear mastering to `-16.0 LUFS` (`<= -1.75 dBTP`, zero AGC pumping), verified by `audio-post verify`.
