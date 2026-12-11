"""The Other Half. Render the sound edit at 48 kHz, using the released players stem."""

from pathlib import Path
import argparse
import json
import subprocess

import numpy as np
from scipy import signal
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parents[1]
STAGE = ROOT / 'sound-stage'
OUT = STAGE / 'out' / 'two'
OUT.mkdir(parents=True, exist_ok=True)
SR = 48000
CUES = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import * as score from './animation/score.js'; console.log(JSON.stringify(score))"
], cwd=ROOT))
SAMPLES = SR * CUES['length']
TAU = np.pi * 2
rng = np.random.default_rng(2469)


def clock(d):
    return np.arange(round(d * SR)) / SR


def hz(key):
    return 440 * 2 ** ((key - 69) / 12)


def amp(db):
    return 10 ** (db / 20)


def band(x, lo, hi):
    sos = signal.butter(2, [lo, hi], fs=SR, btype='band', output='sos')
    return signal.sosfilt(sos, x, axis=0)


def envelope(n, attack, release):
    env = np.ones(n)
    for sec, part in [(attack, env), (release, env[::-1])]:
        m = min(n, round(sec * SR))
        part[:m] *= np.sin(np.linspace(0, np.pi / 2, m)) ** 2
    return env


def decode(file):
    data = subprocess.check_output(['ffmpeg', '-v', 'error', '-i', str(file), '-ar', str(SR),
                                    '-ac', '2', '-f', 'f32le', '-'])
    return np.frombuffer(data, dtype='<f4').reshape(-1, 2).copy()


def put(bus, at, audio, db, pan=0., attack=.003, tail=.025):
    """Set the RMS of the event before panning. Preserve its internal dynamics."""
    pos = round(at * SR)
    data = np.asarray(audio, dtype=float)
    if data.ndim == 1:
        data = data[:, None]
    data = data[:len(bus)-pos]
    if not len(data):
        return
    data = data * envelope(len(data), attack, tail)[:, None]
    gain = amp(db) / max(np.sqrt(np.mean(data * data)), 1e-7)
    event = data * np.sqrt([1-pan, 1+pan])
    # Lower an entire take if a single close-miked impact eats the mix headroom.
    event *= min(gain, .305 / max(np.max(np.abs(event)), 1e-9))
    bus[pos:pos+len(data)] += event


def players():
    """Conform the original studio recordings. Only needed to change the stem."""
    stage = np.zeros((SAMPLES, 2))
    for name, at, source, duration, db, fade, tail in [
        ('stroll', .04, 1.31, 6.53, -24, .07, .09),
        ('curious', 28.23, .38, 10.06, -29.5, .52, .63),
        ('curious', 45.81, 19.93, 5.53, -30, .59, .17),
        ('finale', 68.89, 15.94, 5.36, -26, .44, .48),
    ]:
        x = decode(STAGE / 'out' / 'music' / f'score_{name}.mp3')
        x = x[round(SR*source):round(SR*(source+duration))]
        put(stage, at, .64 * x + .36 * x.mean(axis=1, keepdims=True), db, 0, fade, tail)

    for name, at, db, pan in [
        ('cardboard_thunk', 6.28, -23, .17), ('grunt_angry', 7.47, -22, -.2),
        ('mumble_apology', 10.15, -23, -.2), ('mumble_puzzled', 14.19, -23, -.35),
        ('mumble_warm', 27.84, -24, -.26), ('palm_brush', 30.18, -32, -.15),
        ('grunt_interrupt', 41.49, -24.5, -.24), ('tape_rip', 50.28, -25, .1),
        ('cardboard_rip', 50.87, -21, 0), ('chalk_crumble', 51.11, -34, .26),
        ('sigh_deep', 57.36, -23, -.2), ('plug_yank', 63.16, -24, .05),
        ('chuckle_relief', 64.41, -24, -.28),
    ]:
        x = decode(STAGE / 'out' / 'sfx' / (name+'.mp3')).mean(axis=1)
        put(stage, at, x, db, pan, .004, .038)
    assert np.max(np.abs(stage)) < .99
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2',
                    '-i', '-', '-sample_fmt', 's16', '-compression_level', '8',
                    str(STAGE / 'players.flac')], input=stage.astype('<f4').tobytes(), check=True)


def pluck(key, duration=.42, bright=False):
    t = clock(duration)
    f = hz(key)
    phase = t * f * TAU + .23*(1-np.exp(-130*t))
    ratios = (1, 3.994, 9.14) if bright else (1, 2.001, 3.006, 4.008)
    tone = sum(.58**i * np.sin(phase*r) * np.exp(-t*(3.5+6*i)/duration)
               for i, r in enumerate(ratios))
    return tone + .075 * band(rng.normal(size=len(t)), 300, 6000)*np.exp(-t*145)


