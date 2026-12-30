// Epoker: spelets regler. Ingen grafik här, så att allt går att provköra för sig.
export const N = 96;
export const RES = ['food', 'wood', 'gold', 'stone'];
export const RES_NAME = { food: 'Mat', wood: 'Trä', gold: 'Guld', stone: 'Sten' };
export const AGES = [
  { n: 'Stenåldern', y: '8000 f.Kr.' },
  { n: 'Antiken', y: '500 f.Kr.', cost: { food: 700, wood: 300 }, time: 50, vill: 0 },
  { n: 'Medeltiden', y: '1200', cost: { food: 1400, wood: 800, gold: 600, stone: 400 }, time: 75, vill: 0 },
  { n: 'Kruttiden', y: '1650', cost: { food: 2200, wood: 1400, gold: 1200, stone: 700 }, time: 90 },
  { n: 'Industrin', y: '1880', soon: 1 },
  { n: 'Modern tid', y: '1990', soon: 1 },
  { n: 'Framtiden', y: '2150', soon: 1 },
];
export const LAST_AGE = 3;

// Värden i listor gäller per ålder: [sten, antik, medeltid, krut]
export const UNITS = {
  vill: { n: ['Bybo', 'Bybo', 'Bybo', 'Bybo'], d: 'Samlar resurser och bygger', cost: { food: 50 }, time: 11, hp: [28, 34, 40, 46], atk: [3, 3, 4, 5], arm: [0, 0, 1, 1], range: .55, rate: 1.4, spd: 2.1, sight: 7, age: 0, r: .26 },
  sword: { n: ['Klubbman', 'Svärdsman', 'Väpnare', 'Karolin'], d: 'Stark i närstrid', cost: { food: 55, gold: 15 }, time: 13, hp: [48, 65, 90, 115], atk: [6, 9, 13, 18], arm: [0, 1, 3, 3], range: .6, rate: 1.3, spd: 2.0, sight: 7, age: 0, mil: 1, r: .28 },
  spear: { n: ['Spjutman', 'Hoplit', 'Spjutknekt', 'Pikenerare'], d: 'Extra stark mot ryttare', cost: { food: 35, wood: 25 }, time: 11, hp: [42, 58, 75, 95], atk: [4, 6, 8, 11], arm: [0, 1, 1, 2], bonus: { cav: [12, 16, 24, 34] }, range: .95, rate: 1.5, spd: 2.1, sight: 7, age: 0, mil: 1, r: .28 },
  archer: { n: ['Bågskytt', 'Bågskytt', 'Långbågsskytt', 'Musketör'], d: 'Skjuter på avstånd', cost: { wood: 30, gold: 40 }, time: 14, hp: [30, 34, 44, 60], atk: [4, 5, 8, 24], arm: [0, 0, 1, 1], range: [6, 6, 7.5, 8], rate: [1.7, 1.7, 1.7, 3.2], spd: 2.05, sight: 9, age: 1, mil: 1, ranged: 1, r: .26 },
  cav: { n: ['Ryttare', 'Ryttare', 'Riddare', 'Dragon'], d: 'Snabb och tålig', cost: { food: 70, gold: 50 }, time: 18, hp: [90, 95, 150, 175], atk: [8, 9, 14, 20], arm: [0, 1, 3, 3], range: .85, rate: 1.4, spd: 3.7, sight: 9, age: 1, mil: 1, cav: 1, r: .42 },
  treb: { n: ['Trebuchet', 'Trebuchet', 'Trebuchet', 'Kanon'], d: 'Krossar byggnader och murar på långt håll', cost: { wood: 200, gold: 150 }, time: 30, hp: [130, 130, 130, 170], atk: [110, 110, 110, 150], arm: [0, 0, 1, 2], range: 12, min: 3, rate: [6, 6, 6, 5], spd: 1.05, sight: 11, age: 2, mil: 1, ranged: 1, siege: 1, r: .7 },
};
export const BUILD = {
  tc: { n: 'Byhall', d: 'Hjärtat i riket. Här föds bybor och nya åldrar', s: 4, hp: 1800, cost: { wood: 275, stone: 100 }, time: 80, age: 1, pop: 10, drop: RES, train: ['vill'], sight: 11, shoot: 6, rng: 7, h: 3.6 },
  house: { n: 'Hus', d: 'Plats för 6 till i befolkningen', s: 2, hp: 350, cost: { wood: 30 }, time: 14, age: 0, pop: 6, sight: 5, h: 1.9 },
  lager: { n: 'Förråd', d: 'Här lämnas trä, guld och sten', s: 2, hp: 450, cost: { wood: 80 }, time: 16, age: 0, drop: ['wood', 'gold', 'stone'], sight: 6, h: 1.8 },
  mill: { n: 'Kvarn', d: 'Här lämnas mat. Lägg åkrar intill', s: 2, hp: 450, cost: { wood: 80 }, time: 16, age: 0, drop: ['food'], sight: 6, h: 2.4 },
  farm: { n: 'Veteåker', d: 'Lagom snabb och ger lagom mycket', s: 3, hp: 200, cost: { wood: 60 }, time: 10, age: 0, sight: 3, walk: 1, h: .3, field: 1, work: 1 },
  carrot: { n: 'Morötter', d: 'Växer snabbt men ger lite', s: 3, hp: 200, cost: { wood: 45 }, time: 8, age: 0, sight: 3, walk: 1, h: .3, field: 1, work: 1 },
  potato: { n: 'Potatis', d: 'Växer långsamt men ger mycket', s: 3, hp: 200, cost: { wood: 80 }, time: 11, age: 0, sight: 3, walk: 1, h: .3, field: 1, work: 1 },
  orchard: { n: 'Äppelträd', d: 'Tar tid att växa upp, ger sedan mest av all odling', s: 3, hp: 260, cost: { wood: 140 }, time: 14, age: 1, sight: 3, walk: 1, h: 1.6, field: 1, work: 1 },
  pen: { n: 'Djurgård', d: 'Köp djur som växer och får ungar', s: 4, hp: 350, cost: { wood: 120 }, time: 16, age: 0, sight: 4, walk: 1, h: .7, work: 1 },
  butcher: { n: 'Slakteri', d: 'Hämtar vuxna djur från djurgården och gör mat', s: 2, hp: 450, cost: { wood: 100 }, time: 16, age: 0, sight: 5, h: 1.8, work: 1 },
  rax: { n: 'Barack', d: 'Tränar svärd och spjut', s: 3, hp: 900, cost: { wood: 140 }, time: 28, age: 0, train: ['sword', 'spear'], sight: 7, h: 2.2 },
  range: { n: 'Skjutbana', d: 'Tränar bågskyttar', s: 3, hp: 900, cost: { wood: 160 }, time: 28, age: 1, train: ['archer'], sight: 7, h: 2.2 },
  stable: { n: 'Stall', d: 'Tränar ryttare', s: 3, hp: 900, cost: { wood: 160 }, time: 28, age: 1, train: ['cav'], sight: 7, h: 2.2 },
  tower: { n: 'Vakttorn', d: 'Skjuter på fiender i närheten', s: 2, hp: 850, cost: { wood: 50, stone: 110 }, time: 30, age: 1, sight: 10, shoot: 8, rng: 8, h: 4 },
  wall: { n: 'Mur', d: 'Dra från start till slut. Tryck på muren för att göra en port', s: 1, hp: [500, 500, 900, 1300], cost: { stone: 5 }, time: 4, age: 1, sight: 2, h: 1.25, wall: 1 },
  gate: { n: 'Port', d: 'Släpper igenom ditt folk men inte fienden', s: 1, hp: [450, 450, 800, 1100], cost: { wood: 20 }, time: 4, age: 1, sight: 3, h: 1.6, wall: 1, hide: 1 },
  mine: { n: 'Gruva', d: 'Åtta bybor kan jobba här. Ger lite guld och sten för evigt. Du kan bara ha en', s: 3, hp: 1100, cost: { food: 150, wood: 250 }, time: 35, age: 1, sight: 5, h: 1.9, crew: 8, one: 1 },
  smith: { n: 'Smedja', d: 'Bättre vapen, rustningar och verktyg', s: 3, hp: 900, cost: { wood: 150, stone: 30 }, time: 26, age: 1, sight: 5, h: 2.1 },
  market: { n: 'Marknad', d: 'Byt varor mot guld och tvärtom', s: 3, hp: 800, cost: { wood: 170 }, time: 26, age: 1, sight: 6, h: 1.9 },
  bastion: { n: 'Skans', d: 'Fästning med kanoner som träffar flera på en gång', s: 3, hp: 2600, cost: { stone: 300, gold: 150 }, time: 60, age: 3, sight: 12, shoot: 42, rng: 10, shots: 2, ball: 1, h: 2 },
  siege: { n: 'Belägringsverkstad', d: 'Bygger trebuchets', s: 3, hp: 1000, cost: { wood: 220 }, time: 35, age: 2, train: ['treb'], sight: 7, h: 2.2 },
  castle: { n: 'Borg', d: 'Enorm fästning som skjuter fyra pilar i taget', s: 4, hp: 3600, cost: { stone: 400 }, time: 90, age: 2, sight: 13, shoot: 11, rng: 9.5, shots: 4, h: 5 },
};
export const BUILD_ORDER = ['house', 'lager', 'mill', 'farm', 'carrot', 'potato', 'orchard', 'pen', 'butcher', 'rax', 'range', 'stable', 'mine', 'smith', 'market', 'wall', 'tower', 'siege', 'castle', 'bastion', 'tc'];
// Uppgraderingar i smedjan. En ny nivå per epok
export const TECH = {
  atk: { n: ['Slipade svärd', 'Stålklingor', 'Härdat stål'], d: '+2 skada i närstrid', cost: { food: 150, gold: 100 } },
  arm: { n: ['Läderrustning', 'Ringbrynja', 'Harnesk'], d: '+1 skydd för alla krigare', cost: { food: 150, gold: 120 } },
  bow: { n: ['Vassa pilar', 'Starkare bågar', 'Räfflade pipor'], d: '+1 skada och längre räckvidd för skyttar', cost: { wood: 150, gold: 100 } },
  tool: { n: ['Bronsverktyg', 'Järnverktyg', 'Stålverktyg'], d: 'Bybor samlar 15 % snabbare', cost: { wood: 180, food: 120 } },
};
export const techLvl = (team, k) => G.teams[team].tech[k] || 0;
export const techCost = (team, k) => { const f = [1, 2, 3.5][techLvl(team, k)], c = {}; for (const q in TECH[k].cost) c[q] = Math.round(TECH[k].cost[q] * f / 10) * 10; return c; };
export function techBlock(team, k) { const l = techLvl(team, k); if (l >= 3) return 'max'; if (G.bld.some(b => b.team === team && b.q.some(q => q.t === 'tech:' + k))) return 'busy'; return G.teams[team].age < l + 1 ? 'age' : null; }
export const NODE = { tree: { r: 'wood', n: 100, max: 2 }, gold: { r: 'gold', n: 450, max: 4 }, stone: { r: 'stone', n: 385, max: 4 }, berry: { r: 'food', n: 140, max: 3 }, deer: { r: 'food', n: 150, max: 4 } };
const RATE = { tree: .92, gold: .75, stone: .7, berry: .95, deer: 1.1 };
// g sekunder att växa, y mat per skörd, m sekunder tills träden är stora
export const CROP = { farm: { g: 34, y: 44, n: 'Vetet' }, carrot: { g: 16, y: 20, n: 'Morötterna' }, potato: { g: 55, y: 80, n: 'Potatisen' }, orchard: { g: 42, y: 75, m: 60, n: 'Äpplena' } };
export const ANIMAL = { pig: { n: 'Gris', pl: 'grisar', cost: { food: 40 }, y: 110, t: 50 }, sheep: { n: 'Får', pl: 'får', cost: { food: 30 }, y: 80, t: 40 }, cow: { n: 'Ko', pl: 'kor', cost: { food: 70 }, y: 190, t: 80 } };
export const PEN_MAX = 8;
const skill = t => (1 + G.teams[t].age * .18) * G.teams[t].bonus * (1 + .15 * techLvl(t, 'tool'));
export const POP_MAX = Infinity; // inget tak, bara husen styr

