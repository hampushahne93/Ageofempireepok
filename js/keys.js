// Snabbkommandon. Varje kommando har ett namn, en tangent och en plats där det gäller.
// Två kommandon krockar bara om de kan synas samtidigt
const row = (sc, o) => Object.entries(o).map(([id, [key, text]]) => ({ id, key, text, sc: sc.split(' ') }));
export const ECO = ['house', 'lager', 'mill', 'farm', 'carrot', 'potato', 'orchard', 'pen', 'butcher', 'mine', 'market', 'plant', 'station', 'tc'];
export const MIL = ['rax', 'range', 'stable', 'smith', 'wall', 'tower', 'siege', 'castle', 'bastion', 'airfield', 'shield', 'rocket'];
const bygg = (sc, l, k) => row(sc, Object.fromEntries(l.map((t, i) => ['b.' + t, [k[i], '']])));
// Text utan id är fasta tangenter som inte går att byta
export const LIST = [
  ['Hitta snabbt', [...row('allt', { tc: ['h', 'Byhallen. En gång till går till nästa'], idle: ['.', 'Nästa lediga bybo'] }), { fix: 'Shift {idle}', text: 'Alla lediga bybor' }, ...row('allt', { idleWar: [',', 'Nästa lediga krigare'], war: ['j', 'Nästa barack, skjutbana eller stall'], shop: ['k', 'Smedjan och marknaden'], center: [' ', 'Flytta kartan till det du valt'], last: ['home', 'Senaste händelsen, till exempel ett anfall'] })]],
  ['Grupper', [{ fix: 'Ctrl 1–9', text: 'Spara det du valt som en grupp. Alt går också bra' }, { fix: '1–9', text: 'Välj gruppen. Två gånger flyttar kartan dit' }, { fix: 'Shift 1–9', text: 'Lägg till gruppen till det du valt' }, { fix: 'Ctrl A', text: 'Alla krigare' }]],
  ['Karta och match', [...row('allt', { up: ['w', 'Flytta kartan uppåt'], left: ['a', 'Flytta kartan åt vänster'], down: ['s', 'Flytta kartan nedåt'], right: ['d', 'Flytta kartan åt höger'] }), { fix: '← ↑ ↓ →', text: 'Flytta kartan' }, { fix: 'Shift ← →', text: 'Vrid kartan' }, ...row('tomt', { rotL: ['q', 'Vrid åt vänster när inget är valt'], rotR: ['e', 'Vrid åt höger när inget är valt'] }), ...row('allt', { fast: ['+', 'Fortare'], slow: ['-', 'Långsammare'], pause: ['p', 'Paus och meny'] }), { fix: 'Esc', text: 'Ångra eller stäng' }, { fix: 'F1', text: 'Den här listan' }]],
  ['Byhallen', [...row('tc', { 't.vill': ['q', 'Skapa en bybo'], 't.kvinna': ['e', 'Skapa en kvinna'], 't.age': ['r', 'Gå till nästa epok'] }), { fix: 'Shift {t.vill}', text: 'Fem på en gång, gäller krigare också' }, ...row('tc krig', { rally: ['t', 'Samlingsplats, för baracker också'] }), ...row('tc', { bell: ['b', 'Larma byborna'] })]],
  ['Baracker och verkstäder', row('krig', { 't.1': ['q', 'Husets första krigare'], 't.2': ['e', 'Husets andra krigare'] })],
  ['Bybor', [...row('bybo', { eco: ['q', 'Bygg för byn'], mil: ['e', 'Bygg för krig'], 'j.food': ['z', 'Mat'], 'j.wood': ['x', 'Ved'], 'j.gold': ['c', 'Guld'], 'j.stone': ['v', 'Sten'], 'j.mine': ['b', 'Jobba i gruvan'], 'j.plant': ['n', 'Jobba i kraftverket'] }), { fix: 'Shift klick', text: 'Bygg flera likadana hus' }]],
  ['Alla gubbar', [...row('bybo blandat', { drop: ['t', 'Lämna det de bär'], amove: ['f', 'Anfall mot en plats'], explore: ['g', 'Utforska'], stop: ['r', 'Stanna'], near: ['y', 'Välj alla likadana i närheten'] }), ...row('allt', { del: ['delete', 'Ta bort det du valt'] })]],
  ['Bygg för byn, efter {eco}', bygg('eco', ECO, 'qertfgzxcvbnmy')],
  ['Bygg för krig, efter {mil}', bygg('mil', MIL, 'qertfgzxcvbn')],
  ['Smedjan', row('smed', { 'k.atk': ['q', 'Vapen'], 'k.arm': ['e', 'Rustning'], 'k.bow': ['r', 'Pilar och skott'], 'k.tool': ['t', 'Verktyg'] })],
  ['Marknaden', row('torg', { 's.food': ['q', 'Sälj mat'], 's.wood': ['e', 'Sälj trä'], 's.stone': ['r', 'Sälj sten'], 'g.food': ['z', 'Köp mat'], 'g.wood': ['x', 'Köp trä'], 'g.stone': ['c', 'Köp sten'] })],
  ['Djurgård, gruva och mur', [...row('djur', { 'p.pig': ['q', 'Köp gris'], 'p.sheep': ['e', 'Köp får'], 'p.cow': ['r', 'Köp ko'], all: ['t', 'Slakta alla eller spara två'] }), ...row('djur gruva', { man: ['g', 'Skicka dit en bybo'] }), ...row('gruva', { out: ['v', 'Alla ut'] }), ...row('mur', { gate: ['q', 'Gör muren till en port'] })]],
  ['Välj en sort ur en blandad grupp', row('blandat', { 'o.vill': ['z', ''], 'o.sword': ['x', ''], 'o.spear': ['c', ''], 'o.archer': ['v', ''], 'o.cav': ['b', ''], 'o.treb': ['n', ''], 'o.heli': ['m', ''], 'o.drone': ['l', ''], 'o.kvinna': ['o', ''] })],
];
const ALL = LIST.flatMap(l => l[1]).filter(r => r.id), BY = Object.fromEntries(ALL.map(r => [r.id, r]));
// Färdigt läge nära Age of Empires: bokstäverna ligger som korten och pilarna flyttar kartan
const AGE = { up: '', left: '', down: '', right: '', rotL: '', rotR: '', 't.kvinna': 'w', 't.2': 'w', mil: 'w',
  ...Object.fromEntries(ECO.map((t, i) => ['b.' + t, 'qewarstfgxdcvz'[i]])), ...Object.fromEntries(MIL.map((t, i) => ['b.' + t, 'qwetasrdfgzx'[i]])),
  'k.arm': 'w', 'k.bow': 'e', 'k.tool': 'r', 's.wood': 'w', 's.stone': 'e', 'g.food': 'a', 'g.wood': 's', 'g.stone': 'd', 'p.sheep': 'w', 'p.cow': 'e' };
