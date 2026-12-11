#!/usr/bin/env python3
"""
One-command studio orchestrator for "Nobody Home" (1920x1080 @ 24 fps, 102.0s).

Stages:
  1. audio   -> Generate/reuse ElevenLabs foley & Mancini chamber-jazz score + frame-locked premix
  2. master  -> Add studio room tone, constant-gain -16 LUFS linear master & audio-post QA
  3. stills  -> Render model sheet, grawlix chart, 21 keyframe stills, poster, OG card & storyboard
  4. render  -> Render all 9 scenes (2,448 frames) in parallel Chrome -> bt709 H.264 + AAC mux
  5. qa      -> Run visual-proof sequence pop/stutter gate + audio-post verify on final muxed MP4

Usage:
  video-python animation/build_film.py               # Reuses cached ElevenLabs assets
  lockbox run -e elevenlabs -- video-python animation/build_film.py --regen-audio
"""
from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parent


def run(cmd: list[str], cwd: Path = REPO) -> None:
    print("+", " ".join(cmd), flush=True)
    subprocess.run(cmd, cwd=str(cwd), check=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--regen-audio", action="store_true", help="Call ElevenLabs API to regenerate SFX/music")
    ap.add_argument("--fresh", action="store_true", help="Ignore cached video scene segments")
    ap.add_argument("--workers", type=int, default=2, help="Parallel Chrome render workers")
    ap.add_argument("--skip-render", action="store_true", help="Only run audio/master/stills")
    args = ap.parse_args()

    audio_cmd = ["video-python", "sound-stage/generate_audio.py"]
    if not args.regen_audio:
        audio_cmd.append("--skip-api")
    else:
        audio_cmd.append("--force-api")
    run(audio_cmd)
    run(["video-python", "sound-stage/master_audio.py"])
    run(["node", "animation/render.mjs", "--stills"])

    if not args.skip_render:
        render_cmd = ["node", "animation/render.mjs", "--render", "--workers", str(args.workers)]
        if args.fresh:
            render_cmd.append("--fresh")
        run(render_cmd)

        final_mp4 = REPO / "docs" / "assets" / "nobody-home.mp4"
        run(["visual-proof", "sequence", str(final_mp4), "-o", "animation/out/vp-sequence"])
        run([
            "audio-post", "verify", str(final_mp4),
            "-o", "sound-stage/out/qa-mp4",
            "--target-lufs", "-16.0",
            "--max-tp", "-1.75",
        ])

    # Keep docs/assets studio plates in sync
    for name in ["model-sheet.png", "grawlix-chart.png", "storyboard.png", "hot-seat-diff-mountain.png", "hot-seat-diff-unplug.png"]:
        src = REPO / "art-director" / "assets" / name
        if src.exists():
            shutil.copy2(src, REPO / "docs" / "assets" / name)

    print("\nBuild complete -> docs/assets/nobody-home.mp4")


if __name__ == "__main__":
    main()
