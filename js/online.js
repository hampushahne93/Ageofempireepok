// Spela med vänner: lobby, anslutning och gemensam takt
import * as S from './sim.js'; import { setOut, run } from './order.js'; import { DIFF } from './ai.js'; import { MAPS, SIZES } from './maps.js';
const $ = i => document.getElementById(i), SITE = 'https://epoker.onrender.com';
export const net = { out: t => { if (net.on) send({ k: 'ute', t }); }, on: false, have: 0, cur: 0, speed: 1, still: false, quiet: false, human: false };
let ws = null, room = null, at = new Map(), ais = [], acc = 0, want = false, game = null, H = {}, tryN = 0, leaving = false, live = null, lastMsg = 0, ready = false;
const store = (s, k, v) => { try { if (v === undefined) return s().getItem(k); v === null ? s().removeItem(k) : s().setItem(k, v); } catch { return null; } }, ses = () => sessionStorage, loc = () => localStorage;
let id = store(ses, 'epoker-jag'); if (!id) { id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''); store(ses, 'epoker-jag', id); }
const myName = () => $('nName').value.trim().slice(0, 14) || 'Spelare', send = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const show = v => { $('net').hidden = !v; for (const k of ['nA', 'nB', 'nC', 'nX']) $(k).hidden = k !== v; }, err = t => { $('nErr').textContent = t || ''; };
const link = () => location.origin + location.pathname + '?rum=' + room.code;

export function initNet(h) {
  H = h; $('nName').value = store(loc, 'epoker-namn') || ''; const code = (new URLSearchParams(location.search).get('rum') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5);
  $('vanB').onclick = () => openMenu(); $('nClose').onclick = $('nXc').onclick = () => show(null); $('nSite').href = SITE;
  $('nNew').onclick = () => connect({ k: 'ny' }); $('nJoin').onclick = () => { const c = $('nCode').value.toUpperCase().replace(/[^A-Z]/g, ''); if (c.length !== 5) return err('Koden har fem bokstäver'); connect({ k: 'in', code: c }); };
  $('nCode').onkeydown = e => { if (e.key === 'Enter') $('nJoin').click(); }; $('nName').onkeydown = e => { if (e.key === 'Enter') $($('nCode').value ? 'nJoin' : 'nNew').click(); };
  $('nShare').onclick = async () => { const u = link(); try { if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ title: 'Epoker', text: 'Spela Epoker med mig!', url: u }); return; } await navigator.clipboard.writeText(u); $('nShare').textContent = 'Länken är kopierad'; } catch (e) { if (e.name !== 'AbortError') $('nShare').textContent = 'Ge din vän koden ovan'; } setTimeout(() => { $('nShare').textContent = 'Bjud in med länk'; }, 2600); };
  $('nMap').onclick = () => H.pick({ map: room.map, size: room.size, ok: (m, z) => send({ k: 'karta', m, z }) }); $('nLag').onclick = e => { const b = e.target.closest('button'); if (b) send({ k: 'lag', t: +b.dataset.t }); }; $('nAnt').onclick = e => { const b = e.target.closest('button'); if (b) send({ k: 'antal', v: +b.dataset.i }); }; $('nGo').onclick = () => { $('nGo').disabled = true; send({ k: 'borja' }); setTimeout(() => { $('nGo').disabled = false; }, 2500); }; $('nLeave').onclick = () => leave(); $('nDiff').onclick = e => { const b = e.target.closest('button'); if (b) send({ k: 'svar', v: +b.dataset.i }); };
  $('nCont').onclick = () => send({ k: 'paus', v: 0 }); $('nQuit').onclick = () => H.exit(); $('pAll').onclick = () => { H.closeMenu(); send({ k: 'paus', v: 1 }); };
  addEventListener('visibilitychange', () => { if (document.hidden) return; if (want && (!ws || ws.readyState > 1)) { clearTimeout(live); retry(0); } });
  const again = store(ses, 'epoker-rum'); if (code) { if (again === code && $('nName').value) connect({ k: 'in', code }); else { $('nCode').value = code; openMenu(); } }
}
const BUILD_ID = 2; // höjs när reglerna ändras, så att alla i ett rum kör samma regler
async function openMenu() { err(''); show('nA'); $('nA').inert = !ready; if (!ready) { err('Kollar servern'); try { const r = await fetch('/halsa', { cache: 'no-store' }); ready = r.ok && (await r.text()).trim() === 'ok'; } catch { } $('nA').inert = false; err(''); if (!ready) return show('nX'); } if (!$('nName').value) $('nName').focus(); }
function connect(first) {
  err(first.re ? '' : 'Ansluter'); store(loc, 'epoker-namn', myName()); leaving = false; want = true; net.first = first; const s = ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/spela'); let opened = false; if (first.k === 'in' && !first.re) { show('nA'); $('nCode').value = first.code; }
  const slow = setTimeout(() => { if (!opened) s.close(); }, 15000);
  s.onopen = () => { opened = true; clearTimeout(slow); tryN = 0; const { re, ...m } = first; send({ ...m, n: myName(), id, b: BUILD_ID }); };
  s.onmessage = e => { if (s !== ws) return; let m; try { m = JSON.parse(e.data); } catch { return; } got(m); if (document.hidden && net.on) pump(60, true); };
  s.onclose = () => { clearTimeout(slow); if (s !== ws) return; ws = null; if (!want) return; if (room) { if (net.on) { net.still = true; box('Anslutningen bröts', 'Försöker ansluta igen', 0); } retry(Math.min(5000, 700 * 1.6 ** tryN++)); } else { want = false; err(opened ? $('nErr').textContent === 'Ansluter' ? 'Det gick inte att ansluta' : $('nErr').textContent : 'Servern svarar inte. Försök igen om en stund'); } };
}
const retry = ms => { live = setTimeout(() => { if (want && room && (!ws || ws.readyState > 1)) connect({ k: 'in', code: room.code, re: 1 }); }, ms); };
// Servern kan ha startat om. Då lägger vi tillbaka matchen som vi har den
const revive = () => send({ k: 'vack', code: room.code, d: S.snap(), as: ais.map(a => a.save()), cur: net.cur, seed: game.seed, map: game.map, size: game.size, nt: game.nt, diff: game.diff, ai: game.ai, pl: room.pl, me: room.me, id, b: BUILD_ID });
export function leave() { want = false; leaving = true; clearTimeout(live); send({ k: 'hej' }); const s = ws; ws = null; if (s) setTimeout(() => s.close(), 200); stop(); room = null; store(ses, 'epoker-rum', null); history.replaceState(null, '', location.pathname); show(null); }
function stop() { net.on = false; net.still = false; setOut(null); at.clear(); S.setMe(0); document.body.classList.remove('online'); }
export const again = () => send({ k: 'igen' });
export const setSpeed = v => send({ k: 'fart', v });
function box(t, p, btn) { $('nCt').textContent = t; $('nCp').textContent = p; $('nCont').hidden = !btn; $('nCont').textContent = btn || ''; show('nC'); }

