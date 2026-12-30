// The night drive of the detective game: a street that comes towards you, drawn by code. drive(canvas, { back, still }) gives { frame(ms), turn('L' | 'S' | 'R'), gap(0 to 1), done() }.
// frame() is called by the game with the time that has passed, so the pause button stops it.
const ROAD = 4.6, EYE = 1.35, FAR = 150;
const rnd = s => () => (s = s * 16807 % 2147483647) / 2147483647;
export function drive(canvas, { back = null, still = false } = {}) {
  const g = canvas.getContext?.('2d'), R = rnd(11); let W = 0, H = 0, way = 0, speed = 15, curve = 0, head = 0, move = null, far = .75, want = .75, t = 0;
  const HOUSES = [...Array(26)].map((_, i) => ({ side: i % 2 ? 1 : -1, z: (i >> 1) * 13, tall: 7 + R() * 16, tone: R(), lit: [...Array(60)].map(() => R()) })), SNOW = [...Array(90)].map(() => ({ x: (R() - .5) * 26, y: R() * 9, z: R() * 40 + 1 })), LEN = 13 * 13;
  const size = () => { const r = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = canvas.width = Math.round(r.width * d) || 0; H = canvas.height = Math.round(r.height * d) || 0; };
  const bend = z => curve * z * z * .011, at = (x, y, z) => { const f = Math.max(W, H * .55); return [W / 2 + f * (x + bend(z)) / z, H * .4 + f * (EYE - y) / z]; };
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k)), css = (c, o = 1) => `rgba(${c},${o})`, FOG = [20, 27, 52], fog = (c, z) => mix(c, FOG, Math.min(1, z / 95));
  const quad = (a, b, c, d, fill) => { g.fillStyle = fill; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.lineTo(...d); g.fill(); };
  const glow = (x, y, r, c, o) => { if (r < .5) return; const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, css(c, o)); k.addColorStop(.35, css(c, o * .35)); k.addColorStop(1, css(c, 0)); g.fillStyle = k; g.fillRect(x - r, y - r, r * 2, r * 2); };
  function house(h, z) {
    const a = Math.max(2.2, z), b = z + 11.5; if (b < 2.4) return; const s = h.side, X = s * 8.4, wall = mix([34, 36, 50], [58, 44, 40], h.tone);
    if (z > 2.2) quad(at(X, 0, z), at(X, h.tall, z), at(X + s * 14, h.tall, z), at(X + s * 14, 0, z), css(fog(mix(wall, [0, 0, 0], .35), z)));
    quad(at(X, 0, a), at(X, h.tall, a), at(X, h.tall, b), at(X, 0, b), css(fog(wall, (a + b) / 2)));
    const rows = Math.floor(h.tall / 3); for (let i = 0; i < 4; i++) for (let j = 0; j < rows; j++) {
      const u = z + 1.2 + i * 2.6, v = u + 1.4, y = 1.2 + j * 3, k = h.lit[(i * 9 + j) % 60]; if (u < 2.3) continue; const shop = j === 0;
      quad(at(X, shop ? .5 : y, u), at(X, y + 1.6, u), at(X, y + 1.6, v), at(X, shop ? .5 : y, v), k > .52 ? css(fog(k > .9 ? [190, 215, 255] : [255, 196, 118], u * .55), .55 + k * .4) : css(fog([22, 26, 40], u)));
    }
  }
  function car(z, x) {      // seen from behind, in the light of our lamps
    const [cx, y] = at(x, 0, z), k = Math.max(W, H * .55) / z, w = 1.8 * k, h = 1.42 * k, L = cx - w / 2, lit = Math.max(.12, 1 - z / 42);
    g.fillStyle = 'rgba(0,0,0,.6)'; g.beginPath(); g.ellipse(cx, y, w * .56, h * .09, 0, 0, 7); g.fill();
    for (const s of [0, 1]) { g.fillStyle = '#08090c'; g.fillRect(L + (s ? w * .8 : w * .04), y - h * .22, w * .16, h * .22); }
    const p = g.createLinearGradient(0, y - h, 0, y), c = v => css([v, v, v * 1.12].map(q => Math.round(q * lit))); p.addColorStop(0, c(120)); p.addColorStop(.42, c(70)); p.addColorStop(.5, c(150)); p.addColorStop(.75, c(78)); p.addColorStop(1, c(24));
    g.fillStyle = p; g.beginPath(); g.moveTo(L + w * .02, y - h * .16); g.quadraticCurveTo(L - w * .01, y - h * .58, L + w * .1, y - h * .62); g.quadraticCurveTo(L + w * .17, y - h * .98, L + w * .28, y - h); g.lineTo(L + w * .72, y - h); g.quadraticCurveTo(L + w * .83, y - h * .98, L + w * .9, y - h * .62); g.quadraticCurveTo(L + w * 1.01, y - h * .58, L + w * .98, y - h * .16); g.closePath(); g.fill();
    const q = g.createLinearGradient(L, y - h, L + w, y - h * .6); q.addColorStop(0, '#0a0d14'); q.addColorStop(.55, css([50, 60, 84])); q.addColorStop(1, '#0a0d14'); g.fillStyle = q; g.beginPath(); g.moveTo(L + w * .17, y - h * .65); g.lineTo(L + w * .27, y - h * .93); g.lineTo(L + w * .73, y - h * .93); g.lineTo(L + w * .83, y - h * .65); g.fill();
    g.fillStyle = '#05070b'; g.beginPath(); g.ellipse(cx - w * .16, y - h * .69, w * .06, h * .12, 0, 0, 7); g.fill();      // the head of the driver
    g.fillStyle = css([215, 218, 226].map(v => v * Math.max(.3, lit) | 0)); g.fillRect(cx - w * .13, y - h * .37, w * .26, h * .1);
    for (const s of [-1, 1]) { g.fillStyle = '#ff2a2e'; g.fillRect(cx + s * w * .4 - w * .08, y - h * .52, w * .16, h * .1); g.fillStyle = '#ffb0a0'; g.fillRect(cx + s * w * .4 - w * .05, y - h * .495, w * .1, h * .045); glow(cx + s * w * .4, y - h * .47, w * .7, [255, 40, 40], .75); }
    glow(cx, y + h * .06, w * .9, [255, 40, 40], .2);
  }
  function draw() {
    if (!g || !W) return; const hy = H * .4; g.globalCompositeOperation = 'source-over'; const sky = g.createLinearGradient(0, 0, 0, hy); sky.addColorStop(0, '#0b1230'); sky.addColorStop(1, '#2b3157'); g.fillStyle = sky; g.fillRect(0, 0, W, hy + 2);
    if (back?.width) { const h = H * .5, w = h * back.width / back.height, x = ((head * W * .5) % w + w) % w; g.globalAlpha = .75; for (let i = -1; i * w - w + x < W; i++) g.drawImage(back, i * w + x, hy - h * .8, w + 1, h); g.globalAlpha = 1; }
    const gr = g.createLinearGradient(0, hy, 0, H); gr.addColorStop(0, css(FOG)); gr.addColorStop(.25, '#1b1f2e'); gr.addColorStop(1, '#0c0e15'); g.fillStyle = gr; g.fillRect(0, hy, W, H);
    // the road, slice by slice, wet and a little shiny, with snow at its edges
    const Z = [FAR, 110, 82, 62, 48, 37, 29, 23, 18, 14, 11, 8.5, 6.5, 5, 3.8, 2.9, 2.2]; for (let i = 0; i + 1 < Z.length; i++) { const a = Z[i], b = Z[i + 1];
      for (const s of [-8.4, ROAD]) quad(at(s, 0, a), at(s + 8.4 - ROAD, 0, a), at(s + 8.4 - ROAD, 0, b), at(s, 0, b), css(fog([70, 77, 100], a * .7))); }
    const wet = g.createLinearGradient(0, hy, 0, H); [[0, FOG], [.06, [30, 35, 56]], [.2, [38, 41, 54]], [.6, [26, 28, 37]], [1, [14, 15, 21]]].forEach(([k, c]) => wet.addColorStop(k, css(c))); g.fillStyle = wet; g.beginPath(); Z.forEach(z => g.lineTo(...at(-ROAD, 0, z))); [...Z].reverse().forEach(z => g.lineTo(...at(ROAD, 0, z))); g.fill();
    for (let i = 0; i < 24; i++) { const z = i * 6 - way % 6 + 2.4, e = z + 2.6; if (z < 2.3) continue; quad(at(-.09, .01, z), at(.09, .01, z), at(.09, .01, e), at(-.09, .01, e), css(fog([225, 215, 170], z * .8), .9)); }
    const things = HOUSES.map(h => ({ z: ((h.z - way) % LEN + LEN) % LEN - 11, h })); for (let i = 0; i < 12; i++) things.push({ z: ((i * 15 - way) % 180 + 180) % 180, lamp: i % 2 ? 1 : -1 });
    things.push({ z: 7 + far * 30, car: 1 }); things.sort((a, b) => b.z - a.z);
    for (const q of things) {
      if (q.h) house(q.h, q.z); else if (q.car) car(q.z, 1.1 + Math.sin(t * .9) * .15);
      else if (q.z > 2.5 && q.z < 120) { const s = q.lamp, a = at(s * 5.6, 0, q.z), b = at(s * 5.6, 5.2, q.z), c = at(s * 4.2, 5.4, q.z); g.strokeStyle = css(fog([70, 74, 88], q.z)); g.lineWidth = Math.max(1, W * .1 / q.z); g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.stroke(); glow(c[0], c[1], W * 1.7 / q.z, [255, 190, 110], .9); const [fx, fy] = at(s * 4.2, 0, q.z); g.save(); g.translate(fx, fy); g.scale(1, .22); glow(0, 0, W * 3.4 / q.z, [255, 180, 95], .34); g.restore(); }
    }
    g.save(); g.translate(W / 2, H * .72); g.scale(1, .5); glow(0, 0, W * .75, [255, 240, 205], .2); g.restore();      // our own lamps on the road
    g.fillStyle = '#fff'; for (const s of SNOW) { const z = ((s.z - way * .9) % 40 + 40) % 40 + 1, [x, y] = at(s.x, s.y, z); if (y > H * .8) continue; g.globalAlpha = Math.min(.85, 7 / z); g.beginPath(); g.arc(x, y, Math.min(6, Math.max(.7, W * .012 / z * 2)), 0, 7); g.fill(); } g.globalAlpha = 1;
  }
  size(); const grow = window.ResizeObserver ? new window.ResizeObserver(() => { size(); draw(); }) : null; grow?.observe(canvas);
  return {
    turn(d) { move = { d, at: t }; }, gap(v) { want = v; }, done() { grow?.disconnect(); },
    frame(ms) {
      const s = ms / 1000; t += s; let k = 0; if (move) { const p = (t - move.at) / 1.5; if (p >= 1) move = null; else k = Math.sin(Math.PI * p); }
      const d = move?.d, dir = d === 'L' ? -1 : d === 'R' ? 1 : 0; if (still) { far = want; return draw(); }
      curve = dir * k; head -= dir * k * s * 1.1; speed = 15 + (d === 'S' ? k * 16 : 0); way += speed * s; far += (want - far) * Math.min(1, s * 1.6); draw();
    },
  };
}
