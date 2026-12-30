import * as S from './sim.js'; import { AI, DIFF } from './ai.js'; import * as V from './view.js'; import * as UI from './ui.js'; import { play, wake } from './sound.js'; import { U } from './core.js';
const $ = i => document.getElementById(i); let ais = [], diff = 1, demo = true, last = 0, acc = 0, T = 0, endT = 0;
try { diff = +(localStorage.getItem('epoker-diff') ?? 1); } catch { }
function onEvent(k, d) {
  V.event(k, d); if (demo) return; const near = e => e && Math.hypot(e.x - V.C.x, e.z - V.C.z) < V.C.d * .7 && V.seen(e.x, e.z);
  if (k === 'work' && near(d.u)) play(d.k === 'tree' || d.k === 'butcher' ? 'chop' : d.k === 'gold' || d.k === 'stone' ? 'mine' : d.k === 'build' ? 'build' : '');
  else if (k === 'melee' && near(d.u)) play('melee'); else if (k === 'shoot' && near(d)) play(d.k === 'ball' ? 'gun' : d.k === 'shot' ? 'cannon' : 'shoot'); else if (k === 'land' && (d.k === 'rock' || d.k === 'shot') && near({ x: d.tx, z: d.tz })) play('boom'); else if (k === 'die' && near(d)) play('die'); else if (k === 'buildGone' && near(d)) play('crumble');
  else if (k === 'trained' && d.team === 0) play('trained'); else if (k === 'done' && d.team === 0 && S.BUILD[d.t].wall) play('build'); else if (k === 'done' && d.team === 0) { play('done'); UI.toast(S.BUILD[d.t].n + (S.BUILD[d.t].wall && 0 || ['house', 'lager', 'tower', 'stable', 'butcher'].includes(d.t) ? ' är klart' : ['carrot', 'orchard'].includes(d.t) ? ' är planterade' : d.t === 'potato' ? ' är planterad' : ' är klar')); }
  else if (k === 'drop' && d.u.team === 0) UI.floatAt(d.u.x, d.u.z, '+' + d.a + ' ' + S.RES_NAME[d.r].toLowerCase()); else if (k === 'scoutHurt' && d.team === 0) UI.toast('Din spejare är skadad och går hem', 1); else if (k === 'explored' && d.team === 0) UI.toast('Allt som går att nå är utforskat'); else if (k === 'find' && d.b.team === 0) { UI.floatAt(d.b.x, d.b.z, 'Fynd! +' + d.a + ' ' + S.RES_NAME[d.r].toLowerCase()); play('coin'); } else if (k === 'mine' && near(d.b)) play('mine'); else if (k === 'born' && d.b.team === 0) UI.floatAt(d.b.x, d.b.z, '+1 ' + S.ANIMAL[d.k].n.toLowerCase(), '#c8f59a');
  else if (k === 'hurt' && d.e.team === 0) UI.alertAt(d.e.x, d.e.z);
  else if (k === 'age') { if (d.team === 0) { play('age'); banner(S.AGES[d.age].n, ['', 'Murar, smedja, marknad och ryttare väntar', 'Borgar, riddare och trebuchets väntar', 'Musköter, kanoner och skansar väntar'][d.age]); } else UI.toast('Fienden har nått ' + S.AGES[d.age].n.toLowerCase(), 1); }
  else if (k === 'tech') { if (d.team === 0) { play('done'); UI.toast(S.TECH[d.k].n[d.l - 1] + ', ' + S.TECH[d.k].d.toLowerCase()); } }
  else if (k === 'over') { wipe(); endT = 2.6; play(d.win ? 'lose' : 'win'); }
}
// ---------- Sparad match ----------
const KEY = 'epoker-match', pack = a => { let s = ''; for (let i = 0; i < a.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b |= (a[i + j] ? 1 : 0) << j; s += String.fromCharCode(b); } return btoa(s); }, unpack = (t, a) => { const s = atob(t); for (let i = 0; i < a.length; i++) a[i] = s.charCodeAt(i >> 3) >> (i & 7) & 1; };
const wipe = () => { try { localStorage.removeItem(KEY); } catch { } showSaved(); };
function keep() { if (demo || !S.G || S.G.over) return; try { localStorage.setItem(KEY, JSON.stringify({ g: S.save(), ai: ais[0].save(), exp: pack(V.exp), c: [V.C.x, V.C.z, V.C.td, V.C.yaw], gr: UI.groups })); } catch { } }
const read = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.g.v === S.SAVE_V ? d : null; } catch { return null; } };
function showSaved() { const d = read(); $('cont').hidden = !d; if (d) $('cont').textContent = `Fortsätt, ${S.AGES[d.g.teams[0].age].n.toLowerCase()} ${d.g.t / 60 | 0} min`; $('go').textContent = d ? 'Ny match' : 'Börja spela'; $('go').classList.toggle('go', !d); }
function resume() { const d = read(); if (!d) return; try { demo = false; S.load(d.g, onEvent); ais = [new AI(1, d.g.diff)]; ais[0].restore(d.ai); V.buildWorld(); UI.reset(); unpack(d.exp, V.exp); [V.C.x, V.C.z, V.C.td, V.C.yaw] = d.c; V.C.d = V.C.td; V.C.y = undefined; d.gr.forEach((g, i) => UI.groups[i] = g); shown(false); UI.toast('Välkommen tillbaka'); } catch (e) { console.error(e); wipe(); start(true); } }
setInterval(keep, 8000); addEventListener('pagehide', keep); addEventListener('visibilitychange', () => document.hidden && keep());
function shown(isDemo) { acc = 0; endT = 0; UI.st.on = !isDemo; UI.st.speed = 1; $('speed').textContent = '1×'; document.body.classList.toggle('play', !isDemo); $('title').hidden = !isDemo; $('end').hidden = true; if (isDemo) showSaved(); }
let bt; function banner(a, b) { $('bT').textContent = a; $('bP').textContent = b; $('banner').classList.add('show'); clearTimeout(bt); bt = setTimeout(() => $('banner').classList.remove('show'), 4600); }
function start(isDemo) {
  demo = isDemo; const seed = isDemo ? 4 : 1 + (Math.random() * 1e6 | 0); S.newGame({ seed: window.__seed || seed, diff, onEvent }); ais = isDemo ? [new AI(0, 2), new AI(1, 2)] : [new AI(1, diff)]; if (isDemo) { S.G.teams[0].age = 1; for (const t of S.G.teams) for (const k in t.res) t.res[k] = 900; }
  V.buildWorld(); UI.reset(); acc = 0; endT = 0; const b = S.G.bases[0]; V.C.x = b.x; V.C.z = b.z + (isDemo ? 0 : 2); V.C.yaw = Math.PI / 4; V.C.y = undefined; shown(isDemo);
  if (isDemo) { for (let i = 0; i < 30 * 100; i++) { S.step(1 / 30); ais.forEach(a => a.step(1 / 30)); } V.C.td = V.C.d = 21; } else { V.C.d = 34; V.C.td = V.mobile ? 21 : 24; UI.select(S.G.units.filter(u => u.team === 0 && u.t === 'vill')); banner('Stenåldern', 'Ert folk har slagit läger'); }
}
function loop(now) {
  requestAnimationFrame(loop); const dt = Math.min(.1, (now - last) / 1000 || .016); last = now; T += dt;
  if (!UI.st.paused) { acc += dt * (demo ? 1 : UI.st.speed); let n = 0; while (acc >= 1 / 30 && n++ < 8) { S.step(1 / 30); for (const a of ais) a.step(1 / 30); acc -= 1 / 30; } if (n > 8) acc = 0; }
  if (demo) { V.C.yaw += dt * .025; } else { UI.moveCam(dt); } V.frame(dt, T); if (!demo) UI.hud(dt); if (endT > 0 && (endT -= dt) <= 0) { if (demo) start(true); else { UI.st.on = false; UI.over(S.G.over.win === 0); } }
  quality(dt);
}
// Sänk upplösningen om enheten inte hinner med
let qa = 0, qn = 0, pr; function quality(dt) { if (document.hidden) return; qa += dt; if (++qn < 90) return; const f = qn / qa; qa = qn = 0; pr ??= V.R.getPixelRatio(); if (f < 27 && pr > .8) { pr = Math.max(.8, pr - .2); V.R.setPixelRatio(pr); V.resize(); } }
$('diffs').innerHTML = DIFF.map((d, i) => `<button data-i="${i}" aria-pressed="${i === diff}"><b>${d.n}</b><span>${d.d}</span></button>`).join(''); $('diffs').onclick = e => { const b = e.target.closest('button'); if (!b) return; diff = +b.dataset.i; for (const q of $('diffs').children) q.setAttribute('aria-pressed', q === b); try { localStorage.setItem('epoker-diff', diff); } catch { } };
addEventListener('pointerdown', wake); $('go').onclick = () => { wake(); $('go').textContent = 'Bygger världen'; setTimeout(() => { start(false); }, 30); }; $('cont').onclick = () => { wake(); $('cont').textContent = 'Laddar matchen'; setTimeout(resume, 30); }; UI.st.exit = () => { keep(); start(true); }; $('again').onclick = () => start(false); $('toMenu').onclick = () => start(true);
try { V.init($('c')); V.resize(); addEventListener('resize', V.resize); UI.initUI(); start(true); $('load').hidden = true; requestAnimationFrame(loop); window.__g = { S, V, UI, U, start, keep, resume }; } catch (e) { console.error(e); $('load').textContent = 'Spelet kunde inte starta. Det behöver en webbläsare med 3D-stöd.'; }
