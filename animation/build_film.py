"""Print a complete copy from the drawings, cue sheet and studio stem."""
from pathlib import Path
import os
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
SOUND = ROOT / "sound-stage/out/two"
PICTURE = ROOT / "animation/out/two"


def run(*args):
    subprocess.run(args, cwd=ROOT, check=True)


def build():
    run(sys.executable, "sound-stage/mix.py")
    # The fixed ceiling and trim reproduce the approved audio-post master.
    run(
        "ffmpeg", "-v", "error", "-y", "-i", SOUND / "premix.wav",
        "-af", "alimiter=limit=-9.5dB:attack=3:release=45:level=false:asc=false,volume=5.61dB",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le", SOUND / "master.wav",
    )
    os.environ["WIDTH"] = "1920"
    run("node", "animation/render.js", "film")
    run(
        "ffmpeg", "-v", "error", "-y", "-i", PICTURE / "picture.mp4",
        "-i", SOUND / "master.wav", "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
        "-movflags", "+faststart", "-metadata", "title=The Other Half",
        "-metadata", "artist=Derek Bredensteiner", PICTURE / "print.mp4",
    )
    for mode in ["press", "flipbook", "boards"]:
        run("node", "animation/render.js", mode)
    (PICTURE / "print.mp4").replace(ROOT / "docs/assets/the-other-half.mp4")


if __name__ == "__main__":
    build()
