"""Print a complete copy from the drawings, cue sheet and studio stem."""
from pathlib import Path
import json
import os
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
SOUND = ROOT / "sound-stage/out/three"
PICTURE = ROOT / "animation/out/three"


def run(*args):
    subprocess.run(args, cwd=ROOT, check=True)


def excerpts():
    raw = subprocess.check_output([
        "node", "--input-type=module", "-e",
        "import {flipbook,fps} from './animation/score.js'; console.log(JSON.stringify({flipbook,fps}))",
    ], cwd=ROOT)
    cues = json.loads(raw)
    samples = 48000 // cues["fps"]
    for shot, frame in cues["flipbook"].items():
        run(
            "ffmpeg", "-v", "error", "-y", "-i", SOUND / "master.wav",
            "-af", f"atrim=start_sample={frame*samples}:end_sample={(frame+49)*samples},asetpts=PTS-STARTPTS",
            "-c:a", "pcm_s16le", ROOT / "docs/assets" / f"{shot}.wav",
        )


def build():
    run(sys.executable, "sound-stage/mix.py")
    os.environ["WIDTH"] = "1920"
    run("node", "animation/render.js", "film")
    run(
        "ffmpeg", "-v", "error", "-y", "-i", PICTURE / "picture.mp4",
        "-i", SOUND / "master.wav", "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart", "-metadata", "title=In Good Hands",
        "-metadata", "artist=Derek Bredensteiner", PICTURE / "print.mp4",
    )
    for mode in ["press", "flipbook", "boards"]:
        run("node", "animation/render.js", mode)
    excerpts()
    (PICTURE / "print.mp4").replace(ROOT / "docs/assets/in-good-hands.mp4")


if __name__ == "__main__":
    build()
