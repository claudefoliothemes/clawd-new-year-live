// PRIVATE: Clawd is Anthropic's mascot, so this theme is never part of the public themes repo. It
// goes out only as an unofficial fan theme in its own repo, on the community list, under Paul's
// name.
// Clawd New Year Live. New Year's Eve on a rooftop in pixel art, with five Clawds in party hats. One
// twirls a sparkler, one blows a party horn, one holds balloons, one throws its arms up, and one
// dances. Behind them fireworks go up over a lit city, string lights hang over the roof, the year
// glows in bulbs, and on the tallest tower a ball of light slides down its pole; when it lands, the
// sky fills and everyone jumps. A pointer trails confetti, and a press sets off a firework there.
// Two small buffers and a picture. "town" holds still and is drawn once, "party" adds what moves,
// both one texel to a square of the grid; the picture enlarges them and adds the glow in the sky.
import { abs, buffer, clamp, floor, fract, int, max, min, picture, pointers, range, shader, sin, size, smoothstep, sqrt, table, time, vec2, vec4 } from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

const hash = (x: number, y: number) => {
  const a = fract(x * 0.1031)
  const b = fract(y * 0.1031)
  const d = a * (b + 33.33) + b * (a + 33.33) + a * (a + 33.33)
  return fract((a + b + 2 * d) * (a + d))
}

const ROWS = 160
const WIDE = 480
// The roof they stand on is this deep, and this is where the tower with the ball is.
const ROOF = 34
const TOWER_AT = 0.262
const YEAR_AT = 0.909
// One countdown: the ball comes down, then everyone cheers.
const COUNT = 26
const LANDS = 19

// The year in bulbs, five by seven, a row to a number, from the top down: 2, 0, 7.
const BULBS = table([
  [14], [17], [1], [6], [8], [16], [31],
  [14], [17], [17], [17], [17], [17], [14],
  [31], [1], [2], [4], [4], [8], [8],
], 'int')

// Where the string lights hang: loops between poles.
const wireAt = (gx: number, cols: number) => {
  const span = cols / 5
  const t = fract(gx / span + 0.5) - 0.5
  return 92 + 40 * t * t
}