def whistle(pitch, duration, singer):
    t = clock(duration+.095)
    x = t/duration
    bend = -.75*np.exp(-t*59)+.09*np.sin(t*TAU*5.5)-.33*np.maximum(0, x-.85)
    if singer:
        bend = .12*np.exp(-t*63)
    f = hz(pitch+12)*2**(bend/12)
    phase = TAU*np.cumsum(np.broadcast_to(f, t.shape))/SR
    breath = band(rng.normal(size=len(t)), 850, 5600)
    if singer:
        y = np.sin(phase) + .23*np.sin(2*phase)+.15*np.sin(3*phase)+.07*np.sin(5*phase)
        y = y * (.84+.16*np.exp(-t*12)) + .12*breath*np.exp(-t*26)
    else:
        y = np.sin(phase) + .095*np.sin(2*phase) + .044*np.sin(3*phase)
        y += .13*breath*(.6+1.2*np.exp(-t*33))
    return y * envelope(len(t), .009 if singer else .029, .117)


def slide(f0, f1, duration, decay=5):
    t = clock(duration)
    return signal.chirp(t, f0, duration, f1, method='quadratic')*np.exp(-t*decay/duration)


def knock(base=143):
    t = clock(.18)
    body = sum(np.sin(t*TAU*base*r)*np.exp(-t*d) for r, d in
               [(1, 31), (1.66, 41), (3.03, 52), (6.25, 65)])
    return body + 1.9*band(rng.normal(size=len(t)), 440, 5400)*np.exp(-t*260)


def swish(bus, start, d, db, pan, lo=320, hi=5200):
    t = clock(d)
    put(bus, start, band(rng.normal(size=len(t)), lo, hi)*np.sin(np.pi*t/d)**1.8, db, pan)


def bite():
    # A dry fracture followed by diminishing small crumbs and a hollow second bite.
    t = clock(.248)
    out = np.zeros_like(t)
    for n in range(22):
        onset = 0 if n == 0 else rng.beta(.83, 2.7)*.21
        s = clock(.041)
        edge = band(rng.normal(size=len(s)), rng.uniform(650, 1980), 10500)
        freq = rng.uniform(530, 2730)
        crumb = (edge + .5*np.sin(TAU*freq*s)) * np.exp(-s*rng.uniform(120, 380))
        index = round(SR*onset)
        count = min(len(crumb), len(out)-index)
        out[index:index+count] += crumb[:count]*(1-onset*3)
    out += .36*np.sin(TAU*243*t)*np.exp(-t*48)
    return out


def chatter(bus, start, stop, db, cadence, root=174):
    """A row of little voiced pulses with two sliding resonances in each."""
    on = start
    i = 0
    while on < stop-.035:
        d = cadence*rng.uniform(.79, 1.22)
        t = clock(min(d*.93, stop-on))
        f = root * [1, 1.26, 1.5, .94, 1.12, 1.33][i%6]
        ph = f*TAU*(t+.09*t*t/d)
        wave = sum(np.sin(k*ph) / k**.8 for k in range(1, 14))
        v = [480, 710, 390, 810, 610][i%5]
        formant = band(wave, v*.83, v*1.31) + .83*band(wave, 1080+i%4*230, 1750+i%4*230)
        put(bus, on, formant+.41*wave, db-1.1*(i%3), .31, .012, .022)
        put(bus, on, knock(f*.85), db-10, .36)
        on += d * (1.72 if i%7 == 6 else 1.0)
        i += 1