function got(m) {
  lastMsg = performance.now();
  if (m.k === 'rum') { const was = room; room = m; net.human = new Set(m.pl.map(p => p.t)).size > 1; store(ses, 'epoker-rum', m.code); if (!was || was.code !== m.code) history.replaceState(null, '', '?rum=' + m.code); if (!m.play) drawLobby(); }
  else if (m.k === 'load') load(m);
  else if (m.k === 't') { if (m.c) at.set(m.f, m.c); net.have = m.n; }
  else if (m.k === 'vila') { net.still = !!(m.by || m.gone); if (!net.on) return; if (m.by) box('Paus', m.by + ' pausade matchen', 'Fortsätt spela'); else if (m.gone) box('Väntar på ' + m.gone, 'Matchen fortsätter när ' + (m.gone.includes(' och ') ? 'någon av dem' : m.gone) + ' är tillbaka', 'Spela vidare ändå'); else show(null); }
  else if (m.k === 'fart') { net.speed = m.v; H.speed(m.v, m.n); }
  else if (m.k === 'sag') { if (net.on && m.not !== room?.me) H.toast(m.t); }
  else if (m.k === 'bild') want2 = true;
  else if (m.k === 'lobby') { stop(); H.toLobby(); }
  else if (m.k === 'ut') { want = false; const t = m.t; if (ws) ws.onclose = null; ws = null; stop(); room = null; H.home(); show('nA'); err(t); }
  else if (m.k === 'fel') { if (room && game && net.on && (m.borta || m.igen)) { if (m.borta) revive(); else ws.close(); return; } want = false; room = null; store(ses, 'epoker-rum', null); if (ws) ws.close(); ws = null; openMenu().then(() => err(m.t)); }
}
let want2 = false;
function drawLobby() {
  show('nB'); $('nKod').textContent = room.code; $('nLag').replaceChildren(...Array.from({ length: room.nt }, (_, t) => { const b = document.createElement('button'), h = document.createElement('b'), u = document.createElement('span'); b.dataset.t = t; b.className = 'l' + t; b.setAttribute('aria-pressed', room.pl[room.me]?.t === t); h.textContent = ['Blått', 'Rött', 'Grönt', 'Gult'][t] + ' lag'; const l = room.pl.map((p, i) => ({ ...p, i })).filter(p => p.t === t); u.textContent = l.length ? l.map(p => p.n + (p.i === room.me ? ' (du)' : '')).join(', ') : 'Datorn spelar'; if (!l.length) u.className = 'bot'; b.append(h, u); return b; })); $('nAnt').innerHTML = [2, 3, 4].map(n => `<button data-i="${n}" aria-pressed="${n === room.nt}"${room.host ? '' : ' disabled'}>${n} lag</button>`).join('');
  const M = MAPS[room.map], e = $('nMap'); e.disabled = !room.host; e.querySelector('img').src = `img/${M.k}.jpg`; e.querySelector('b').textContent = M.n; e.querySelector('span span').textContent = `${M.s}, storlek ${SIZES[room.size].n.toLowerCase()}${room.host ? '. Tryck för att byta' : ''}`;
  const used = new Set(room.pl.map(p => p.t)).size, bot = used < room.nt; $('nDiff').hidden = !bot; $('nDiff').innerHTML = DIFF.map((d, i) => `<button data-i="${i}" aria-pressed="${i === room.diff}"${room.host ? '' : ' disabled'}>${d.n}</button>`).join(''); $('nGo').hidden = !room.host; const h = room.pl.find(p => p.on);
  $('nHint').textContent = room.pl.length < 2 ? 'Bjud in en vän med länken eller koden' : !room.host ? 'Väntar på att ' + h.n + ' startar' : used < 2 ? 'Ni styr samma rike tillsammans mot datorn' : bot ? 'Alla lag möter varandra. Datorn styr de tomma lagen' : 'Alla lag möter varandra';
}

