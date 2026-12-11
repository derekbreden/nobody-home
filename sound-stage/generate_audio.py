#!/usr/bin/env python3
"""
Generate all organic ElevenLabs foley/music assets (cached under sound-stage/out/)
and synthesize the frame-exact Mickey-Mousing stems + composite premix for "Nobody Home".

Usage:
  lockbox run -e elevenlabs -- video-python sound-stage/generate_audio.py
  video-python sound-stage/generate_audio.py --skip-api   # Re-synthesize premix from cached assets
"""
from __future__ import annotations

import argparse
import json
import math
import os
import subprocess
import urllib.error
import urllib.request
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, filtfilt, sosfiltfilt

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
OUT = HERE / "out"
SFX_DIR = OUT / "sfx"
MUSIC_DIR = OUT / "music"
TIMING_PATH = REPO / "animation" / "timing.json"
CUE_PATH = HERE / "cue-sheet.json"

SR = 48000


def _decode_mp3_to_f32_stereo(mp3_path: Path, wav_path: Path) -> None:
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error", "-i", str(mp3_path),
            "-af", f"aresample={SR}:resampler=soxr:precision=28",
            "-ac", "2", "-c:a", "pcm_f32le", str(wav_path),
        ],
        check=True,
    )


def fetch_elevenlabs_assets(cues: dict, force: bool = False) -> None:
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    MUSIC_DIR.mkdir(parents=True, exist_ok=True)
    key = os.environ.get("ELEVENLABS_API_KEY")

    for item in cues["elevenlabsSfx"]:
        mp3_p = SFX_DIR / f"{item['id']}.mp3"
        wav_p = SFX_DIR / f"{item['id']}.wav"
        if wav_p.exists() and not force:
            continue
        if not key:
            raise RuntimeError(
                f"Missing cached {wav_p.name} and ELEVENLABS_API_KEY not set. "
                "Run with: lockbox run -e elevenlabs -- video-python sound-stage/generate_audio.py"
            )
        payload = {
            "text": item["prompt"],
            "duration_seconds": item["duration"],
            "prompt_influence": item["influence"],
        }
        req = urllib.request.Request(
            "https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_192",
            data=json.dumps(payload).encode(),
            headers={"xi-api-key": key, "Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=90) as r:
            mp3_p.write_bytes(r.read())
        _decode_mp3_to_f32_stereo(mp3_p, wav_p)
        print(f"  [sfx]   {item['id']} -> {wav_p.name}")

    for item in cues["elevenlabsMusic"]:
        mp3_p = MUSIC_DIR / f"{item['id']}.mp3"
        wav_p = MUSIC_DIR / f"{item['id']}.wav"
        if wav_p.exists() and not force:
            continue
        if not key:
            raise RuntimeError(
                f"Missing cached {wav_p.name} and ELEVENLABS_API_KEY not set. "
                "Run with: lockbox run -e elevenlabs -- video-python sound-stage/generate_audio.py"
            )
        payload = {
            "prompt": item["prompt"],
            "music_length_ms": item["durationMs"],
            "force_instrumental": True,
        }
        req = urllib.request.Request(
            "https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192",
            data=json.dumps(payload).encode(),
            headers={"xi-api-key": key, "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                mp3_p.write_bytes(r.read())
        except urllib.error.HTTPError as e:
            body = e.read().decode(errors="replace")
            raise RuntimeError(f"ElevenLabs Music failed for {item['id']} ({e.code}): {body}") from e
        _decode_mp3_to_f32_stereo(mp3_p, wav_p)
        print(f"  [music] {item['id']} -> {wav_p.name}")


def load_wav(path: Path) -> np.ndarray:
    sr, data = wavfile.read(str(path))
    if sr != SR:
        raise ValueError(f"Expected {SR} Hz in {path}, got {sr}")
    arr = data.astype(np.float32)
    if arr.ndim == 1:
        arr = np.stack([arr, arr], axis=1)
    peak = np.max(np.abs(arr))
    if peak > 1.5:  # integer PCM fallback
        arr /= 32768.0
    return arr


def normalize_rms(sig: np.ndarray, target_rms: float = 0.16) -> np.ndarray:
    rms = float(np.sqrt(np.mean(sig ** 2)) + 1e-9)
    return sig * (target_rms / rms)


def trim_leading_silence(sig: np.ndarray, thresh: float = 0.008, pad_ms: float = 12.0) -> np.ndarray:
    env = np.max(np.abs(sig), axis=1)
    idx = np.where(env > thresh)[0]
    if len(idx) == 0:
        return sig
    start = max(0, int(idx[0]) - int(SR * pad_ms / 1000.0))
    return sig[start:]


def pan_stereo(mono: np.ndarray, pan: float = 0.0) -> np.ndarray:
    """Constant-power stereo pan: -1 left, 0 center, +1 right."""
    p = max(-1.0, min(1.0, pan))
    ang = (p + 1.0) * math.pi * 0.25
    return np.stack([mono * math.cos(ang), mono * math.sin(ang)], axis=1).astype(np.float32)


def add_clip(buf: np.ndarray, clip: np.ndarray, start_sec: float, gain: float = 1.0,
             fade_in_ms: float = 6.0, fade_out_ms: float = 18.0, pan: float = 0.0) -> None:
    if clip.ndim == 1:
        st = pan_stereo(clip, pan)
    else:
        st = clip.astype(np.float32).copy()
        if abs(pan) > 1e-4:
            ang = (max(-1.0, min(1.0, pan)) + 1.0) * math.pi * 0.25
            st[:, 0] *= math.cos(ang) * math.sqrt(2.0)
            st[:, 1] *= math.sin(ang) * math.sqrt(2.0)
    n = len(st)
    if n == 0:
        return
    fi = min(n // 2, int(SR * fade_in_ms / 1000.0))
    fo = min(n // 2, int(SR * fade_out_ms / 1000.0))
    if fi > 1:
        st[:fi] *= np.linspace(0.0, 1.0, fi, dtype=np.float32)[:, None]
    if fo > 1:
        st[-fo:] *= np.linspace(1.0, 0.0, fo, dtype=np.float32)[:, None]

    i0 = int(round(start_sec * SR))
    if i0 >= len(buf):
        return
    if i0 < 0:
        st = st[-i0:]
        i0 = 0
    i1 = min(len(buf), i0 + len(st))
    buf[i0:i1] += st[: i1 - i0] * gain


# --- Warm Acoustic Physical-Modeling Cartoon Synth Primitives ---

def synth_marimba_note(freq: float, dur: float = 0.16) -> np.ndarray:
    t = np.arange(int(SR * dur), dtype=np.float32) / SR
    env = np.exp(-t * 24.0) * (1.0 - np.exp(-t * 480.0))
    # Fundamental + woody 4th overtone (classic marimba bar harmonic!)
    wave = np.sin(2 * math.pi * freq * t) + 0.26 * np.sin(2 * math.pi * freq * 3.98 * t) * np.exp(-t * 48.0)
    return (wave * env * 0.45).astype(np.float32)


def synth_thinking_dots(buf: np.ndarray, start_sec: float, gain: float = 0.28,
                        pan: float = -0.15, pitch_mult: float = 1.0, repeats: int = 1) -> None:
    """Iconic crisp 3-dot marimba bloop-bloop-bloop for `• • •` pills!"""
    freqs = [523.25, 622.25, 783.99]  # C5 - Eb5 - G5 cheeky minor triad!
    for r in range(repeats):
        for i, f in enumerate(freqs):
            note = synth_marimba_note(f * pitch_mult, dur=0.14)
            add_clip(buf, note, start_sec + r * 0.65 + i * 0.16, gain=gain, fade_in_ms=2.0, fade_out_ms=12.0, pan=pan)


def synth_cardboard_chatter(buf: np.ndarray, start_sec: float, end_sec: float,
                            num_tokens: int, gain: float = 0.24, pan: float = -0.18,
                            cheerful: bool = True, seed: int = 1) -> None:
    """Polite hollow cardboard-speaker formant token chatter synced strictly to box streaming!"""
    rng = np.random.default_rng(seed)
    span = max(0.15, end_sec - start_sec)
    step = span / max(1, num_tokens)
    scale = [392.0, 440.0, 466.16, 523.25, 587.33, 622.25, 698.46] if cheerful else [311.13, 349.23, 392.0, 415.30]
    sos = butter(4, [420, 2100], btype="bandpass", fs=SR, output="sos")

    total_n = int(SR * (span + 0.15))
    raw = np.zeros(total_n, dtype=np.float32)
    for k in range(num_tokens):
        dur = min(0.085, step * 0.78)
        if dur < 0.025:
            dur = 0.032
        n = int(SR * dur)
        t = np.arange(n, dtype=np.float32) / SR
        f0 = float(scale[int(rng.integers(0, len(scale)))]) * (1.0 + float(rng.uniform(-0.04, 0.04)))
        f_slide = f0 * (1.0 + 0.14 * np.sin(math.pi * t / dur))
        phase = 2 * math.pi * np.cumsum(f_slide) / SR
        # Warm reedy speaker tone + tiny consonant click
        pip = (0.65 * np.sin(phase) + 0.28 * np.sin(2 * phase) + 0.12 * np.sin(3 * phase))
        pip += rng.normal(0, 0.05, n).astype(np.float32) * np.exp(-t * 90.0)
        env = np.sin(math.pi * t / dur) ** 0.75
        i0 = int(k * step * SR)
        if i0 + n < total_n:
            raw[i0 : i0 + n] += (pip * env).astype(np.float32)

    filtered = sosfiltfilt(sos, raw).astype(np.float32)
    filtered = normalize_rms(filtered, target_rms=0.14)
    add_clip(buf, filtered, start_sec, gain=gain, fade_in_ms=4.0, fade_out_ms=16.0, pan=pan)


def synth_whistle_tune(buf: np.ndarray, start_sec: float, duration: float,
                       gain: float = 0.18, pan: float = 0.0) -> None:
    """Jaunty breathy human whistled stroll tune (syncs with Arthur's drifting `♪` notes!)."""
    # Playful C-minor / Eb-major 2-bar motif (notes: freq, offset, dur)
    motif = [
        (1046.5, 0.00, 0.24),  # C6
        (1244.5, 0.30, 0.22),  # Eb6
        (1396.9, 0.56, 0.20),  # F6
        (1568.0, 0.82, 0.42),  # G6
        (1396.9, 1.38, 0.22),  # F6
        (1244.5, 1.66, 0.26),  # Eb6
        (1046.5, 2.02, 0.48),  # C6
        (932.33, 2.66, 0.24),  # Bb5
        (1046.5, 2.98, 0.44),  # C6
    ]
    rng = np.random.default_rng(42)
    loop_len = 3.8
    cur = 0.0
    while cur < duration:
        for freq, off, ndur in motif:
            t_start = start_sec + cur + off
            if t_start + ndur > start_sec + duration:
                break
            n = int(SR * ndur)
            t = np.arange(n, dtype=np.float32) / SR
            vib = 1.0 + 0.012 * np.sin(2 * math.pi * 5.8 * t) * np.minimum(1.0, t / 0.12)
            scoop = 1.0 - 0.045 * np.exp(-t * 28.0)
            phase = 2 * math.pi * np.cumsum(freq * vib * scoop) / SR
            tone = np.sin(phase) + 0.08 * np.sin(2 * phase)
            # Subtle airy breath noise
            breath = rng.normal(0, 0.04, n).astype(np.float32)
            env = np.minimum(1.0, t / 0.035) * np.minimum(1.0, (ndur - t) / 0.055)
            add_clip(buf, (tone + breath) * env * 0.42, t_start, gain=gain, fade_in_ms=5.0, fade_out_ms=12.0, pan=pan)
        cur += loop_len


def synth_woodwind_note(freq: float, dur: float, reed: str = "clarinet", vibrato: float = 4.8) -> np.ndarray:
    """Warm acoustic clarinet (odd harmonics) or bassoon (rich woody lower harmonics)."""
    n = int(SR * dur)
    t = np.arange(n, dtype=np.float32) / SR
    vib = 1.0 + 0.008 * np.sin(2 * math.pi * vibrato * t) * np.minimum(1.0, t / 0.14)
    phase = 2 * math.pi * np.cumsum(freq * vib) / SR
    if reed == "clarinet":
        wave = np.sin(phase) + 0.45 * np.sin(3 * phase) + 0.18 * np.sin(5 * phase) + 0.06 * np.sin(7 * phase)
    else:  # bassoon
        wave = 0.85 * np.sin(phase) + 0.68 * np.sin(2 * phase) + 0.48 * np.sin(3 * phase) + 0.25 * np.sin(4 * phase) + 0.12 * np.sin(5 * phase)
    env = (1.0 - np.exp(-t * 36.0)) * np.minimum(1.0, np.maximum(0.0, (dur - t) / 0.09)) * np.exp(-t * 0.65)
    b_lp, a_lp = butter(2, 2600 if reed == "clarinet" else 1400, btype="low", fs=SR)
    out = filtfilt(b_lp, a_lp, wave * env).astype(np.float32)
    return out * 0.38


def synth_celesta_ding(freq: float = 1568.0, dur: float = 0.85) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n, dtype=np.float32) / SR
    env = np.exp(-t * 5.2) * (1.0 - np.exp(-t * 600.0))
    wave = np.sin(2 * math.pi * freq * t) + 0.35 * np.sin(2 * math.pi * freq * 2.0 * t) * np.exp(-t * 8.0) + 0.15 * np.sin(2 * math.pi * freq * 3.0 * t) * np.exp(-t * 14.0)
    return (wave * env * 0.38).astype(np.float32)


def synth_boink(dur: float = 0.24, f0: float = 190.0, f1: float = 420.0) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n, dtype=np.float32) / SR
    freq = f0 + (f1 - f0) * (1.0 - np.exp(-t * 18.0)) + 45.0 * np.sin(2 * math.pi * 22 * t) * np.exp(-t * 10.0)
    phase = 2 * math.pi * np.cumsum(freq) / SR
    env = np.exp(-t * 12.0) * (1.0 - np.exp(-t * 350.0))
    return (np.sin(phase) * env * 0.55).astype(np.float32)


def synth_power_down(dur: float = 1.45) -> np.ndarray:
    """Classic comic electrical power-down whine (wheee-ooh-pffft!) when Arthur yanks the red plug!"""
    n = int(SR * dur)
    t = np.arange(n, dtype=np.float32) / SR
    freq = 920.0 * np.exp(-t * 2.35) + 52.0
    phase = 2 * math.pi * np.cumsum(freq) / SR
    wave = 0.7 * np.sin(phase) + 0.25 * np.sin(2 * phase) + 0.1 * np.sin(3 * phase)
    env = np.exp(-t * 1.9) * (1.0 - np.exp(-t * 160.0)) * np.minimum(1.0, (dur - t) / 0.18)
    return (wave * env * 0.42).astype(np.float32)


def synth_bubble_pop(dur: float = 0.085) -> np.ndarray:
    n = int(SR * dur)
    t = np.arange(n, dtype=np.float32) / SR
    freq = 320.0 + 780.0 * (t / dur) ** 1.4
    phase = 2 * math.pi * np.cumsum(freq) / SR
    env = np.sin(math.pi * t / dur) ** 1.2 * np.exp(-t * 18.0)
    return (np.sin(phase) * env * 0.52).astype(np.float32)


def synth_footstep(seed: int, soft: bool = False) -> np.ndarray:
    rng = np.random.default_rng(seed)
    dur = 0.075
    n = int(SR * dur)
    t = np.arange(n, dtype=np.float32) / SR
    thump = np.sin(2 * math.pi * (125.0 - 45.0 * t / dur) * t) * np.exp(-t * 58.0)
    scuff = rng.normal(0, 0.18, n).astype(np.float32) * np.exp(-t * 45.0)
    b_lp, a_lp = butter(2, 950 if soft else 1400, btype="low", fs=SR)
    out = filtfilt(b_lp, a_lp, thump * 0.7 + scuff).astype(np.float32)
    return out * (0.35 if soft else 0.55)


def apply_score_bed(score_buf: np.ndarray, wav_path: Path, start_sec: float, end_sec: float,
                    gain: float = 0.34, fade_in: float = 0.25, fade_out: float = 0.55,
                    offset_sec: float = 0.0) -> None:
    clip = load_wav(wav_path)
    clip = normalize_rms(clip, target_rms=0.14)
    # Gentle warm studio band-shaping so score supports foley without masking phone-band presence
    sos = butter(2, [45, 7800], btype="bandpass", fs=SR, output="sos")
    clip = np.stack([sosfiltfilt(sos, clip[:, 0]), sosfiltfilt(sos, clip[:, 1])], axis=1).astype(np.float32)

    seg_len = int(round((end_sec - start_sec) * SR))
    i_off = int(round(offset_sec * SR))
    seg = clip[i_off : i_off + seg_len].copy()
    if len(seg) < seg_len:
        seg = np.pad(seg, ((0, seg_len - len(seg)), (0, 0)))

    add_clip(score_buf, seg, start_sec, gain=gain, fade_in_ms=fade_in * 1000, fade_out_ms=fade_out * 1000)


def build_premix(timing: dict, cues: dict) -> None:
    b = timing["beats"]
    total_n = int(round(timing["duration"] * SR))

    score_buf = np.zeros((total_n, 2), dtype=np.float32)
    foley_buf = np.zeros((total_n, 2), dtype=np.float32)

    # --- 1. ACOUSTIC CHAMBER-JAZZ SCORE (with sacred comedic/emotional silences!) ---
    # S00 Title + S01a Stroll (0.0 -> 7.35s, hard stop on trip impact!)
    apply_score_bed(score_buf, MUSIC_DIR / "score_stroll.wav", 0.05, b["tripImpact"] + 0.06, gain=0.40, fade_in=0.22, fade_out=0.08)

    # S01c -> S02a Sheepish walk away (13.6 -> 17.7s, CUTS DEAD ON FREEZE!)
    apply_score_bed(score_buf, MUSIC_DIR / "score_stroll.wav", 13.5, b["freezeStart"] + 0.03, gain=0.26, fade_in=0.45, fade_out=0.04, offset_sec=8.0)

    # S03a -> S05a Curious tiptoe, lightbulb wonder, runaway politeness -> hard stop on smile drop (22.8 -> 53.25s!)
    apply_score_bed(score_buf, MUSIC_DIR / "score_curious.wav", b["tiptoeStart"], b["smileDrop"] + 0.05, gain=0.32, fade_in=0.35, fade_out=0.14)

    # S07a -> S08 Returning stroll swelling playfully into the Himalayan Mountain reveal (79.4 -> 98.48s, CUTS DEAD ON IRIS PAUSE!)
    apply_score_bed(score_buf, MUSIC_DIR / "score_finale.wav", 79.4, b["irisPauseStart"] + 0.05, gain=0.38, fade_in=0.55, fade_out=0.06)

    # --- 2. LOAD CACHED ORGANIC ELEVENLABS FOLEY & CHARACTER NOISES ---
    sfx = {}
    for item in cues["elevenlabsSfx"]:
        raw = load_wav(SFX_DIR / f"{item['id']}.wav")
        raw = trim_leading_silence(raw)
        sfx[item["id"]] = normalize_rms(raw, target_rms=0.18)

    # --- 3. FRAME-LOCKED FOLEY, CHARACTER NOISES & MICKEY-MOUSING ---

    # S01a: Footsteps + cheerful whistle
    for k in range(8):
        add_clip(foley_buf, synth_footstep(10 + k), 3.6 + k * 0.48, gain=0.22, pan=-0.2 + k * 0.04)
    synth_whistle_tune(foley_buf, 3.85, 3.3, gain=0.22, pan=-0.05)

    # S01b: Trip impact + hollow cardboard bump + stumble + cap plop + grumpy splutter `#@!*&%!`
    add_clip(foley_buf, sfx["cardboard_thunk"], b["tripImpact"], gain=0.82, pan=0.0)
    add_clip(foley_buf, synth_boink(0.22, 180.0, 520.0), b["tripImpact"] + 0.02, gain=0.26, pan=0.0)
    add_clip(foley_buf, synth_footstep(99), b["tripLand"], gain=0.45, pan=0.15)
    add_clip(foley_buf, synth_boink(0.12, 340.0, 210.0), b["capPlop"], gain=0.22, pan=0.18)
    add_clip(foley_buf, sfx["grunt_angry"], b["arthurExclaimStart"], gain=0.78, pan=0.16)

    # S01c: Box reflex exclamation `!&%$#<>!` (muffled cardboard chirp behind his back) + gentle ear tickle
    synth_cardboard_chatter(foley_buf, b["boxExclaimStart"], b["boxExclaimStart"] + 0.72, 7, gain=0.34, pan=-0.26, cheerful=True, seed=11)
    add_clip(foley_buf, sfx["palm_brush"], 11.4, gain=0.26, pan=0.16)

    # S02a: Arthur's sheepish apology `...%&~;` -> Box's quiet polite echo `...~;%&.` -> 2 autopilot steps!
    add_clip(foley_buf, sfx["mumble_apology"], b["arthurApologyStart"], gain=0.68, pan=0.18)
    synth_cardboard_chatter(foley_buf, b["boxApologyStart"], b["boxApologyEnd"] - 0.15, 6, gain=0.32, pan=-0.30, cheerful=True, seed=12)
    add_clip(foley_buf, synth_footstep(21), 16.82, gain=0.26, pan=0.24)
    add_clip(foley_buf, synth_footstep(22), 17.32, gain=0.26, pan=0.28)

    # S02b: DEAD FREEZE -> Woodwind *plink!* on `?` -> puzzled "hmmm?"!
    add_clip(foley_buf, synth_marimba_note(880.0, 0.22), b["qmarkPop"], gain=0.38, pan=0.22)
    add_clip(foley_buf, synth_woodwind_note(622.25, 0.28, "clarinet"), b["qmarkPop"] + 0.04, gain=0.24, pan=0.22)
    add_clip(foley_buf, sfx["mumble_puzzled"], b["scratchStart"] + 0.15, gain=0.72, pan=0.20)

    # S03a: Cautious tiptoe steps -> crisp double cardboard knock -> VERY FIRST `• • •` marimba pulse!
    for k in range(4):
        add_clip(foley_buf, synth_footstep(30 + k, soft=True), b["tiptoeStart"] + 0.15 + k * 0.36, gain=0.20, pan=0.22 - k * 0.04)
    add_clip(foley_buf, sfx["cardboard_knock"], b["knock1"] - 0.05, gain=0.76, pan=-0.10)
    synth_thinking_dots(foley_buf, b["firstDotsStart"] + 0.06, gain=0.36, pan=-0.18, repeats=2)

    # S03b: Tidy 3-bullet cardboard token stream -> bright celesta 💡 *ding!*!
    synth_cardboard_chatter(foley_buf, b["boxBulletsStart"], b["boxBulletsEnd"], 26, gain=0.40, pan=-0.18, cheerful=True, seed=21)
    add_clip(foley_buf, synth_celesta_ding(1568.0, 0.9), b["lightbulbPop"], gain=0.42, pan=0.16)
    add_clip(foley_buf, synth_celesta_ding(2093.0, 0.7), b["lightbulbPop"] + 0.08, gain=0.26, pan=0.16)

    # S04a: Warm friendly greeting -> rapid `• • •` -> escalating token avalanche -> frame-bonk *boink!*
    add_clip(foley_buf, sfx["mumble_warm"], b["arthurGreetStart"], gain=0.74, pan=0.18)
    synth_thinking_dots(foley_buf, b["runawayDotsStart"], gain=0.32, pan=-0.18, pitch_mult=1.08, repeats=1)
    synth_cardboard_chatter(foley_buf, b["runawayWallStart"], 42.3, 42, gain=0.44, pan=-0.18, cheerful=True, seed=31)
    add_clip(foley_buf, synth_boink(0.28, 210.0, 480.0), b["wallFrameBonk"], gain=0.36, pan=-0.12)

    # S04b: Overwhelmed stammer -> interrupting `• • •` -> Bubble #2 chatter + comical cap-squish thump!
    add_clip(foley_buf, sfx["grunt_interrupt"], b["arthurInterruptStart"], gain=0.74, pan=0.18)
    synth_thinking_dots(foley_buf, b["boxInterruptDots"], gain=0.30, pan=-0.06, pitch_mult=1.18, repeats=1)
    synth_cardboard_chatter(foley_buf, b["boxInterruptBubble"], 47.55, 18, gain=0.42, pan=0.02, cheerful=True, seed=41)
    add_clip(foley_buf, synth_boink(0.20, 320.0, 145.0), b["capSquish"], gain=0.42, pan=0.14)

    # S05a: Crisp packing-tape RRRIP! -> smile drops on hollow deflated solo clarinet!
    add_clip(foley_buf, sfx["tape_rip"], b["tapeRipStart"], gain=0.86, pan=-0.05)
    add_clip(foley_buf, sfx["cardboard_thunk"][: int(SR * 0.35)], b["flapsOpen"], gain=0.45, pan=-0.08)
    add_clip(foley_buf, synth_woodwind_note(311.13, 0.72, "clarinet"), b["smileDrop"], gain=0.32, pan=0.05)
    add_clip(foley_buf, synth_woodwind_note(261.63, 0.85, "bassoon"), b["smileDrop"] + 0.32, gain=0.28, pan=0.05)

    # S05b: Front wall RIP! -> Left wall RIP! -> Right wall RIP! (desperate hope!)
    add_clip(foley_buf, sfx["cardboard_rip"], b["frontWallRip"], gain=0.88, pan=-0.08)
    add_clip(foley_buf, sfx["cardboard_rip"], b["leftWallRip"], gain=0.82, pan=-0.22)
    add_clip(foley_buf, sfx["cardboard_rip"], b["rightWallRip"], gain=0.82, pan=0.05)
    # Subtle mechanical flip-drum ticks inside exposed box!
    for tk in np.arange(55.4, b["unplugYank"], 0.32):
        add_clip(foley_buf, synth_footstep(int(tk * 10), soft=True)[: int(SR * 0.03)], float(tk), gain=0.12, pan=-0.12)

    # S05c: Wall-less cheerful apology `• • •` + chatter -> CRISP RED PLUG YANK + power-down whine + brittle chalk shatter!
    synth_thinking_dots(foley_buf, b["nakedDotsStart"], gain=0.34, pan=-0.14, pitch_mult=1.04, repeats=1)
    synth_cardboard_chatter(foley_buf, b["nakedApologyStart"], b["unplugYank"] - 0.02, 22, gain=0.42, pan=-0.14, cheerful=True, seed=51)
    add_clip(foley_buf, sfx["plug_yank"], b["unplugYank"], gain=0.92, pan=0.0)
    add_clip(foley_buf, synth_power_down(1.35), b["unplugYank"] + 0.03, gain=0.46, pan=-0.12)
    add_clip(foley_buf, sfx["chalk_crumble"], b["bubbleCrack"] + 0.05, gain=0.72, pan=-0.14)

    # S06a: Lonely descending solo bassoon -> ghost thought cloud gentle POP -> long deeply disappointed sigh!
    add_clip(foley_buf, synth_woodwind_note(293.66, 0.95, "bassoon"), 69.8, gain=0.28, pan=0.0)
    add_clip(foley_buf, synth_woodwind_note(261.63, 1.05, "bassoon"), 70.65, gain=0.28, pan=0.0)
    add_clip(foley_buf, synth_woodwind_note(233.08, 1.35, "bassoon"), 71.55, gain=0.26, pan=0.0)
    add_clip(foley_buf, synth_bubble_pop(0.085), b["ghostCloudPop"], gain=0.44, pan=0.18)
    add_clip(foley_buf, sfx["sigh_deep"], b["deepSigh"], gain=0.86, pan=0.12)

    # S06b: Blessed silence (75.0 - 77.4s) -> quiet wry "hmph" relief chuckle -> brisk palm-clap dust brush!
    add_clip(foley_buf, sfx["chuckle_relief"], b["reliefSmile"], gain=0.76, pan=0.12)
    add_clip(foley_buf, sfx["palm_brush"], b["palmClap"], gain=0.74, pan=0.10)

    # S07a-b: Returning stroll footsteps + cheerful whistled tune + CASCADING STADIUM WAVE across the Himalayan mountain!
    for k in range(28):
        ft = 79.8 + k * 0.50
        if ft < 96.8:
            atten = max(0.06, 0.20 * (1.0 - max(0.0, (ft - 85.0) / 14.0)))
            add_clip(foley_buf, synth_footstep(70 + k, soft=True), ft, gain=atten, pan=-0.15)
    synth_whistle_tune(foley_buf, 80.3, 16.0, gain=0.19, pan=-0.22)

    # Stadium wave of twinkling `• • •` marimba bloops + cheerful polite mountain chatter rising into stereo width!
    wave_rng = np.random.default_rng(777)
    for k in range(36):
        wt = b["stadiumWaveStart"] + (k / 36.0) ** 1.25 * 5.2
        if wt >= b["irisPauseStart"] - 0.15:
            break
        pan_w = float(wave_rng.uniform(-0.15, 0.85))
        pm = float(wave_rng.uniform(0.88, 1.38))
        g_w = 0.16 + 0.14 * (k / 36.0)
        synth_thinking_dots(foley_buf, wt, gain=g_w, pan=pan_w, pitch_mult=pm, repeats=1)
        if k % 5 == 2 and wt < 96.4:
            synth_cardboard_chatter(foley_buf, wt + 0.35, min(97.3, wt + 1.15), 8, gain=0.14, pan=pan_w, cheerful=True, seed=100 + k)

    # S08: Iris Pause (`98.45s`) — total silence EXCEPT ONE cheeky lone `• • •` bloop-bloop-bloop -> classic dry *ba-dum!* end button!
    synth_thinking_dots(foley_buf, b["irisPauseStart"] + 0.14, gain=0.44, pan=0.05, pitch_mult=1.0, repeats=1)
    add_clip(foley_buf, synth_woodwind_note(392.0, 0.16, "clarinet"), b["finCardStart"] + 0.06, gain=0.38, pan=-0.05)
    add_clip(foley_buf, synth_woodwind_note(261.63, 0.55, "bassoon"), b["finCardStart"] + 0.24, gain=0.44, pan=0.05)
    add_clip(foley_buf, synth_woodwind_note(523.25, 0.52, "clarinet"), b["finCardStart"] + 0.24, gain=0.32, pan=-0.05)

    # Write clean dry stems + stereo premix for broadcast linear mastering!
    OUT.mkdir(parents=True, exist_ok=True)
    wavfile.write(str(OUT / "score.wav"), SR, score_buf.astype(np.float32))
    wavfile.write(str(OUT / "foley.wav"), SR, foley_buf.astype(np.float32))
    premix = (score_buf + foley_buf).astype(np.float32)
    wavfile.write(str(OUT / "premix.wav"), SR, premix)
    print(f"Wrote premix ({timing['duration']:.1f}s @ {SR} Hz) -> sound-stage/out/premix.wav")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--skip-api", action="store_true", help="Reuse cached ElevenLabs SFX/music without calling API")
    ap.add_argument("--force-api", action="store_true", help="Re-generate ElevenLabs SFX/music even if cached")
    args = ap.parse_args()

    timing = json.loads(TIMING_PATH.read_text())
    cues = json.loads(CUE_PATH.read_text())

    if not args.skip_api:
        fetch_elevenlabs_assets(cues, force=args.force_api)
    build_premix(timing, cues)


if __name__ == "__main__":
    main()
