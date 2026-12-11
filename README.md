# In Good Hands

[![A man with a blue pencil, a cardboard carton and a rather large question mark. Play In Good Hands.](docs/assets/in-good-hands.jpg)](https://nobody-home.derekbreden.com/)

**[Watch the film](https://nobody-home.derekbreden.com/)** · [Step through three scenes with sound](https://nobody-home.derekbreden.com/#flipbook) · [Download the MP4](https://nobody-home.derekbreden.com/assets/in-good-hands.mp4)

A man trips over a box. They both apologize.

A 72-second wordless cartoon from an idea by Derek Bredensteiner. Made with Codex, drawings animated in JavaScript and a mix of synthesized foley and edited ElevenLabs recordings. The player offers English sound captions. The illustrated notes below the player include an optional full description of the story.

## Inside the production

| Department | On the table |
| --- | --- |
| [Writers’ room](writers-room/) | Sixteen pictures, a very obliging carton and the ending. |
| [Art director’s hot seat](art-director/) | The hat, the catch and the sheet that gets the last word. |
| [Sound stage](sound-stage/) | The sound of a body landing and the sound of a piece of paper landing. |
| [Animation](animation/) | Character drawings, timed poses, camera moves, props and the frame renderer. |
| [Screening room](docs/) | The published site, served from the main branch at [nobody-home.derekbreden.com](https://nobody-home.derekbreden.com/). |

## Make a print

Use Node 22, Python 3.11 or later in a virtual environment, and FFmpeg with libx264 and AAC. From the repository root run

```sh
npm ci
python3 -m pip install -r requirements.txt
npm run film
```

After the dependencies are installed, the production runs offline. It draws 1,728 frames at 24 fps, assembles the stereo soundtrack from the [studio reel](sound-stage/players.flac) and prints the [1080p movie](docs/assets/in-good-hands.mp4), poster, illustrated boards and three flipbooks with their sound excerpts.

Use `npm run frame -- 6.125 22.75 39.5` to print individual frames by time in seconds. Look in `animation/out/three/` for PNGs named by frame number. `npm run press` prints the still artwork and flipbook strips. `npm run audit` checks the six support feet in the approach, the toe contact and the reach of the articulated poses.

For local playback, run `python3 -m http.server 8000 --directory docs` and open [the screening page](http://localhost:8000/).

The earlier short [The Other Half](https://nobody-home.derekbreden.com/assets/the-other-half.mp4) and [its complete production](https://github.com/derekbreden/nobody-home/tree/2239735e05ed990a35584928dfa8bbc6db23957a) are available separately.

The [license](LICENSE) covers the code under MIT and the story, artwork and film under CC BY 4.0.