const town: Buffer = buffer({ size: [WIDE, ROWS], once: true, filter: 'nearest' }, (p): vec4 => {
  const cols = (size.x / size.y) * ROWS
  const gx = p.cell.x
  const gy = p.cell.y
  let r = 0
  let g = 0
  let b = 0
  const put = (on: boolean, cr: number, cg: number, cb: number) => {
    r = on ? cr : r
    g = on ? cg : g
    b = on ? cb : b
  }
  const band = floor((gy - 40) / 12)
  r = 0.028 + 0.012 * (10 - band)
  g = 0.022 + 0.008 * (10 - band)
  b = 0.12 + 0.02 * (10 - band)
  put(hash(gx + 5, gy + 9) > 0.9955 && gy > 96, 0.7, 0.72, 0.9)

  // Three rows of buildings, the nearer the darker, with windows.
  const row = (wide: number, base: number, more: number, seed: number, cr: number, cg: number, cb: number, dark: number) => {
    const n = floor((gx + seed * 7) / wide)
    const at = gx + seed * 7 - n * wide
    const top = base + floor(more * hash(n + 2, seed))
    const isIn = at < wide - 1 && gy < top
    put(isIn, cr, cg, cb)
    const lamp = hash(n * 9 + floor(at / 3), floor(gy / 4) + seed * 30)
    put(isIn && at > 1 && at < wide - 3 && fract(at / 3) > 0.3 && fract(gy / 4) > 0.45 && gy < top - 2 && lamp > dark, lamp > 0.93 ? 0.7 : 1, lamp > 0.93 ? 0.85 : 0.76, lamp > 0.93 ? 1 : 0.42)
    put(isIn && gy === top - 1, cr + 0.05, cg + 0.05, cb + 0.07)
  }
  row(17, 74, 34, 3, 0.2, 0.17, 0.42, 0.8)
  row(22, 60, 26, 5, 0.13, 0.11, 0.31, 0.72)
  row(27, 50, 18, 8, 0.075, 0.062, 0.2, 0.62)

  // The tower with the pole for the ball.
  const tx = gx - floor(cols * TOWER_AT)
  put(abs(tx) < 12 && gy < 84, 0.16, 0.13, 0.36)
  put(abs(tx) < 12 && gy < 82 && fract((tx + 12) / 4) > 0.45 && fract(gy / 5) > 0.5 && hash(floor((tx + 12) / 4), floor(gy / 5)) > 0.35, 1, 0.8, 0.5)
  put(abs(tx) < 14 && gy >= 84 && gy < 87, 0.2, 0.17, 0.36)
  put(abs(tx) < 7 && gy >= 87 && gy < 91, 0.12, 0.1, 0.27)
  put(tx === 0 && gy >= 91 && gy < 140, 0.55, 0.55, 0.68)

  // The frame for the year.
  const yx = gx - floor(cols * YEAR_AT)
  put(abs(yx) < 25 && gy >= 98 && gy < 120, 0.07, 0.05, 0.14)
  put((abs(yx) === 24 && gy >= 98 && gy < 120) || (abs(yx) < 25 && (gy === 98 || gy === 119)), 0.35, 0.28, 0.45)
  put((abs(yx + 18) < 1 || abs(yx - 18) < 1) && gy >= 76 && gy < 98, 0.2, 0.17, 0.3)

  // The roof: a brick wall with a pale top, and boards to stand on.
  put(gy < ROOF, 0.16, 0.11, 0.19)
  put(gy < ROOF && fract(gy / 6) < 0.18, 0.1, 0.07, 0.13)
  put(gy < ROOF && fract((gx + floor(gy / 6) * 17) / 34) < 0.03, 0.1, 0.07, 0.13)
  const isWall = gy >= ROOF && gy < ROOF + 17
  const course = floor((gy - ROOF) / 4)
  put(isWall, 0.29, 0.15, 0.2)
  put(isWall && (fract((gy - ROOF) / 4) < 0.25 || fract((gx + course * 5) / 10) < 0.1), 0.18, 0.09, 0.14)
  put(gy >= ROOF + 17 && gy < ROOF + 20, 0.5, 0.42, 0.52)
  put(gy === ROOF + 19, 0.72, 0.64, 0.74)

  // Poles and the wire of the string lights.
  const span = cols / 5
  const pole = abs(fract(gx / span + 0.5 + 0.5) - 0.5) * span
  put(pole > span / 2 - 1 && gy >= ROOF + 18 && gy < 104, 0.16, 0.12, 0.2)
  put(abs(gy - wireAt(gx, cols)) < 0.7, 0.14, 0.1, 0.2)

  // A table with a cake, cups, and a bottle in a bucket.
  const cx = gx - floor(cols * 0.385)
  put(abs(cx) < 21 && gy >= ROOF + 11 && gy < ROOF + 14, 0.92, 0.9, 0.96)
  put(abs(cx) < 21 && gy >= ROOF + 7 && gy < ROOF + 11 && fract(cx / 6) < 0.7, 0.84, 0.82, 0.9)
  put((abs(cx + 16) < 1.5 || abs(cx - 16) < 1.5) && gy >= ROOF && gy < ROOF + 9, 0.35, 0.24, 0.2)
  put(abs(cx) < 8 && gy >= ROOF + 14 && gy < ROOF + 20, 0.98, 0.72, 0.8)
  put(abs(cx) < 8 && gy >= ROOF + 18 && gy < ROOF + 20, 1, 0.96, 0.98)
  put(abs(cx) < 5 && gy >= ROOF + 20 && gy < ROOF + 24, 0.98, 0.86, 0.66)
  put(abs(cx - 14) < 3 && gy >= ROOF + 14 && gy < ROOF + 19, 0.6, 0.66, 0.78)
  put(abs(cx - 14) < 1.5 && gy >= ROOF + 19 && gy < ROOF + 26, 0.16, 0.42, 0.28)
  put((abs(cx + 12) < 1.5 || abs(cx + 17) < 1.5) && gy >= ROOF + 14 && gy < ROOF + 18, 0.9, 0.3, 0.36)
  return vec4(r, g, b, 1)
})

