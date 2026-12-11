"""In Good Hands. Play the drawings' exposure sheet through the foley desk."""

import json
import subprocess

from foley import Desk, STAGE

score = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import * as s from './animation/score.js'; console.log(JSON.stringify(s))"
], cwd=STAGE.parent))
b = score['beats']
d = Desk(score['frames'], score['fps'])
man, box = -.23, .255


def street():
    d.band_cue(0, b['toe'], 28, -22.3, .049, .017)
    for frame, pitch, pan in zip(b['title'], [392, 523, 659], [-.23, 0, .21]):
        d.bar(frame, pitch, -23.5, pan, .136)
        d.knock(frame + .15, -30, pan, 1, 1.3)
    d.air(b['walk'] - 14, 13, -27.7, (-.59, .61), 320, 4200, .37)
    d.reed(b['walk'] - 12, 9, 656, -32, (-.5, .55), 374, .018)
    d.air(b['walk'] - 3, 9, -35, -.48)
    for i, frame in enumerate(score['steps']):
        d.shoe(frame, -.52 + .091 * i, i, -25 + .41 * i)

    # The rising scrape in the take leads to impact 362 ms into the recording.
    toe = b['toe']
    d.put(toe - .362 * d.fps, d.take(16, .596), -20.5, .035)
    d.thud(toe, -19.5, .04, 105)
    d.knock(toe, -22, .1, 2, .92)
    d.reed(toe + .4, 10.6, 173, -25.3, (-.1, .09), 774, .045)
    d.air(toe + 1, 17, -28, (.01, -.18), 160, 2900)
    d.knock(b['boxLands'], -22, box, 3, .79)
    d.thud(b['boxLands'], -24, box, 113)
    d.brush(b['boxLands'], -32, box, .7)
    d.knock(b['boxLands'] + 3.3, -30, box, 1, 1.34)
    d.reed(toe + 13, 7.8, 506, -29, -.05, 123)
    d.thud(b['bodyLands'], -19, -.1, 73)
    d.knock(b['bodyLands'], -24, -.12, 2, .69)
    d.put(b['bodyLands'] + .94, d.take(24.003, .13, .66), -26, -.21)
    d.brush(b['bodyLands'] - .3, -28, -.11, .86, True)
    d.air(b['hatLands'] - 8, 7.9, -32, (.06, -.16), 410, 5200)
    d.knock(b['hatLands'], -25, -.16, 1, 1.77)
    d.bar(b['hatLands'] + .31, 293, -29, -.16, .062)
    d.knock(b['hatLands'] + 2.9, -34, -.16, 3, 2.02)

    d.air(b['protest'][0] - 4.6, 5.4, -31.6, (-.28, -.11), 450, 3800)
    d.put(b['protest'][0], d.take(0, .875), -18, man)
    d.bar(b['protest'][0] + 7, 301, -33, -.09, .028)
    d.reply(*b['retort'], [(0, .14, 221, 362), (.16, .28, 285, 272), (.28, .48, 310, 388),
                          (.51, .61, 217, 294), (.62, .76, 330, 265), (.79, 1, 269, 159)], -21, box)
    d.air(b['retort'][0] + 1, 5.3, -33, man)
    d.band_cue(b['turn'] - 2, b['brake'], 34, -28, .21, .024)
    d.air(b['turn'] - 2, 9, -30, man)
    d.brush(b['turn'], -34, man, 1.27)
    d.shoe(b['depart'][0], -.26, 1, -26.5)
    d.shoe(b['depart'][1], -.36, 0, -28)
    d.put(b['sorry'][0], d.take(2, 1), -20.5, (-.26, -.37))
    d.reply(*b['answer'], [(0, .21, 247, 175), (.26, .35, 185, 255), (.39, .52, 250, 229),
                          (.6, .77, 202, 249), (.8, 1, 218, 147)], -23, box)
    d.thud(b['brake'], -25, -.38)
    d.reed(b['brake'], 5.3, 524, -28, -.34, 873, .078)
    d.brush(b['brake'], -31, -.38, 1.57)
    d.air(b['look'] - 1, 6, -31, (-.36, -.24))
    d.put(b['look'] + 2, d.take(4, .928), -22, -.31)
    d.air(b['scratch'][0] - 11, 8.6, -36, -.34, 570, 3900)
    for i, f in enumerate(b['scratch']):
        d.brush(f - 1.2, -30.5 + i * .55, -.32, 1.44 - .12 * i, i == 1)
        d.pencil(f, f + 2.4, -33, -.32)
    d.bar(b['question'], 659, -24, -.23, .153)
    d.reed(b['question'] + 1.1, 6.5, 337, -30, -.23, 556)


