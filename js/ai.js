// Datormotståndaren. Spelar med samma regler och kommandon som du.
import { sin, cos, hyp } from './mat.js';
import { G, CROP, cmdBuy, crewOf, TECH, techBlock, techCost, cmdTech, cmdTrade, priceOf, BUILD, UNITS, AGES, hasOne, N, afford, cmdBuild, cmdGather, cmdMove, cmdPlace, cmdTrain, cmdAttack, canPlace, ageBlock, nearNode, exposed, LAST_AGE } from './sim.js';

export const DIFF = [
  { n: 'Lugn', d: 'Lär dig i din egen takt', vill: [12, 19, 26, 30, 34, 38, 40], guard: [3, 7, 12, 18, 20, 22, 24], tick: 2.2, first: 520, wave: 5, grow: 2, gap: 190, bonus: .75 },
  { n: 'Jämn', d: 'Bygger och anfaller på allvar', vill: [18, 30, 40, 48, 54, 58, 62], guard: [5, 12, 20, 30, 32, 34, 36], tick: 1.2, first: 330, wave: 7, grow: 4, gap: 135, bonus: 1 },
  { n: 'Tuff', d: 'Samlar fortare och kommer tidigt', vill: [21, 37, 48, 58, 64, 68, 72], guard: [7, 16, 28, 40, 42, 44, 46], tick: .7, first: 230, wave: 9, grow: 6, gap: 100, bonus: 1.3 },
];
const threatened = b => b.some(x => x.hit > 0);
export class AI {
  constructor(team, diff) { this.team = team; this.D = DIFF[diff]; this.t = 0; this.next = this.D.first; this.wave = this.D.wave; this.atk = []; G.teams[team].bonus = this.D.bonus; }
  step(dt) { this.t -= dt; if (this.t > 0 || G.over) return; this.t = this.D.tick; this.think(); }
  count(t, all) { return this.b.filter(b => b.t === t && (all || b.done)).length; }
  spot(t, near, r0, r1) {
    const s = BUILD[t].s; let best = null, bs = 1e9;
    for (let i = 0; i < 70; i++) {
      const a = G.R() * 6.28, d = r0 + G.R() * (r1 - r0), x = Math.round(near.x + cos(a) * d - s / 2), z = Math.round(near.z + sin(a) * d - s / 2);
      if (!canPlace(t, x, z, this.team)) continue; let crowd = 0;
      for (let j = z - 1; j <= z + s; j++) for (let k = x - 1; k <= x + s; k++) if (G.block[k + j * N]) crowd++;
      for (const n of G.nodes) if (t !== 'lager' && t !== 'mill' && n.k !== 'tree' && Math.abs(n.x - x - s / 2) < s / 2 + 1.5 && Math.abs(n.z - z - s / 2) < s / 2 + 1.5) crowd += 6;
      const sc = d * (t === 'lager' || t === 'mill' ? 2 : .6) + crowd * (t === 'lager' || t === 'mill' ? .3 : 1.5); if (sc < bs) { bs = sc; best = [x, z]; }
    } return best;
  }
  place(t, near, r0 = 4, r1 = 13, nb = 2) {
    if (!afford(this.team, BUILD[t].cost) || BUILD[t].age > this.T.age) return false; const p = this.spot(t, near, r0, r1 + (r1 > 9 ? this.T.age * 1.6 : 0)); if (!p) return false;
    if (hasOne(this.team, t)) return false; const w = this.v.filter(u => u.o.k !== 'build').sort((a, b) => hyp(a.x - p[0], a.z - p[1]) - hyp(b.x - p[0], b.z - p[1])).slice(0, nb); if (!w.length) return false;
    return typeof cmdPlace(w, t, p[0], p[1], this.team) === 'object';
  }
  save() { return { tgt: this.tgt, t: this.t, next: this.next, wave: this.wave, atk: this.atk.map(u => u.id) }; }
  restore(d) { this.t = d.t || 0; this.tgt = d.tgt; this.next = d.next; this.wave = d.wave; this.atk = d.atk.map(i => G.byId.get(i)).filter(Boolean); }
  think() {
    const T = this.T = G.teams[this.team], me = this.team; this.b = G.bld.filter(b => b.team === me); this.u = G.units.filter(u => u.team === me && !u.dead); this.v = this.u.filter(u => u.t === 'vill');
    const mil = this.u.filter(u => UNITS[u.t].mil), tc = this.b.find(b => b.t === 'tc' && b.done), home = tc || this.b[0] || this.u[0]; if (!home) return;
    const vMax = this.D.vill[T.age], guard = this.D.guard[T.age];
    // Ofärdiga hus får nya byggare
    for (const b of this.b) if (!b.done && !this.v.some(u => u.o.k === 'build' && u.o.b === b.id)) { const w = this.v.filter(u => u.o.k !== 'build').sort((p, q) => hyp(p.x - b.x, p.z - b.z) - hyp(q.x - b.x, q.z - b.z))[0]; if (w) cmdBuild([w], b); }
    const pending = this.b.filter(b => !b.done).length;
    // Bybor
    const wantAge = T.age < LAST_AGE && this.v.length >= vMax * .8 && !ageBlock(me);
    if (tc) { if (wantAge && afford(me, AGES[T.age + 1].cost) && tc.q.length < 2) cmdTrain(tc, 'age'); else { const w = this.u.filter(u => u.t === 'kvinna').length; if (this.D.tick < 2 && !wantAge && this.v.length > 11 && w * 4 < this.v.length && w < 4 + T.age && !tc.q.length) cmdTrain(tc, 'kvinna'); else if (this.v.length + tc.q.length < vMax && tc.q.length < 2) cmdTrain(tc, 'vill'); } }
    // Vem gör vad?
    const share = T.age === 0 ? { food: .52, wood: .38, gold: .1, stone: 0 } : T.age === 1 ? { food: .45, wood: .27, gold: .19, stone: .09 } : { food: .38, wood: .24, gold: .28, stone: .1 };
    const have = { food: 0, wood: 0, gold: 0, stone: 0 }; for (const u of this.v) if (u.o.k === 'gather' || u.o.k === 'drop') if (u.cr in have) have[u.cr]++;
    const worst = () => { let b = 'food', bd = -9; for (const r in share) { const d = share[r] * this.v.length - have[r]; if (d > bd) { bd = d; b = r; } } return b; };
    const send = (u, r) => {
      const pl = T.age > 3 && this.b.find(b => b.t === 'plant' && b.done && crewOf(b).length < 4); if (pl) { cmdGather([u], pl); return; }
      let n = null; if (r === 'food') { n = nearNode(home, 'berry', 15, u) || nearNode(home, 'deer', 17, u) || this.b.find(b => BUILD[b.t].work && b.done && !b.worker); if (!n) { r = 'wood'; } }
      if (r === 'wood') { const l = this.b.filter(b => b.t === 'lager' && b.done).map(b => nearNode(b, 'tree', 9, u)).find(Boolean); n = l || nearNode(home, 'tree', N * .42, u); }
      const mn = this.b.find(b => b.t === 'mine' && b.done); if ((r === 'gold' || r === 'stone') && mn && crewOf(mn).length < 5) { cmdGather([u], mn); have[r]++; return; }
      if (r === 'gold' || r === 'stone') n = nearNode(home, r, 34, u) || nearNode(u, 'tree', 40, u); if (n) { cmdGather([u], n); have[r]++; }
    };
    for (const u of this.v) if (u.o.k === 'idle') send(u, worst());
    if (G.t % 12 < this.D.tick) { const w = worst(); let over = null, od = 1.6; for (const r in share) { const d = have[r] - share[r] * this.v.length; if (d > od) { od = d; over = r; } } if (over) { const u = this.v.find(u => u.o.k === 'gather' && u.cr === over && u.carry < 2); if (u) send(u, w); } }
    // Byggen
    if (pending < 2 + T.age) {
      const farms = this.b.filter(b => CROP[b.t]).length, crop = farms > 5 && T.age && this.count('orchard', 1) < 3 ? 'orchard' : ['farm', 'carrot', 'potato'][G.R() * 3 | 0], wantF = T.age === 0 ? Math.max(0, this.v.length - 11) : Math.min(16, Math.round(this.v.length * .42)), wildF = nearNode(home, 'berry', 15) || nearNode(home, 'deer', 17);
      const mines = r => { const n = nearNode(home, r, 34); return n && !this.b.some(b => (b.t === 'lager' || b.t === 'tc') && hyp(b.x - n.x, b.z - n.z) < 6) ? n : null; };
      const wood = nearNode(home, 'tree', N * .42), wl = wood && !this.b.some(b => b.t === 'lager' && hyp(b.x - wood.x, b.z - wood.z) < 7) ? wood : null; let gn;
      if (T.cap - T.pop < 3 + T.age * 2 && T.cap < 170 && !this.b.some(b => b.t === 'house' && !b.done)) this.place('house', home, 5, 14, 1);
      else if (wl) this.place('lager', wl, 1.5, 4, 2);
      else if (!this.count('mill', 1)) { const n = nearNode(home, 'berry', 15) || home; this.place('mill', n, 2, 6, 1); }
      else if (!this.count('rax', 1) && this.v.length > 7) this.place('rax', home, 6, 14, 2);
      else if ((!wildF || T.age) && farms < wantF || farms < wantF * .5) { const m = this.b.find(b => b.t === 'mill'); this.place(crop, farms % 2 && m ? m : home, 3.5, 9, 1); }
      else if (this.v.length > 9 && (gn = mines('gold'))) this.place('lager', gn, 1.5, 4, 2);
      else if (T.age && farms > 4 && !this.count('pen', 1)) this.place('pen', home, 6, 14, 1);
      else if (this.count('pen') && !this.count('butcher', 1)) this.place('butcher', this.b.find(b => b.t === 'pen'), 3, 7, 1);
      else if (T.age > 3 && this.count('plant', 1) < (T.age > 4 ? 3 : 1)) this.place('plant', home, 7, 15, 3);
      else if (T.age > 3 && !this.count('station', 1)) this.place('station', home, 7, 16, 3);
      else if (T.age > 4 && !this.count('airfield', 1)) this.place('airfield', home, 7, 16, 3);
      else if (T.age > 5 && !this.count('shield', 1)) this.place('shield', home, 4, 9, 3);
      else if (T.age > 5 && this.D.wave > 5 && !this.count('rocket', 1) && afford(me, BUILD.rocket.cost)) this.place('rocket', home, 6, 15, 8);
      else if (T.age && !this.count('range', 1)) this.place('range', home, 6, 15, 2);
      else if (T.age && !this.count('stable', 1)) this.place('stable', home, 6, 15, 2);
      else if (T.age && this.count('range') && !this.count('mine', 1)) this.place('mine', home, 6, 16, 2);
      else if (T.age && !this.count('smith', 1)) this.place('smith', home, 6, 16, 2);
      else if (T.age > 1 && !this.count('market', 1)) this.place('market', home, 6, 16, 2);
      else if (T.age > 2 && this.count('bastion', 1) < 2) this.place('bastion', home, 6, 14, 4);
      else if (T.age && this.count('tower', 1) < Math.min(6, 1 + T.age * 2)) this.place('tower', home, 7, 12, 2);
      else if (T.age > 1 && !this.count('siege', 1)) this.place('siege', home, 6, 16, 3);
      else if (T.age > 1 && !this.count('castle', 1)) this.place('castle', home, 7, 15, 5);
      else if (!tc && T.age) this.place('tc', home, 3, 12, 6);
      else if (T.res.wood > 300 && this.count('rax', 1) < 2 + T.age) this.place('rax', home, 7, 17, 2);
    }
    for (const b of this.b) if (b.t === 'pen' && b.done && b.animals.length < 4 && T.res.food > 180 && !wantAge) cmdBuy(b, b.animals.length < 2 ? 'pig' : 'sheep');
    const sm = this.b.find(b => b.t === 'smith' && b.done && !b.q.length); if (sm && !wantAge) for (const k of ['tool', 'atk', 'arm', 'bow']) if (!techBlock(me, k)) { const c = techCost(me, k); if (Object.keys(c).every(q => T.res[q] > c[q] * 1.6)) { cmdTech(sm, k); break; } }
    if (this.count('market')) { const need = AGES[T.age + 1]?.cost || {}; for (const q of ['stone', 'food', 'wood']) { if (T.res.gold > 500 + (need.gold || 0) && T.res[q] < 150 + (wantAge ? need[q] || 0 : 0)) { cmdTrade(me, q, true); break; } if (T.res[q] > 900 + (need[q] || 0) && T.res.gold < 600 + (need.gold || 0)) { for (let i = 0; i < (T.res[q] > 5000 ? 4 : 1); i++) cmdTrade(me, q, false); break; } } }
    // Armé. Spara till nästa ålder om den är nära
    const saving = this.v.length < vMax * .7 && mil.length > 2 + guard * .5 && !threatened(this.b) || wantAge && !(afford(me, AGES[T.age + 1].cost)) && mil.length > 4 + guard * .6;
    if (!saving) for (const b of this.b) if (b.done && b.q.length < 2) { const tr = BUILD[b.t].train?.filter(t => !UNITS[t].air || UNITS[t].age <= T.age); if (!tr || !tr.length || b.t === 'tc') continue; if (b.t === 'siege' && mil.filter(u => u.t === 'treb').length >= 3) continue; const foes = G.units.filter(u => u.team !== me && u.t === 'cav').length; const t = b.t === 'airfield' ? tr[G.R() * tr.length | 0] : tr.length > 1 ? (foes > 3 || G.R() < .4 || T.res.gold < 15 ? 'spear' : 'sword') : tr[0]; cmdTrain(b, t); }
    // Försvar
    let threat = null; for (const b of this.b) if (b.hit > 0) { threat = G.units.filter(u => u.team !== me && !u.dead).sort((p, q) => hyp(p.x - b.x, p.z - b.z) - hyp(q.x - b.x, q.z - b.z))[0]; if (threat && hyp(threat.x - b.x, threat.z - b.z) < 14) break; threat = null; }
    this.atk = this.atk.filter(u => !u.dead); const inA = new Set(this.atk);
    const homeA = mil.filter(u => !inA.has(u)); if (threat) { const f = homeA.filter(u => u.o.k !== 'attack'); if (f.length) cmdMove(f, threat.x, threat.z, true); }
    if (!threat && tc) homeA.forEach((u, i) => { if (u.o.k === 'idle' && hyp(u.x - tc.x, u.z - tc.z) > 13) cmdMove([u], tc.x + cos(i * 2.4) * 5.5, tc.z + sin(i * 2.4) * 5.5); });
    // Anfall
    // Bara anfallsstyrkan går i väg, hemmavakten stannar och vaktar byn
    if (!threat && G.t > this.next && homeA.length >= this.wave + Math.min(guard, (G.t - this.next < 60 ? 1 : .35) * guard)) {
      const go = homeA.slice().sort((a, b) => (b.t === 'treb') - (a.t === 'treb') || b.hp / b.max - a.hp / a.max).slice(0, Math.max(this.wave, homeA.length - guard)); this.atk.push(...go); this.wave = Math.min(45, this.wave + this.D.grow); this.next = G.t + this.D.gap; const al = G.teams.filter(t => t.i !== me && !t.out); if (al.length > 1) this.tgt = al[G.R() * al.length | 0].i; this.march(this.atk); if (G.onEvent) G.onEvent('march', { team: me, n: this.atk.length });
    } else { const f = this.atk.filter(u => u.o.k === 'idle'); if (f.length) this.march(f); }
  }
  march(us) { const c = us[0], g = G.teams[this.tgt]; let t = null, bd = 1e9; for (const b of G.bld) if ((g && !g.out ? b.team === this.tgt : b.team !== this.team) && !BUILD[b.t].walk && !BUILD[b.t].wall) { const d = hyp(b.x - c.x, b.z - c.z) + (b.t === 'house' ? 5 : 0); if (d < bd) { bd = d; t = b; } } if (!t) return; const dx = c.x - t.x, dz = c.z - t.z, d = hyp(dx, dz) || 1; if (d < 7) cmdAttack(us, t); else cmdMove(us, t.x + dx / d * 3, t.z + dz / d * 3, true); }
}