const party: Buffer = buffer({ size: [WIDE, ROWS], filter: 'nearest' }, (p): vec4 => {
  const cols = (size.x / size.y) * ROWS
  const gx = p.cell.x
  const gy = p.cell.y
  const still = town.at(vec2(gx, gy))
  let r = still.x
  let g = still.y
  let b = still.z
  let shine = 0
  const put = (on: boolean, cr: number, cg: number, cb: number) => {
    r = on ? cr : r
    g = on ? cg : g
    b = on ? cb : b
  }
  const box = (x0: number, y0: number, x1: number, y1: number) => gx >= x0 && gx < x1 && gy >= y0 && gy < y1

  const clock = time - floor(time / COUNT) * COUNT
  const isParty = clock > LANDS
  const cheer = isParty ? clamp((COUNT - clock) / 1.5, 0, 1) : 0

  // Fireworks: sixteen streaks on a ring that opens and sinks, drawn before the buildings hide them.
  const isSky = gy > 96 || (gy > 74 && still.x < 0.125)
  const burst = (cx: number, cy: number, age: number, big: number, hue: number) => {
    const dx = gx - cx
    const dy = gy - cy + floor(9 * age * age)
    if (age > 0 && age < 1.9 && abs(dx) < big + 3 && abs(dy) < big + 3) {
      const reach = big * (1 - (1 - min(age / 1.1, 1)) * (1 - min(age / 1.1, 1)))
      const a = max(abs(dx), abs(dy))
      const c = min(abs(dx), abs(dy))
      const far = sqrt(dx * dx + dy * dy)
      const ray = min(c, min((a - c) * 0.707, abs(a * 0.383 - c * 0.924)))
      // Thin while the ring is small, so that a young one is sparks and not a disk.
      const isStreak = ray < min(0.95, reach * 0.055) && far < reach && far > reach * (0.2 + 0.4 * min(age, 1)) && hash(gx, gy + floor(age * 14)) > age * 0.42 - 0.1
      const isTip = ray < min(1.5, reach * 0.085) && abs(far - reach) < 1.6 && hash(gx + 9, gy) > age * 0.42 - 0.1
      const cr = hue < 1 ? 1 : hue < 2 ? 1 : hue < 3 ? 0.45 : hue < 4 ? 0.5 : 1
      const cg = hue < 1 ? 0.42 : hue < 2 ? 0.82 : hue < 3 ? 0.85 : hue < 4 ? 1 : 0.55
      const cb = hue < 1 ? 0.5 : hue < 2 ? 0.35 : hue < 3 ? 1 : hue < 4 ? 0.62 : 0.95
      put(isStreak, cr, cg, cb)
      put(isTip || (age < 0.12 && far < 4), 1, 0.97, 0.88)
      shine = isStreak || isTip ? 1 : shine
    }
  }
  if (isSky) {
    for (const k of range(6)) {
      const every = 2.3 + k * 0.31
      const turn = time / every + k * 0.37
      const round = floor(turn)
      const age = fract(turn) * every
      const pick = hash(round + 3, k + 1)
      // More of them once the ball has landed.
      const isOn = k < 5 || isParty
      const side = fract(k * 0.5) < 0.25 ? 0.17 + 0.2 * pick : 0.72 + 0.26 * pick
      const cx = floor(cols * side)
      const cy = 118 + floor(26 * hash(round + 11, k + 4))
      const climb = age / 0.8
      put(isOn && age < 0.8 && abs(gx - cx) < 1 && gy < 60 + (cy - 60) * climb && gy > 54 + (cy - 60) * climb, 1, 0.85, 0.6)
      if (isOn) {
        burst(cx, cy, age - 0.8, 19 + 8 * fract(pick * 7.7), floor(fract(pick * 5.3 + k * 0.21) * 5))
      }
    }
  }
  let scatter = 0
  let jump = 0
  for (const finger of pointers) {
    const fx = floor((finger.at.x / size.y) * ROWS)
    const fy = floor((finger.at.y / size.y) * ROWS)
    const here = clamp(finger.age / 0.3, 0, 1) * (1 - clamp(finger.gone / 1, 0, 1))
    const dx = gx - fx
    const dy = gy - fy
    scatter = max(scatter, here * (1 - (dx * dx + dy * dy * 0.6) / 700))
    jump = max(jump, finger.down * clamp(1.4 - finger.age, 0, 1))
    if (finger.down > 0.5) {
      burst(fx, fy, finger.age, 26, floor(fract(fx * 0.137) * 5))
    }
  }

  // The ball on the tower, turning through its colors, and the glow at the top of its pole.
  const slid = clamp(clock / LANDS, 0, 1)
  const ballY = 136 - floor(40 * slid)
  const bx = gx - floor(cols * TOWER_AT)
  const by = gy - ballY
  const ball = bx * bx + by * by
  const facet = floor((bx + 20) / 2) * 3 + floor((by + 20) / 2) * 5 + floor(time * 4)
  const tint = fract(facet * 0.19)
  put(ball < 40, 0.6 + 0.4 * tint, 0.75 + 0.25 * fract(tint * 3), 1)
  put(ball < 40 && (tint < 0.2 || isParty) && fract((bx + by) / 2) < 0.5, 1, 1, 1)
  put(ball < 40 && ball >= 30, 0.42, 0.55, 0.95)

  // The year, bulb by bulb: a light runs through it until midnight, then it flashes whole.
  const yx = gx - floor(cols * YEAR_AT) + 21
  const yy = 115 - gy
  const place = floor(yx / 11)
  const u = floor((yx - place * 11) / 2)
  const v = floor(yy / 2)
  if (place >= 0 && place < 4 && yx >= 0 && u < 5 && yy >= 0 && v < 7) {
    const digit = place === 1 ? 1 : place === 3 ? 2 : 0
    const isBulb = ((BULBS.at(digit * 7 + v) >> int(4 - u)) & 1) === 1
    const lit = isParty ? (fract(time * 2.2) < 0.7 ? 1 : 0.55) : 0.62 + 0.38 * (fract((place * 5 + u) / 20 - time * 0.5) > 0.7 ? 1 : 0)
    put(isBulb, lit, lit * 0.82, lit * 0.36)
    shine = isBulb ? lit : shine
  }

  // The string lights take turns.
  const wire = wireAt(gx, cols)
  const bulbAt = fract(gx / 9)
  const isBulb2 = bulbAt < 0.3 && gy < wire && gy > wire - 4
  const hue2 = floor(fract(floor(gx / 9) * 0.37 + floor(time * 1.3) * 0.25) * 4)
  put(isBulb2, hue2 < 1 ? 1 : hue2 < 2 ? 0.35 : hue2 < 3 ? 1 : 0.5, hue2 < 1 ? 0.42 : hue2 < 2 ? 0.85 : hue2 < 3 ? 0.86 : 1, hue2 < 1 ? 0.5 : hue2 < 2 ? 1 : hue2 < 3 ? 0.4 : 0.6)

  // Candles on the cake.
  const cake = gx - floor(cols * 0.385)
  put(abs(cake) < 5 && fract((cake + 5) / 3) < 0.34 && gy >= ROOF + 24 && gy < ROOF + 27, 0.6, 0.85, 1)
  put(abs(cake) < 5 && fract((cake + 5) / 3) < 0.34 && gy >= ROOF + 27 && gy < ROOF + 29 && hash(gx + floor(time * 8), gy) > 0.25, 1, 0.8, 0.3)

  // One Clawd at twice the grid, about the middle of its feet: four legs, a blocky body, arms at its
  // sides or up, dark eyes that blink, and a striped party hat with a pompom.
  const clawd = (ox: number, oy: number, hatR: number, hatG: number, hatB: number, arms: number, seed: number) => {
    const cx = floor(ox / 2)
    const cy = floor(oy / 2)
    if (cx >= -8 && cx < 8 && cy >= 0 && cy < 15) {
      const isBody = cy >= 2 && cy < 8 && cx >= -5 && cx < 5
      const leftAt = arms > 0.5 ? 6 : 4
      const rightAt = arms > 1.5 || arms < 0.5 ? (arms > 1.5 ? 6 : 4) : 4
      const isArm = cx < 0 ? cx >= -7 && (cy === leftAt || cy === leftAt + 1) : cx < 7 && (cy === rightAt || cy === rightAt + 1)
      put(cy < 2 && (cx === -4 || cx === -2 || cx === 1 || cx === 3), 0.77, 0.39, 0.25)
      put(isBody || isArm, 0.85, 0.47, 0.34)
      const isShut = fract(time / 4.3 + seed) < 0.035
      put(isBody && (cy === 5 || (cy === 6 && !isShut)) && (cx === -3 || cx === 2), 0.08, 0.06, 0.12)
      const half = 3.6 - (cy - 8) * 0.6
      const isHat = cy >= 8 && cy < 13 && abs(cx + 0.5) < half
      const isStripe = fract((cx + cy) / 3 + 0.1) < 0.34
      put(isHat, isStripe ? 1 : hatR, isStripe ? 0.96 : hatG, isStripe ? 0.9 : hatB)
      put(cy >= 13 && cx >= -1 && cx < 1, 1, 0.9, 0.5)
    }
  }
  const up = max(cheer, jump) > 0.05
  const hopOf = (k: number) => (up ? floor(7 * abs(sin(time * 5.2 + k * 0.9))) : 0)

  // With a sparkler, waving it to and fro.
  const c1 = floor(cols * 0.182)
  const h1 = hopOf(0)
  clawd(gx - c1, gy - ROOF - h1, 1, 0.42, 0.62, 2, 0.1)
  const tipX = c1 + 21 + floor(4 * sin(time * 3))
  const tipY = ROOF + h1 + 27
  const sx = gx - tipX
  const sy = gy - tipY
  put(abs(sx - (sy * (tipX - c1 - 14)) / 12) < 0.8 && sy < 0 && sy > -13, 0.7, 0.7, 0.76)
  const spark = sx * sx + sy * sy
  put(spark < 46 && (min(abs(sx), abs(sy)) < 1 || abs(abs(sx) - abs(sy)) < 1) && hash(gx + floor(time * 15), gy) > 0.3 + spark * 0.012, 1, 0.9, 0.5)
  put(spark < 4, 1, 1, 0.92)
  // Blowing a party horn that rolls out and back.
  const c2 = floor(cols * 0.318)
  const h2 = hopOf(1)
  clawd(gx - c2, gy - ROOF - h2, 0.36, 0.72, 1, 0, 0.35)
  const blow = up ? 0.5 + 0.5 * sin(time * 8) : clamp(sin(time * 1.7) * 2.2, 0, 1)
  const long = 3 + floor(15 * blow)
  put(box(c2 + 10, ROOF + h2 + 8, c2 + 10 + long, ROOF + h2 + 11), fract((gx - c2) / 5) < 0.5 ? 1 : 0.4, fract((gx - c2) / 5) < 0.5 ? 0.83 : 0.85, fract((gx - c2) / 5) < 0.5 ? 0.3 : 0.6)
  // Dancing behind the middle of the chat.
  const c3 = floor(cols * 0.58) + floor(5 * sin(time * 1.9))
  clawd(gx - c3, gy - ROOF - max(hopOf(2), floor(2 * abs(sin(time * 3.8)))), 0.62, 0.45, 1, fract(time * 0.95) < 0.5 ? 1 : 0, 0.55)
  // Holding three balloons.
  const c4 = floor(cols * 0.842)
  const h4 = hopOf(3)
  clawd(gx - c4, gy - ROOF - h4, 1, 0.78, 0.28, 1, 0.72)
  for (const k of range(3)) {
    const lx = c4 - 15 - (k - 1) * 9 + floor(2 * sin(time * 0.9 + k * 1.4))
    const ly = ROOF + h4 + 40 + k * 4 - abs(k - 1) * 3
    const ux = gx - lx
    const uy = gy - ly
    const t = (gy - ROOF - h4 - 15) / (ly - 7 - ROOF - h4 - 15)
    put(t > 0 && t < 1 && abs(gx - (c4 - 13 + (lx - c4 + 13) * t)) < 0.7, 0.8, 0.8, 0.86)
    const oval = ux * ux * 1.25 + uy * uy * 0.85
    put(oval < 40, k < 1 ? 1 : k < 2 ? 0.4 : 1, k < 1 ? 0.4 : k < 2 ? 0.78 : 0.82, k < 1 ? 0.5 : k < 2 ? 1 : 0.35)
    put(oval < 40 && (ux + 2) * (ux + 2) + (uy - 3) * (uy - 3) < 3, 1, 0.97, 0.97)
    put(abs(ux) < 1 && uy >= -8 && uy < -6, 0.8, 0.5, 0.5)
  }
  // Arms up and cheering.
  const c5 = floor(cols * 0.942)
  clawd(gx - c5, gy - ROOF - max(hopOf(4), fract(time / 3) < 0.3 ? floor(4 * abs(sin(time * 7))) : 0), 0.45, 0.92, 0.6, 2, 0.9)

  // Confetti: a little all night, plenty at midnight, and more round a pointer.
  const much = max(0.1 + 0.55 * cheer, scatter)
  const fall = gy + time * 15
  const line = floor(fall / 11)
  const sway = 3 * sin(time * 1.1 + line)
  const lane = floor((gx + sway) / 10)
  const bit = hash(lane + 5, line + 61)
  const qx = floor(gx + sway) - lane * 10 - floor(fract(bit * 29.3) * 8)
  const qy = floor(fall) - line * 11 - floor(fract(bit * 71.9) * 9)
  const flat = fract(time * 1.6 + bit * 9) < 0.5 ? 1 : 0
  const hue3 = floor(fract(bit * 91) * 4)
  put(bit < much && qx >= 0 && qx < 1 + flat && qy >= 0 && qy < 2 - flat, hue3 < 1 ? 1 : hue3 < 2 ? 0.4 : hue3 < 3 ? 1 : 0.55, hue3 < 1 ? 0.45 : hue3 < 2 ? 0.8 : hue3 < 3 ? 0.86 : 1, hue3 < 1 ? 0.6 : hue3 < 2 ? 1 : hue3 < 3 ? 0.4 : 0.65)
  return vec4(r, g, b, shine)
})

