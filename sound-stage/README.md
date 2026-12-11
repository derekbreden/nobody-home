# A duet for one

[![Pip conducting an exchange with the box.](../docs/assets/whistle.jpg)](https://derekbreden.github.io/nobody-home/)

**Pip** sings C, E♭, G. Each note has a little air in it and slides up to pitch. **The box** fills in F, E♭. It hits the pitch straight away, with a woody tick at the front of the sound.

The [cue sheet](../animation/score.js) supplies the whistle onsets, pitches, lengths and performers to both the drawing program and the sound edit. It also supplies every crunch. The first is hospitality. The next comes a little too soon.

| Cue | What to listen for |
| --- | --- |
| 6.50 s | The band stops at the toe of the shoe. The hollow hit and the rising pitch of the flying beret go in opposite directions. |
| 16.65–24.74 s | A slow call, an answer, a test, then a quicker variation. The second voice comes from the other side of the stereo image. |
| 32.72 s | A short fracture, small irregular crumbs, a low wooden knock under the break. |
| 34.93–35.94 s | Two knocks from outside, then two higher knocks from inside. |
| 38.44–50.75 s | The gaps between crunches close. The cardboard voice joins in as the biscuit disappears behind Pip’s back. |
| 54.86 s | A few soft high notes on the seam. Make room for the sigh. |
| 63.25 s | Cut off the babble at the switch. Leave the soft outdoor air. |
| 66.68–75.22 s | Three notes, a long wait, two notes at a distance. |

## Reprinting the soundtrack

[The players stem](players.flac) is a stereo edit of the studio’s ElevenLabs jazz, nonverbal performances and recorded effects. The source takes stay off the site. The stem contains the placed performances and is sufficient to rebuild the mix. The optional `--conform` switch in [the sound edit](mix.py) is for a studio checkout with the original takes.

The mix program synthesizes the two whistles, plucked accompaniment, short pitched gestures, footsteps, knocks, biscuit fractures and box chatter. A fixed seed keeps the crumbs in sync across renders. The master uses a peak limiter before a constant gain trim. The release is stereo AAC at 48 kHz.

To check a new print, run `audio-post verify docs/assets/the-other-half.mp4 -o sound-stage/out/two/qa --phone-preview` with the [audio-post bench](../.agents/skills/audio-post/SKILL.md). The [sound captions](../docs/assets/sounds.vtt) follow the same cut.
