// The look of the lesson clips: illustrated scenes made of coloured dots on black, and captions that light up with the
// voice. Loaded after the studio's engine.js. Frame: 1080×1920. Everything is a function of t, so a clip always
// renders the same.
//
// A scene is drawn small on a hidden canvas (`o`), with ordinary shapes and shading, in a 1080×1080 space; stage()
// turns each of its pixels into a dot. What must be read (a speech bubble, the word on a flag) goes through over(),
// which draws it sharp on top, in the same space.
const INK = { white: '#F2F5F3', muted: '#7C8F84', green: '#4BF58A', amber: '#FFB547', cyan: '#62D6E8', red: '#FF5F6D', pink: '#FF8FBC', grey: '#A9B8B0' };
const { white, grey, green, amber, cyan, red, pink } = INK;
SHOW_CAPTIONS = false; // the engine's one-line captions are for 16:9: ours are below
BACKGROUNDS.dots = { canvas: true, draw: () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, 1080, 1920); } };

const font = (size, bold = true) => `${bold ? 700 : 400} ${size}px JBM`;
function label(text, x, y, { size = 30, color = INK.white, align = 'center', alpha = 1 } = {}) {
  g.save();
  g.globalAlpha *= alpha;
  g.font = font(size); g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(text, x, y);
  g.restore();
}

// ---------- the stage ----------
const CELL = 7, SIDE = Math.ceil(1080 / CELL), TOP = 170;
const small = document.createElement('canvas');
small.width = small.height = SIDE;
const o = small.getContext('2d', { willReadFrequently: true });
let OVER = [];
const over = f => OVER.push(f);
const CAM = { x: 540, y: 540, z: 1 };
const camTo = (a, b, p) => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), z: lerp(a.z, b.z, p) });
function stage(draw, cam = CAM) {
  OVER = [];
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.globalAlpha = 1; o.fillStyle = '#000'; o.fillRect(0, 0, SIDE, SIDE);
  o.setTransform(cam.z / CELL, 0, 0, cam.z / CELL, (540 - cam.x * cam.z) / CELL, (540 - cam.y * cam.z) / CELL);
  o.lineCap = o.lineJoin = 'round';
  draw();
  const px = o.getImageData(0, 0, SIDE, SIDE).data;
  for (let j = 0; j < SIDE; j++) for (let i = 0; i < SIDE; i++) {
    const k = (j * SIDE + i) * 4, m = Math.max(px[k], px[k + 1], px[k + 2]);
    if (m < 18) continue;
    const b = 255 / m;
    g.fillStyle = `rgb(${px[k] * b | 0},${px[k + 1] * b | 0},${px[k + 2] * b | 0})`;
    g.beginPath(); g.arc((i + 0.5) * CELL, TOP + (j + 0.5) * CELL, CELL * 0.53 * Math.pow(m / 255, 0.6), 0, 7); g.fill();
  }
  g.save();
  g.beginPath(); g.rect(0, TOP, 1080, 1080); g.clip();
  g.translate(540 - cam.x * cam.z, TOP + 540 - cam.y * cam.z); g.scale(cam.z, cam.z);
  OVER.forEach(f => f());
  g.restore();
}

// A solid with light from the upper left: black behind (it hides what is under it), then the shading.
const tone = (hex, k) => { const n = parseInt(hex.slice(1), 16); return `rgb(${(n >> 16) * k | 0},${(n >> 8 & 255) * k | 0},${(n & 255) * k | 0})`; };
function solid(path, color, x, y, r, { hi = 1, lo = 0.16 } = {}) {
  o.beginPath(); path();
  const s = o.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.05, x, y, r * 1.25);
  s.addColorStop(0, tone(color, hi)); s.addColorStop(1, tone(color, hi * lo));
  o.fillStyle = s; o.fill();
}
const circle = (x, y, r) => () => o.arc(x, y, r, 0, 7);
const block = (x, y, w, h, r) => () => o.roundRect(x, y, w, h, r);
function line(pts, w, color) { o.strokeStyle = color; o.lineWidth = w; o.beginPath(); pts.forEach(([x, y], i) => (i ? o.lineTo(x, y) : o.moveTo(x, y))); o.stroke(); }
function at(x, y, s, draw, flip = 1) { o.save(); o.translate(x, y); o.scale(s * flip, s); draw(); o.restore(); }
const ground = (y = 960) => { for (let x = 20; x < 1080; x += 28) { o.fillStyle = tone(INK.grey, 0.35); o.fillRect(x, y + 8, 12, 7); } };