const eve = picture(p => {
  const px = size.y / ROWS
  const cols = size.x / px
  const gx = min(floor(p.point.x / px), WIDE - 1)
  const gy = min(floor(p.point.y / px), ROWS - 1)
  const c = party.at(vec2(gx, gy))
  const clock = time - floor(time / COUNT) * COUNT
  const cheer = clock > LANDS ? clamp((COUNT - clock) / 1.5, 0, 1) : 0
  // The ball's light, the year's, and the sky brighter while the fireworks are thick.
  const bx = p.point.x / px - cols * TOWER_AT
  const by = p.point.y / px - 136 + 40 * clamp(clock / LANDS, 0, 1)
  const orb = (0.34 + 0.3 * cheer) / (1 + (bx * bx + by * by) / 160)
  const yx = max(abs(p.point.x / px - cols * YEAR_AT) - 20, 0)
  const yy = max(abs(p.point.y / px - 108) - 7, 0)
  const sign = (0.2 + 0.16 * cheer) / (1 + (yx * yx + yy * yy) / 130)
  const sky = cheer * 0.07 * (0.6 + 0.4 * sin(time * 7)) * clamp(p.point.y / size.y, 0, 1)
  const ex = p.point.x / size.x - 0.5
  const ey = p.point.y / size.y - 0.5
  const frame = 1 - 0.5 * (ex * ex + ey * ey)
  // Quieter behind the chat, so its words stay easy to read.
  const calm = 1 - 0.36 * smoothstep(0.3, 0.38, p.point.x / size.x) * (1 - smoothstep(0.78, 0.86, p.point.x / size.x))
  return vec4(min(c.x + orb * 0.6 + sign + sky * 1.2, 1) * frame * calm, min(c.y + orb * 0.75 + sign * 0.72 + sky * 0.8, 1) * frame * calm, min(c.z + orb + sign * 0.3 + sky, 1) * frame * calm, 1)
})

export default shader({ fps: 30, passes: [town, party, eve] })