export let G = null;
const ev = (k, d) => G.onEvent && G.onEvent(k, d);
export const val = (v, a) => Array.isArray(v) ? v[Math.min(a, v.length - 1)] : v;
export const bhp = (t, team) => val(BUILD[t].hp, G.teams[team].age);
// PT är laget som rör sig just nu: egna portar går att passera
let PT = -1;

export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function makeNoise(seed) {
  const r = rng(seed), P = new Float32Array(65536); for (let i = 0; i < 65536; i++) P[i] = r();
  const at = (x, y) => P[(x & 255) + ((y & 255) << 8)];
  const n = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let f = x - xi, g = y - yi; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; };
  return (x, y, o = 3) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += n(x, y) * a; t += a; a *= .5; x = x * 2 + 17.3; y = y * 2 + 9.1; } return s / t; };
}
const cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

// ---------- Karta ----------
export const HN = N * 2 + 1;
export function heightAt(x, z) {
  const H = G.H; x = cl(x * 2, 0, HN - 1.001); z = cl(z * 2, 0, HN - 1.001);
  const i = x | 0, j = z | 0, f = x - i, g = z - j, k = i + j * HN;
  return (H[k] * (1 - f) + H[k + 1] * f) * (1 - g) + (H[k + HN] * (1 - f) + H[k + HN + 1] * f) * g;
}
export const ti = (x, z) => (x | 0) + (z | 0) * N;
export const free = (x, z) => x >= 1 && z >= 1 && x < N - 1 && z < N - 1 && pass(G.block[(x | 0) + (z | 0) * N]);
const pass = v => !v || v === 5 + PT;

export function newGame({ seed = 1, diff = 1, onEvent = null } = {}) {
  for (let tries = 0; ; tries++) {
    gen(seed + tries * 101);
    const a = G.bases[0], b = G.bases[1], p = findPath(a.x + 3.5, a.z + 3.5, { x0: b.x - 2, z0: b.z - 2, x1: b.x + 2, z1: b.z + 2 });
    if (p && p.ok || tries > 20) break;
  }
  G.onEvent = onEvent; G.diff = diff;
  return G;
}
function gen(seed, bare) {
  const R = rng(seed * 7919 + 13), nz = makeNoise(seed + 5);
  G = {
    seed, gone: [], t: 0, id: 1, R, units: [], bld: [], nodes: [], proj: [], byId: new Map(), H: new Float32Array(HN * HN), block: new Uint8Array(N * N), nodeAt: new Array(N * N).fill(null),
    teams: [0, 1].map(i => ({ i, age: 0, res: { food: 200, wood: 200, gold: 100, stone: 100 }, pop: 0, cap: 0, kills: 0, lost: 0, got: 0, bonus: 1, tech: {}, price: { food: 100, wood: 100, stone: 130 } })), over: null, version: 0,
  };
  const flip = R() < .5; const c1 = { x: 19, z: 75 }, c2 = { x: 77, z: 21 }; G.bases = flip ? [c2, c1] : [c1, c2];
  const db = (x, z) => Math.min(...G.bases.map(b => Math.hypot(x - b.x, z - b.z)));
  for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) {
    const x = i / 2, z = j / 2, d = db(x, z), away = ss(11, 21, d);
    let h = .45 + (Math.pow(nz(x * .045, z * .045, 3), 2) * 5.2 - .5) * away + nz(x * .22, z * .22, 2) * .22;
    const lake = nz(x * .052 + 40, z * .052 + 40, 2), edge = Math.min(x, z, N - x, N - z);
    const w = ss(.335, .24, lake) * ss(14, 21, d) * ss(2, 7, edge);
    h = Math.max(h, .3); h = h * (1 - w) + (-1.3) * w; G.H[i + j * HN] = h;
  }
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (heightAt(x + .5, z + .5) < .1) G.block[x + z * N] = 1;
  const put = (k, x, z) => { x |= 0; z |= 0; if (x < 1 || z < 1 || x > N - 2 || z > N - 2) return null; const i = x + z * N; if (G.block[i] || G.nodeAt[i]) return null; const n = { id: G.id++, k, x: x + .5, z: z + .5, n: NODE[k].n, max: NODE[k].n, users: 0, v: R(), rot: R() * 6.28, sc: .85 + R() * .4 }; if (k !== 'deer') { G.block[i] = 2; G.nodeAt[i] = n; } G.nodes.push(n); G.byId.set(n.id, n); return n; };
  const clump = (k, cx, cz, num) => { let m = 0; for (let r = 0; r < 60 && m < num; r++) { const a = R() * 6.28, d = Math.sqrt(R()) * (1 + Math.sqrt(num) * .62); if (put(k, cx + Math.cos(a) * d, cz + Math.sin(a) * d)) m++; } };
  // Samma saker runt båda byarna så att det blir rättvist
  const a0 = R() * 6.28;
  G.bases.forEach((b, bi) => {
    const s = bi ? Math.PI : 0, P = (a, d) => [b.x + Math.cos(a0 + a + s) * d, b.z + Math.sin(a0 + a + s) * d];
    clump('berry', ...P(0, 7.5), 7); clump('gold', ...P(1.2, 10), 5); clump('stone', ...P(2.2, 11.5), 4); clump('deer', ...P(3.3, 11), 4); clump('gold', ...P(5.4, 19), 5);
    for (const [a, d] of [[4.1, 12], [4.7, 13.5], [2.8, 15.5], [.55, 14.5]]) clump('tree', ...P(a, d), 26);
  });
  const cx = N / 2; clump('gold', cx + R() * 14 - 7, cx + R() * 14 - 7, 7); clump('stone', cx + R() * 20 - 10, cx + R() * 20 - 10, 6);
  clump('gold', 16 + R() * 6, 18 + R() * 6, 5); clump('gold', N - 16 - R() * 6, N - 18 - R() * 6, 5); clump('deer', 26, 26, 4); clump('deer', N - 26, N - 26, 4); clump('berry', 14, 32, 6); clump('berry', N - 14, N - 32, 6);
  for (let z = 1; z < N - 1; z++) for (let x = 1; x < N - 1; x++) {
    const f = nz(x * .075 + 90, z * .075 + 90, 3), e = Math.min(x, z, N - 1 - x, N - 1 - z), d = db(x, z);
    if (d > 15 && (f > .575 && R() < .82 || e < 3 && R() < .75) || d > 13 && R() < .006) put('tree', x, z);
  }
  G.bases.forEach((b, t) => {
    // Rensa marken där byhallen ska stå
    for (const n of G.nodes) if (Math.hypot(n.x - b.x, n.z - b.z) < 4.2) killNode(n, true);
    G.nodes = G.nodes.filter(n => !n.dead);
    if (bare) return;
    const tc = addBuilding('tc', t, b.x - 2, b.z - 2, true); tc.rally = null;
    for (let i = 0; i < 4; i++) addUnit('vill', t, b.x - 1.5 + i, b.z + 3);
    addUnit('sword', t, b.x + 3, b.z + 3.4);
  });
  recount();
}
function killNode(n, quiet) { n.dead = 1; if (!quiet) G.gone.push(n.id); n.n = 0; const i = ti(n.x, n.z); if (G.nodeAt[i] === n) { G.nodeAt[i] = null; G.block[i] = 0; } G.byId.delete(n.id); if (!quiet) ev('nodeGone', n); }