// ---------- the cast (x, y: where they stand) ----------
// A customer, from the waist up. mood: -1 sad … 1 happy.
function person(x, y, s, t, { mood = 0, phone = true, light = 1, color = INK.pink, mask = false } = {}) {
  at(x, y + Math.sin(t * 2) * 4, s, () => {
    solid(() => { o.moveTo(-150, 0); o.quadraticCurveTo(-150, -190, -50, -205); o.lineTo(50, -205); o.quadraticCurveTo(150, -190, 150, 0); }, color, -20, -110, 170, { hi: 0.75 * light });
    solid(block(-26, -245, 52, 60, 20), INK.white, 0, -220, 50, { hi: 0.6 * light });
    solid(() => { o.ellipse(0, -330, 124, 132, 0, 0, 7); }, color, -20, -370, 130, { hi: 0.9 * light });           // hair
    solid(() => { o.roundRect(-124, -330, 44, 170, 22); o.roundRect(80, -330, 44, 170, 22); }, color, 0, -300, 150, { hi: 0.8 * light });
    solid(() => { o.ellipse(0, -310, 86, 98, 0, 0, 7); }, INK.white, -10, -320, 105, { hi: light, lo: 0.45 });       // face
    if (mask) { o.fillStyle = '#000'; o.beginPath(); o.roundRect(-92, -352, 184, 58, 20); o.fill(); }
    o.fillStyle = mask ? INK.white : '#000';
    const blink = (t % 3.1) < 0.12 ? 0.2 : 1;
    for (const e of [-32, 32]) { o.beginPath(); o.ellipse(e, -322, 12, 15 * blink, 0, 0, 7); o.fill(); }
    o.strokeStyle = '#000'; o.lineWidth = 12; o.beginPath();
    o.moveTo(-34, -264 - mood * 10); o.quadraticCurveTo(0, -264 + mood * 26, 34, -264 - mood * 10); o.stroke();
    if (mood < 0) { line([[-50, -352], [-22, -362]], 9, '#000'); line([[50, -352], [22, -362]], 9, '#000'); }
    if (phone) { line([[120, -60], [175, -130]], 44, tone(color, 0.6 * light)); solid(block(140, -235, 74, 130, 14), INK.cyan, 177, -180, 80, { hi: light, lo: 0.5 }); }
  });
}
// Your agent. walk: 0 still … 1 walking; dir: 1 right, -1 left; arms: 1 up in the air.
function robot(x, y, s, t, { walk = 0, dir = 1, arms = 0, carry, light = 1, eyes = 1, color = INK.green } = {}) {
  const step = Math.sin(t * 13) * walk, hop = Math.abs(Math.cos(t * 13)) * 10 * walk + Math.sin(t * 2.4) * 3 * (1 - walk);
  const body = tone(color, 0.62 * light);
  at(x, y, s, () => {
    line([[-30, -110 - hop], [-30 + step * 40, -8 - Math.max(0, step) * 22]], 34, body);
    line([[30, -110 - hop], [30 - step * 40, -8 - Math.max(0, -step) * 22]], 34, body);
    o.translate(0, -hop);
    line([[-66, -215], [-104 - 10 * arms, -150 - 130 * arms]], 28, body);
    solid(block(-72, -250, 144, 150, 34), color, -10, -185, 120, { hi: light });
    solid(circle(0, -175, 22), INK.white, 0, -175, 24, { hi: light * (0.55 + 0.45 * Math.sin(t * 5)), lo: 0.6 });
    line([[0, -400], [0, -445]], 10, body); solid(circle(0, -452, 18), color, 0, -452, 20, { hi: light, lo: 0.6 });
    solid(block(-92, -402, 184, 138, 46), color, -20, -345, 140, { hi: light });
    o.fillStyle = '#000'; o.beginPath(); o.roundRect(-58, -374, 138, 82, 30); o.fill();
    const blink = (t % 2.7) < 0.1 ? 0.15 : 1;
    o.fillStyle = tone(INK.white, light * eyes);
    for (const e of [-18, 40]) { o.beginPath(); o.ellipse(e, -333, 15, 21 * blink, 0, 0, 7); o.fill(); }
    if (carry) { line([[60, -205], [130, -190]], 28, body); } else line([[66, -215], [104 + 10 * arms, -150 - 130 * arms]], 28, body);
  }, dir);
  if (carry) carry(x + 165 * s * dir, y - 200 * s - hop);
}
// Claude: a ball of light. talk: 0..1 how much it is saying.
function claude(x, y, r, t, { talk = 0, light = 1 } = {}) {
  for (let i = 0; i < 2; i++) {                                    // halos that swell as it talks
    o.strokeStyle = tone(INK.cyan, (0.5 - i * 0.22) * light * (0.6 + 0.4 * talk)); o.lineWidth = 9;
    o.beginPath(); o.arc(x, y, r * (1.14 + i * 0.13) + talk * 12 * Math.sin(t * 11 - i * 1.4), 0, 7); o.stroke();
  }
  for (let i = 0; i < 3; i++) {                                    // and three sparks going round it
    const a = t * 1.1 + i * 2.1; solid(circle(x + Math.cos(a) * r * 1.27, y + Math.sin(a) * r * 1.27, 13), INK.white, x, y, r, { hi: light, lo: 0.8 });
  }
  solid(circle(x, y, r), INK.cyan, x + Math.cos(t) * r * 0.25, y + Math.sin(t * 0.8) * r * 0.2, r, { hi: light, lo: 0.1 });
  over(() => label('Claude', x, y + r * 1.55, { size: 34, color: INK.cyan, alpha: light }));
}
// The flag: stop_reason. up: 0..1 how far it has been hoisted.
function flag(x, y, h, t, text, color, { up = 1, size = 44, light = 1, rays = 0 } = {}) {
  line([[x, y], [x, y - h]], 14, tone(INK.white, 0.8 * light));
  solid(circle(x, y - h, 16), INK.white, x, y - h, 18, { hi: light, lo: 0.6 });
  if (rays > 0) for (let i = 0; i < 3; i++) {
    const q = (t * 0.7 + i / 3) % 1;
    o.strokeStyle = tone(color, (1 - q) * 0.6 * rays); o.lineWidth = 10; o.beginPath(); o.arc(x + 130, y - h + 70, 150 + q * 220, 0, 7); o.stroke();
  }
  if (up <= 0) return;
  over(() => {
    g.save();
    g.font = font(size);
    const w = g.measureText(text).width + size * 1.3, hh = size * 2.4, y0 = y - h * up + 24 * up, wave = q => Math.sin(q * 5 - t * 6) * 11 * q;
    g.globalAlpha *= light;
    g.fillStyle = color; g.beginPath(); g.moveTo(x + 7, y0);
    for (let q = 0; q <= 1; q += 0.05) g.lineTo(x + 7 + q * w, y0 + wave(q));
    for (let q = 1; q >= 0; q -= 0.05) g.lineTo(x + 7 + q * w, y0 + hh + wave(q));
    g.closePath(); g.fill();
    g.fillStyle = '#000'; g.textBaseline = 'middle';
    let cx = x + 7 + size * 0.65;
    for (const ch of text) { g.fillText(ch, cx, y0 + hh / 2 + wave((cx - x) / w)); cx += g.measureText(ch).width; }
    g.restore();
  });
}
function coin(x, y, r, t, { spin = 1, light = 1, half = 0 } = {}) {
  const k = Math.max(0.14, Math.abs(Math.cos(t * 2.6 * spin)));
  for (const side of half ? [-1, 1] : [0]) {
    o.save();
    o.translate(x + side * half * r * 0.55, y + half * half * r * 0.7); o.rotate(side * half * 0.5);
    if (side) { o.beginPath(); o.rect(side < 0 ? -r * 2 : 0, -r * 2, r * 2, r * 4); o.clip(); }
    o.scale(half ? 1 : k, 1);
    solid(circle(0, 0, r), INK.amber, 0, 0, r, { hi: light, lo: 0.45 });
    o.strokeStyle = '#000'; o.lineWidth = r * 0.09; o.beginPath(); o.arc(0, 0, r * 0.78, 0, 7); o.stroke();
    o.fillStyle = '#000'; o.font = font(r * 1.25); o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText('$', 0, r * 0.06);
    o.restore();
  }
}
function envelope(x, y, s = 1) {
  solid(block(x - 62 * s, y - 42 * s, 124 * s, 84 * s, 8), INK.white, x, y, 80 * s, { lo: 0.6 });
  line([[x - 58 * s, y - 36 * s], [x, y + 8 * s], [x + 58 * s, y - 36 * s]], 9 * s, '#000');
}
// The vault, with the money in it. open: 0..1; spin: the wheel's turn.
function vault(x, y, s, t, { open = 0, spin = 0, money = true, light = 1 } = {}) {
  at(x, y, s, () => {
    solid(block(-200, -400, 400, 400, 36), INK.grey, -40, -240, 300, { hi: 0.55 * light });
    for (const k of [-130, 130]) solid(block(k - 35, -14, 70, 26, 6), INK.grey, k, 0, 40, { hi: 0.5 * light });
    o.fillStyle = '#000'; o.beginPath(); o.arc(0, -205, 158, 0, 7); o.fill();
    if (money) coin(0, -205, 88, t, { spin: open > 0.5 ? 1 : 0, light });
    const w = 1 - open * 0.86;
    o.translate(-158 * (1 - w), -205); o.scale(w, 1);
    o.strokeStyle = tone(INK.grey, 0.9 * light); o.lineWidth = 42; o.beginPath(); o.arc(0, 0, 132, 0, 7); o.stroke();
    for (let i = 0; i < 4; i++) { const a = spin + i * Math.PI / 2; line([[Math.cos(a) * 92, Math.sin(a) * 92], [Math.cos(a) * 150, Math.sin(a) * 150]], 24, tone(INK.white, light)); }
  });
}
// What someone says. Its tail points down at `tail` (x).
function bubble(x, y, lines, tail, { k = 1, light = 1, size = 40, color = INK.white } = {}) {
  if (k <= 0) return;
  over(() => {
    g.save();
    g.font = font(size);
    const w = Math.max(...lines.map(l => g.measureText(l).width)) + 70, h = lines.length * size * 1.35 + 44;
    g.translate(tail, y + h / 2 + 46); g.scale(k, k); g.translate(-tail, -(y + h / 2 + 46));
    g.globalAlpha *= light;
    g.fillStyle = color;
    g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 36); g.fill();
    g.beginPath(); g.moveTo(tail - 26, y + h / 2 - 2); g.lineTo(tail + 26, y + h / 2 - 2); g.lineTo(tail, y + h / 2 + 44); g.fill();
    lines.forEach((l, i) => label(l, x, y + (i - (lines.length - 1) / 2) * size * 1.35 + 2, { size, color: '#000' }));
    g.restore();
  });
}
const pop = (t, when) => ease(t, when, 0.28, E.back);

