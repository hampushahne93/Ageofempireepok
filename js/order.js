// Alla order går hit. Ensam utförs de direkt, online skickas de ut och utförs samtidigt hos alla.
import * as S from './sim.js';
// u = egna enheter, b = eget hus, o = något eget, e = vad som helst, v = värde, t = laget
const SIG = { Move: 'uvvv', Attack: 'ue', Gather: 'ue', Build: 'ub', Leave: 'b', Place: 'uvvvt', Wall: 'uvt', Gate: 'b', Trade: 'tvv', Tech: 'bv', Drop: 'u', Buy: 'bv', Man: 'b', Bell: 't', Job: 'uv', Explore: 'u', Stop: 'u', Train: 'bv', Cancel: 'bv', Delete: 'o', Rally: 'bv' };
let out = null; export const setOut = f => { out = f; };
const DRY = {
  Train: (b, t) => S.cmdTrain(b, t, true), Place: (us, t, x, z, m) => S.cmdPlace(us, t, x, z, m, true), Gate: b => S.cmdGate(b, true), Trade: (m, r, q) => S.cmdTrade(m, r, q, true), Tech: (b, k) => S.cmdTech(b, k, true), Buy: (b, k) => S.cmdBuy(b, k, true),
  Wall: (us, L, m) => Math.min(L.filter(([x, z]) => S.canPlace('wall', x, z, m)).length, Math.floor(S.G.teams[m].res.stone / S.BUILD.wall.cost.stone)), Bell: m => !S.G.teams[m].bell, Man: () => true, Job: (us, r) => us.length ? S.findJob(us[0], r) : null,
};
const BAD = ['cost', 'full', 'age', 'busy', 'max', 'need', 'men', 'one', 'place', 0, null];
export const O = {}; for (const k in SIG) O[k] = (...a) => {
  if (!out) return S['cmd' + k](...a);
  const r = DRY[k] ? DRY[k](...a) : undefined; if (DRY[k] && BAD.includes(r)) return r;
  out([k, ...[...SIG[k]].map((c, i) => c === 'u' ? a[i].map(u => u.id) : c === 't' ? 0 : c === 'v' ? a[i] ?? null : a[i].id)]); return r;
};
O.Resign = () => out ? out(['Resign']) : S.resign(S.ME); O.Cheat = () => out ? out(['Cheat']) : S.cheat(S.ME);
// Utför en order från lag team. Ordern granskas, så att ingen styr någon annans folk
export function run(team, c) {
  try {
    const k = c[0]; if (k === 'Resign') return S.resign(team); if (k === 'Cheat') return S.cheat(team); if (!Object.hasOwn(SIG, k)) return; const a = [], own = i => { const e = S.G.byId.get(i); return e && e.team === team && !e.dead ? e : null; };
    for (let i = 0; i < SIG[k].length; i++) { const q = SIG[k][i], v = c[i + 1]; if (q === 'u') { const l = v.map(own).filter(e => e && e.u); if (!l.length) return; a.push(l); } else if (q === 't') a.push(team); else if (q === 'v') a.push(v); else { const e = q === 'e' ? S.G.byId.get(v) : own(v); if (!e || q === 'b' && !e.b) return; a.push(e); } }
    if (k === 'Place' && (!S.BUILD[a[1]] || !Number.isInteger(a[2]) || !Number.isInteger(a[3])) || k === 'Attack' && (a[1].team === undefined || a[1].team === team) || k === 'Move' && !(Number.isFinite(a[1]) && Number.isFinite(a[2])) || k === 'Train' && a[1] !== 'age' && !S.BUILD[a[0].t].train?.includes(a[1]) || k === 'Gather' && a[1].b && a[1].team !== team) return; S['cmd' + k](...a);
  } catch (e) { console.error(e); }
}