// ---------- Spara och ladda ----------
export const SAVE_V = 1;
export function save() { const { seed, t, id, teams, gone, diff } = G; return { v: SAVE_V, seed, t, id, teams, gone, diff, units: G.units.filter(u => !u.dead).map(u => ({ ...u, path: null })), bld: G.bld, nodes: G.nodes.filter(n => !n.dead && (n.n < n.max || n.down)).map(n => [n.id, n.n, n.down || 0]) }; }
export function load(d, onEvent) {
  gen(d.seed, true); const gone = new Set(d.gone); for (const n of G.nodes) if (gone.has(n.id)) killNode(n, true); G.nodes = G.nodes.filter(n => !n.dead); for (const [i, n, w] of d.nodes) { const q = G.byId.get(i); if (q) { q.n = n; q.down = w; } }
  Object.assign(G, { t: d.t, id: d.id, teams: d.teams, gone: d.gone, diff: d.diff, units: d.units, bld: d.bld, R: rng(d.seed + d.t | 0), onEvent });
  for (const b of G.bld) { G.byId.set(b.id, b); if (!BUILD[b.t].walk) for (let j = b.z0; j < b.z0 + b.s; j++) for (let i = b.x0; i < b.x0 + b.s; i++) G.block[i + j * N] = b.t === 'gate' ? 5 + b.team : 3; } for (const T of G.teams) { T.tech ||= {}; T.price ||= { food: 100, wood: 100, stone: 130 }; } for (const u of G.units) { G.byId.set(u.id, u); u.repath = 0; if (u.o.counted) { const n = G.byId.get(u.o.n); if (n && !n.b) n.users++; } } recount(); G.version++; return G;
}

// ---------- Vägval (A*) ----------
const gS = new Float32Array(N * N), from = new Int32Array(N * N), seen = new Int32Array(N * N), done = new Int32Array(N * N); let stamp = 0;
const hk = new Float32Array(N * N * 4), hv = new Int32Array(N * N * 4); let hn = 0;
function hpush(k, v) { let i = hn++; while (i) { const p = i - 1 >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; }
function hpop() { const r = hv[0], k = hk[--hn], v = hv[hn]; let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= hn) break; if (c + 1 < hn && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = v; return r; }
const DX = [1, -1, 0, 0, 1, 1, -1, -1], DZ = [0, 0, 1, -1, 1, -1, 1, -1];
export function findPath(sx, sz, goal, cap = 5200, ghost = false) {
  stamp++; hn = 0; const B = G.block, s = ti(cl(sx, 1, N - 2), cl(sz, 1, N - 2));
  const hf = i => { const x = i % N + .5, z = (i / N | 0) + .5, dx = Math.max(goal.x0 - x, 0, x - goal.x1), dz = Math.max(goal.z0 - z, 0, z - goal.z1); return Math.max(dx, dz) + .414 * Math.min(dx, dz); };
  gS[s] = 0; from[s] = -1; seen[s] = stamp; let best = s, bh = hf(s); hpush(bh, s); let it = 0, ok = false;
  while (hn && it++ < cap) {
    const c = hpop(); if (done[c] === stamp) continue; done[c] = stamp;
    const h = hf(c); if (h < bh) { bh = h; best = c; }
    if (h <= .72) { best = c; ok = true; break; }
    const x = c % N, z = c / N | 0, cb = !pass(B[c]);
    for (let d = 0; d < 8; d++) {
      const nx = x + DX[d], nz = z + DZ[d]; if (nx < 1 || nz < 1 || nx > N - 2 || nz > N - 2) continue;
      const n = nx + nz * N; const bn = !pass(B[n]); if (bn && !cb && !(ghost && B[n] === 2) || B[n] === 1 || done[n] === stamp) continue;
      if (d > 3 && !ghost && (!pass(B[x + nz * N]) || !pass(B[nx + z * N]))) continue;
      const g = gS[c] + (d > 3 ? 1.414 : 1) + (bn ? 4 : 0); if (seen[n] === stamp && g >= gS[n]) continue;
      seen[n] = stamp; gS[n] = g; from[n] = c; hpush(g + hf(n) * 1.03, n);
    }
  }
  const pts = []; for (let c = best; c !== -1 && c !== s; c = from[c]) pts.push([c % N + .5, (c / N | 0) + .5]); pts.reverse();
  // Räta ut vägen
  const out = []; let cx = sx, cz = sz, i = 0;
  while (i < pts.length) { let j = Math.min(pts.length - 1, i + 14); while (j > i && !los(cx, cz, pts[j][0], pts[j][1])) j--; out.push(pts[j]);[cx, cz] = pts[j]; i = j + 1; }
  out.ok = ok; return out;
}
function los(ax, az, bx, bz) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .3), px = -(bz - az) / d * .3, pz = (bx - ax) / d * .3; for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (!free(x + px, z + pz) || !free(x - px, z - pz)) return false; } return true; }

