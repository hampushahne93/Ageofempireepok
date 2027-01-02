// Rum för onlinespel. Servern håller takten och skickar ordrarna vidare, varje spelare räknar ut samma match.
const crypto = require('crypto');
const MAX_ROOMS = 60, MAX_IN = 8, MAX_MSG = 3e6, AB = 'ABCDEFGHJKLMNPRSTUVWXYZ', rooms = new Map();

// ---------- Liten WebSocket ----------
function accept(req, sock, onOpen) {
  const key = req.headers['sec-websocket-key'], org = req.headers.origin; let same = false; try { same = new URL(org).host === req.headers.host; } catch { }
  if (!key || !same || req.url.split('?')[0] !== '/spela') return sock.destroy();
  sock.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64') + '\r\n\r\n');
  sock.setNoDelay(true); let buf = [], len = 0, parts = [], size = 0, live = Date.now(), shut = false;
  const frame = (op, d) => { const n = d.length, h = n < 126 ? Buffer.from([128 | op, n]) : n < 65536 ? Buffer.from([128 | op, 126, n >> 8, n & 255]) : Buffer.alloc(10); if (n >= 65536) { h[0] = 128 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); } return Buffer.concat([h, d]); };
  const ws = { send: o => { if (!shut && sock.writable) sock.write(frame(1, Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)))); }, close: () => end(), onmsg: null, onclose: null };
  const end = () => { if (shut) return; shut = true; clearInterval(hb); sock.destroy(); ws.onclose && ws.onclose(); };
  const hb = setInterval(() => { if (Date.now() - live > 14000) return end(); if (sock.writable) sock.write(frame(9, Buffer.alloc(0))); }, 4000);
  sock.on('data', c => {
    live = Date.now(); buf.push(c); len += c.length; if (len > MAX_MSG + 20) return end();
    for (; ;) {
      if (len < 2) return; let hd = 2; if (buf[0].length < Math.min(14, len)) buf = [Buffer.concat(buf)]; const b = buf[0], op = b[0] & 15, fin = b[0] & 128; let n = b[1] & 127;
      if (!(b[1] & 128)) return end(); if (n === 126) { if (len < 4) return; n = b.readUInt16BE(2); hd = 4; } else if (n === 127) { if (len < 10) return; n = Number(b.readBigUInt64BE(2)); hd = 10; }
      if (n > MAX_MSG || size + n > MAX_MSG) return end(); if (len < hd + 4 + n) return;
      const all = buf.length > 1 ? Buffer.concat(buf) : b, mask = all.subarray(hd, hd + 4), d = Buffer.from(all.subarray(hd + 4, hd + 4 + n)); for (let i = 0; i < n; i++) d[i] ^= mask[i & 3]; const rest = all.subarray(hd + 4 + n); buf = rest.length ? [rest] : []; len = rest.length;
      if (op === 8) return end(); if (op === 9) { sock.write(frame(10, d)); continue; } if (op === 10) continue;
      parts.push(d); size += n; if (fin) { const s = Buffer.concat(parts).toString(); parts = []; size = 0; let m; try { m = JSON.parse(s); } catch { return end(); } try { ws.onmsg && m && ws.onmsg(m); } catch (e) { console.error(e); } if (shut) return; }
    }
  });
  sock.on('error', end); sock.on('close', end); sock.on('end', end); onOpen(ws);
}