// ---------- moving ----------
const walkTo = (t, a, dur, x0, x1) => ({ x: lerp(x0, x1, ease(t, a, dur, E.inOut)), walk: t > a && t < a + dur ? 1 : 0, dir: Math.sign(x1 - x0) || 1 });
// Little sparks flying out of a point.
const sparks = (x, y, t, when, color, n = 26) => {
  const p = prog(t, when, when + 1.1), R = rng(5);
  if (p <= 0 || p >= 1) return;
  for (let i = 0; i < n; i++) { const a = R() * 6.28, d = 120 + R() * 330; o.fillStyle = tone(color, 1 - p); o.beginPath(); o.arc(x + Math.cos(a) * d * E.out(p), y + Math.sin(a) * d * E.out(p) + 160 * p * p, 12, 0, 7); o.fill(); }
};
// Something thrown from a to b in an arc: draw(x, y, p) while it flies, and after it lands if `stay`.
const fly = (t, when, dur, [x0, y0], [x1, y1], draw, { arc = 160, stay = false } = {}) => {
  const p = ease(t, when, dur, E.inOut);
  if (t < when || (p >= 1 && !stay)) return;
  draw(lerp(x0, x1, p), lerp(y0, y1, p) - Math.sin(p * Math.PI) * arc, p);
};

