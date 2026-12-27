// Neural Doodle: a tiny neural network (256 dots in, 24 neurons, one answer per word) that learns only from your drawings.
export const N = 16, HIDDEN = 24, EACH = 6;
const dist = (x, y, a, b, p, q) => { const u = p - a, v = q - b, k = u * u + v * v, t = k ? Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / k)) : 0; return Math.hypot(x - a - t * u, y - b - t * v); };
// Strokes are lists of [x, y]. The drawing is moved to the middle and made as big as possible, then turned into 16 x 16 grey dots.
export function dots(strokes) {
  const all = strokes.flat(); if (all.length < 2) return null; const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]), a = Math.min(...xs), b = Math.min(...ys), w = Math.max(...xs) - a, h = Math.max(...ys) - b, big = Math.max(w, h); if (big < 1e-6) return null;
  const k = 12.5 / big, ox = (N - w * k) / 2, oy = (N - h * k) / 2, f = (p) => [(p[0] - a) * k + ox, (p[1] - b) * k + oy], out = new Float64Array(N * N);
  for (const s of strokes) { const q = s.map(f); for (let i = 0; i < q.length; i++) { const u = q[i], v = q[i + 1] ?? u; if (i && !q[i + 1]) break; const x0 = Math.max(0, Math.floor(Math.min(u[0], v[0]) - 2)), x1 = Math.min(N - 1, Math.ceil(Math.max(u[0], v[0]) + 2)), y0 = Math.max(0, Math.floor(Math.min(u[1], v[1]) - 2)), y1 = Math.min(N - 1, Math.ceil(Math.max(u[1], v[1]) + 2)); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out[y * N + x] = Math.max(out[y * N + x], Math.min(1, Math.max(0, 1.35 - dist(x + 0.5, y + 0.5, u[0], u[1], v[0], v[1])))); } } return out;
}
// The same doodle, a little crooked. One drawing becomes many lessons.
export function wobble(strokes, r) { const t = (r() - 0.5) * 0.5, sx = 0.85 + r() * 0.3, sy = 0.85 + r() * 0.3, k = (r() - 0.5) * 0.25, c = Math.cos(t), s = Math.sin(t); return strokes.map((l) => l.map(([x, y]) => { const u = x * sx + y * k, v = y * sy; return [u * c - v * s, u * s + v * c]; })); }
export function brain(k, r) { const m = (n, z) => Float64Array.from({ length: n }, () => (r() * 2 - 1) * z); return { k, a: m(HIDDEN * N * N, 0.02), b: new Float64Array(HIDDEN), c: m(k * HIDDEN, 0.3), d: new Float64Array(k), seen: 0 }; }
export function think(n, x) { const h = new Float64Array(HIDDEN), o = new Float64Array(n.k); for (let i = 0; i < HIDDEN; i++) { let s = n.b[i]; for (let j = 0, z = i * N * N; j < N * N; j++) if (x[j]) s += n.a[z + j] * x[j]; h[i] = Math.tanh(s); } let top = -Infinity; for (let i = 0; i < n.k; i++) { let s = n.d[i]; for (let j = 0; j < HIDDEN; j++) s += n.c[i * HIDDEN + j] * h[j]; o[i] = s; top = Math.max(top, s); } let sum = 0; for (let i = 0; i < n.k; i++) sum += o[i] = Math.exp(o[i] - top); for (let i = 0; i < n.k; i++) o[i] /= sum; return { h, p: o }; }
// How wrong it was, and which way every number should move (backpropagation)
export function blame(n, x, y) { const { h, p } = think(n, x), g = { a: new Float64Array(n.a.length), b: new Float64Array(HIDDEN), c: new Float64Array(n.c.length), d: new Float64Array(n.k) }, e = new Float64Array(HIDDEN); for (let i = 0; i < n.k; i++) { const q = p[i] - (i === y ? 1 : 0); g.d[i] = q; for (let j = 0; j < HIDDEN; j++) { g.c[i * HIDDEN + j] = q * h[j]; e[j] += q * n.c[i * HIDDEN + j]; } } for (let i = 0; i < HIDDEN; i++) { const q = e[i] * (1 - h[i] * h[i]); g.b[i] = q; for (let j = 0, z = i * N * N; j < N * N; j++) if (x[j]) g.a[z + j] = q * x[j]; } return { g, loss: -Math.log(Math.max(1e-12, p[y])) }; }
export function lesson(n, x, y, speed = 0.06) { const { g, loss } = blame(n, x, y); for (const k of 'abcd') for (let i = 0; i < n[k].length; i++) n[k][i] -= speed * g[k][i]; n.seen++; return loss; }
// One round: every drawing once, in a new order, each a little crooked. set = [{ s: strokes, y: word number }]
export function round(n, set, r) { const l = set.map((q) => [r(), q]).sort((a, b) => a[0] - b[0]); let sum = 0; for (const [, q] of l) sum += lesson(n, dots(wobble(q.s, r)), q.y); return sum / l.length; }
export const best = (p) => p.indexOf(Math.max(...p));
const ring = (x, y, w, h, a = 0, b = Math.PI * 2, n = 18) => Array.from({ length: n + 1 }, (_, i) => [x + w * Math.cos(a + ((b - a) * i) / n), y + h * Math.sin(a + ((b - a) * i) / n)]);
export const READY = {
  samosa: () => [[[50, 10], [92, 85], [8, 85], [50, 10]]], laddoo: () => [ring(50, 50, 40, 40)], kite: () => [[[50, 5], [80, 40], [50, 75], [20, 40], [50, 5]], [[50, 5], [50, 75]], [[20, 40], [80, 40]], [[50, 75], [60, 88], [45, 98]]],
  'cup of tea': () => [[[15, 20], [22, 85], [68, 85], [75, 20], [15, 20]], ring(76, 48, 16, 17, -1.4, 1.5, 10)], ladder: () => [[[30, 5], [30, 95]], [[70, 5], [70, 95]], ...[20, 40, 60, 80].map((y) => [[30, y], [70, y]])], fish: () => [ring(42, 50, 34, 20), [[74, 50], [96, 30], [96, 70], [74, 50]]],
  house: () => [[[15, 45], [15, 95], [85, 95], [85, 45], [15, 45]], [[8, 47], [50, 8], [92, 47]]], snake: () => [Array.from({ length: 25 }, (_, i) => [5 + i * 3.8, 50 + 18 * Math.sin(i / 2.6)])]
};
export const ready = (word, r) => { const s = wobble(READY[word](), r); return s.map((l) => l.map(([x, y]) => [x + (r() - 0.5) * 5, y + (r() - 0.5) * 5])); };
export function report(n, k) { const u = n / k; return u > 0.95 ? 'It knows your handwriting better than your teacher does.' : u > 0.75 ? 'A good student. It only sleeps in some lessons.' : u > 0.5 ? 'It passed. Nobody will ask for details.' : 'It is guessing. To be fair, look at the drawings.'; }
