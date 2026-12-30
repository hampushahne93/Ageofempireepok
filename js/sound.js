// Inspelade ljud med rum, avstånd och riktning. Filerna ligger i ljud.js
let ac, fx, nat, rum, bufs = null, busy = 0, ear = null, natOn = 0; const last = {}, prev = {}, KEY = 'epoker-ljud';
export const vol = { on: true, fx: .6, nat: .1, v: 2 }; try { const d = JSON.parse(localStorage.getItem(KEY)); if (d) { if (d.v !== 2) d.nat = Math.min(d.nat ?? .1, .1); Object.assign(vol, d, { v: 2 }); } } catch { }
export const setEar = f => ear = f;
const apply = () => { if (!ac) return; const t = ac.currentTime; fx.gain.setTargetAtTime(vol.on ? vol.fx ** 1.6 : 0, t, .04); nat.gain.setTargetAtTime(vol.on ? vol.nat ** 1.6 * .5 : 0, t, .15); };
export function setVol(k, v) { vol[k] = v; apply(); try { localStorage.setItem(KEY, JSON.stringify(vol)); } catch { } }
export const toggle = () => { setVol('on', !vol.on); return vol.on; };
export function wake() {
  if (!ac) try {
    ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; c.attack.value = .004; c.release.value = .22; c.connect(ac.destination);
    fx = ac.createGain(); nat = ac.createGain(); fx.gain.value = nat.gain.value = 0; fx.connect(c); nat.connect(c);
    // Kort eko som ute på ett fält
    const n = ac.sampleRate * 1.5 | 0, b = ac.createBuffer(2, n, ac.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const q = i / n; y += (Math.random() * 2 - 1 - y) * (.5 - q * .42); d[i] = y * (1 - q) ** 3.2 * (i < 700 ? i / 700 : 1); } }
    rum = ac.createConvolver(); rum.buffer = b; rum.connect(fx); apply(); load();
  } catch { ac = null; }
  if (ac && ac.state !== 'running') ac.resume().catch(() => { });
}
async function load() {
  try { const D = (await import('./ljud.js')).default, B = {}; for (const k in D) B[k] = await Promise.all(D[k].map(s => { const r = atob(s), u = new Uint8Array(r.length); for (let i = 0; i < u.length; i++) u[i] = r.charCodeAt(i); return new Promise((ok, no) => { const p = ac.decodeAudioData(u.buffer, ok, no); p?.catch?.(no); }); })); bufs = B; nature(); } catch (e) { console.warn('Ljuden kunde inte laddas', e); }
}
// Skog och vind som tonar in i varandra utan skarv
function nature() { if (natOn) return; natOn = 1; const run = (k, g, i = 0) => { const L = bufs[k], b = L[i % L.length], t = ac.currentTime + .05, s = ac.createBufferSource(), v = ac.createGain(), F = 3; s.buffer = b; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + F); v.gain.setValueAtTime(g, t + b.duration - F); v.gain.linearRampToValueAtTime(0, t + b.duration); s.connect(v); v.connect(nat); s.start(t); let done = 0; s.onended = () => { done = 1; }; const next = () => { if (ac.state !== 'running') return setTimeout(next, 500); if (done || ac.currentTime > t + b.duration - F) return run(k, g, i + 1); setTimeout(next, 200); }; setTimeout(next, 1000); }; run('forest', .8); run('wind', .45); }
// b ljud, v styrka, r tonhöjd, w väntan, e eko, lp dämpad diskant
let pos = { p: 0, g: 1, far: 0 };
function hit(b, v, { r = 1, w = 0, e = .14, lp = 0, j = .06, end = 0 } = {}) {
  const L = bufs[b]; if (!L || busy > 26) return; let i = Math.random() * L.length | 0; if (L.length > 1 && i === prev[b]) i = (i + 1) % L.length; prev[b] = i;
  const t = ac.currentTime + w, s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); s.buffer = L[i]; s.playbackRate.value = r * (1 + (Math.random() * 2 - 1) * j); f.type = 'lowpass'; f.frequency.value = Math.min(lp || 20000, 16000 * (1 - pos.far * .82)); f.Q.value = .4; g.gain.value = v * pos.g * (.88 + Math.random() * .24); if (end) { g.gain.setTargetAtTime(0, t + end, end * .3); }
  s.connect(f); f.connect(g); let o = g; if (ac.createStereoPanner && pos.p) { o = ac.createStereoPanner(); o.pan.value = pos.p; g.connect(o); } o.connect(fx); const x = ac.createGain(); x.gain.value = e + pos.far * .3; o.connect(x); x.connect(rum); busy++; s.onended = () => { busy--; o.disconnect(); x.disconnect(); }; s.start(t);
}
const S = {
  chop: () => hit('chop', .5), mine: () => hit('mine', .4), build: () => hit('build', .36, { r: .92 }), melee: () => { hit('clang', .2, { r: 1.05, j: .12, lp: 7000 }); hit('body', .22); }, punch: () => { hit('punch', .4); hit('plank', .16, { r: 1.2 }); },
  shoot: () => hit('arrow', .36, { j: .1 }), gun: () => hit('gun', .42, { j: .09, e: .3 }), cannon: () => { hit('low', .75, { r: 1.25, e: .3 }); hit('gun', .3, { r: .55, e: .3 }); }, boom: () => { hit('boom', .55, { r: .85, j: .12, e: .3 }); hit('low', .4, { r: 1.1 }); }, rocketgo: () => hit('jet', .34, { r: 1.2 }), laser: () => hit('laser', .15, { r: .8, lp: 5200, j: .1 }), plasma: () => hit('plasma', .22, { r: .72, lp: 4200, j: .1 }),
  die: () => { hit('body', .5, { r: .9 }); hit('cloth', .24, { w: .07 }); }, crumble: () => { hit('low', .45, { r: 1.1 }); for (let i = 0; i < 8; i++) hit(i % 3 ? 'mine' : 'slam', .4 - i * .035, { w: i * .15 + Math.random() * .08, r: .62 + Math.random() * .3 }); },
  coin: () => hit('coin', .42), bell: () => { for (let i = 0; i < 4; i++) hit('bell', .42, { w: i * .42, r: .82, j: .008, e: .35 }); }, tap: () => hit('click', .13, { lp: 6000, e: 0 }), place: () => { hit('plank', .42, { r: .85 }); hit('body', .25); }, trained: () => { hit('cloth', .3); hit('blade', .1, { w: .06, lp: 6500 }); }, done: () => { hit('build', .28, { r: .85 }); hit('build', .32, { r: .85, w: .17 }); hit('plank', .38, { r: .8, w: .36 }); }, no: () => hit('body', .3, { r: .75, e: 0 }),
  alarm: () => { hit('drum', .5, { r: .8 }); hit('drum', .5, { r: .8, w: .28 }); hit('bell', .32, { r: .6, w: .02, j: .005, e: .4 }); hit('bell', .32, { r: .6, w: .56, j: .005, e: .4 }); },
  age: () => { hit('roll', .3, { r: .9, e: .3 }); [[1.7, .42, .55], [1.7, .63, .4], [2.3, .84, .28], [2.3, 1.06, .2]].forEach(([w, r, v]) => hit('bell', v, { w, r, j: .002, e: .5 })); hit('drum', .75, { w: 1.7, r: .7, j: 0, e: .4 }); hit('low', .28, { w: 1.7, r: 1.2 }); },
  win: () => { S.age(); hit('drum', .7, { w: 2.9, r: .7, e: .4 }); hit('bell', .5, { w: 2.9, r: .42, j: .002, e: .5 }); hit('bell', .35, { w: 2.9, r: .84, j: .002, e: .5 }); }, lose: () => { for (let i = 0; i < 3; i++) { hit('drum', .6, { w: i * .95, r: .58, j: 0, e: .4 }); hit('bell', .36, { w: i * .95, r: .36 - i * .03, j: 0, e: .5 }); } },
  launch: () => { hit('thrust', .8, { r: .8, e: .3 }); hit('low', .8, { r: .7, e: .4 }); hit('thrust', .5, { r: .55, w: 2 }); }, train: () => hit('steam', .2, { lp: 5000, e: .35 }), sheep: () => hit('sheep', .2), pig: () => hit('pig', .16), cow: () => hit('cow', .2), hen: () => hit('hen', .14),
};
const GAP = { chop: .11, mine: .13, build: .12, melee: .1, punch: .1, shoot: .07, gun: .06, laser: .08, plasma: .1, rocketgo: .12, cannon: .12, die: .15, trained: .4, alarm: 14, boom: .12, crumble: .4, train: 15 };
// e är platsen i världen, utan plats låter det mitt i
export function play(k, e) { if (!vol.on || !bufs || !S[k] || ac.state !== 'running') return; const t = ac.currentTime; if (t - (last[k] ?? -99) < (GAP[k] || .04)) return; last[k] = t; pos = e && ear ? ear(e) : { p: 0, g: 1, far: 0 }; try { S[k](); } catch { } }

// Tyst när man lämnar spelet
document.addEventListener('visibilitychange', () => { if (ac) (document.hidden ? ac.suspend() : ac.resume()).catch(() => { }); });