// ---------- props ----------
// A card with a word or two: an order, a tag. The only text in a scene besides speech, signs and flags.
function slip(x, y, text, color = INK.white, { size = 34, k = 1, light = 1, rot = 0 } = {}) {
  if (k <= 0) return;
  over(() => {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); g.globalAlpha *= light;
    g.font = font(size);
    const w = g.measureText(text).width + size * 1.1, h = size * 1.9;
    g.fillStyle = color; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, size * 0.3); g.fill();
    label(text, 0, 2, { size, color: '#000' });
    g.restore();
  });
}
const ask = (x, y, size = 120, color = INK.red, alpha = 1) => over(() => label('?', x, y, { size, color, alpha }));
const zzz = (x, y, t, k = 1) => k > 0 && over(() => label('z'.repeat(1 + Math.floor(t * 2) % 3), x, y, { size: 70, color: grey, alpha: k }));
// A beam of light from (x, y) towards `a` (radians), `open` wide.
function beam(x, y, a, len, open, color, k = 1) {
  if (k <= 0) return;
  const s = o.createRadialGradient(x, y, 10, x, y, len);
  s.addColorStop(0, tone(color, 0.75 * k)); s.addColorStop(1, tone(color, 0.12 * k));
  o.fillStyle = s; o.beginPath(); o.moveTo(x, y); o.arc(x, y, len, a - open / 2, a + open / 2); o.fill();
}
const ring = (x, y, r, color, k = 1, w = 12) => { if (k > 0 && r > 0) { o.strokeStyle = tone(color, k); o.lineWidth = w; o.beginPath(); o.arc(x, y, r, 0, 7); o.stroke(); } };
function dotted(x0, y0, x1, y1, color, t = 0, r = 7, gap = 34) {
  const d = Math.hypot(x1 - x0, y1 - y0);
  o.fillStyle = color;
  for (let q = (t * 70) % gap; q < d; q += gap) { o.beginPath(); o.arc(x0 + (x1 - x0) * q / d, y0 + (y1 - y0) * q / d, r, 0, 7); o.fill(); }
}
const tick = (x, y, s, color, k = 1) => line([[x - 40 * s, y], [x - 10 * s, y + 32 * s], [x + 46 * s, y - 38 * s]], 18 * s, tone(color, k));
const nope = (x, y, s, color = INK.red) => { if (s > 0) for (const d of [-1, 1]) line([[x - 36 * s, y - 36 * s * d], [x + 36 * s, y + 36 * s * d]], 18 * s, color); };
function moon(x, y, r, k = 1) {
  if (k <= 0) return;
  solid(circle(x, y, r), INK.white, x, y, r, { hi: k, lo: 0.6 });
  o.fillStyle = '#000'; o.beginPath(); o.arc(x + r * 0.45, y - r * 0.2, r * 0.85, 0, 7); o.fill();
}
function sun(x, y, r, t, k = 1) {
  if (k <= 0) return;
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + t * 0.3; line([[x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 1.3], [x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6]], 12, tone(INK.amber, k)); }
  solid(circle(x, y, r), INK.amber, x, y, r, { hi: k, lo: 0.6 });
}
// full: 0..1, how many papers are in it.
function folder(x, y, s, { open = 0, light = 1, full = 0 } = {}) {
  at(x, y, s, () => {
    solid(() => { o.roundRect(-150, -190, 130, 60, 14); o.roundRect(-150, -160, 300, 170, 14); }, INK.amber, 0, -90, 190, { hi: 0.6 * light });
    if (open > 0) { o.fillStyle = '#000'; o.beginPath(); o.roundRect(-128, -145, 256, 120, 10); o.fill(); }
    for (let i = Math.ceil(full * 5) - 1; i >= 0; i--) solid(block(-120 + i * 10, -175 - i * 22 * open, 220, 150, 8), INK.white, 0, -130, 170, { hi: light * (1 - i * 0.1), lo: 0.5 });
    solid(() => { o.moveTo(-150, 10); o.lineTo(150, 10); o.lineTo(150 + 46 * open, -130 + 70 * open); o.lineTo(-150 + 46 * open, -130 + 70 * open); o.closePath(); }, INK.amber, 0, -60, 190, { hi: 0.95 * light });
  });
}
function bug(x, y, s, t, { light = 1, flip = 1 } = {}) {
  at(x, y, s, () => {
    for (const k of [-1, 0, 1]) for (const d of [-1, 1]) line([[k * 26, 0], [k * 32 + Math.sin(t * 16 + k * 2) * 8, d * 50]], 10, tone(INK.red, 0.8 * light));
    solid(() => o.ellipse(0, 0, 56, 36, 0, 0, 7), INK.red, 0, 0, 56, { hi: light });
    solid(circle(58, 0, 22), INK.red, 58, 0, 24, { hi: light });
    line([[0, -32], [0, 32]], 7, '#000');
  }, flip);
}
// A sign on a wall, with a line or two of text.
function sign(x, y, lines, { s = 1, light = 1, color = INK.amber } = {}) {
  solid(block(x - 190 * s, y - 95 * s, 380 * s, 190 * s, 22 * s), color, x, y, 260 * s, { hi: light, lo: 0.6 });
  over(() => lines.forEach((l, i) => label(l, x, y + (i - (lines.length - 1) / 2) * 60 * s, { size: 46 * s, color: '#000' })));
}
// The exam's tempting doors, lighting up one after another from `a`.
function doors(t, a, names) {
  ground();
  const w = 1020 / names.length;
  [...names].forEach((k, i) => {
    const x = 540 + (i - (names.length - 1) / 2) * w, on = ease(t, a + 0.35 + i * 0.4, 0.4), h = w * 0.37;
    solid(block(x - h, 260, h * 2, 700, 24), INK.red, x, 560, 440, { hi: 0.25 + 0.65 * on });
    o.fillStyle = '#000'; o.font = font(200); o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(k, x, 470);
    solid(circle(x + h - 38, 660, 15), INK.white, x + h - 38, 660, 16, { lo: 0.6 });
  });
  robot(540, 1010, 0.95, t, { dir: Math.sin(t * 2.5) > 0 ? 1 : -1 });
}