def score_and_effects():
    mix = decode(STAGE / 'players.flac')
    if len(mix) != SAMPLES:
        raise ValueError('The players stem and exposure sheet must end on the same sample')
    bus = np.zeros_like(mix)
    for a, key, d, who in CUES['tune']:
        p = .29 if who == 1 else -.28
        db = -24 if who == 2 else -23.5 if who else -22
        put(bus, a, whistle(key, d, who), db, p)
        if who:
            put(bus, a, knock(198), db-13, p)
    # A small string section stays out of the exchanges between the two singers.
    for start, step, keys, level in [
        (6.47, .17, [48, 43, 39, 36], -30), (11.56, .51, [43, 47, 48], -30),
        (14.36, .33, [51, 55, 59], -32), (16.51, .55, [36, 43, 39], -30),
        (19.6, .34, [36, 43, 48, 51, 43, 39, 41, 48], -32),
        (22.44, .34, [36, 48, 43, 39, 41, 43, 46], -32),
        (25.19, .35, [36, 43, 48, 51, 43, 41, 39, 46], -31),
        (39.01, .38, [48, 51, 55, 58, 60], -31),
        (42.15, .53, [43, 47, 50], -32), (52.04, .51, [48, 47, 46, 45], -31),
        (56.69, .74, [43, 42, 41, 39], -34), (75.51, .12, [36, 48, 55, 63], -27),
    ]:
        for i, key in enumerate(keys):
            put(bus, start+step*i, pluck(key, .54), level-1.6*(i%2), (-1)**i*.17)
    for at, keys, length, db in [
        (.38, [72, 79], .65, -31), (.88, [75, 82], .72, -31),
        (14.4, [75, 81], .82, -33), (24.96, [72, 75, 79, 82, 87], .7, -31),
        (26.64, [75, 82], .56, -31), (27.59, [70, 75, 79], .84, -33),
        (28.91, [79, 87], .66, -28), (31.08, [72, 79], .61, -30),
        (33.04, [75, 79], .76, -32), (54.86, [63, 70, 75], 1.73, -33),
        (58.64, [60, 67, 75], 1.8, -35), (65.19, [63, 70], 1.21, -34),
        (75.89, [70, 75, 79, 84], 1.0, -32),
    ]:
        for j,key in enumerate(keys):
            put(bus, at+j*.059, pluck(key,length,True), db, .3*(j%2-.5))

    for i, a in enumerate([3.51,4,4.5,5,5.5,6,11.6,12.08,12.57,18.17,19.61,20.1,29.28,29.73,30.22]):
        put(bus, a, knock(91+(i%2)*26), -32+i%2, -.27)
        swish(bus, a-.073, .104, -39, -.27, 620, 4700)
    put(bus, 6.5, knock(91), -22, .08)
    put(bus, 6.54, slide(196, 733, .48, 2.5), -27, -.15)
    put(bus, 7.42, knock(108), -27, -.15)
    put(bus, 8.76, slide(250, 655, .22, 2.9), -32, -.14)
    chatter(bus, 9, 9.85, -23, .13)
    chatter(bus, 12.87, 13.81, -28, .22, 158)
    for t in [14.41, 14.84, 15.26]:
        swish(bus,t,.13,-35,-.36,980,6000)
    put(bus, 18.22, slide(312, 960, .28), -35, -.38)
    put(bus, 25.74, slide(215, 861, .42, 1.8), -27, .24)
    put(bus, 26.63, knock(222), -32, .03)

    for a, d, db, p in [(3,.31,-33,0),(6.51,.43,-30,-.12),(11.39,.26,-34,-.2),
                        (18.58,.25,-32,-.3),(24.71,.29,-33,.1),(28.21,.41,-33,.08),
                        (31.41,.31,-34,0),(33.93,.39,-32,0),(36.36,.35,-33,-.25),
                        (43.65,.34,-30,-.33),(46.62,.45,-30,-.29),(49.45,.51,-33,0),
                        (53.59,.4,-36,-.15),(56,.51,-37,-.25),(64.08,.93,-34,-.1)]:
        swish(bus,a,d,db,p)
    put(bus,32.72,bite(),-23)
    put(bus,32.71,knock(241),-26)
    for a, f, level, p in [(34.93, 146, -25, -.12), (35.18, 149, -25, -.12),
                           (35.68, 213, -26, .25), (35.94, 216, -26, .25),
                           (37.74, 194, -29, .1), (38.03, 143, -27, .2)]:
        put(bus,a,knock(f),level,p)
    put(bus,36.09,slide(330,146,.26,2),-32,.2)
    swish(bus,36.77,.4,-32,.05)
    put(bus,37.78,slide(412,179,.29,2),-30,.24)
    for i,a in enumerate(CUES['crunches']):
        db = -23.8 if i<4 else -27.6-.82*(i%3)
        put(bus,a,bite(),db,.26)
        put(bus,a+.051,knock(140+(i%3)*36),db-4,.28)
    chatter(bus,47.12,51.17,-30,.114)
    for a,f in [(51.53,95),(51.68,158),(51.78,230),(51.91,294)]:
        put(bus,a,knock(f),-27,.1)
    chatter(bus,51.86,54.63,-29,.135)
    chatter(bus,55.81,60.25,-29,.125)
    chatter(bus,61.82,63.245,-24,.093)
    put(bus,63.25,knock(109),-25,.13)
    put(bus,63.26,slide(718,73,.16,2.1),-28,.16)

    mix += bus
    # Short exterior reflections from the wall across the canal.
    result = mix.copy()
    for delay, gain in [(.029,-23),(.051,-27),(.103,-32)]:
        n=round(delay*SR)
        result[n:] += mix[:-n,::-1]*amp(gain)
    for ch in range(2):
        air=band(rng.normal(size=SAMPLES), 135, 2800)
        result[:,ch] += air*amp(-57)/np.std(air)
    result *= envelope(SAMPLES,.019,.245)[:,None]
    # Leave headroom for the single gain change at mastering.
    wavfile.write(OUT/'premix.wav', SR, result.astype(np.float32))


if __name__ == '__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('--conform', action='store_true', help='Reprint the players track from the local studio takes')
    if ap.parse_args().conform:
        players()
    score_and_effects()
