"""A small foley desk. Sound cues take frame numbers and last for a number of frames."""

from pathlib import Path
import subprocess

import numpy as np
from scipy import signal
from scipy.io import wavfile

STAGE = Path(__file__).resolve().parent
OUT = STAGE / 'out/three'
SR = 48_000
TAU = 2 * np.pi


def amp(db):
    return 10 ** (db / 20)


def band(x, lo, hi):
    sos = signal.butter(2, [lo, hi], fs=SR, btype='band', output='sos')
    return signal.sosfilt(sos, x, axis=0)


def edges(x, attack, release):
    for side, seconds in [(x, attack), (x[::-1], release)]:
        n = min(len(side), round(seconds * SR))
        side[:n] *= np.sin(np.linspace(0, np.pi / 2, n))[:, None] ** 2
    return x


def phase(frequency):
    return TAU * np.cumsum(frequency) / SR


def clock(seconds):
    return np.arange(round(seconds * SR)) / SR


def resonance(seconds, hz, modes):
    t = clock(seconds)
    return sum(a * np.sin(t * TAU * hz * r) * np.exp(-t / decay) for r, a, decay in modes)


class Desk:
    def __init__(self, frames, fps):
        self.fps = fps
        self.n = SR // fps
        assert self.n * fps == SR
        self.mix = np.zeros((self.n * frames, 2), dtype=np.float32)
        data = subprocess.check_output([
            'ffmpeg', '-v', 'error', '-i', STAGE / 'players.flac', '-f', 'f32le', '-'
        ])
        self.reel = np.frombuffer(data, '<f4').reshape(-1, 2)
        self.rng = np.random.default_rng(7619)

    def put(self, frame, sound, db, pan=0, attack=.002, release=.022, music=False):
        """Match the loudest 60 ms of a gesture or the full RMS of a band phrase."""
        x = np.array(sound, dtype=float, copy=True).reshape(len(sound), -1)
        edges(x, attack, release)
        block = min(len(x), round(.06 * SR))
        if music:
            power = np.mean(x * x)
        else:
            chunks = np.pad(x, ((0, -len(x) % block), (0, 0))).reshape(-1, block * x.shape[1])
            power = np.mean(chunks ** 2, axis=1).max()
        x *= amp(db) / np.sqrt(max(1e-12, power))
        # Round only the hot edges of the close-miked props before they hit the band.
        if not music and np.max(np.abs(x)) > .30:
            excess = np.maximum(0, np.abs(x) - .30)
            x -= np.sign(x) * (excess - .18 * np.tanh(excess / .18))
        if isinstance(pan, tuple):
            pan = np.linspace(*pan, len(x))
        stereo = x * np.sqrt(np.array([1 - pan, 1 + pan]).T)
        start = round(self.n * frame)
        count = min(len(x), len(self.mix) - start)
        assert start >= 0 and count > 0
        self.mix[start:start + count] += stereo[:count]

    def take(self, start, seconds, speed=1):
        """Reel offsets in seconds. Only props and instruments change speed."""
        pos = round(SR * start)
        x = self.reel[pos:pos + round(SR * seconds), 0]
        if speed == 1:
            return x
        return signal.resample_poly(x, 100, round(100 * speed))

    def band_cue(self, start, stop, reel, db, fade=.045, tail=.055, swell=0):
        pos = round(reel * SR)
        count = round((stop - start) * self.n)
        x = self.reel[pos:pos + count].copy()
        if swell:
            x *= amp(np.linspace(-swell, 0, len(x)))[:, None]
        self.put(start, x, db, 0, fade, tail, music=True)

    def noise(self, frames, low, high):
        return band(self.rng.normal(size=round(frames * self.n)), low, high)

    def air(self, frame, frames, db, pan, lo=180, hi=3100, flutter=0):
        x = self.noise(frames, lo, hi)
        a = np.linspace(0, 1, len(x))
        x *= np.sin(np.pi * a) ** 1.55
        x *= 1 + flutter * np.sin(TAU * (2.7 * a + 1.9 * a * a))
        self.put(frame, x, db, pan)

    def knock(self, frame, db, pan, which=0, speed=1):
        # Four separate knuckles. Preserve a few ms of the attack on each cut.
        at = [14.038, 14.290, 14.540, 14.784][which % 4]
        self.put(frame, self.take(at, .198, speed), db, pan, .0008)

    def thud(self, frame, db, pan, hz=95):
        t = clock(.29)
        body = np.sin(TAU * hz * (t + .006 * (1 - np.exp(-t * 154)))) * np.exp(-t * 23)
        floor = resonance(.29, hz, [(1.85, .47, .039), (3.54, .31, .029), (5.71, .13, .025)])
        self.put(frame, body + floor, db, pan, .001)

    def brush(self, frame, db, pan, speed=1, other=False):
        clip = self.take(21.998 if not other else 22.471, .375 if not other else .28, speed)
        self.put(frame, band(clip, 110, 8100), db, pan, .007)

    def shoe(self, frame, pan, foot, db):
        """Leather drag on the way in, heel, flex of sole, then a much lighter toe."""
        pace = self.rng.uniform(.94, 1.06)
        self.air(frame - 3.3, 4.2, db - 10, pan, 700, 5100)
        self.thud(frame, db, pan, (107 if foot % 2 else 88) * pace)
        self.put(frame, self.take(24.003, .13, pace * .64), db - 5, pan)
        self.knock(frame + 1.43, db - 5, pan, foot, pace * 1.41)
        self.brush(frame + .9, db - 14, pan, 1.88, bool(foot % 2))

    def reed(self, frame, frames, hz, db, pan=0, end=None, wobble=0):
        """A breathy reed can bend from the pit into a squeal or a slide."""
        t = clock(frames / self.fps)
        u = t / t[-1]
        f = hz * ((end or hz) / hz) ** (.65 * u + .35 * u ** 2)
        f *= 1 - .03 * np.exp(-t * 44) + (.006 + wobble) * np.sin(TAU * t * 7)
        ph = phase(f)
        reed = np.sin(ph) + .27 * np.sin(3 * ph) + .12 * np.sin(2 * ph) + .078 * np.sin(5 * ph)
        wind = band(self.rng.normal(size=len(t)), 500, 4400)
        x = reed * (.67 + .33 * np.exp(-t * 14)) + .21 * wind * (1 + np.exp(-t * 20))
        self.put(frame, x, db, pan, min(.027, t[-1] / 5), min(.12, t[-1] / 3))

    def bar(self, frame, hz, db, pan=0, decay=.11):
        t = clock(5 * decay)
        x = resonance(5 * decay, hz, [(1, 1, decay), (3.974, .35, decay * .43),
                                       (6.78, .087, decay * .34)])
        x += .7 * band(self.rng.normal(size=len(t)), 950, 6100) * np.exp(-t * 240)
        self.put(frame, x, db, pan, .0007)

    def reply(self, start, end, contour, db, pan):
        """Short reed pulses voiced through two changing vowels and a cardboard shell."""
        vowels = [(620, 1420), (430, 2120), (770, 1190), (380, 1060), (560, 1700)]
        for i, (fraction, stop, f0, f1) in enumerate(contour):
            t = clock((stop - fraction) * (end - start) / self.fps)
            u = t / t[-1]
            ph = phase(f0 * (f1 / f0) ** u * (1 + .023 * np.sin(t * TAU * 11)))
            voice = sum(np.sin(k * ph) / k ** .88 for k in range(1, 18))
            voice += .24 * band(self.rng.normal(size=len(t)), 400, 4100)
            a, b = vowels[i % len(vowels)]
            broad = band(voice, a * .72, a * 1.34) + .8 * band(voice, b * .78, b * 1.24)
            x = .41 * voice + broad + .25 * band(voice, 2300, 3100) * (1 - u)
            frame = start + (end - start) * fraction
            self.put(frame, x, db - (i % 3), pan, .008, .025)
            self.knock(frame, db - 11, pan, i, 1.59)

    def paper(self, frame, db, pan, rate=1):
        """A thin sheet bends with a short crackle and an airy, uneven tail."""
        self.put(frame, self.take(26.184, .18, rate), db - 2, pan)
        self.air(frame - .6, 5.3 / rate, db, pan, 690, 7800, .66)

    def feed(self, start, end, db, pan, reverse=False, pitch=1):
        """Pawl, rotating teeth, paper dragging through a pair of rubber rollers, latch."""
        duration = end - start
        t = clock(duration / self.fps)
        u = t / t[-1]
        speed = 49 + 45 * np.sin(u * np.pi) ** .6 + (-19 if reverse else 18) * u
        ph = phase(speed * pitch * (1 + .034 * np.sin(TAU * 9 * t)))
        ratchet = (ph / TAU) % 1
        grain = self.rng.normal(size=len(t))
        teeth = band(np.exp(-ratchet * 8) * (1 + .61 * grain), 200, 4100)
        roll = .11 * np.sin(ph * 2) + .07 * np.sin(ph * 5) + .032 * np.sin(ph * 7)
        self.knock(start, db, pan, 3 if reverse else 0, pitch * 1.13)
        self.put(start, (teeth + roll) * (.73 + .27 * np.sin(6 * np.pi * u)), db, pan, .016, .023)
        self.air(start, duration, db - 6, pan, 570, 9200, .31)
        if not reverse:
            self.paper(end - 2.3, db - 6, pan, 1.21 * pitch)
        self.put(end - .25, self.take(24, .152, 1.09 * pitch), db - 2, pan)
        self.knock(end, db - 3, pan, 1, .95 * pitch)

    def pencil(self, start, stop, db, pan, direction=1):
        """Graphite on toothy stock. Each pass accelerates and tails off at a corner."""
        t = clock((stop - start) / self.fps)
        u = t / t[-1]
        speed = np.sin(np.pi * u) ** .55
        grit = self.rng.normal(size=len(t))
        grain = band(grit, 1700, 8300) + 1.85 * band(grit, 770, 1650)
        wobble = band(self.rng.normal(size=len(t)), 14, 52)
        tooth = phase(815 + speed * 570 + direction * 103 * u + wobble * 840)
        flecks = np.sin(phase(85 + speed * 174 + 374 * wobble))
        pressure = (.33 + .67 * speed) * (1 + 4.7 * wobble + .19 * flecks)
        x = pressure * (grain + .19 * np.sin(tooth))
        self.put(start, x, db, pan, .008, .023)
        self.bar(start, 627 + 50 * direction, db - 6, pan, .019)

    def write(self):
        """Short early reflections, continuous street air and a peak-only limiter."""
        OUT.mkdir(parents=True, exist_ok=True)
        x = self.mix.copy()
        for seconds, db in [(.019, -24), (.033, -27), (.068, -33)]:
            off = round(seconds * SR)
            x[off:] += amp(db) * self.mix[:-off, ::-1]
        air = band(self.rng.normal(size=x.shape), 107, 3300)
        air += 1.5 * band(air, 140, 530)
        x += air * (amp(-56) / np.std(air))
        edges(x, .021, .12)
        wavfile.write(OUT / 'premix.wav', SR, x * np.float32(amp(-1.5)))
        subprocess.run([
            'ffmpeg', '-v', 'error', '-y', '-i', OUT / 'premix.wav', '-af',
            'alimiter=limit=-11.25dB:attack=3:release=45:level=false:asc=false:latency=true,volume=7.777dB',
            '-c:a', 'pcm_s24le', OUT / 'master.wav'
        ], check=True)