// Big letters made of dots, revealed left to right. `rows`: their height in dots. Frame coordinates.
const SAMPLES = {};
function dotText(text, x, y, width, t, when, { color = INK.white, rows = 20, max = 22 } = {}) {
  if (t < when) return;
  let s = SAMPLES[text + rows];
  if (!s) {
    const k = document.createElement('canvas'), q = k.getContext('2d', { willReadFrequently: true });
    q.font = font(rows);
    const w = k.width = Math.ceil(q.measureText(text).width) + 2, h = k.height = Math.ceil(rows * 1.4);
    q.font = font(rows); q.textBaseline = 'middle'; q.fillStyle = '#fff'; q.fillText(text, 1, h / 2);
    const px = q.getImageData(0, 0, w, h).data, pts = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = px[(j * w + i) * 4 + 3] / 255; if (a > 0.35) pts.push([i, j, a]); }
    s = SAMPLES[text + rows] = { w, h, pts };
  }
  const step = Math.min(max, width / s.w), p = ease(t, when, 0.45) * 1.25;
  g.fillStyle = color;
  for (const [i, j, a] of s.pts) {
    const r = step * 0.47 * a * clamp((p - i / s.w) * 5) * (0.88 + 0.12 * Math.sin(i * 0.5 + j * 0.3 - t * 5));
    if (r > 0.3) { g.beginPath(); g.arc(x + (i - s.w / 2) * step, y + (j - s.h / 2) * step, r, 0, 7); g.fill(); }
  }
}