export const MODES = { epoker: ['Epoker', {}], age: ['Som i Age', AGE] };
export let B = {}, mode = 'epoker', own = {}; const undo = [];
const build = () => { B = {}; for (const r of ALL) B[r.id] = own[r.id] ?? MODES[mode][1][r.id] ?? r.key; };
const save = () => { build(); try { localStorage.setItem('epoker-binds', JSON.stringify({ mode, own })); } catch {} };
try { const d = JSON.parse(localStorage.getItem('epoker-binds')); if (d && MODES[d.mode]) { mode = d.mode; for (const k in d.own) if (BY[k] && typeof d.own[k] === 'string') own[k] = d.own[k]; } } catch {} build();
// Krockar två kommandon? Det som gäller överallt krockar med allt, men att vrida kartan gäller bara när inget är valt
const meet = (a, b) => { const A = BY[a].sc, C = BY[b].sc; if (A[0] === 'tomt' || C[0] === 'tomt') return A[0] === C[0] || A[0] === 'allt' || C[0] === 'allt'; return A[0] === 'allt' || C[0] === 'allt' || A.some(x => C.includes(x)); };
export const clash = (id, key) => key ? ALL.filter(r => r.id !== id && B[r.id] === key && meet(id, r.id)).map(r => r.id) : [];
// Byt tangent. Den som hade tangenten får den gamla, om den är ledig där. Svarar med vilka som flyttades och vilka som blev utan
export function bind(id, key) {
  const old = B[id], hit = clash(id, key), moved = [], lost = []; if (old === key) return { moved, lost }; undo.push([mode, { ...own }]); own = { ...own, [id]: key }; for (const h of hit) own[h] = ''; build();
  for (const h of hit) if (old && !clash(h, old).length) { own[h] = old; build(); moved.push(h); } else lost.push(h); save(); return { moved, lost };
}
export function setMode(m) { undo.push([mode, { ...own }]); mode = m; own = {}; save(); }
export function back() { const u = undo.pop(); if (u) { [mode, own] = u; save(); } return !!u; }
export const canBack = () => undo.length > 0;
// Från kort till kommando
const ID = { build: v => 'b.' + v, job: v => 'j.' + v, minejob: () => 'j.mine', plantjob: () => 'j.plant', train: v => v === 'vill' || v === 'kvinna' ? 't.' + v : v === 'spear' || v === 'drone' ? 't.2' : 't.1', age: () => 't.age', only: v => 'o.' + v, tech: v => 'k.' + v, sell: v => 's.' + v, get: v => 'g.' + v, buy: v => 'p.' + v };
export const keyOf = (c, v) => c === 'none' || c === 'sub' ? 'escape' : B[ID[c] ? ID[c](v) : c] || '';
const NAME = { '': '–', delete: 'Del', escape: 'Esc', ' ': 'Mellanslag', home: 'Home', end: 'End', pageup: 'PgUp', pagedown: 'PgDn', insert: 'Ins', tab: 'Tab', backspace: 'Backsteg', enter: 'Enter', '-': '−' };
export const label = k => NAME[k] ?? k.toUpperCase();
// Punkt och komma blir kolon och semikolon med Shift, men det är samma tangent
export const norm = e => e.code === 'Period' ? '.' : e.code === 'Comma' ? ',' : e.key.toLowerCase();
export const allowed = k => k.length === 1 ? !/[0-9?]/.test(k) : ['home', 'end', 'pageup', 'pagedown', 'insert', 'delete', 'tab', 'enter', 'f2', 'f4', 'f6', 'f7', 'f8', 'f9', 'f10'].includes(k);
export const text = id => BY[id].text;
// För test: krockar som finns just nu
export const problems = () => ALL.flatMap(r => clash(r.id, B[r.id]).map(h => r.id + '/' + h));