// ---------- Matchen ----------
function tick() { const c = at.get(net.cur); if (c) { for (const [t, o] of c) run(t, o); at.delete(net.cur); } S.step(1 / 30); for (const a of ais) a.step(1 / 30); net.cur++; if (net.cur % 30 === 0) send({ k: 'h', n: net.cur, h: S.hash() }); }
function load(m) {
  const old = net.on; game = { seed: m.seed, map: m.map, size: m.size, nt: m.nt, diff: m.diff, ai: m.ai }; S.setMe(m.team); at = new Map(m.log); net.cur = m.n; net.have = m.have; net.speed = m.speed; net.on = true; net.still = false; acc = 0; want2 = false; document.body.classList.add('online');
  const keep = old ? H.remember() : null; if (m.snap) S.unsnap(m.snap, null); else S.newGame({ seed: m.seed, diff: m.diff, map: m.map, size: m.size, teams: m.nt }); ais = m.ai.map((t, i) => { const a = H.ai(t, m.diff); if (m.as && m.as[i]) a.restore(m.as[i]); return a; });
  while (net.cur < net.have) tick(); setOut(o => send({ k: 'c', c: o })); show(null); H.begin(!m.snap && m.have < 30, keep); send({ k: 'h', n: net.cur });
}
// Räkna fram till där servern är, lite fortare om vi halkat efter
function pump(ms, all) { const t0 = performance.now(); let n = 0; while (net.cur < net.have && (all || acc >= 1)) { if (want2) pic(); tick(); acc--; n++; if (performance.now() - t0 > ms) break; } if (want2) pic(); if (acc > 3 || all) acc = Math.min(acc, 1); return n; }
function pic() { want2 = false; send({ k: 'bild', n: net.cur, d: S.snap(), as: ais.map(a => a.save()) }); }
let lastP = 0; export function play(dt) { const now = performance.now(), gap = now - lastP; lastP = now; if (net.still && net.cur >= net.have) { if (want2) pic(); return; } const b = net.have - net.cur, base = 5 * net.speed; acc += dt * 30 * net.speed * (b > base * 2 ? 1 + Math.min(4, (b - base * 2) / 20) : b < 2 ? .8 : 1); const far = b > 90; net.quiet = far; if (far) acc = Math.max(acc, 600); pump(far ? Math.min(500, Math.max(45, gap * .7)) : 24); net.quiet = false; if (ws && performance.now() - lastMsg > 12000 && !net.still) ws.close(); }