// ---------- Rum ----------
const name = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14) || 'Spelare', num = (v, a, b) => Math.min(b, Math.max(a, v | 0));
const newCode = () => { let c; do c = Array.from({ length: 5 }, () => AB[crypto.randomInt(AB.length)]).join(''); while (rooms.has(c)); return c; };
const on = r => r.pl.filter(p => p.ws), all = (r, o) => { const s = JSON.stringify(o); for (const p of on(r)) p.ws.send(s); };
const lag = r => Array.from({ length: r.nt }, (_, i) => i);
const humans = (r, t) => r.pl.filter(p => p.team === t);
function make(code) { const r = { code, pl: [], map: 0, size: 0, nt: 2, out: new Set(), diff: 1, play: false, n: 0, speed: 1, log: [], cmds: [], base: null, ai: [], paused: null, hs: new Map(), want: new Set(), asked: 0, snapT: 0, empty: 0, go: false }; rooms.set(code, r); return r; }
function lobby(r) { const host = on(r)[0]; for (const p of on(r)) p.ws.send({ k: 'rum', code: r.code, play: r.play, map: r.map, size: r.size, nt: r.nt, diff: r.diff, me: r.pl.indexOf(p), host: p === host, pl: r.pl.map(q => ({ n: q.n, t: q.team, on: !!q.ws })) }); }
function state(r, p) { p.cur = r.base.n; p.ws.send({ k: 'load', seed: r.seed, map: r.map, size: r.size, nt: r.nt, diff: r.diff, ai: r.ai, team: p.team, snap: r.base.d, as: r.base.ai, n: r.base.n, log: r.log, have: r.n, speed: r.speed }); wait(r); }
// Varför står matchen still?
function why(r) { if (r.paused) return { k: 'vila', by: r.paused }; if (!r.go) for (const t of lag(r)) { if (r.out.has(t)) continue; const h = humans(r, t); if (h.length && !h.some(p => p.ws)) return { k: 'vila', gone: h.map(p => p.n).join(' och ') }; } return { k: 'vila' }; }
const wait = r => { const w = why(r); r.still = !!(w.by || w.gone); all(r, w); };
function begin(r) { r.play = true; r.seed = 1 + crypto.randomInt(1e6); r.ai = lag(r).filter(t => !humans(r, t).length); r.out.clear(); r.n = 0; r.speed = 1; r.log = []; r.cmds = []; r.hs.clear(); r.paused = null; r.go = false; r.base = { n: 0, d: null, ai: null }; r.snapT = Date.now(); lobby(r); for (const p of on(r)) state(r, p); }
function gone(r, p, left) {
  if (p.ws) { p.ws.onclose = null; p.ws = null; } r.go = false;
  if (left || !r.play) { r.pl = r.pl.filter(q => q !== p); if (r.play && !r.ai.includes(p.team) && !humans(r, p.team).length) { r.cmds.push([p.team, ['Resign']]); } }
  all(r, { k: 'sag', t: p.n + (left ? ' lämnade matchen' : ' tappade anslutningen') }); lobby(r); if (r.play) wait(r); if (!on(r).length) r.empty = Date.now();
}
// Be en spelare om hela läget, så att andra kan hoppa in
function ask(r) { const a = on(r).filter(p => !r.want.has(p)).sort((a, b) => b.cur - a.cur)[0]; if (!a) { for (const p of r.want) if (p.ws) state(r, p); r.want.clear(); return; } r.asked = Date.now(); r.auth = a; a.ws.send({ k: 'bild' }); }

setInterval(() => {
  const now = Date.now(); for (const r of rooms.values()) {
    if (!on(r).length) { if (now - r.empty > 15 * 60e3) rooms.delete(r.code); continue; } if (!r.play) continue;
    if (r.want.size && now - r.asked > 4000) ask(r); else if (now - r.snapT > 30000 && !r.still) { r.snapT = now; ask(r); }
    if (r.still) continue;
    // Vänta in den som halkar efter
    const lag = Math.max(...on(r).filter(p => !r.want.has(p)).map(p => r.n - p.cur), 0); if (lag > 260 * r.speed) { if (!r.slow) r.slow = now; if (now - r.slow < 20000) continue; } else r.slow = 0;
    const c = r.cmds; r.cmds = []; if (c.length) r.log.push([r.n, c]); const m = { k: 't', f: r.n, n: r.n + 3 * r.speed }; if (c.length) m.c = c; r.n = m.n; all(r, m);
  }
}, 100);

