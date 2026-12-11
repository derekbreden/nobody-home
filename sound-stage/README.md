# What lands in his hands?

In [*In Good Hands*](https://derekbreden.github.io/nobody-home/), listen for the difference between two landings. At **6.38 seconds**, a pair of shoes hits the street in quick succession, with a low thud underneath. At **39.42 seconds**, all that arrives is the dry flutter of paper. The band has packed up for the catch.

| Time | What to listen for |
| --- | --- |
| 2.50–6.83 s | A sole scuffs, a heel clicks, a toe follows. The jazz stops on impact. The carton, the man and his hat land separately. |
| 7.46–12.75 s | A splutter on the left gets a reedy answer on the right. Both voices soften for the apology. A shoe squeaks to a stop under the reply. |
| 15.50 s | The first sheet comes up. A latch catches, the rollers turn, the paper flexes and the latch snaps shut. |
| 18.38–22.83 s | The lead stays down for three sides of the carton. Listen for two tiny taps for the eyes and the last dot under the question mark. |
| 27.75–30.17 s | Two long strokes for the rails. Five short ones climb the ladder. |
| 33.54–39.42 s | Three pencil bounces, a coaxing murmur, a launch and a very light catch. |
| 45.17–51.17 s | Three shakes of the paper. The cardboard creaks under strain, tears and comes down in pieces. |
| 51.50–59.17 s | Ten more passes through the rollers. The switch takes the band out with the motor. |
| 60.25–62.67 s | The last sheet taps his nose. His sigh lifts it off. Listen to it flutter away to the right. |
| 68.75 s | One last whirr and snap, far away. |

## Print the sound

From the repository root, run `python3 sound-stage/mix.py` with the film’s Python dependencies, FFmpeg and Node installed. The result is a 72-second, 24-bit stereo master at `sound-stage/out/three/master.wav`. Each frame of the [exposure sheet](../animation/score.js) occupies exactly 2,000 samples per channel at 48 kHz.

The [studio reel](players.flac) contains edited excerpts of the project’s ElevenLabs recordings. The first 14 seconds hold seven wordless performances. The next 14 hold the cardboard, tape, brush, switch and brittle crackles. Eight jazz passages follow. The [foley desk](foley.py) builds the rest, including the graphite strokes, the machine’s voice and its rollers. The [mix](mix.py) places these sounds against the drawings. There are no online calls.

The master uses a peak limiter and a fixed gain trim. To check the final print with the optional [audio-post bench](../.agents/skills/audio-post/SKILL.md), run `audio-post verify path/to/film.mp4 -o sound-stage/out/three/qa --phone-preview`. The target is −16 LUFS with true peaks below −1.75 dBTP. The screening page offers [English sound captions](../docs/assets/sounds.vtt).
