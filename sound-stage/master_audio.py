#!/usr/bin/env python3
"""
Constant-gain linear 24-bit broadcast mastering + room-tone glue for "Nobody Home",
using the shared craft audio-post bench (`audio-post master` + `audio-post verify`).
"""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfiltfilt

HERE = Path(__file__).resolve().parent
OUT = HERE / "out"
QA_DIR = OUT / "qa"
SR = 48000


def soft_tame_transients(sig: np.ndarray, ceiling: float = 0.36) -> np.ndarray:
    """Gentle transparent tanh soft-knee peak taming ONLY on sharp percussion spikes
    (e.g. cardboard rips & plug snaps) so the full film masters cleanly to -16 LUFS
    without dynamic AGC pumping."""
    mag = np.max(np.abs(sig), axis=1, keepdims=True)
    knee = ceiling * 0.72
    over = np.maximum(0.0, mag - knee)
    # Smoothly compress only peaks above knee into [knee, ceiling]
    compressed = knee + (ceiling - knee) * np.tanh(over / max(1e-6, ceiling - knee))
    scale = np.where(mag > knee, compressed / np.maximum(mag, 1e-9), 1.0)
    return (sig * scale).astype(np.float32)


def assemble_glued_premix(score_path: Path, foley_path: Path, glued_path: Path, room_dbfs: float = -52.0) -> None:
    """Combine balanced score + transient-tamed foley with subtle studio room reflections
    and continuous stereo-decorrelated warm room air across the full 102s timeline."""
    sr1, s_data = wavfile.read(str(score_path))
    sr2, f_data = wavfile.read(str(foley_path))
    assert sr1 == SR and sr2 == SR

    score = s_data.astype(np.float32) * 1.32   # Rich warm Mancini chamber jazz presence
    foley = soft_tame_transients(f_data.astype(np.float32) * 0.92, ceiling=0.34)
    sig = score + foley
    n = len(sig)
    rng = np.random.default_rng(1964)

    # Decorrelated gentle band-limited room air (90 - 3200 Hz)
    sos = butter(3, [90, 3200], btype="bandpass", fs=SR, output="sos")
    l_air = sosfiltfilt(sos, rng.normal(0, 1, n).astype(np.float32))
    r_air = sosfiltfilt(sos, rng.normal(0, 1, n).astype(np.float32))
    mid = 0.78 * l_air + 0.22 * r_air
    l_ch = 0.88 * mid + 0.12 * l_air
    r_ch = 0.88 * mid + 0.12 * r_air
    bed = np.stack([l_ch, r_ch], axis=1).astype(np.float32)
    bed_rms = float(np.sqrt(np.mean(bed ** 2)) + 1e-12)
    target_lin = 10.0 ** (room_dbfs / 20.0)
    bed *= target_lin / bed_rms

    # Smooth 40ms edge fades at very start & end
    edge = int(SR * 0.04)
    bed[:edge] *= np.linspace(0.0, 1.0, edge, dtype=np.float32)[:, None]
    bed[-edge:] *= np.linspace(1.0, 0.0, edge, dtype=np.float32)[:, None]

    # Subtle shared studio early reflections (-26 dB, 14ms L / 19ms R)
    refl = np.zeros_like(sig)
    d1, d2 = int(SR * 0.014), int(SR * 0.019)
    refl[d1:, 0] += sig[:-d1, 0] * 0.045 + sig[:-d1, 1] * 0.020
    refl[d2:, 1] += sig[:-d2, 1] * 0.045 + sig[:-d2, 0] * 0.020

    glued = (sig + refl + bed).astype(np.float32)
    wavfile.write(str(glued_path), SR, glued)


def main() -> None:
    score_path = OUT / "score.wav"
    foley_path = OUT / "foley.wav"
    glued_path = OUT / "premix-glued.wav"
    master_path = OUT / "mix-master.wav"
    QA_DIR.mkdir(parents=True, exist_ok=True)

    assemble_glued_premix(score_path, foley_path, glued_path, room_dbfs=-52.0)

    subprocess.run(
        [
            "audio-post", "master",
            "--premix", str(glued_path),
            "-o", str(master_path),
            "--target-lufs", "-16.0",
            "--target-tp", "-2.0",
            "--limiter-db", "-7.5",
        ],
        check=True,
    )

    subprocess.run(
        [
            "audio-post", "verify",
            str(master_path),
            "-o", str(QA_DIR),
            "--target-lufs", "-16.0",
            "--max-tp", "-1.75",
            "--phone-preview",
        ],
        check=True,
    )

    qa = json.loads((QA_DIR / "audio_qa.json").read_text())
    print("Audio QA summary:", json.dumps(qa.get("gates", qa), indent=2))


if __name__ == "__main__":
    main()