def drawing():
    d.feed(*b['paperUp'], -23, box)
    d.air(b['paperUp'][0] + 2, 6.4, -33, man)
    d.knock(b['paperUp'][0] + 4, -31.4, man, 3, 1.36)
    d.band_cue(b['paperUp'][1], b['questionIn'][0], 37, -27, .19, .039)
    for n, hz in enumerate([698, 1047, 1397]):
        d.bar(b['idea'] + n * 1.12, hz, -28 - n, man, .204)
    for i, f in enumerate(b['hurry']):
        pan = -.32 + .12 * i
        d.air(f - 3, 4.7, -32, pan, 460, 3800)
        d.knock(f, -29, pan, 1 + i, 1.48 - .28 * i)
        d.thud(f, -30, pan, 117 - i * 18)
        d.brush(f - .75, -33, pan, 1.87, not i)
    d.air(b['pencil'] - 5, 7.1, -32, man)
    d.bar(b['pencil'], 388, -25, man, .059)
    d.reed(b['pencil'] + .3, 4.6, 298, -30, man, 631)
    d.brush(b['paperCloseup'] - 3, -34, -.05, 1.53)

    # The three long sides of the carton share a single contact with the paper.
    start, end = b['boxInInk']
    d.pencil(start, start + 9, -26, -.15)
    d.pencil(start + 10, end - 7, -25, (-.13, .14), -1)
    d.pencil(end - 6, end, -26.6, .15)
    head, chin = b['personInInk']
    for i, (a, z) in enumerate([(0, 10), (11, 15), (16, 22), (23, 29)]):
        d.pencil(head + a, head + z, -26 - i % 2, .052, (-1) ** i)
    for i in range(2):
        d.bar(chin - 5 + i * 2, 750 + i * 80, -31, .052, .021)
    d.pencil(chin - 1, chin + .4, -29, .052)
    question, dot = b['queryInInk']
    d.pencil(question, dot - 3, -26, .05)
    d.bar(dot - 1, 710, -26, .05, .028)
    d.brush(b['questionIn'][0] - 6, -35, .08, 1.25)
    d.feed(*b['questionIn'], -24, .03, True, .92)
    for i in range(3):
        d.knock(b['questionIn'][1] + 3 + 3.3 * i, -29 + i, .03, i, 1 + .29 * i)
    d.feed(*b['firstPrint'], -22.8, .03)
    d.band_cue(b['firstPrint'][1], b['ladderIn'][0], 45, -26.8, .12, .042)
    for i, hz in enumerate([466, 622, 466]):
        d.reed(b['wave'] + i * 4.7, 4.6, hz, -29, .075, hz * (1.15 if i < 2 else .85))
    d.air(b['delight'] - 5, 6, -33, man)
    d.put(b['delight'], d.take(6, 1.152), -20.4, man)
    d.air(b['ladderRails'][0] - 14, 8.5, -34, (man, -.04))
    r = b['ladderRails']
    d.pencil(r[0], r[1], -25, -.12)
    d.pencil(r[2], r[3], -25, .12, -1)
    for i, f in enumerate(b['ladderRungs']):
        d.pencil(f, f + 3.4, -25.4, .035)
        d.bar(f, [233, 294, 349, 466, 587][i], -30 + .55 * i, .035, .052)
    d.feed(*b['ladderIn'], -23.5, .03, True, 1.01)
    for i in range(3):
        d.knock(b['ladderIn'][1] + 3 + 3.1 * i, -28 + i, .03, i + 1, 1.1 + .32 * i)
    d.feed(*b['secondPrint'], -22.4, .03, pitch=1.06)
    d.band_cue(b['secondPrint'][1], b['pencilDrop'], 51, -26, .046, .02)
    d.reed(b['teeter'], 12, 309, -28, -.1, 437, .068)
    d.reed(b['teeter'] + 13, 9, 421, -30, -.1, 242, .081)


def rescue():
    d.air(b['pencilDrop'] - 1, 6, -31, -.21)
    d.reed(b['pencilDrop'], 15.7, 918, -29, (-.18, -.34), 238)
    for i, f in enumerate(b['pencilBounces']):
        d.bar(f, [782, 896, 948][i], -23 - i * 2.8, -.33, .047)
        d.put(f, d.take(26.19, .153, 1.31 - .12 * i), -29 - i * 2.6, -.32)
    d.air(b['crouch'] - 4, 11, -30, man, 150, 2700, .29)
    d.brush(b['crouch'], -34, man, .99)
    d.thud(b['crouch'] + 5, -30, man, 111)
    d.air(b['handsReady'] - 4.8, 5.8, -32, (-.26, 0))
    d.knock(b['handsReady'], -31, -.06, 3, .86)
    d.put(b['coax'][0], d.take(12, .76), -21, man)
    d.reed(b['coax'][1] + 3, 8, 175, -34, -.18, 207)
    d.knock(b['eyesShut'], -35, man, 2, 2.05)
    d.air(b['eyesShut'] - 2, 6, -36, man, 520, 4200)
    f = b['takeoff']
    d.knock(f, -21, box, 1, .88)
    d.thud(f, -22, box, 138)
    d.put(f, d.take(20, .158, .83), -28, box)
    d.reed(f + .35, 12, 228, -26, (.27, .09), 966)
    d.air(f, 17, -29, (.32, .04), 350, 5100)
    d.air(f + 12, b['catch'] - f - 12, -32, (.12, -.08), 880, 6700, .68)
    # The catch has no weight. Only the paper and the air under it survive.
    d.paper(b['catch'], -25.5, -.08, .94)
    d.brush(b['catch'] - .6, -33, -.075, 1.68, True)
    d.bar(b['peek'], 407, -34, -.19, .045)
    d.put(b['peek'] + 3, d.take(8, .486), -24.4, man)
    d.paper(b['lift'], -30, .01, .88)
    d.air(b['lift'] + 2, 10, -34, (.01, -.16), 630, 6400)
    d.reed(b['empty'], 14, 196, -27, -.1, 180)
    d.reed(b['empty'] + 11, 13, 146.8, -26.5, -.04, 130.8)
    d.paper(b['checkUnder'], -30, -.08, .64)
    d.air(b['checkUnder'] + 4, 9, -32, man)
    for i, f in enumerate(b['shake']):
        p = .08 if i % 2 else -.1
        d.air(f - 3.9, 5.85, -28.5, (-p, p), 405, 4220, .23)
        d.paper(f, -27 + i * .7, p, 1.17 + .14 * i)
    d.air(b['dropSlip'], 15.5, -33, (-.07, -.31), 540, 4700, .71)
    d.paper(b['dropSlip'] + 14, -32, -.31, .79)


