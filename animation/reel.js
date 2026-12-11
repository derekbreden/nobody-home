import { at, end, R, B, rect } from './ink.js'
import { actor } from './quill.js'
import { shadow, wash } from './street.js'
import { carton, pencil } from './props.js'
import { misses } from './motion.js'
import { fps, beats } from './score.js'
import { entrance, opening } from './entrance.js'
import { feed, insert, delighted } from './paper.js'
import { armsOut, inHand, peek } from './catch.js'
import { tear } from './tear.js'
import { reveal } from './reveal.js'
import { hill } from './hill.js'
import { title, glyph } from './type.js'

export function expose(time) {
  const f = Math.round(time * fps)
  if (f < beats.walk) opening(f)
  else if (f < beats.paperCloseup) entrance(f, feed)
  else if (f < 618) insert(f)
  else if (f < 656) delighted(f)
  else if (f < 790) insert(f)
  else if (f < 934) armsOut(f)
  else if (f < 968) inHand(f)
  else if (f < 1001) peek(f)
  else if (f < 1044) inHand(f)
  else if (f < beats.rip) tear(f)
  else if (f < beats.pullback[0]) reveal(f)
  else hill(f)
}
export function poster() {
  rect(0, 0, 1280, 720, '#dacac3')
  wash(-62, 197, 949, 234, R, 167, -0.126)
  wash(-21, 386, 616, 140, B, 137, -0.089)
  wash(936, -48, 575, 545, B, 83, 0.095)
  title(66, 94, 1.02)
  shadow(887, 631, 306, 10)
  shadow(1123, 619, 136, 8)
  carton(962, 631, 0.89, -0.02)
  feed(389, 1091, 418, 0.89, 'blank')
  glyph('?', 1097, 321, 2.6, 0.167, R)
  at(743, 610, 0, 1.245)
  actor({
    x: 0,
    y: -96,
    lean: 0.087,
    tilt: -0.218,
    f: 0,
    feet: [
      [57, -10, -0.027],
      [-66, -10, 0.03],
    ],
    pencil: false,
    near: [107, -182, -0.29, 'grip'],
    far: [81, -147, 1.18],
    eyes: 'wide',
    look: -0.08,
    brow: 0.14,
    smile: 0.58,
    beforeHand: () => pencil(199, -214, 2.817, 1.22),
  })
  end()
}
export const measurePoses = () => misses