// ---------- captions: what the voice is saying, each word lighting up as it is said ----------
const SAID = CAPTIONS.map((k, i) => {
  const next = CAPTIONS[i + 1] ? CAPTIONS[i + 1].start : Infinity;
  return { start: k.start, end: next - 0.05, words: WORDS.filter(w => w.s >= k.start - 0.001 && w.s < next - 0.001) };
});
OVERLAYS.push(t => {
  const k = SAID.find(x => t >= x.start - 0.1 && t < x.end);
  if (!k) return;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  g.font = font(58); g.textBaseline = 'middle'; g.textAlign = 'left';
  const sp = g.measureText(' ').width, rows = [[]];
  let w = 0;
  for (const x of k.words) {
    const n = g.measureText(x.w).width;
    if (w && w + sp + n > 920) { rows.push([]); w = 0; }
    rows[rows.length - 1].push([x, n]); w += (w ? sp : 0) + n;
  }
  rows.forEach((row, i) => {
    let x = 540 - (row.reduce((a, [, n]) => a + n, 0) + sp * (row.length - 1)) / 2;
    for (const [q, n] of row) {
      g.fillStyle = t < q.s - 0.05 ? '#59635E' : /_/.test(q.w) ? INK.cyan : INK.white;
      g.fillText(q.w, x, 1370 + i * 80); x += n + sp;
    }
  });
  g.restore();
});

// A shot: fades in (unless hard) under the clip's mark.
function shot(when, name, draw, { hard } = {}) {
  cut(when, 'dots', () => ({}), (_, t, a, b) => {
    g.globalAlpha = hard ? 1 : ease(t, a, 0.2);
    draw(t, a, b);
    g.globalAlpha = 1;
    label('~/cca-quest', 80, 120, { size: 30, align: 'left' });
    label(window.PROJECT.title.split(' · ')[0], 1000, 120, { size: 30, color: INK.green, align: 'right' });
  }, { label: name });
}