function open(ws) {
  let r = null, me = null, tries = 0, fast = 0, fT = 0;
  const sit = (room, p) => { r = room; me = p; if (p.ws && p.ws !== ws) { const o = p.ws; o.onclose = null; o.send({ k: 'ut', t: 'Du spelar i en annan flik' }); o.close(); } p.ws = ws; p.cur = 0; r.empty = 0; lobby(r); };
  const seat = (r, m, team) => { const p = { n: name(m.n), id: String(m.id || '').slice(0, 40), team, ws: null, cur: 0 }; r.pl.push(p); return p; };
  const less = r => { const t = lag(r).filter(t => !r.play || !r.ai.includes(t) && !r.out.has(t)); return t.sort((a, b) => humans(r, a).length - humans(r, b).length)[0] ?? 0; };
  ws.onmsg = m => {
    const now = Date.now(); if (now - fT > 1000) { fT = now; fast = 0; } if (++fast > 120) return ws.close();
    if (!r) {
      if (m.k === 'ny') { if (rooms.size >= MAX_ROOMS) return ws.send({ k: 'fel', t: 'Det är fullt just nu, försök igen om en stund' }); const q = make(newCode()); q.b = num(m.b, 0, 1e6); return sit(q, seat(q, m, 0)); }
      if (m.k === 'in') {
        if (++tries > 15) return ws.close(); const q = rooms.get(String(m.code || '').toUpperCase()); if (!q) return ws.send({ k: 'fel', t: 'Rummet finns inte. Kolla koden', borta: 1 });
        if (!on(q).length) q.b = num(m.b, 0, 1e6); else if (q.b !== num(m.b, 0, 1e6)) return ws.send({ k: 'fel', t: 'Spelet har uppdaterats. Alla i rummet behöver ladda om sidan' });
        let p = q.pl.find(p => p.id && p.id === m.id) || q.play && (q.pl.find(p => !p.ws && p.n === name(m.n)) || q.pl.find(p => !p.ws)); if (p) { p.id = String(m.id || '').slice(0, 40); if (!p.ws) p.n = name(m.n); } else { if (q.pl.length >= MAX_IN) return ws.send({ k: 'fel', t: 'Rummet är fullt' }); p = seat(q, m, less(q)); }
        sit(q, p); all(q, { k: 'sag', t: p.n + ' är med', not: q.pl.indexOf(p) }); if (q.play) { if (on(q).length === 1) state(q, p); else { q.want.add(p); if (now - q.asked > 1500) ask(q); } wait(q); } return;
      }
      // Servern har startat om: en spelare har kvar matchen och lägger tillbaka den
      if (m.k === 'vack') { const code = String(m.code || ''); if (!/^[A-Z]{5}$/.test(code) || rooms.has(code) || rooms.size >= MAX_ROOMS || typeof m.d !== 'string' || !Array.isArray(m.pl)) return ws.send({ k: 'fel', t: 'Försök igen', igen: 1 }); const q = make(code); q.b = num(m.b, 0, 1e6); q.play = true; q.seed = m.seed | 0; q.map = num(m.map, 0, 5); q.size = num(m.size, 0, 2); q.diff = num(m.diff, 0, 2); q.nt = num(m.nt, 2, 4); q.ai = lag(q).filter(t => (m.ai || []).includes(t)); q.n = num(m.cur, 0, 1e9); q.base = { n: q.n, d: m.d, ai: m.as || null }; q.snapT = now; for (const x of m.pl.slice(0, MAX_IN)) q.pl.push({ n: name(x.n), id: '', team: num(x.t, 0, q.nt - 1), ws: null, cur: 0 }); const p = q.pl[num(m.me, 0, q.pl.length - 1)]; if (!p) { rooms.delete(code); return ws.close(); } p.id = String(m.id || '').slice(0, 40); sit(q, p); return state(q, p); }
      return;
    }
    const host = on(r)[0] === me;
    if (m.k === 'c' && r.play && Array.isArray(m.c)) { if (r.cmds.length < 200) r.cmds.push([me.team, m.c]); }
    else if (m.k === 'h' && r.play) { me.cur = m.n | 0; if (m.h === undefined) return; const a = r.hs.get(me.cur); if (!a) { r.hs.set(me.cur, [m.h, me]); if (r.hs.size > 60) r.hs.delete(r.hs.keys().next().value); } else if (a[0] !== m.h && a[1] !== me && now - (r.fix || 0) > 8000) { r.fix = now; const old = r.pl.indexOf(a[1]) < r.pl.indexOf(me) ? me : a[1]; console.log('Olika läge i rum', r.code, 'vid', me.cur); if (old.ws) { r.want.add(old); ask(r); } } }
    else if (m.k === 'bild' && r.play && r.auth === me && typeof m.d === 'string') { const n = m.n | 0; if (n < r.base.n || n > r.n) return; r.base = { n, d: m.d, ai: m.as || null }; r.log = r.log.filter(l => l[0] >= n); r.snapT = now; r.auth = null; for (const p of r.want) if (p.ws) state(r, p); r.want.clear(); }
    else if (m.k === 'lag' && !r.play) { me.team = num(m.t, 0, r.nt - 1); lobby(r); }
    else if (m.k === 'antal' && !r.play && host) { r.nt = num(m.v, 2, 4); for (const p of r.pl) if (p.team >= r.nt) p.team = lag(r).sort((a, b) => humans(r, a).length - humans(r, b).length)[0]; lobby(r); }
    else if (m.k === 'ute' && r.play) { r.out.add(num(m.t, 0, r.nt - 1)); wait(r); }
    else if (m.k === 'svar' && !r.play && host) { r.diff = num(m.v, 0, 2); lobby(r); }
    else if (m.k === 'karta' && !r.play && host) { r.map = num(m.m, 0, 5); r.size = num(m.z, 0, 2); lobby(r); }
    else if (m.k === 'borja' && !r.play && host) begin(r);
    else if (m.k === 'paus' && r.play) { r.paused = m.v ? me.n : null; if (!m.v) r.go = true; wait(r); }
    else if (m.k === 'fart' && r.play) { r.speed = num(m.v, 1, 3); all(r, { k: 'fart', v: r.speed, n: me.n }); }
    else if (m.k === 'igen' && r.play) { r.play = false; r.pl = r.pl.filter(p => p.ws); all(r, { k: 'lobby' }); lobby(r); }
    else if (m.k === 'hej') { const q = r, p = me; r = me = null; gone(q, p, true); }
  };
  ws.onclose = () => { if (r && me && me.ws === ws) gone(r, me, false); };
}
module.exports = server => server.on('upgrade', (req, sock) => accept(req, sock, open));
