// The sounds of the tips and traps, made from scratch: no files and no licences.
const RATE = 48000;
const TAU = Math.PI * 2;
let seed = 7;
const noise = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 2147483648 - 1;
const ring = (t, hz, fade) => (t < 0 ? 0 : Math.sin(TAU * hz * t) * Math.exp(-t * fade));

// name: [seconds, t => -1..1]
const SOUNDS = {
  // the spring being wound: three clicks
  set: [0.35, (t) => [0, 0.09, 0.18].reduce((a, at) => a + (t < at ? 0 : 0.1 * noise() * Math.exp(-(t - at) * 220) + 0.07 * ring(t - at, 2300, 90)), 0)],
  // the jaws: a crack, the metal ringing and a thump
  snap: [0.6, (t) => 0.34 * noise() * Math.exp(-t * 70) + 0.1 * ring(t, 1130, 16) + 0.08 * ring(t, 1870, 20) + 0.05 * ring(t, 2890, 26) + 0.36 * ring(t, 82, 15)],
  // the bulb: three rising notes
  tip: [1.2, (t) => Math.min(1, t * 200) * (0.1 * ring(t, 784, 5) + 0.1 * ring(t - 0.09, 1175, 5) + 0.1 * ring(t - 0.18, 1568, 4))],
};

/** A mono WAV of `secs` seconds with each [when, name] in its place. */
export function soundTrack(list, secs) {
  const n = Math.ceil(secs * RATE), mix = new Float32Array(n);
  for (const [when, name] of list) {
    const [long, f] = SOUNDS[name], from = Math.max(0, Math.round(when * RATE));
    for (let i = 0; i < long * RATE && from + i < n; i++) mix[from + i] += f(i / RATE);
  }
  const wav = Buffer.alloc(44 + n * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + n * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(RATE, 24); wav.writeUInt32LE(RATE * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(n * 2, 40);
  mix.forEach((v, i) => wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  return wav;
}