def inside():
    d.air(b['grip'] - 6, 7.3, -28, (man, .06))
    d.knock(b['grip'], -23, .12, 1)
    d.put(b['grip'] + .6, d.take(20.28, .3, .59), -29.5, .115)
    d.reed(b['wrench'], 22, 106, -28, man, 216, .052)
    d.air(b['wrench'] - 2, 24, -34, .1, 120, 1750, .61)
    for i, offset in enumerate([0, 9.2, 15, 19, 21, 23]):
        d.knock(b['wrench'] + offset, -33 + i * 1.51, .11, i, .57 + .085 * i)
    d.put(b['rip'] - 1.1, d.take(20, .79, 1.21), -27, (.13, -.16))
    d.put(b['rip'], d.take(18, .667), -21.3, (.21, -.21))
    d.knock(b['rip'], -21, .12, 3, .65)
    d.thud(b['fall'], -18.7, -.26, 69)
    d.knock(b['fall'], -22.4, -.26, 2, .76)
    d.brush(b['fall'], -29, -.26, .91)
    for i, f in enumerate(b['scraps']):
        p = [-.37, .29, -.06][i]
        d.paper(f, -27 - 2 * i, p, .79 + i * .18)
        d.knock(f, -28 - i * 2.5, p, i, 1.4 + .2 * i)

    d.band_cue(b['machine'], b['click'], 54, -26.1, .08, .013, swell=4)
    d.reed(b['machine'], 13, 112, -25, box, 313, .054)
    d.put(b['machine'], d.take(24, .149, .65), -24, box)
    for i, f in enumerate(b['printRun']):
        d.feed(f, f + 10, -25.8 + min(i, 5) * .34, box, pitch=[1, 1.06, .93, 1.12][i % 4])
        if f + 15 < b['click']:
            d.paper(f + 13, -32 + .22 * i, (box, -.19 + i * .05), 1.17 - i * .033)
    d.reed(b['dismay'], 17, 247, -25, man, 91, .02)
    d.air(b['reach'] - 3, 13.4, -29, (man, .12), 255, 3900)
    d.brush(b['reach'] + 17, -33, .03, .83)
    off = b['click']
    # Stop the exposed rollers and the band together under the switch contact.
    d.mix[off * d.n:] = 0
    d.put(off - .13, d.take(24, .153), -20.6, .18)
    d.knock(off, -24.5, .18, 2, .87)
    d.reed(off + .33, 4, 411, -27.8, box, 77)
    d.air(b['sag'] - 1, 11, -40, man, 140, 2200)
    nose, sigh, settle = b['nose'], b['sigh'], b['settle']
    d.brush(nose - 2.4, -40, -.02, 1.95, True)
    d.put(nose - .12, d.take(26.219, .121, 1.31), -36, -.02)
    d.put(sigh, d.take(10, 1.75), -19.4, man, .026, .045)
    # Follow the loose sheet across the exhale, with gaps between the turns.
    d.brush(sigh + 1.8, -35, (-.04, .13), 1.26)
    d.brush(sigh + 10, -36.5, (.13, .25), 1.13, True)
    d.brush(settle - 19, -38.5, (.25, .34), 1.36)
    d.brush(settle - 9, -40.5, (.34, .39), 1.4, True)
    d.put(settle - .19, d.take(26.219, .131, .87), -36.5, .4)


def summit():
    start, end = b['pullback']
    d.band_cue(start, end + 4, 62, -22.8, .32, .06, swell=8.5)
    d.air(start + 6, end - start - 9, -36, (-.24, .21), 115, 950)
    d.feed(*b['farPrint'], -30.3, .35, pitch=1.26)
    d.band_cue(b['iris'][0] - 2, score['frames'], 69, -22.8, .027, .16)
    d.air(b['iris'][0], 28, -33, 0, 120, 1800)
    d.bar(b['iris'][1], 262, -25, 0, .08)
    d.knock(b['iris'][1], -27, 0, 3, 1.42)


if __name__ == '__main__':
    street()
    drawing()
    rescue()
    inside()
    summit()
    d.write()
