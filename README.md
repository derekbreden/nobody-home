# The Other Half

[![A man in a scarlet beret offers a chocolate chip biscuit to a whistling box. Play The Other Half.](docs/assets/cover.jpg)](https://derekbreden.github.io/nobody-home/)

**[Watch the film](https://derekbreden.github.io/nobody-home/)** · [Step through the stumble](https://derekbreden.github.io/nobody-home/#flipbook) · [Download the MP4](https://derekbreden.github.io/nobody-home/assets/the-other-half.mp4)

Pip whistles three notes. A cardboard box knows the other two.

A 77-second wordless cartoon from an idea by Derek Bredensteiner. Made with Codex, a drawing program written for this film, and music and sound recordings generated with ElevenLabs. The screening page has optional sound captions and a story description.

## Inside the production

| Department | Look inside |
| --- | --- |
| [Writers’ room](writers-room/) | The sixteen-panel board and the business with the biscuit. Contains the ending. |
| [Art director’s hot seat](art-director/) | Look for the shoe, the knuckles and the edge of the slot in nine contact poses. |
| [Sound stage](sound-stage/) | Play the two sides of a five-note phrase and follow the crunches to the cut. |
| [Animation](animation/) | The drawings, timed poses, score cues, camera and renderer. |
| [Screening room](docs/) | The static site served by GitHub Pages from the main branch. |

## Make a print

The film builds offline after dependency installation. Use Node 22, a Python 3.11+ environment with NumPy and SciPy, and FFmpeg with libx264 and AAC. From the repository root, with a Python virtual environment active, run

```sh
npm ci
python3 -m pip install -r requirements.txt
npm run film
```

The build prints 1,848 frames at 24 fps, masters a 48 kHz stereo mix, and writes the [1080p movie](docs/assets/the-other-half.mp4), poster, flipbook and boards. It uses the included [studio stem](sound-stage/players.flac). No account or API key is needed.

For a single drawing, pass seconds to `npm run frame -- 6.75 26.96`. The PNGs land in `animation/out/two/` under the nearest frame number. Run `npm run press` for the site artwork and boards, or `npm run audit` to check the support foot and the reach of the street poses.

Serve the [screening page](https://derekbreden.github.io/nobody-home/) locally with `python3 -m http.server 8000 --directory docs` and visit [localhost](http://localhost:8000/).

The [license](LICENSE) covers the code under MIT and the story, artwork and film under CC BY 4.0.