// ---------- Skapa och ta bort ----------
export function addUnit(t, team, x, z) {
  const d = UNITS[t], a = G.teams[team].age, u = { id: G.id++, u: 1, t, team, x, z, rot: G.R() * 6.28, hp: val(d.hp, a), max: val(d.hp, a), o: { k: 'idle' }, path: null, pi: 0, cd: 0, scan: G.R() * .5, carry: 0, cr: null, anim: 'idle', ph: G.R() * 6, hit: 0, v: G.R(), hx: x, hz: z, stuck: 0 };
  G.units.push(u); G.byId.set(u.id, u); ev('unit', u); return u;
}
export function canPlace(t, x, z, team) {
  const s = BUILD[t].s; if (x < 2 || z < 2 || x + s > N - 2 || z + s > N - 2) return false; let lo = 9, hi = -9;
  for (let j = z; j < z + s; j++) for (let i = x; i < x + s; i++) { const b = G.block[i + j * N]; if (b) return false; const h = heightAt(i + .5, j + .5); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  if (hi - lo > 1.1) return false;
  for (const b of G.bld) { const g = 0; if (x < b.x0 + b.s + g && x + s + g > b.x0 && z < b.z0 + b.s + g && z + s + g > b.z0) return false; }
  for (const n of G.nodes) if (n.k === 'deer' && n.x > x && n.x < x + s && n.z > z && n.z < z + s) return false;
  for (const u of G.units) if (u.team !== team && u.x > x - .2 && u.x < x + s + .2 && u.z > z - .2 && u.z < z + s + .2) return false;
  return true;
}
export function addBuilding(t, team, x, z, ready) {
  const d = BUILD[t], b = { id: G.id++, b: 1, t, team, x0: x, z0: z, s: d.s, x: x + d.s / 2, z: z + d.s / 2, hp: ready ? bhp(t, team) : 1, max: bhp(t, team), done: !!ready, prog: ready ? 1 : 0, q: [], rally: null, cd: 0, hit: 0, worker: 0, rot: (G.id * 7) % 4 };
  if (d.field) Object.assign(b, { grow: 0, ripe: 0, food: 0, mat: CROP[t].m ? 0 : 1 }); if (t === 'pen') { b.animals = []; b.br = 0; }
  if (!d.walk) for (let j = z; j < z + d.s; j++) for (let i = x; i < x + d.s; i++) G.block[i + j * N] = t === 'gate' ? 5 + team : 3;
  G.bld.push(b); G.byId.set(b.id, b); G.version++; ev('build', b); recount(); return b;
}
function removeBuilding(b) {
  b.dead = 1; if (!BUILD[b.t].walk) for (let j = b.z0; j < b.z0 + b.s; j++) for (let i = b.x0; i < b.x0 + b.s; i++) G.block[i + j * N] = 0;
  G.byId.delete(b.id); G.bld = G.bld.filter(x => x !== b); G.version++; recount(); ev('buildGone', b); checkWin();
}
function recount() { for (const t of G.teams) { t.pop = 0; t.cap = 0; } for (const u of G.units) if (!u.dead) G.teams[u.team].pop++; for (const b of G.bld) { if (b.done) G.teams[b.team].cap += BUILD[b.t].pop || 0; if (b.q.length && UNITS[b.q[0].t] && b.q[0].on) G.teams[b.team].pop++; } for (const t of G.teams) t.cap = Math.min(t.cap, POP_MAX); }
function checkWin() { if (G.over) return; for (const t of [0, 1]) if (!G.bld.some(b => b.team === t && !BUILD[b.t].walk && !BUILD[b.t].wall && b.t !== 'house' && b.t !== 'butcher' && b.done)) { G.over = { win: 1 - t }; ev('over', G.over); } }
export function resign(t) { if (!G.over) { G.over = { win: 1 - t }; ev('over', G.over); } }

// ---------- Kommandon ----------
export const afford = (team, c) => { const r = G.teams[team].res; for (const k in c) if (r[k] < c[k]) return false; return true; };
export const lacking = (team, c) => Object.keys(c).filter(k => G.teams[team].res[k] < c[k]);
const pay = (team, c, m = -1) => { const r = G.teams[team].res; for (const k in c) r[k] += c[k] * m; };
export const rectOf = e => e.b ? { x0: e.x0, z0: e.z0, x1: e.x0 + e.s, z1: e.z0 + e.s } : { x0: e.x - .5, z0: e.z - .5, x1: e.x + .5, z1: e.z + .5 };
export const distTo = (u, e) => { if (!e.b) return Math.hypot(u.x - e.x, u.z - e.z) - (e.u ? UNITS[e.t].r : .45); return Math.hypot(Math.max(e.x0 - u.x, 0, u.x - e.x0 - e.s), Math.max(e.z0 - u.z, 0, u.z - e.z0 - e.s)); };
// Framme = tillräckligt nära, eller på rutan intill. Då spelar det ingen roll om man knuffas lite
const by = (u, e, d) => { if (distTo(u, e) < d) return true; const r = rectOf(e), x = u.x | 0, z = u.z | 0; return x >= r.x0 - 1.01 && x <= r.x1 + .01 && z >= r.z0 - 1.01 && z <= r.z1 + .01; };
function setOrder(u, o) { if (u.in) leave(u); release(u); u.o = o; u.path = null; u.cd = Math.min(u.cd, .4); u.stuck = 0; u.repath = 0; }
function release(u) { const o = u.o;
  if (o.pen) { const p = G.byId.get(o.pen); if (p) for (const a of p.animals) if (a.claim === u.id) a.claim = 0; }
  if (u.lead) { const p = G.bld.find(b => b.t === 'pen' && b.team === u.team && b.animals.length < PEN_MAX); if (p) p.animals.push({ k: u.lead.k, g: 1, x: p.x, z: p.z, rot: 0, w: 0 }); u.lead = null; } if (o.k === 'gather' || o.k === 'drop') { const n = G.byId.get(o.n); if (n) { if (n.b) { if (n.worker === u.id) n.worker = 0; } else if (o.counted) n.users--; } } }
export function cmdMove(us, x, z, attack) {
  if (us[0]) PT = us[0].team;
  const n = us.length, w = Math.ceil(Math.sqrt(n)); let cx = 0, cz = 0; for (const u of us) { cx += u.x / n; cz += u.z / n; }
  const a = Math.atan2(x - cx, z - cz), c = Math.cos(a), s = Math.sin(a), gap = us.some(u => UNITS[u.t].cav || UNITS[u.t].siege) ? 1.15 : .8;
  // Närstrid längst fram, skyttar bakom
  const ord = us.slice().sort((p, q) => (UNITS[p.t].ranged || 0) - (UNITS[q.t].ranged || 0));
  ord.forEach((u, i) => { const col = i % w - (Math.min(w, n) - 1) / 2, row = -(i / w | 0) + (Math.ceil(n / w) - 1) / 2; let tx = x + (col * c + row * s) * gap, tz = z + (-col * s + row * c) * gap; if (!free(tx, tz)) { tx = x; tz = z; } setOrder(u, { k: attack ? 'amove' : 'move', x: tx, z: tz }); u.hx = tx; u.hz = tz; });
}
export function cmdAttack(us, e) { for (const u of us) setOrder(u, { k: 'attack', e: e.id, man: 1 }); }
export function cmdGather(us, n) {
  for (const u of us) if (u.t === 'vill') {
    let m = n; if (BUILD[n.t]?.crew) { if (u.o.n === n.id) continue; if (n.done && crewOf(n).length < BUILD[n.t].crew) startGather(u, n); else setOrder(u, { k: 'move', x: n.x, z: n.z + 2.4 }); continue; }
    if (n.b) { if (!BUILD[n.t].work || n.worker && n.worker !== u.id) m = CROP[n.t] || !BUILD[n.t].work ? nearFarm(u, n) : G.bld.find(b => b.t === n.t && b.team === u.team && b.done && !b.worker); if (!m) { setOrder(u, { k: 'move', x: n.x, z: n.z + 2 }); continue; } }
    else if (n.users >= NODE[n.k].max || !exposed(n)) m = nearNode(n, n.k, 9, u) || n;
    startGather(u, m);
  }
}
function startGather(u, n) { setOrder(u, { k: 'gather', n: n.id, kind: n.b ? n.t : n.k, nx: n.x, nz: n.z }); if (n.b) { if (!BUILD[n.t].crew) n.worker = u.id; } else { n.users++; u.o.counted = 1; } const r = n.t === 'mine' ? 'gold' : n.b ? 'food' : NODE[n.k].r; if (u.cr !== r) { u.carry = 0; u.cr = r; } }
export function cmdBuild(us, b) { for (const u of us) if (u.t === 'vill') setOrder(u, { k: 'build', b: b.id }); }
export const hasOne = (team, t) => G.bld.some(b => b.team === team && b.t === t);
// Gruvan: så här mycket per jobbare och sekund
export const MINE = { gold: .17, stone: .1 };
export const crewOf = b => G.units.filter(u => u.o.n === b.id && !u.dead);
export function cmdLeave(b) { for (const u of crewOf(b)) setOrder(u, { k: 'idle' }); }
export function cmdPlace(us, t, x, z, team) {
  const d = BUILD[t]; if (G.teams[team].age < d.age && t !== 'tc') return 'age'; if (d.one && hasOne(team, t)) return 'one'; if (!afford(team, d.cost)) return 'cost'; if (!canPlace(t, x, z, team)) return 'place';
  pay(team, d.cost); const b = addBuilding(t, team, x, z, false); cmdBuild(us, b); return b;
}
// Rutorna mellan två punkter, utan diagonala glipor
export function wallLine(x0, z0, x1, z1) { const o = [[x0, z0]], dx = Math.abs(x1 - x0), dz = Math.abs(z1 - z0), sx = Math.sign(x1 - x0), sz = Math.sign(z1 - z0); let x = x0, z = z0, a = 0, b = 0; while ((a < dx || b < dz) && o.length < 60) { if ((1 + 2 * a) * dz < (1 + 2 * b) * dx) { x += sx; a++; } else { z += sz; b++; } o.push([x, z]); } return o; }
export function cmdWall(us, L, team) { let n = 0, first = null; for (const [x, z] of L) { if (!canPlace('wall', x, z, team)) continue; if (!afford(team, BUILD.wall.cost)) break; pay(team, BUILD.wall.cost); const b = addBuilding('wall', team, x, z, false); first ||= b; n++; } if (first) cmdBuild(us, first); return n; }
export function cmdGate(b) { if (!afford(b.team, BUILD.gate.cost)) return 'cost'; pay(b.team, BUILD.gate.cost); const f = b.hp / b.max; b.t = 'gate'; b.max = bhp('gate', b.team); b.hp = b.max * f; G.block[b.x0 + b.z0 * N] = 5 + b.team; G.version++; return b; }
// Marknaden: priset rör sig när man handlar och går sakta tillbaka
export const BASE_PRICE = { food: 100, wood: 100, stone: 130 };
export const priceOf = (team, r, buy) => Math.round(G.teams[team].price[r] * (buy ? 1.25 : .75));
export function cmdTrade(team, r, buy) { const T = G.teams[team], p = priceOf(team, r, buy); if (buy ? T.res.gold < p : T.res[r] < 100) return 'cost'; T.res.gold += buy ? -p : p; T.res[r] += buy ? 100 : -100; T.price[r] = cl(T.price[r] + (buy ? 5 : -5), 25, 400); return 'ok'; }
export function cmdTech(b, k) { const B = techBlock(b.team, k); if (B) return B; const c = techCost(b.team, k); if (!afford(b.team, c)) return 'cost'; pay(b.team, c); const time = 30 + 12 * techLvl(b.team, k); b.q.push({ t: 'tech:' + k, left: time, time, c }); return 'ok'; }
export function cmdDrop(us) { for (const u of us) if (u.t === 'vill' && u.carry > 0) { setOrder(u, { k: 'drop' }); } }
export function cmdBuy(b, k) { const c = ANIMAL[k].cost; if (b.animals.length >= PEN_MAX) return 'full'; if (!afford(b.team, c)) return 'cost'; pay(b.team, c); b.animals.push({ k, g: .35, x: b.x + G.R() - .5, z: b.z + G.R() - .5, rot: G.R() * 6, w: 0 }); return 'ok'; }
// Skicka närmaste lediga bybo, annars någon som hugger ved
export function cmdMan(b) { let best = null, bd = 1e9; for (const u of G.units) if (u.team === b.team && u.t === 'vill' && !u.dead && !u.in) { const d = Math.hypot(u.x - b.x, u.z - b.z) + (u.o.n === b.id ? 999 : u.o.k === 'idle' ? 0 : u.o.kind === 'tree' || u.o.kind === 'berry' ? 40 : 200); if (d < bd) { bd = d; best = u; } } if (best && bd < 190) { cmdGather([best], b); return best; } return null; }
// Larmklockan: alla bybor in i skydd, och tillbaka till jobbet
const ROOM = { tc: 20, tower: 6, castle: 25 };
export function cmdBell(team) {
  const T = G.teams[team], vs = G.units.filter(u => u.team === team && u.t === 'vill' && !u.dead); T.bell = !T.bell;
  if (T.bell) { const left = new Map(G.bld.filter(b => b.team === team && b.done && ROOM[b.t]).map(b => [b, ROOM[b.t] - (b.gar || 0)])); for (const u of vs) { if (u.in) continue; let b = null, bd = 1e9; for (const [q, n] of left) if (n > 0) { const d = distTo(u, q); if (d < bd) { bd = d; b = q; } } if (!b) continue; left.set(b, left.get(b) - 1); const o = u.o; u.prev = { k: o.k, n: o.n, kind: o.kind, nx: o.nx, nz: o.nz, b: o.b }; const c = u.carry; setOrder(u, { k: 'hide', b: b.id }); u.carry = c; } }
  else for (const u of vs) if (u.in && !BUILD[G.byId.get(u.in)?.t]?.crew || u.o.k === 'hide') { const p = u.prev || {}, n = G.byId.get(p.n), b = G.byId.get(p.b), c = u.carry, r = u.cr; setOrder(u, { k: 'idle' }); if ((p.k === 'gather' || p.k === 'drop') && n && !n.dead) cmdGather([u], n); else if (p.k === 'gather' && NODE[p.kind]) { const m = nearNode({ x: p.nx, z: p.nz }, p.kind, 13, u); if (m) startGather(u, m); } else if (p.k === 'build' && b && !b.done) cmdBuild([u], b); if (u.cr === r) u.carry = c; u.prev = null; }
  return T.bell;
}
function leave(u) { const b = G.byId.get(u.in); u.in = 0; if (b) { if (BUILD[b.t].crew) b.crew = Math.max(0, (b.crew || 1) - 1); else b.gar = Math.max(0, (b.gar || 1) - 1); [u.x, u.z] = door(b, u.prev?.nx ?? b.x, u.prev?.nz ?? b.z + 9); } }
function door(b, ax, az) { let bx = b.x, bz = b.z + b.s / 2 + .6, bd = 1e9; for (let j = b.z0 - 1; j <= b.z0 + b.s; j++) for (let i = b.x0 - 1; i <= b.x0 + b.s; i++) if (free(i + .5, j + .5)) { const e = Math.hypot(i + .5 - ax, j + .5 - az); if (e < bd) { bd = e; bx = i + .5; bz = j + .5; } } return [bx + G.R() * .3 - .15, bz + G.R() * .3 - .15]; }
// ---------- Jobbmenyn och utforskning ----------
export let known = null; export const setKnown = a => known = a; const isKnown = (x, z) => !known || known[(x | 0) + (z | 0) * N];
const JOB = { food: ['berry', 'deer'], wood: ['tree'], gold: ['gold'], stone: ['stone'] };
// Närmaste upptäckta ställe för ett jobb, sett från bybon
export function findJob(u, r) {
  let b = null, bd = 1e9; for (const n of G.nodes) { if (n.dead || !JOB[r].includes(n.k) || n.users >= NODE[n.k].max || !isKnown(n.x, n.z)) continue; const d = Math.hypot(n.x - u.x, n.z - u.z) + nearDropDist(n, u.team, r) * .8; if (d < bd && exposed(n)) { bd = d; b = n; } }
  if (r === 'food') for (const f of G.bld) if (f.team === u.team && f.done && CROP[f.t] && !f.worker) { const d = Math.hypot(f.x - u.x, f.z - u.z) + nearDropDist(f, u.team, r) * .8 + 3; if (d < bd) { bd = d; b = f; } }
  return b;
}
function nearDropDist(p, team, r) { let m = 60; for (const b of G.bld) if (b.team === team && b.done && BUILD[b.t].drop?.includes(r)) m = Math.min(m, Math.hypot(b.x - p.x, b.z - p.z)); return m; }
export function cmdJob(us, r) { let n = 0, first = null; for (const u of us) if (u.t === 'vill') { if (u.in) leave(u); const m = findJob(u, r); if (m) { cmdGather([u], m); first ||= m; n++; } } return n ? first : null; }
export function cmdExplore(us) { for (const u of us) if (!UNITS[u.t].siege) setOrder(u, { k: 'explore', bad: [] }); }
function explore(u, dt) {
  const o = u.o; if (u.hp < u.max * .45) { const h = G.bld.find(b => b.team === u.team && b.t === 'tc') || G.bld.find(b => b.team === u.team); ev('scoutHurt', u); u.o = h ? { k: 'move', x: h.x, z: h.z + h.s / 2 + 1.5 } : { k: 'idle' }; u.path = null; return; }
  o.chk = (o.chk || 0) - dt; if (o.x !== undefined && o.chk <= 0) { o.chk = .5; if (isKnown(o.x, o.z)) { o.x = undefined; u.path = null; } }
  if (o.x === undefined) {
    if (o.wait > G.t) { u.anim = 'idle'; return; } const others = G.units.filter(q => q !== u && !q.dead && q.team === u.team && q.o.k === 'explore' && q.o.x !== undefined); let bs = 1e9, bx, bz, left = 0;
    for (let z = 3; z < N - 3; z++) for (let x = 3; x < N - 3; x++) { if (known[x + z * N] || G.block[x + z * N] === 1) continue; left++; if ((x * 7 + z * 13 + (G.t | 0)) % 3) continue; if (o.bad.some(q => Math.abs(q[0] - x) < 4 && Math.abs(q[1] - z) < 4)) continue; let s = Math.hypot(x - u.x, z - u.z); for (const q of others) if (Math.hypot(q.o.x - x, q.o.z - z) < 16) s += 25; if (s < bs) { bs = s; bx = x; bz = z; } }
    if (bx === undefined) { if (left > 40 && o.bad.length && !o.again) { o.again = 1; o.bad = []; o.wait = G.t + 1; return; } u.o = { k: 'idle' }; u.hx = u.x; u.hz = u.z; ev('explored', u); return; }
    o.x = bx + .5; o.z = bz + .5; u.path = null; u.repath = 0;
  }
  if (follow(u, dt, { x0: o.x, z0: o.z, x1: o.x, z1: o.z })) { if (!isKnown(o.x, o.z)) { o.bad.push([o.x | 0, o.z | 0]); if (o.bad.length > 60) o.bad.shift(); } o.x = undefined; }
}
export function cmdStop(us) { for (const u of us) { setOrder(u, { k: 'idle' }); u.hx = u.x; u.hz = u.z; } }
export function cmdTrain(b, t) {
  const T = G.teams[b.team], c = t === 'age' ? AGES[T.age + 1].cost : UNITS[t].cost; if (b.q.length >= 8) return 'full'; if (t === 'age' && ageBlock(b.team)) return 'age'; if (!afford(b.team, c)) return 'cost';
  pay(b.team, c); const time = t === 'age' ? AGES[T.age + 1].time : UNITS[t].time; b.q.push({ t, left: time, time, c }); return 'ok';
}
export function ageBlock(team) {
  const T = G.teams[team]; if (T.age >= LAST_AGE) return 'max'; if (G.bld.some(b => b.team === team && b.q.some(q => q.t === 'age'))) return 'busy';
  const k = new Set(G.bld.filter(b => b.team === team && b.done && (T.age === 0 ? ['lager', 'mill', 'rax'] : T.age === 1 ? ['range', 'stable', 'tower', 'smith', 'market', 'orchard'] : ['siege', 'castle', 'smith', 'market']).includes(b.t)).map(b => b.t)); return k.size >= 2 ? null : 'need';
}
export function cmdCancel(b, i) { const q = b.q[i]; if (!q) return; pay(b.team, q.c, 1); b.q.splice(i, 1); recount(); }
export function cmdDelete(e) { if (e.b) { if (!e.done) pay(e.team, BUILD[e.t].cost, .75); removeBuilding(e); } else die(e); }

// ---------- Leta ----------
export function exposed(n) { if (n.k === 'deer') return true; const i = ti(n.x, n.z), B = G.block; return !B[i + 1] || !B[i - 1] || !B[i + N] || !B[i - N]; }
export function nearNode(p, k, R, u) { let b = null, bd = R; for (const n of G.nodes) { if (n.dead || n.k !== k || n.users >= NODE[k].max && !(u && u.o.n === n.id)) continue; const d = Math.hypot(n.x - p.x, n.z - p.z) + (u ? Math.hypot(n.x - u.x, n.z - u.z) * .25 : 0); if (d < bd && exposed(n)) { bd = d; b = n; } } return b; }
function nearFarm(u, p) { let b = null, bd = 14; for (const f of G.bld) if (CROP[f.t] && f.team === u.team && f.done && (!f.worker || f.worker === u.id)) { const d = Math.hypot(f.x - p.x, f.z - p.z); if (d < bd) { bd = d; b = f; } } return b; }
function nearDrop(u, r) { let b = null, bd = 1e9; for (const d of G.bld) if (d.team === u.team && d.done && BUILD[d.t].drop && BUILD[d.t].drop.includes(r)) { const q = distTo(u, d); if (q < bd) { bd = q; b = d; } } return b; }
export function nearEnemy(e, R, pref) {
  let b = null, bs = 1e9; for (const u of G.units) if (u.team !== e.team && !u.dead && !u.in) { const d = distTo(e, u); if (d > R) continue; const s = d + (u.t === 'vill' ? 2 : 0) + (pref === 'b' ? 6 : 0); if (s < bs) { bs = s; b = u; } }
  if (e.u && (!b || pref === 'b')) for (const q of G.bld) if (q.team !== e.team && !BUILD[q.t].wall) { const d = distTo(e, q); if (d > R) continue; const s = d + (pref === 'b' ? 0 : 3) + (BUILD[q.t].walk ? 5 : 0); if (s < bs) { bs = s; b = q; } }
  return b;
}

// ---------- Ett steg framåt ----------
const cells = new Map();
export function step(dt) {
  if (G.over && G.over.t > 4) return; if (G.over) G.over.t = (G.over.t || 0) + dt;
  G.t += dt;
  for (const u of G.units) if (!u.dead) stepUnit(u, dt);
  separate(dt);
  for (const b of G.bld) stepBuilding(b, dt);
  for (const p of G.proj) { p.t += dt; const e = G.byId.get(p.e); if (e && !e.dead && !e.in) { p.tx = e.x; p.tz = e.z; p.ty = heightAt(e.x, e.z) + (e.b ? BUILD[e.t].h * .4 : .6); } if (p.t >= p.dur) { p.dead = 1; ev('land', p); if (e && !e.dead && !e.in) damage(e, p.dmg, G.byId.get(p.by), p.team); if (p.k === 'shot') for (const u of G.units) if (u.team !== p.team && !u.dead && !u.in && u !== e && Math.hypot(u.x - p.tx, u.z - p.tz) < 1.5) damage(u, p.dmg * .35, null, p.team); } }
  if (G.proj.some(p => p.dead)) G.proj = G.proj.filter(p => !p.dead);
  let gone = false; for (const u of G.units) if (u.dead) { u.dead += dt; if (u.dead > 9) gone = true; } if (gone) G.units = G.units.filter(u => u.dead <= 9 || !u.dead);
  if (G.nodes.some(n => n.dead)) G.nodes = G.nodes.filter(n => !n.dead);
}
function follow(u, dt, goal) {
  if (!u.path) {
    if (u.repath > G.t) { u.anim = 'idle'; return false; }
    u.path = findPath(u.x, u.z, goal); u.pi = 0;
    // Instängd mellan buskar och träd: kliv igenom i stället för att stå kvar
    if (!u.path.ok && u.path.length < 2 && u.o.k !== 'move' && u.o.k !== 'amove' && u.o.k !== 'explore') { const p = findPath(u.x, u.z, goal, 5200, true); if (p.ok) { u.path = p; u.ghost = G.t + 6; } } u.repath = G.t + .5; if (!u.path.length) { u.path = null; u.repath = G.t + 1; return u.o.k === 'move' || u.o.k === 'amove' || u.o.k === 'explore'; }
  }
  if (u.path.ok === false && u.pi === 0 && UNITS[u.t].mil && (u.o.k === 'amove' || u.o.k === 'attack')) { const l = u.path.at(-1) || [u.x, u.z]; let w = null, wd = 3; for (const b of G.bld) if (b.team !== u.team && BUILD[b.t].wall) { const d = Math.hypot(b.x - l[0], b.z - l[1]); if (d < wd) { wd = d; w = b; } } if (w && u.o.e !== w.id) { u.o = { k: 'attack', e: w.id, man: 1, then: u.o.k === 'amove' ? u.o : u.o.then || { k: 'amove', x: goal.x0, z: goal.z0 } }; u.path = null; u.repath = 0; return false; } }
  const p = u.path[u.pi]; if (!p) { u.path = null; return true; }
  const last = u.pi === u.path.length - 1, dx = p[0] - u.x, dz = p[1] - u.z, d = Math.hypot(dx, dz), sp = UNITS[u.t].spd * dt; turn(u, dx, dz, dt); u.anim = 'walk'; u.ph += dt * UNITS[u.t].spd;
  if (d <= sp + (last ? .02 : .12)) { u.pi++; if (last) { u.x = p[0]; u.z = p[1]; u.path = null; return true; } return false; }
  const nx = u.x + dx / d * sp, nz = u.z + dz / d * sp; if (free(nx, nz) || !free(u.x, u.z) || u.ghost > G.t && G.block[ti(nx, nz)] === 2) { u.x = nx; u.z = nz; } else if (free(nx, u.z) && Math.abs(dx) > .05) u.x = nx; else if (free(u.x, nz) && Math.abs(dz) > .05) u.z = nz; else { u.path = null; u.x += ((u.x | 0) + .5 - u.x) * .3; u.z += ((u.z | 0) + .5 - u.z) * .3; }
  if (last && (u.stuck += dt) > 2.5 && d < 1.6) { u.path = null; u.stuck = 0; return true; } if (!last) u.stuck = 0;
  return false;
}
const turn = (u, dx, dz, dt) => { let a = Math.atan2(dx, dz) - u.rot; a = Math.atan2(Math.sin(a), Math.cos(a)); u.rot += a * Math.min(1, dt * (UNITS[u.t].siege ? 2.5 : 11)); };
const face = (u, e, dt) => turn(u, e.x - u.x, e.z - u.z, dt);
function goPoint(u, x, z, dt) { if (Math.hypot(x - u.x, z - u.z) < .15) return true; const r = follow(u, dt, { x0: x, z0: z, x1: x, z1: z }); if (r && Math.hypot(x - u.x, z - u.z) < 1.2 && free(x, z) && los(u.x, u.z, x, z)) { u.path = [[x, z]]; u.pi = 0; return Math.hypot(x - u.x, z - u.z) < .15; } return r; }

function stepUnit(u, dt) {
  PT = u.team;
  const d = UNITS[u.t], age = G.teams[u.team].age, o = u.o; u.cd -= dt; u.hit = Math.max(0, u.hit - dt * 4); u.scan -= dt;
  if (u.in) { u.anim = 'idle'; if (BUILD[G.byId.get(u.in)?.t]?.crew && o.n !== u.in) leave(u); u.hp = Math.min(u.max, u.hp + dt * .6); if (!G.byId.get(u.in)) { u.in = 0; u.o = { k: 'idle' }; } return; }
  if (o.k === 'hide') { const b = G.byId.get(o.b); if (!b) { u.o = { k: 'idle' }; return; } if (by(u, b, 1)) { u.in = b.id; b.gar = (b.gar || 0) + 1; u.x = b.x; u.z = b.z; u.path = null; u.anim = 'idle'; return; } follow(u, dt, rectOf(b)); return; }
  const look = R => { if (u.scan > 0) return null; u.scan = .45 + u.v * .2; return nearEnemy(u, R, d.siege ? 'b' : null); };
  if (o.k === 'idle') { u.anim = 'idle'; if (d.mil) { const e = look(d.siege ? 12 : 8.5); if (e && !(e.b && !d.siege && distTo(u, e) > 6)) { u.o = { k: 'attack', e: e.id, back: 1 }; u.path = null; } } return; }
  if (o.k === 'explore') return explore(u, dt);
  if (o.k === 'move') { if (goPoint(u, o.x, o.z, dt)) { u.o = { k: 'idle' }; } return; }
  if (o.k === 'amove') { const e = look(d.siege ? 12 : 8); if (e) { u.o = { k: 'attack', e: e.id, then: o }; u.path = null; return; } if (goPoint(u, o.x, o.z, dt)) u.o = { k: 'idle' }; return; }
  if (o.k === 'attack') {
    let e = G.byId.get(o.e); if (!e || e.dead) { const n = d.mil && nearEnemy(u, 8, d.siege ? 'b' : null); if (n) { o.e = n.id; u.path = null; return; } u.path = null; u.o = o.then || (o.back ? { k: 'move', x: u.hx, z: u.hz } : { k: 'idle' }); return; }
    // Byt från byggnad till farligare mål
    if (!o.man && e.b && !d.siege) { const n = look(6); if (n && n.u) { o.e = n.id; e = n; u.path = null; } }
    const r = rngOf(u), ds = distTo(u, e);
    if (o.back && ds > 15) { u.o = { k: 'move', x: u.hx, z: u.hz }; u.path = null; return; }
    if (d.min && ds < d.min) { u.anim = 'idle'; if (!o.man) { const n = G.bld.find(b => b.team !== u.team && distTo(u, b) > d.min && distTo(u, b) < r); if (n) o.e = n.id; } return; }
    if (ds <= r + .12 || e.b && !d.ranged && by(u, e, 0)) {
      u.path = null; face(u, e, dt); const cyc = val(d.rate, age), gun = age > 2; u.anim = d.siege ? 'siege' : d.ranged ? 'bow' : u.t === 'spear' ? 'thrust' : 'hit'; u.ph = 1 - Math.max(0, u.cd) / cyc;
      if (u.cd <= 0) {
        u.cd = cyc; let dm = atkOf(u); if (d.bonus && e.u && UNITS[e.t].cav) dm += val(d.bonus.cav, age);
        if (e.b) dm = d.siege ? dm : Math.max(1, dm * (d.ranged ? .22 : d.cav ? .7 : u.t === 'vill' ? .5 : 1)); else if (d.siege) dm *= .4;
        if (d.ranged) shoot(u, e, dm, d.siege ? gun ? 'shot' : 'rock' : gun ? 'ball' : 'arrow', heightAt(u.x, u.z) + (d.siege ? gun ? .6 : 2.6 : .85)); else { damage(e, dm, u, u.team); ev('melee', { u, e }); }
      }
      return;
    }
    if (u.path && (u.rt = (u.rt || 0) - dt) < 0) { u.rt = e.u ? .7 : 3; if (e.u) { u.path = null; u.repath = 0; } }
    if (e.u && ds < 1.6 && free(u.x + (e.x - u.x) * .3, u.z + (e.z - u.z) * .3)) { const q = Math.hypot(e.x - u.x, e.z - u.z), sp = d.spd * dt; face(u, e, dt); u.anim = 'walk'; u.ph += dt * d.spd; const nx = u.x + (e.x - u.x) / q * sp, nz = u.z + (e.z - u.z) / q * sp; if (free(nx, nz)) { u.x = nx; u.z = nz; } u.path = null; return; }
    if (follow(u, dt, rectOf(e)) && distTo(u, e) > r + .3 && e.b) { u.repath = G.t + 1; if (++u.stuck > 6) { u.stuck = 0; u.o = o.then || { k: 'idle' }; } }
    return;
  }
  if (o.k === 'gather') {
    let n = G.byId.get(o.n);
    if (!n || n.dead) { release(u); const nn = CROP[o.kind] ? nearFarm(u, { x: o.nx, z: o.nz }) : NODE[o.kind] ? nearNode({ x: o.nx, z: o.nz }, o.kind, 13, u) || (NODE[o.kind].r === 'food' && (nearNode({ x: o.nx, z: o.nz }, o.kind === 'deer' ? 'berry' : 'deer', 10, u) || nearFarm(u, u))) : null; if (nn) { const c = u.carry; o.counted = 0; startGather(u, nn); u.carry = c; } else if (u.carry > 0) { u.o = { k: 'drop' }; u.path = null; } else u.o = { k: 'idle' }; return; }
    if (n.t === 'mine') { if (by(u, n, 1)) { u.path = null; u.in = n.id; u.x = n.x; u.z = n.z; n.crew = (n.crew || 0) + 1; } else follow(u, dt, rectOf(n)); return; }
    if (n.b && n.worker !== u.id) { if (n.worker && G.byId.get(n.worker)) { const f = CROP[n.t] && nearFarm(u, n); if (f) startGather(u, f); else u.o = { k: 'idle' }; return; } n.worker = u.id; }
    if (n.t === 'butcher') return butcher(u, n, dt);
    if (u.carry >= 10) { o.k = 'drop'; u.path = null; return; }
    const near = n.b ? distTo(u, n) < .01 && Math.hypot(u.x - n.x, u.z - n.z) < 1.6 : by(u, n, 1.3);
    if (near) {
      u.path = null; const m = skill(u.team);
      if (n.b) {
        const orch = n.t === 'orchard', pen = n.t === 'pen', pick = n.ripe; u.fs = (u.fs || 0) + dt; const a = Math.floor(u.fs / 5) * 1.9 + u.v * 6, w = orch ? .3 : pen ? 1.25 : .95, fx = n.x + Math.cos(a) * w, fz = orch ? n.z + Math.sin(a) * .9 : n.z + Math.sin(a) * w, q = Math.hypot(fx - u.x, fz - u.z);
        if (q > .1) { turn(u, fx - u.x, fz - u.z, dt); u.x += (fx - u.x) / q * dt * .9; u.z += (fz - u.z) / q * dt * .9; u.anim = 'walk'; u.ph += dt * 1.1; } else u.anim = pen ? 'pick' : pick ? (orch ? 'reach' : 'pick') : 'hoe';
        n.tend = .5; if (!pen) { const d = CROP[n.t]; if (pick) { const g = Math.min(n.food, 2.1 * m * dt); u.carry += g; n.food -= g; if (n.food <= 0) { n.ripe = 0; n.grow = 0; } } else if (n.mat >= 1) grow(n, dt * m / d.g); }
      } else {
        face(u, n, dt); u.anim = o.kind === 'tree' ? 'chop' : o.kind === 'berry' || o.kind === 'deer' ? 'pick' : 'mine'; if (n.k === 'deer') n.down = 1;
        const q = Math.min(RATE[o.kind] * m * dt, n.n); u.carry += q; n.n -= q; if (n.n <= 0) killNode(n);
      }
      if (u.anim !== 'walk') { const p = u.ph; u.ph += dt * (u.anim === 'chop' || u.anim === 'mine' ? .95 : .8); if (Math.floor(p) !== Math.floor(u.ph)) ev('work', { u, n, k: o.kind }); }
      return;
    }
    if (n.b) { goPoint(u, n.x, n.z, dt); return; }
    if (follow(u, dt, rectOf(n)) && !by(u, n, 1.3)) { u.stuck++; if (u.stuck > 3) { const m = nearNode(u, o.kind, 16, u); if (m && m !== n) startGather(u, m); else { release(u); u.o = { k: 'idle' }; } u.stuck = 0; } }
    return;
  }
  if (o.k === 'drop') {
    const b = nearDrop(u, u.cr); if (!b) { u.anim = 'idle'; return; }
    if (by(u, b, 1)) { const T = G.teams[u.team], a = Math.floor(u.carry + .01); T.res[u.cr] += a; T.got += a; ev('drop', { u, r: u.cr, a }); u.carry = 0; u.path = null; if (o.n) o.k = 'gather'; else u.o = { k: 'idle' }; return; }
    if (u.dropV !== G.version) { u.dropV = G.version; u.path = null; }
    follow(u, dt, rectOf(b)); return;
  }
  if (o.k === 'build') {
    const b = G.byId.get(o.b); if (!b || b.done && b.hp >= b.max) { afterBuild(u, b); return; }
    if (by(u, b, 1) || BUILD[b.t].walk && distTo(u, b) < .1) {
      u.path = null; face(u, b, dt); u.anim = 'hammer'; const p = u.ph; u.ph += dt * 1.3; if (Math.floor(p) !== Math.floor(u.ph)) ev('work', { u, n: b, k: 'build' });
      const q = dt / BUILD[b.t].time; if (!b.done) { b.prog += q * .85; b.hp = Math.min(b.max, b.hp + q * .85 * b.max); if (b.prog >= 1) { b.prog = 1; b.done = true; b.hp = Math.max(b.hp, b.max * .98); recount(); G.version++; ev('done', b); } } else b.hp = Math.min(b.max, b.hp + q * b.max * .6);
      return;
    }
    if (follow(u, dt, rectOf(b)) && !by(u, b, 1) && ++u.stuck > 4) { u.o = { k: 'idle' }; u.stuck = 0; } return;
  }
}
const grow = (b, k) => { if (b.ripe) return; b.grow += k; if (b.grow >= 1) { b.grow = 1; b.ripe = 1; b.food = CROP[b.t].y; } };
// Slaktaren hämtar ett vuxet djur, leder hem det och gör mat av det
export const SLAY = 5;
function butcher(u, b, dt) {
  const o = u.o; b.tend = .5;
  if (u.lead) { if (by(u, b, 1)) { u.path = null; face(u, b, dt); u.anim = 'chop'; const p = u.ph; u.ph += dt * .95; if (Math.floor(p) !== Math.floor(u.ph)) ev('work', { u, n: b, k: 'butcher' }); u.lead.t = (u.lead.t || 0) + dt; if (u.lead.t >= SLAY) { const y = Math.round(ANIMAL[u.lead.k].y * (1 + G.teams[b.team].age * .1)); const T = G.teams[b.team]; T.res.food += y; T.got += y; b.made = (b.made || 0) + y; u.lead = null; ev('drop', { u, r: 'food', a: y }); } return; } follow(u, dt, rectOf(b)); return; }
  if (o.pen) { const p = G.byId.get(o.pen), a = p && p.animals.find(a => a.claim === u.id); if (!a) { o.pen = 0; u.path = null; return; } if (Math.hypot(u.x - a.x, u.z - a.z) < .75) { p.animals.splice(p.animals.indexOf(a), 1); u.lead = { k: a.k }; o.pen = 0; u.path = null; return; } goPoint(u, a.x, a.z, dt); return; }
  if (u.scan <= 0) { u.scan = .7; b.need = 1; let bp = null, bd = 40, ba = null; for (const p of G.bld) if (p.t === 'pen' && p.team === u.team && p.done) { const ad = p.animals.filter(a => a.g >= 1 && !a.claim), a = ad.find(a => p.all || ad.filter(q => q.k === a.k).length > 2), d = distTo(u, p); if (a && d < bd) { bd = d; bp = p; ba = a; } } if (bp) { ba.claim = u.id; o.pen = bp.id; b.need = 0; u.path = null; return; } }
  if (!by(u, b, 1.2)) follow(u, dt, rectOf(b)); else { u.path = null; u.anim = 'idle'; }
}
function penStep(b, dt) {
  const L = b.animals, k = b.tend > 0 ? 1 : .4; for (const a of L) { if (a.g < 1) a.g = Math.min(1, a.g + dt * k / ANIMAL[a.k].t); a.mv = 0; if (a.claim) { const u = G.byId.get(a.claim); if (!u || u.o.pen !== b.id) a.claim = 0; continue; } a.w -= dt; if (a.w < 0) { a.w = 3 + G.R() * 7; a.tx = b.x + (G.R() - .5) * (b.s - 1.3); a.tz = b.z + (G.R() - .5) * (b.s - 1.3); } if (a.tx !== undefined) { const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz); if (d > .08) { a.mv = 1; a.ph = (a.ph || 0) + dt; const t = Math.atan2(dx, dz) - a.rot; a.rot += Math.atan2(Math.sin(t), Math.cos(t)) * Math.min(1, dt * 4); a.x += dx / d * dt * .45; a.z += dz / d * dt * .45; } } }
  const c = {}; for (const a of L) if (a.g >= 1) c[a.k] = (c[a.k] || 0) + 1; const kinds = Object.keys(c).filter(q => c[q] > 1); if (kinds.length && L.length < PEN_MAX) { b.br += dt * k / 38; if (b.br >= 1) { b.br = 0; const q = kinds[G.R() * kinds.length | 0], m = L.find(a => a.k === q); L.push({ k: q, g: 0, x: m.x, z: m.z, rot: m.rot, w: 0 }); ev('born', { b, k: q }); } } else b.br = 0;
}
// Siffror till panelen
export function workInfo(u) {
  const o = u.o, n = G.byId.get(o.n), m = skill(u.team), c = Math.min(10, Math.floor(u.carry + .01)), I = { c, r: u.cr };
  if (o.k === 'drop') { const b = nearDrop(u, u.cr); I.home = b ? Math.ceil(distTo(u, b) / UNITS.vill.spd) : -1; }
  if (n && !n.b) { I.left = Math.ceil(n.n); const b = nearDrop(u, u.cr), trip = 10 / (RATE[n.k] * m) + (b ? 2 * distTo(n, b) / UNITS.vill.spd : 0), w = Math.max(1, G.units.filter(q => q.o.n === n.id && !q.dead).length); I.end = Math.ceil(n.n / 10 * trip / w); if (o.k === 'gather') I.full = u.anim === 'walk' ? 0 : Math.ceil((10 - u.carry) / (RATE[n.k] * m)); }
  if (n && n.b && CROP[n.t]) { I.crop = n; I.ripeIn = Math.ceil((1 - n.grow) * CROP[n.t].g / m); }
  return I;
}
export const buildLeft = b => { const k = G.units.filter(u => u.o.k === 'build' && u.o.b === b.id && !u.dead).length; return k ? Math.ceil((1 - b.prog) * BUILD[b.t].time / .85 / k) : -1; };
function afterBuild(u, b) {
  u.path = null; u.o = { k: 'idle' };
  let f = null, fd = 12; for (const q of G.bld) if (q.team === u.team && !q.done) { const d = distTo(u, q); if (d < fd) { fd = d; f = q; } } if (f) { u.o = { k: 'build', b: f.id }; return; }
  if (!b) return; if (b.t === 'mine' && crewOf(b).length < BUILD.mine.crew) { startGather(u, b); return; } if (BUILD[b.t].work) { const m = !b.worker || b.worker === u.id ? b : CROP[b.t] ? nearFarm(u, b) : null; if (m) startGather(u, m); return; }
  if (b.t === 'mill') { const n = nearNode(b, 'berry', 9, u) || nearNode(b, 'deer', 9, u); if (n) startGather(u, n); }
  if (b.t === 'lager') { let best = null, bd = 9; for (const k of ['gold', 'stone', 'tree']) { const n = nearNode(b, k, 8); if (n) { const d = Math.hypot(n.x - b.x, n.z - b.z); if (d < bd) { bd = d; best = n; } } } if (best) startGather(u, best); }
}
function shoot(from, e, dmg, k, y) { const d = Math.hypot(e.x - from.x, e.z - from.z), p = { k, x: from.x, z: from.z, y, tx: e.x, tz: e.z, ty: heightAt(e.x, e.z) + .5, t: 0, dur: Math.max(.15, d / ({ rock: 7.5, shot: 17, ball: 38 }[k] || 13)), dmg, e: e.id, by: from.id, team: from.team }; G.proj.push(p); ev('shoot', p); }
const armOf = u => val(UNITS[u.t].arm, G.teams[u.team].age) + (UNITS[u.t].mil ? techLvl(u.team, 'arm') : 0);
export const atkOf = u => { const d = UNITS[u.t]; return val(d.atk, G.teams[u.team].age) + (d.siege || u.t === 'vill' ? 0 : d.ranged ? techLvl(u.team, 'bow') * (G.teams[u.team].age > 2 ? 3 : 1) : techLvl(u.team, 'atk') * 2); };
export const rngOf = u => val(UNITS[u.t].range, G.teams[u.team].age) + (u.t === 'archer' ? techLvl(u.team, 'bow') * .4 : 0);
export function damage(e, dm, by, team) {
  if (e.dead) return; if (e.u) dm = Math.max(1, dm - armOf(e)); e.hp -= dm; e.hit = 1; ev('hurt', { e, by });
  if (e.hp <= 0) { G.teams[team].kills += e.u ? 1 : 0; if (e.b) { removeBuilding(e); ev('razed', e); } else die(e); return; }
  if (e.u && by && !by.dead) { if (UNITS[e.t].mil && (e.o.k === 'idle' || e.o.k === 'attack' && !e.o.man && G.byId.get(e.o.e)?.b && by.u)) { if (!UNITS[e.t].siege) { e.o = { k: 'attack', e: by.id, back: 1, then: e.o.then }; e.path = null; } } }
}
function die(u) { release(u); u.dead = .001; u.hp = 0; u.anim = 'die'; G.byId.delete(u.id); G.teams[u.team].lost++; recount(); ev('die', u); }
function stepBuilding(b, dt) {
  const d = BUILD[b.t]; b.hit = Math.max(0, b.hit - dt * 3); if (!b.done) return; const T = G.teams[b.team]; if (d.wall) return;
  if (b.t === 'mine' && b.crew) { const k = b.crew * skill(b.team) * dt; for (const q in MINE) { T.res[q] += MINE[q] * k; T.got += MINE[q] * k; } b.dig = (b.dig || 0) + dt * b.crew; b.puff = (b.puff || 0) + dt; if (b.puff > 4) { b.puff = 0; ev('mine', { b }); } if (b.dig > 480) { b.dig = 0; const g = G.R() < .65 ? 'gold' : 'stone', a = 25 + (G.R() * 4 | 0) * 5; T.res[g] += a; T.got += a; ev('find', { b, r: g, a }); } }
  if (b.t === 'market') for (const k in T.price) T.price[k] += (BASE_PRICE[k] - T.price[k]) * dt * .006;
  if (d.work) { b.tend = Math.max(0, (b.tend || 0) - dt); if (b.worker) { const w = G.byId.get(b.worker); if (!w || w.dead || w.o.n !== b.id) b.worker = 0; } if (b.t === 'orchard') { if (b.mat < 1) b.mat = Math.min(1, b.mat + dt * (b.tend > 0 ? 1.4 : .7) / CROP.orchard.m); else grow(b, dt * .45 / CROP.orchard.g); } if (b.t === 'pen') penStep(b, dt); return; }
  const gar = Math.floor((b.gar || 0) / 2); if (d.shoot && !(b.t === 'tc' && T.age === 0 && !gar)) { b.cd -= dt; if (b.cd <= 0) { b.cd = .5; const e = nearEnemy(b, d.rng); if (e) { b.cd = d.ball ? 3.4 : 2; for (let i = 0; i < (d.shots || 1) + gar; i++) shoot({ x: b.x + (i % 2 ? 1 : -1) * (d.shots ? 1.3 : i * .1), z: b.z + (i > 1 ? 1 : -1) * (d.shots ? 1.3 : i * .1), id: b.id, team: b.team }, e, d.shoot + T.age * 2 + (d.ball ? 0 : techLvl(b.team, 'bow')), d.ball ? 'shot' : T.age > 2 ? 'ball' : 'arrow', heightAt(b.x, b.z) + d.h * .85); } } }
  const q = b.q[0]; if (!q) return;
  if (!q.on) { if (UNITS[q.t] && T.pop >= T.cap) { b.wait = 1; return; } b.wait = 0; q.on = 1; recount(); }
  q.left -= dt; if (q.left > 0) return; b.q.shift();
  if (q.t === 'age') { T.age++; for (const u of G.units) if (u.team === b.team && !u.dead) { const m = val(UNITS[u.t].hp, T.age); u.hp = u.hp / u.max * m; u.max = m; } for (const x of G.bld) if (x.team === b.team) { const m = bhp(x.t, b.team); x.hp = x.hp / x.max * m; x.max = m; } G.version++; ev('age', { team: b.team, age: T.age }); return; }
  if (q.t.startsWith('tech:')) { const k = q.t.slice(5); T.tech[k] = (T.tech[k] || 0) + 1; ev('tech', { team: b.team, k, l: T.tech[k] }); return; }
  // Släpp ut på närmaste lediga ruta mot samlingspunkten
  const r = b.rally, [bx, bz] = door(b, r ? r.x : b.x, r ? r.z : b.z + 9), u = addUnit(q.t, b.team, bx, bz); recount(); ev('trained', u);
  if (r) { const n = r.n && G.byId.get(r.n); if (n && !n.dead && (!n.b || !n.worker) && u.t === 'vill') cmdGather([u], n); else if (r.kind && u.t === 'vill') { const m = nearNode(r, r.kind, 12, u); if (m) startGather(u, m); else cmdMove([u], r.x, r.z); } else cmdMove([u], r.x + G.R() * 1.6 - .8, r.z + G.R() * 1.6 - .8); }
}
function separate(dt) {
  cells.clear(); const L = G.units; for (const u of L) { if (u.dead || u.in) continue; const k = (u.x | 0) + (u.z | 0) * N; const c = cells.get(k); c ? c.push(u) : cells.set(k, [u]); }
  const still = u => u.anim !== 'walk' && u.anim !== 'idle';
  for (const u of L) {
    if (u.dead || u.in) continue; const ux = u.x | 0, uz = u.z | 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const c = cells.get(ux + i + (uz + j) * N); if (!c) continue;
      for (const v of c) { if (v.id <= u.id) continue; let dx = v.x - u.x, dz = v.z - u.z, d = Math.hypot(dx, dz); const m = UNITS[u.t].r + UNITS[v.t].r; if (d >= m) continue; const w = u.t === 'vill' && v.t === 'vill' && u.anim === 'walk' && v.anim === 'walk' ? .25 : 1; if (d < .01) { dx = Math.cos(u.id); dz = Math.sin(u.id); d = 1; } const q = (m - Math.min(d, m)) * Math.min(1, dt * 7) * w / d, a = still(u) ? .1 : .5, b = still(v) ? .1 : .5; push(u, -dx * q * a, -dz * q * a); push(v, dx * q * b, dz * q * b); }
    }
  }
}
const push = (u, x, z) => { PT = u.team; if (free(u.x + x, u.z)) u.x += x; if (free(u.x, u.z + z)) u.z += z; };
