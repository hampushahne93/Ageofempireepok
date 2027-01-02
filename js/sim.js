// Epoker: spelets regler. Ingen grafik här, så att allt går att provköra för sig.
import { sin, cos, atan2, hyp } from './mat.js'; import { SIZES } from './maps.js';
export let N = 96;
export const RES = ['food', 'wood', 'gold', 'stone'];
export const RESA = [...RES, 'power'];
export const RES_NAME = { food: 'Mat', wood: 'Trä', gold: 'Guld', stone: 'Sten', power: 'Energi' };
export const AGES = [
  { n: 'Stenåldern', y: '8000 f.Kr.' },
  { n: 'Antiken', y: '500 f.Kr.', cost: { food: 700, wood: 300 }, time: 50, vill: 0 },
  { n: 'Medeltiden', y: '1200', cost: { food: 1400, wood: 800, gold: 600, stone: 400 }, time: 75, vill: 0 },
  { n: 'Kruttiden', y: '1650', cost: { food: 2200, wood: 1400, gold: 1200, stone: 700 }, time: 90 },
  { n: 'Industrin', y: '1880', cost: { food: 3000, wood: 2000, gold: 1900, stone: 1100 }, time: 100 },
  { n: 'Modern tid', y: '1990', cost: { food: 4000, wood: 2500, gold: 3000, stone: 1600, power: 1000 }, time: 115 },
  { n: 'Framtiden', y: '2150', cost: { food: 5500, wood: 3000, gold: 4500, stone: 2200, power: 2500 }, time: 130 },
];
export const LAST_AGE = 6;

// Värden i listor gäller per ålder: [sten, antik, medeltid, krut]
const F = 'Fordon', late = (a, b, c) => [0, 0, 0, 0, a, b, c];
export const UNITS = {
  vill: { n: ['Bybo', 'Bybo', 'Bybo', 'Bybo', 'Arbetare', 'Arbetare', 'Tekniker'], d: 'Samlar resurser och bygger', cost: { food: 50 }, time: 11, hp: [28, 34, 40, 46, 54, 64, 85], atk: [3, 3, 4, 5, 6, 7, 9], arm: [0, 0, 1, 1, 1, 1, 2], range: .55, rate: 1.4, spd: 2.1, sight: 7, age: 0, r: .26 },
  // Familjen. En kvinna per man, 35 % dyrare än en bybo
  kvinna: { n: 'Kvinna', d: 'Bildar par med en bybo och får barn var tredje minut. En kvinna per man', cost: { food: 68 }, time: 13, hp: [28, 34, 40, 46, 54, 64, 85], atk: 0, arm: [0, 0, 1, 1, 1, 1, 2], range: .55, rate: 1.4, spd: 1.9, sight: 6, age: 0, r: .24, fam: 1 },
  barn: { n: 'Barn', d: 'Växer upp till en bybo på två minuter', cost: {}, time: 1, hp: 20, atk: 0, arm: 0, range: .5, rate: 1.4, spd: 2.15, sight: 4, age: 0, r: .15, fam: 1, kid: 1 },
  sword: { n: ['Klubbman', 'Svärdsman', 'Väpnare', 'Karolin', 'Infanterist', 'Soldat', 'Robotsoldat'], d: ['Stark i närstrid', 'Stark i närstrid', 'Stark i närstrid', 'Stark i närstrid', 'Billig och pålitlig med gevär', 'Automatkarbin, skjuter snabbt', 'Lasergevär och pansar'], cost: { food: 55, gold: 15 }, time: 13, hp: [48, 65, 90, 115, 130, 165, 235], atk: [6, 9, 13, 18, 22, 12, 17], arm: [0, 1, 3, 3, 2, 4, 6], range: [.6, .6, .6, .6, 6, 6.8, 7.2], rate: [1.3, 1.3, 1.3, 1.3, 1.9, .55, .5], spd: 2.0, sight: [7, 7, 7, 7, 8, 9, 10], age: 0, mil: 1, r: .28, wp: ['ball', 'ball', 'laser'], vb: .28 },
  spear: { n: ['Spjutman', 'Hoplit', 'Spjutknekt', 'Pikenerare', 'Grenadjär', 'Pansarskytt', 'Plasmaskytt'], d: ['Extra stark mot ryttare', 'Extra stark mot ryttare', 'Extra stark mot ryttare', 'Extra stark mot ryttare', 'Kastar granater, bra mot fordon', 'Raketgevär, slår ut fordon och flyg', 'Smälter fordon och flyg'], cost: { food: 35, wood: 25 }, time: 11, hp: [42, 58, 75, 95, 110, 135, 195], atk: [4, 6, 8, 11, 26, 42, 60], arm: [0, 1, 1, 2, 2, 3, 5], bonus: { cav: [12, 16, 24, 34, 55, 130, 170] }, range: [.95, .95, .95, .95, 4.8, 7.6, 8], rate: [1.5, 1.5, 1.5, 1.5, 2.7, 3.2, 2.8], spd: 2.1, sight: [7, 7, 7, 7, 8, 9, 10], age: 0, mil: 1, r: .28, wp: ['gren', 'rocket', 'plasma'], vb: .9 },
  archer: { n: ['Bågskytt', 'Bågskytt', 'Långbågsskytt', 'Musketör', 'Jägare', 'Prickskytt', 'Rälsskytt'], d: 'Skjuter på långt avstånd', cost: { wood: 30, gold: 40 }, time: 14, hp: [30, 34, 44, 60, 72, 88, 135], atk: [4, 5, 8, 24, 38, 90, 120], arm: [0, 0, 1, 1, 1, 2, 4], range: [6, 6, 7.5, 8, 9.5, 11.5, 12], rate: [1.7, 1.7, 1.7, 3.2, 3, 3.6, 3], spd: 2.05, sight: [9, 9, 9, 9, 10, 12, 13], age: 1, mil: 1, ranged: 1, r: .26, wp: ['ball', 'ball', 'laser'], vb: .22 },
  cav: { n: ['Ryttare', 'Ryttare', 'Riddare', 'Dragon', 'Pansarbil', 'Stridsvagn', 'Svävartank'], d: ['Snabb och tålig', 'Snabb och tålig', 'Snabb och tålig', 'Snabb och tålig', 'Snabb med kulspruta', 'Tungt pansar och kanon', 'Svävar fram med plasmakanon'], cost: { food: 70, gold: 50 }, time: 18, hp: [90, 95, 150, 175, 270, 430, 620], atk: [8, 9, 14, 20, 11, 75, 90], arm: [0, 1, 3, 3, 5, 9, 12], range: [.85, .85, .85, .85, 6, 8, 8.5], rate: [1.4, 1.4, 1.4, 1.4, .5, 3, 2.3], spd: [3.7, 3.7, 3.7, 3.7, 3.7, 3.1, 3.9], sight: [9, 9, 9, 9, 10, 10, 11], age: 1, mil: 1, cav: 1, r: [.42, .42, .42, .42, .6, .72, .75], wp: ['ball', 'shot', 'plasma'], vb: .6 },
  treb: { n: ['Trebuchet', 'Trebuchet', 'Trebuchet', 'Kanon', 'Haubits', 'Raketartilleri', 'Stormrobot'], d: ['', '', 'Krossar byggnader och murar på långt håll', 'Krossar byggnader och murar på långt håll', 'Krossar byggnader och murar på långt håll', 'Skickar raketer över halva slagfältet', 'Enorm gående maskin med dubbla kanoner'], cost: { wood: 200, gold: 150 }, time: 30, hp: [130, 130, 130, 170, 210, 270, 900], atk: [110, 110, 110, 150, 190, 260, 230], arm: [0, 0, 1, 2, 3, 4, 12], range: [12, 12, 12, 12, 13, 14.5, 10.5], min: [3, 3, 3, 3, 3, 4, 0], rate: [6, 6, 6, 5, 4.5, 4.8, 2.6], spd: [1.05, 1.05, 1.05, 1.05, 1.2, 1.9, 1.5], sight: [11, 11, 11, 11, 12, 13, 12], age: 2, mil: 1, ranged: 1, siege: 1, r: [.7, .7, .7, .7, .7, .8, .75], wp: ['shot', 'rocket', 'plasma'] },
  heli: { n: late('Helikopter', 'Helikopter', 'Stridsglidare'), d: 'Flyger över murar, vatten och skog', cost: { gold: 160, power: 80 }, time: 24, hp: late(0, 280, 420), atk: late(0, 48, 72), arm: late(0, 4, 7), range: 6.8, rate: 1.5, spd: late(0, 4.8, 5.4), sight: 12, age: 5, mil: 1, ranged: 1, air: 1, r: .7, wp: ['rocket', 'rocket', 'plasma'], vb: .6 },
  drone: { n: 'Drönarsvärm', d: 'Tre drönare med laser. Billiga och blixtsnabba', cost: { gold: 60, power: 45 }, time: 9, hp: 130, atk: 13, arm: 3, range: 5.2, rate: .4, spd: 6.2, sight: 13, age: 6, mil: 1, ranged: 1, air: 1, r: .5, wp: ['laser', 'laser', 'laser'], vb: .35 },
};
export const AIR = 3; // flyghöjd
const isAir = u => u.u && UNITS[u.t].air, ageOf = u => G.teams[u.team].age;
export const shoots = u => UNITS[u.t].ranged || UNITS[u.t].mil && ageOf(u) > 3;
export const canHit = (u, e) => !isAir(e) || !u.u || shoots(u) && !UNITS[u.t].siege;
export const sightOf = u => val(UNITS[u.t].sight, ageOf(u));
export const ur = u => val(UNITS[u.t].r, ageOf(u));
// Moderna maskiner drar energi
export function ucost(t, team) { const a = G.teams[team].age, c = { ...UNITS[t].cost }, p = t === 'cav' ? [0, 40, 70] : t === 'treb' ? [0, 40, 90] : ['sword', 'spear', 'archer'].includes(t) ? [0, 0, 12] : null; if (a > 4 && p && p[a - 4]) c.power = p[a - 4]; if (a > 3 && (t === 'cav' || t === 'treb')) c.gold = Math.round(c.gold * [1.4, 2, 2.6][a - 4] / 10) * 10; return c; }
export const BUILD = {
  tc: { n: 'Byhall', d: 'Hjärtat i riket. Här föds bybor och nya åldrar', s: 4, hp: 1800, cost: { wood: 275, stone: 100 }, time: 80, age: 1, pop: 10, drop: RES, train: ['vill', 'kvinna'], sight: 11, shoot: [6, 8, 10, 12, 16, 24, 34], rng: [7, 7, 7, 7, 8, 9, 10], h: 3.6 },
  house: { n: 'Hus', d: 'Plats för 6 till i befolkningen', s: 2, hp: 350, cost: { wood: 30 }, time: 14, age: 0, pop: 6, sight: 5, h: 1.9 },
  lager: { n: 'Förråd', d: 'Här lämnas trä, guld och sten', s: 2, hp: 450, cost: { wood: 80 }, time: 16, age: 0, drop: ['wood', 'gold', 'stone'], sight: 6, h: 1.8 },
  mill: { n: 'Kvarn', d: 'Här lämnas mat. Lägg åkrar intill', s: 2, hp: 450, cost: { wood: 80 }, time: 16, age: 0, drop: ['food'], sight: 6, h: 2.4 },
  farm: { n: 'Veteåker', d: 'Lagom snabb och ger lagom mycket', s: 3, hp: 200, cost: { wood: 60 }, time: 10, age: 0, sight: 3, walk: 1, h: .3, field: 1, work: 1 },
  carrot: { n: 'Morötter', d: 'Växer snabbt men ger lite', s: 3, hp: 200, cost: { wood: 45 }, time: 8, age: 0, sight: 3, walk: 1, h: .3, field: 1, work: 1 },
  potato: { n: 'Potatis', d: 'Växer långsamt men ger mycket', s: 3, hp: 200, cost: { wood: 80 }, time: 11, age: 0, sight: 3, walk: 1, h: .3, field: 1, work: 1 },
  orchard: { n: 'Äppelträd', d: 'Tar tid att växa upp, ger sedan mest av all odling', s: 3, hp: 260, cost: { wood: 140 }, time: 14, age: 1, sight: 3, walk: 1, h: 1.6, field: 1, work: 1 },
  pen: { n: 'Djurgård', d: 'Köp djur som växer och får ungar', s: 4, hp: 350, cost: { wood: 120 }, time: 16, age: 0, sight: 4, walk: 1, h: .7, work: 1 },
  butcher: { n: 'Slakteri', d: 'Hämtar vuxna djur från djurgården och gör mat', s: 2, hp: 450, cost: { wood: 100 }, time: 16, age: 0, sight: 5, h: 1.8, work: 1 },
  rax: { n: 'Barack', d: 'Tränar fotsoldater', s: 3, hp: 900, cost: { wood: 140 }, time: 28, age: 0, train: ['sword', 'spear'], sight: 7, h: 2.2 },
  range: { n: 'Skjutbana', d: 'Tränar skyttar', s: 3, hp: 900, cost: { wood: 160 }, time: 28, age: 1, train: ['archer'], sight: 7, h: 2.2 },
  stable: { n: 'Stall', d: 'Tränar ryttare och senare fordon', s: 3, hp: 900, cost: { wood: 160 }, time: 28, age: 1, train: ['cav'], sight: 7, h: 2.2 },
  tower: { n: 'Vakttorn', d: 'Skjuter på fiender i närheten', s: 2, hp: 850, cost: { wood: 50, stone: 110 }, time: 30, age: 1, sight: 10, shoot: [8, 10, 12, 14, 22, 34, 50], rng: [8, 8, 8, 8, 9, 10, 11], h: 4 },
  wall: { n: 'Mur', d: 'Dra från start till slut. Tryck på muren för att göra en port', s: 1, hp: [500, 500, 900, 1300, 1700, 2500, 3600], cost: { stone: 5 }, time: 4, age: 1, sight: 2, h: 1.25, wall: 1 },
  gate: { n: 'Port', d: 'Släpper igenom ditt folk men inte fienden', s: 1, hp: [450, 450, 800, 1100, 1500, 2200, 3200], cost: { wood: 20 }, time: 4, age: 1, sight: 3, h: 1.6, wall: 1, hide: 1 },
  mine: { n: 'Gruva', d: 'Åtta bybor kan jobba här. Ger lite guld och sten för evigt. Du kan bara ha en', s: 3, hp: 1100, cost: { food: 150, wood: 250 }, time: 35, age: 1, sight: 5, h: 1.9, crew: 8, one: 1 },
  smith: { n: 'Smedja', d: 'Bättre vapen, rustningar och verktyg', s: 3, hp: 900, cost: { wood: 150, stone: 30 }, time: 26, age: 1, sight: 5, h: 2.1 },
  market: { n: 'Marknad', d: 'Byt varor mot guld och tvärtom', s: 3, hp: 800, cost: { wood: 170 }, time: 26, age: 1, sight: 6, h: 1.9 },
  bastion: { n: 'Skans', d: 'Fästning med kanoner som träffar flera på en gång', s: 3, hp: 2600, cost: { stone: 300, gold: 150 }, time: 60, age: 3, sight: 12, shoot: [48, 48, 48, 48, 65, 95, 140], rng: [10, 10, 10, 10, 11, 12, 12.5], shots: 2, ball: 1, h: 2 },
  siege: { n: 'Belägringsverkstad', d: 'Bygger trebuchets, kanoner och tyngre maskiner', s: 3, hp: 1000, cost: { wood: 220 }, time: 35, age: 2, train: ['treb'], sight: 7, h: 2.2 },
  castle: { n: 'Borg', d: 'Enorm fästning som skjuter fyra pilar i taget', s: 4, hp: 3600, cost: { stone: 400 }, time: 90, age: 2, sight: 13, shoot: [11, 13, 15, 17, 24, 36, 52], rng: [9.5, 9.5, 9.5, 9.5, 10, 11, 12], shots: 4, h: 5 },
};
Object.assign(BUILD, {
  plant: { n: 'Kraftverk', d: 'Ger energi till fordon och maskiner. Fyra jobbar här, högst tre kraftverk', s: 3, hp: 1200, cost: { wood: 300, gold: 200, stone: 150 }, time: 40, age: 4, sight: 6, h: 3, crew: 4, one: 3 },
  station: { n: 'Järnvägsstation', d: 'Tåget kommer in med guld var tjugonde sekund. Du kan bara ha en', s: 4, hp: 1200, cost: { wood: 300, gold: 150, stone: 150 }, time: 40, age: 4, sight: 7, h: 2.2, one: 1 },
  airfield: { n: 'Flygfält', d: 'Bygger helikoptrar och drönare', s: 4, hp: 1200, cost: { wood: 300, gold: 300, stone: 200, power: 100 }, time: 45, age: 5, train: ['heli', 'drone'], sight: 9, h: 2 },
  shield: { n: 'Sköldgenerator', d: 'Halverar skadan på allt ditt inom skölden', s: 2, hp: 1200, cost: { gold: 500, stone: 300, power: 500 }, time: 45, age: 6, sight: 8, h: 2.4, one: 4 },
  rocket: { n: 'Rymdraket', d: 'Skydda den i tre minuter efter bygget, så vinner du hela spelet', s: 4, hp: 5000, cost: { food: 6000, wood: 5000, gold: 8000, stone: 4000, power: 5000 }, time: 150, age: 6, sight: 10, h: 7, one: 1 },
});
export const LAUNCH = 180, SHIELD_R = 9;
// Namnen byts när tiden går
const BN = { tc: [, , , , 'Rådhus', 'Stadshus', 'Kommandocenter'], house: [, , , , 'Hyreshus', 'Lägenhetshus', 'Bostadskapsel'], lager: [, , , , 'Magasin', 'Lagerhall', 'Logistiknav'], mill: [, , , , 'Ångkvarn', 'Silo', 'Matlabb'], butcher: [, , , , , 'Köttfabrik', 'Odlat kött'], rax: [, , , , 'Regemente', 'Militärbas', 'Robotkasern'], stable: [, , , , 'Garage', 'Stridsvagnshall', 'Svävarfabrik'], siege: [, , , 'Kanongjuteri', 'Kanonfabrik', 'Raketbas', 'Robotfabrik'], smith: [, , , , 'Verkstad', 'Forskningslabb', 'Nanolabb'], market: [, , , , 'Saluhall', 'Köpcentrum', 'Handelsnav'], tower: [, , , , 'Kulsprutetorn', 'Vapentorn', 'Lasertorn'], castle: [, , , , 'Fästning', 'Bunker', 'Citadell'], bastion: [, , , , 'Batteri', 'Robotbatteri', 'Plasmabatteri'], wall: [, , , , 'Tegelmur', 'Betongmur', 'Energimur'], plant: [, , , , 'Ångkraftverk', 'Kärnkraftverk', 'Fusionsreaktor'], station: [, , , , 'Järnvägsstation', 'Centralstation', 'Magnettåg'], airfield: [, , , , , 'Flygfält', 'Drönarhangar'], range: [, , , , , , 'Simulator'] };
export const bname = (t, a) => BN[t]?.[a] || BUILD[t].n;
export const BUILD_ORDER = ['house', 'lager', 'mill', 'farm', 'carrot', 'potato', 'orchard', 'pen', 'butcher', 'rax', 'range', 'stable', 'mine', 'smith', 'market', 'wall', 'tower', 'siege', 'castle', 'bastion', 'plant', 'station', 'airfield', 'shield', 'rocket', 'tc'];
// Uppgraderingar i smedjan. En ny nivå per epok
export const TECH = {
  atk: { n: ['Slipade svärd', 'Stålklingor', 'Härdat stål', 'Bättre krut', 'Pansarskott', 'Smarta vapen'], d: 'Mer skada för fotsoldater och fordon', cost: { food: 150, gold: 100 } },
  arm: { n: ['Läderrustning', 'Ringbrynja', 'Harnesk', 'Stålplåt', 'Kevlar', 'Nanopansar'], d: '+1 skydd för alla krigare', cost: { food: 150, gold: 120 } },
  bow: { n: ['Vassa pilar', 'Starkare bågar', 'Räfflade pipor', 'Kikarsikten', 'Laserpekare', 'Målsökning'], d: '+1 skada och längre räckvidd för skyttar', cost: { wood: 150, gold: 100 } },
  tool: { n: ['Bronsverktyg', 'Järnverktyg', 'Stålverktyg', 'Ångmaskiner', 'Automation', 'Hjälprobotar'], d: 'Bybor samlar 15 % snabbare', cost: { wood: 180, food: 120 } },
};
export const techLvl = (team, k) => G.teams[team].tech[k] || 0;
export const techCost = (team, k) => { const f = [1, 2, 3.5, 5, 7, 9][techLvl(team, k)], c = {}; for (const q in TECH[k].cost) c[q] = Math.round(TECH[k].cost[q] * f / 10) * 10; return c; };
export function techBlock(team, k) { const l = techLvl(team, k); if (l >= 6) return 'max'; if (G.bld.some(b => b.team === team && b.q.some(q => q.t === 'tech:' + k))) return 'busy'; return G.teams[team].age < l + 1 ? 'age' : null; }
export const NODE = { tree: { r: 'wood', n: 100, max: 2 }, gold: { r: 'gold', n: 450, max: 4 }, stone: { r: 'stone', n: 385, max: 4 }, berry: { r: 'food', n: 140, max: 3 }, deer: { r: 'food', n: 150, max: 4 } };
const RATE = { tree: .92, gold: .75, stone: .7, berry: .95, deer: 1.1 };
// g sekunder att växa, y mat per skörd, m sekunder tills träden är stora
export const CROP = { farm: { g: 34, y: 44, n: 'Vetet' }, carrot: { g: 16, y: 20, n: 'Morötterna' }, potato: { g: 55, y: 80, n: 'Potatisen' }, orchard: { g: 42, y: 75, m: 60, n: 'Äpplena' } };
export const ANIMAL = { pig: { n: 'Gris', pl: 'grisar', cost: { food: 40 }, y: 110, t: 50 }, sheep: { n: 'Får', pl: 'får', cost: { food: 30 }, y: 80, t: 40 }, cow: { n: 'Ko', pl: 'kor', cost: { food: 70 }, y: 190, t: 80 } };
export const PEN_MAX = 8;
const skill = t => (1 + G.teams[t].age * .18) * G.teams[t].bonus * (1 + .15 * techLvl(t, 'tool'));
export const POP_MAX = Infinity; // inget tak, bara husen styr

export let G = null;
// Laget man själv spelar
export let ME = 0; export const setMe = t => { ME = t; };
const ev = (k, d) => G.onEvent && G.onEvent(k, d);
export const val = (v, a) => Array.isArray(v) ? v[Math.min(a, v.length - 1)] : v;
const HPA = [1, 1, 1, 1.15, 1.5, 2, 2.7];
export const bhp = (t, team) => { const a = G.teams[team].age, h = BUILD[t].hp; return Array.isArray(h) ? h[Math.min(a, 6)] : BUILD[t].age > 3 ? h : Math.round(h * HPA[a]); };
// PT är laget som rör sig just nu: egna portar går att passera
let PT = -1;

const sq = v => v * v;
export function rng(seed) { let a = seed >>> 0; const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.get = () => a; f.set = v => { a = v; }; return f; }
export function makeNoise(seed) {
  const r = rng(seed), P = new Float32Array(65536); for (let i = 0; i < 65536; i++) P[i] = r();
  const at = (x, y) => P[(x & 255) + ((y & 255) << 8)];
  const n = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let f = x - xi, g = y - yi; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = at(xi, yi), b = at(xi + 1, yi), c = at(xi, yi + 1), d = at(xi + 1, yi + 1); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; };
  return (x, y, o = 3) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += n(x, y) * a; t += a; a *= .5; x = x * 2 + 17.3; y = y * 2 + 9.1; } return s / t; };
}
const cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

// ---------- Karta ----------
export let HN = N * 2 + 1;
export function heightAt(x, z) {
  const H = G.H; x = cl(x * 2, 0, HN - 1.001); z = cl(z * 2, 0, HN - 1.001);
  const i = x | 0, j = z | 0, f = x - i, g = z - j, k = i + j * HN;
  return (H[k] * (1 - f) + H[k + 1] * f) * (1 - g) + (H[k + HN] * (1 - f) + H[k + HN + 1] * f) * g;
}
export const ti = (x, z) => (x | 0) + (z | 0) * N;
export const free = (x, z) => x >= 1 && z >= 1 && x < N - 1 && z < N - 1 && pass(G.block[(x | 0) + (z | 0) * N]);
const pass = v => !v || v === 5 + PT;

export function newGame({ seed = 1, diff = 1, onEvent = null, map = 0, size = 0, teams = 2 } = {}) {
  for (let tries = 0; ; tries++) {
    gen(seed + tries * 101, false, map, size, teams);
    const a = G.bases[0], open = G.bases.slice(1).every(b => { const p = findPath(a.x + 3.5, a.z + 3.5, { x0: b.x - 2, z0: b.z - 2, x1: b.x + 2, z1: b.z + 2 }); return p && p.ok; });
    if (open || tries > 20) break;
  }
  G.onEvent = onEvent; G.diff = diff;
  return G;
}
function gen(seed, bare, map = 0, size = 0, nT = 2) {
  setN(SIZES[size].N); const old = !map && !size && nT === 2;
  const R = rng(seed * 7919 + 13), nz = makeNoise(seed + 5);
  G = {
    seed, map, size, soft: new Uint8Array(N * N), gone: [], t: 0, id: 1, R, units: [], bld: [], nodes: [], proj: [], byId: new Map(), H: new Float32Array(HN * HN), block: new Uint8Array(N * N), nodeAt: new Array(N * N).fill(null),
    teams: Array.from({ length: nT }, (_, i) => i).map(i => ({ i, age: 0, res: { food: 200, wood: 200, gold: 100, stone: 100, power: 0 }, pop: 0, cap: 0, kills: 0, lost: 0, got: 0, bonus: 1, tech: {}, price: { food: 100, wood: 100, stone: 130 } })), over: null, version: 0, kn: Array.from({ length: nT }, () => new Uint8Array(N * N)), knT: 0,
  };
  const flip = R() < .5; const c1 = { x: 19, z: N - 21 }, c2 = { x: N - 19, z: 21 }; G.bases = flip ? [c2, c1] : [c1, c2];
  // Lag tre och fyra får samma läge, vridet ett kvarts varv
  const turn4 = b => ({ x: N - b.z, z: b.x }); for (let i = 2; i < nT; i++) G.bases.push(turn4(G.bases[i - 2]));
  const db = (x, z) => Math.min(...G.bases.map(b => hyp(x - b.x, z - b.z)));
  const F = map && land(map, nz, db);
  for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) {
    const x = i / 2, z = j / 2; if (map) { G.H[i + j * HN] = F(x, z)[0]; continue; } const d = db(x, z), away = ss(11, 21, d);
    let h = .45 + (sq(nz(x * .045, z * .045, 3)) * 5.2 - .5) * away + nz(x * .22, z * .22, 2) * .22;
    const lake = nz(x * .052 + 40, z * .052 + 40, 2), edge = Math.min(x, z, N - x, N - z);
    const w = ss(.335, .24, lake) * ss(14, 21, d) * ss(2, 7, edge);
    h = Math.max(h, .3); h = h * (1 - w) + (-1.3) * w; G.H[i + j * HN] = h;
  }
  for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) { if (F) { const q = F(x + .5, z + .5); if (q[2] > .42) { G.block[x + z * N] = 4; continue; } if (q[1] > .5) { G.soft[x + z * N] = 1; continue; } } if (heightAt(x + .5, z + .5) < .1) G.block[x + z * N] = 1; }
  const put = (k, x, z) => { x |= 0; z |= 0; if (x < 1 || z < 1 || x > N - 2 || z > N - 2) return null; const i = x + z * N; if (G.block[i] || G.nodeAt[i] || G.soft[i]) return null; const n = { id: G.id++, k, x: x + .5, z: z + .5, n: NODE[k].n, max: NODE[k].n, users: 0, v: R(), rot: R() * 6.28, sc: .85 + R() * .4 }; if (k !== 'deer') { G.block[i] = 2; G.nodeAt[i] = n; } G.nodes.push(n); G.byId.set(n.id, n); return n; };
  const clump = (k, cx, cz, num) => { let m = 0; for (let r = 0; r < 60 && m < num; r++) { const a = R() * 6.28, d = Math.sqrt(R()) * (1 + Math.sqrt(num) * .62); if (put(k, cx + cos(a) * d, cz + sin(a) * d)) m++; } };
  // Samma saker runt båda byarna så att det blir rättvist
  const a0 = R() * 6.28;
  G.bases.forEach((b, bi) => {
    const s = [0, Math.PI, 1.5707963267948966, 4.71238898038469][bi], P = (a, d) => [b.x + cos(a0 + a + s) * d, b.z + sin(a0 + a + s) * d];
    clump('berry', ...P(0, 7.5), 7); clump('gold', ...P(1.2, 10), 5); clump('stone', ...P(2.2, 11.5), 4); clump('deer', ...P(3.3, 11), 4); clump('gold', ...P(5.4, 19), 5);
    for (const [a, d] of [[4.1, 12], [4.7, 13.5], [2.8, 15.5], [.55, 14.5]]) clump('tree', ...P(a, d), 26);
  });
  if (old) {
  const cx = N / 2; clump('gold', cx + R() * 14 - 7, cx + R() * 14 - 7, 7); clump('stone', cx + R() * 20 - 10, cx + R() * 20 - 10, 6);
  clump('gold', 16 + R() * 6, 18 + R() * 6, 5); clump('gold', N - 16 - R() * 6, N - 18 - R() * 6, 5); clump('deer', 26, 26, 4); clump('deer', N - 26, N - 26, 4); clump('berry', 14, 32, 6); clump('berry', N - 14, N - 32, 6);
  for (let z = 1; z < N - 1; z++) for (let x = 1; x < N - 1; x++) {
    const f = nz(x * .075 + 90, z * .075 + 90, 3), e = Math.min(x, z, N - 1 - x, N - 1 - z), d = db(x, z);
    if (d > 15 && (f > .575 && R() < .82 || e < 3 && R() < .75) || d > 13 && R() < .006) put('tree', x, z);
  }
  } else wild({ map, R, nz, db, put, clump, F });
  G.bases.forEach((b, t) => {
    // Rensa marken där byhallen ska stå
    for (const n of G.nodes) if (hyp(n.x - b.x, n.z - b.z) < 4.2) killNode(n, true);
    G.nodes = G.nodes.filter(n => !n.dead);
    if (bare) return;
    const tc = addBuilding('tc', t, b.x - 2, b.z - 2, true); tc.rally = null;
    for (let i = 0; i < 4; i++) addUnit('vill', t, b.x - 1.5 + i, b.z + 3);
    addUnit('sword', t, b.x + 3, b.z + 3.4);
  });
  recount(); if (!bare) look();
}
// ---------- Landskapen ----------
// Mittlinjen mellan byarna. al = längs vägen mellan dem, ac = tvärs över
const axis = (x, z) => [(x - z) * .7071067811865476, (x + z - N) * .7071067811865476];
const bendy = (nz, c, k) => (nz(c * .035 + 200, 3.3, 2) - nz(-c * .035 + 200, 3.3, 2)) * k;
// Ger [höjd, mjuk mark (is eller vadställe), klippa] för varje plats
function land(map, nz, db) {
  const C = N / 2;
  return (x, z) => {
    const d = db(x, z), away = ss(11, 21, d), edge = Math.min(x, z, N - x, N - z), [al, ac] = axis(x, z), fine = nz(x * .22, z * .22, 2) * .22, low = nz(x * .045, z * .045, 3); let h = Math.max(.3, .45 + (sq(low) * 4.4 - .45) * away + fine), soft = 0, rock = 0;
    if (map === 1) { const q = Math.abs(al - bendy(nz, ac, 46)), w = ss(5.4, 3.1, q) * ss(13, 18, d); let f = 0; for (const p of [0, -.36 * N, .36 * N]) f = Math.max(f, ss(4.6, 2.9, Math.abs(ac - p))); h = h * (1 - w) + (f * -.07 + (1 - f) * -1.25) * w; if (f > .5 && w > .3) soft = 1; }
    else if (map === 2) { h = Math.max(.34, .5 + (sq(nz(x * .05, z * .028, 2)) * 3.4 - .5) * away + fine * .6); const q = hyp(x - C, z - C) + (nz(x * .09 + 60, z * .09 + 60, 2) - .5) * 9, r = .1 * N, w = ss(r + 1.8, r - 2.2, q); h = h * (1 - w) + -1.25 * w; rock = ss(.635, .675, nz(x * .07 + 70, z * .07 + 70, 2)) * ss(19, 24, d) * ss(r + 9, r + 13, q) * ss(1, 4, edge); h += rock * 1.5; }
    else if (map === 3) { const lake = nz(x * .06 + 40, z * .06 + 40, 2), w = ss(.3, .22, lake) * ss(15, 21, d) * ss(2, 7, edge); h = h * (1 - w) + -1.2 * w; }
    else if (map === 4) { const q = hyp(x - C, z - C), w = Math.max(ss(.225 * N, .185 * N, q + (nz(x * .07 + 30, z * .07 + 30, 2) - .5) * 15) * ss(4.4, 6.4, q), ss(.335, .27, nz(x * .055 + 40, z * .055 + 40, 2)) * ss(15, 22, d) * ss(2, 7, edge)); h = h * (1 - w) + .04 * w; if (w > .55) soft = 1; }
    else if (map === 5) { const q = Math.abs(al - bendy(nz, ac, 40)) + (nz(x * .16 + 15, z * .16 + 15, 2) - .5) * 3.4; let f = 0; for (const p of [0, -.38 * N, .38 * N]) f = Math.max(f, ss(4.4, 2.9, Math.abs(ac - p))); const pond = ss(.3, .25, nz(x * .06 + 40, z * .06 + 40, 2)) * ss(15, 22, d) * ss(2, 7, edge); rock = Math.max(ss(6.6, 4.2, q) * (1 - f) * ss(17, 23, d), ss(.665, .7, nz(x * .075 + 70, z * .075 + 70, 2)) * ss(20, 25, d) * ss(5, 9, Math.abs(ac)) * (1 - f)); h += rock * 1.7; const w = pond * (1 - Math.min(1, rock * 3)); h = h * (1 - w) + .04 * w; if (w > .55) soft = 1; }
    return [h, soft, rock];
  };
}
// Skog och fyndigheter utanför byarna. Allt viktigt läggs parvis, lika långt från båda byarna
function wild({ map, R, nz, db, put, clump, F }) {
  const C = N / 2, A = N * N / 9216, four = G.bases.length > 2, pair = (k, n, lo = 21, hi = 999, ok = null) => { for (let t = 0; t < 60; t++) { const x = 4 + R() * (N - 8), z = 4 + R() * (N - 8), d = db(x, z); if (d < lo || d > hi || ok && !ok(x, z) || G.block[ti(x, z)] || G.soft[ti(x, z)] || G.block[ti(N - x, N - z)] || G.soft[ti(N - x, N - z)]) continue; clump(k, x, z, n); clump(k, N - x, N - z, n); if (four) { clump(k, N - z, x, n); clump(k, z, N - x, n); } return; } };
  const ring = (k, n, r) => { const a = R() * 6.28; for (const s of four ? [0, 1.5708, Math.PI, 4.7124] : [0, Math.PI]) clump(k, C + cos(a + s) * r, C + sin(a + s) * r, n); };
  if (map === 2) { for (let i = 0; i < 3; i++) ring('gold', 6, .1 * N + 4); ring('stone', 5, .1 * N + 5); } else if (map === 4) { clump('gold', C, C, 8); clump('stone', C + 1, C + 1, 4); } else if (map === 5) { ring('gold', 6, 9); ring('stone', 5, 12); } else { clump('gold', C + R() * 8 - 4, C + R() * 8 - 4, 7); ring('stone', 5, 9); }
  const m = Math.max(1, Math.round(A * 1.2)); for (let i = 0; i < m + 1; i++) pair('gold', 5); for (let i = 0; i < m; i++) { pair('stone', 5); pair('deer', 4); pair('berry', 6); }
  if (map === 2) for (let i = 0; i < 4 * A; i++) pair('tree', 16, 17, 44); if (map === 1) for (let i = 0; i < 2 * A; i++) pair('tree', 18, 17, 40);
  const lane = (x, z) => { const [al, ac] = axis(x, z), wob = (nz(al * .07 + 300, 7.7, 2) - .5) * 9, b = .3 * N * Math.max(0, 1 - sq(al / (.52 * N))); const o = Math.min(Math.abs(ac - wob), Math.abs(ac - b - wob * .6), Math.abs(ac + b - wob * .6)); return four ? Math.min(o, Math.abs(al - (nz(ac * .07 + 400, 3.3, 2) - .5) * 9)) : o; };
  const thr = [.575, .605, .68, .415, .56, .555][map], dens = [.82, .72, .55, .8, .78, .78][map], rare = [.006, .012, .005, .01, .009, .012][map], rim = map === 2 ? .3 : .75;
  for (let z = 1; z < N - 1; z++) for (let x = 1; x < N - 1; x++) {
    const f = nz(x * .075 + 90, z * .075 + 90, 3), e = Math.min(x, z, N - 1 - x, N - 1 - z), d = db(x, z); if (d <= 13) continue;
    if (map === 3) { const l = lane(x, z), q = hyp(x - C, z - C); if (e > 2 && (l < 2.6 + f * 1.4 || q < 7 || hyp(Math.abs(x - z) * .7071, Math.abs(Math.abs(x + z - N) * .7071 - .3 * N)) < 6.5)) continue; }
    if (map === 2) { const q = hyp(x - C, z - C); if (q < .1 * N + 7 && R() < .17) { put('tree', x, z); continue; } }
    if (map === 1) { const [al, ac] = axis(x, z), q = Math.abs(al - bendy(nz, ac, 46)); if (q > 5.6 && q < 9 && R() < .13) { put('tree', x, z); continue; } }
    if (map === 5) { const q = F(x + .5, z + .5)[2]; if (q > .02 && q < .42 && R() < .3) { put('tree', x, z); continue; } }
    if (d > 15 && (f > thr && R() < dens || e < 3 && R() < rim) || R() < rare) put('tree', x, z);
  }
}
function killNode(n, quiet) { n.dead = 1; if (!quiet) G.gone.push(n.id); n.n = 0; const i = ti(n.x, n.z); if (G.nodeAt[i] === n) { G.nodeAt[i] = null; G.block[i] = 0; } G.byId.delete(n.id); if (!quiet) ev('nodeGone', n); }

// ---------- Spara och ladda ----------
export const SAVE_V = 1;
export function save() { const { seed, map, size, t, id, teams, gone, diff } = G; return { v: SAVE_V, seed, map, size, t, id, teams, gone, diff, units: G.units.filter(u => !u.dead).map(u => ({ ...u, path: null })), bld: G.bld, nodes: G.nodes.filter(n => !n.dead && (n.n < n.max || n.down)).map(n => [n.id, n.n, n.down || 0]) }; }
export function load(d, onEvent) {
  gen(d.seed, true, d.map || 0, d.size || 0, d.teams.length); const gone = new Set(d.gone); for (const n of G.nodes) if (gone.has(n.id)) killNode(n, true); G.nodes = G.nodes.filter(n => !n.dead); for (const [i, n, w] of d.nodes) { const q = G.byId.get(i); if (q) { q.n = n; q.down = w; } }
  Object.assign(G, { t: d.t, id: d.id, teams: d.teams, gone: d.gone, diff: d.diff, units: d.units, bld: d.bld, R: rng(d.seed + d.t | 0), onEvent });
  for (const b of G.bld) { G.byId.set(b.id, b); if (!BUILD[b.t].walk) for (let j = b.z0; j < b.z0 + b.s; j++) for (let i = b.x0; i < b.x0 + b.s; i++) G.block[i + j * N] = b.t === 'gate' ? 5 + b.team : 3; } for (const T of G.teams) { T.res.power ||= 0; T.tech ||= {}; T.price ||= { food: 100, wood: 100, stone: 130 }; } for (const u of G.units) { G.byId.set(u.id, u); u.repath = 0; if (u.o.counted) { const n = G.byId.get(u.o.n); if (n && !n.b) n.users++; } } recount(); look(); G.version++; return G;
}
// Hela läget, exakt, så att en annan spelare kan ta vid på samma ställe
const pk = a => { let s = ''; for (let i = 0; i < a.length; i += 8) { let b = 0; for (let j = 0; j < 8; j++) b |= (a[i + j] ? 1 : 0) << j; s += (b + 256).toString(16).slice(1); } return s; }, upk = (s, a) => { for (let i = 0; i < a.length; i++) a[i] = parseInt(s.substr((i >> 3) * 2, 2), 16) >> (i & 7) & 1; };
export function snap() {
  const { seed, map, size, t, id, teams, gone, diff, proj, over, knT } = G;
  return JSON.stringify({ v: SAVE_V, seed, map, size, t, id, teams, gone, diff, proj, over, knT, r: G.R.get(), ver: G.version, pt: PT, kn: G.kn.map(pk), bld: G.bld, units: G.units.map(u => u.path ? { ...u, path: null, pp: [u.path.ok ? 1 : 0, u.path] } : u), nodes: G.nodes.filter(n => n.n < n.max || n.down || n.users).map(n => [n.id, n.n, n.down || 0, n.users]) });
}
export function unsnap(str, onEvent) {
  const d = JSON.parse(str); gen(d.seed, true, d.map || 0, d.size || 0, d.teams.length); const gone = new Set(d.gone); for (const n of G.nodes) if (gone.has(n.id)) killNode(n, true); G.nodes = G.nodes.filter(n => !n.dead); for (const [i, n, w, k] of d.nodes) { const q = G.byId.get(i); if (q) { q.n = n; if (w) q.down = w; q.users = k; } }
  Object.assign(G, { t: d.t, id: d.id, teams: d.teams, gone: d.gone, diff: d.diff, units: d.units, bld: d.bld, proj: d.proj, over: d.over, knT: d.knT, onEvent }); G.R.set(d.r); d.kn.forEach((s, i) => upk(s, G.kn[i]));
  for (const b of G.bld) { G.byId.set(b.id, b); if (!BUILD[b.t].walk) for (let j = b.z0; j < b.z0 + b.s; j++) for (let i = b.x0; i < b.x0 + b.s; i++) G.block[i + j * N] = b.t === 'gate' ? 5 + b.team : 3; }
  for (const u of G.units) { if (u.pp) { u.path = u.pp[1]; u.path.ok = !!u.pp[0]; delete u.pp; } if (!u.dead) G.byId.set(u.id, u); } PT = d.pt; G.version = d.ver; return G;
}
// Kort kontrollsumma för att se att alla har samma läge
export function hash() { let h = 2166136261; const f = new Float64Array(1), w = new Int32Array(f.buffer), m = v => { f[0] = v + 0; h = Math.imul(h ^ w[0], 16777619); h = Math.imul(h ^ w[1], 16777619); h ^= h >>> 15; }; m(G.id); m(G.R.get()); for (const t of G.teams) { for (const k of RESA) m(t.res[k]); m(t.age); } for (const u of G.units) { m(u.id); m(u.x); m(u.z); m(u.hp); m(u.rot); } for (const b of G.bld) { m(b.id); m(b.hp); m(b.prog); } for (const n of G.nodes) m(n.n); return h >>> 0; }


// ---------- Vägval (A*) ----------
let gS, from, seen, done, stamp = 0, hk, hv, hn = 0, rm, rq;
// Byt storlek på världen
function setN(n) { if (n === N && gS) return; N = n; HN = N * 2 + 1; const q = N * N; gS = new Float32Array(q); from = new Int32Array(q); seen = new Int32Array(q); done = new Int32Array(q); hk = new Float32Array(q * 4); hv = new Int32Array(q * 4); rm = new Uint8Array(q); rq = new Int32Array(q); stamp = 0; }
function hpush(k, v) { let i = hn++; while (i) { const p = i - 1 >> 1; if (hk[p] <= k) break; hk[i] = hk[p]; hv[i] = hv[p]; i = p; } hk[i] = k; hv[i] = v; }
function hpop() { const r = hv[0], k = hk[--hn], v = hv[hn]; let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= hn) break; if (c + 1 < hn && hk[c + 1] < hk[c]) c++; if (hk[c] >= k) break; hk[i] = hk[c]; hv[i] = hv[c]; i = c; } hk[i] = k; hv[i] = v; return r; }
const DX = [1, -1, 0, 0, 1, 1, -1, -1], DZ = [0, 0, 1, -1, 1, -1, 1, -1];
export function findPath(sx, sz, goal, cap = 0, ghost = false) { cap = Math.round((cap || 5200) * N * N / 9216);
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
      const n = nx + nz * N; const bn = !pass(B[n]); if (bn && !cb && !(ghost && B[n] === 2) || B[n] === 1 || B[n] === 4 || done[n] === stamp) continue;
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
function los(ax, az, bx, bz) { const d = hyp(bx - ax, bz - az), n = Math.ceil(d / .3), px = -(bz - az) / d * .3, pz = (bx - ax) / d * .3; for (let i = 1; i <= n; i++) { const x = ax + (bx - ax) * i / n, z = az + (bz - az) * i / n; if (!free(x + px, z + pz) || !free(x - px, z - pz)) return false; } return true; }

// ---------- Skapa och ta bort ----------
export function addUnit(t, team, x, z) {
  const d = UNITS[t], a = G.teams[team].age, u = { id: G.id++, u: 1, t, team, x, z, rot: G.R() * 6.28, hp: val(d.hp, a), max: val(d.hp, a), o: { k: 'idle' }, path: null, pi: 0, cd: 0, scan: G.R() * .5, carry: 0, cr: null, anim: 'idle', ph: G.R() * 6, hit: 0, v: G.R(), hx: x, hz: z, stuck: 0 };
  G.units.push(u); G.byId.set(u.id, u); ev('unit', u); return u;
}
export function canPlace(t, x, z, team) {
  const s = BUILD[t].s; if (x < 2 || z < 2 || x + s > N - 2 || z + s > N - 2) return false; let lo = 9, hi = -9;
  for (let j = z; j < z + s; j++) for (let i = x; i < x + s; i++) { const b = G.block[i + j * N]; if (b || G.soft[i + j * N]) return false; const h = heightAt(i + .5, j + .5); lo = Math.min(lo, h); hi = Math.max(hi, h); }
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
const MAIN = b => b.done && !BUILD[b.t].walk && !BUILD[b.t].wall && b.t !== 'house' && b.t !== 'butcher' && b.t !== 'shield';
function checkWin() { if (G.over) return; for (const T of G.teams) if (!T.out && !G.bld.some(b => b.team === T.i && MAIN(b))) knock(T.i); }
// Ett lag är utslaget. Sista laget som står kvar vinner
function knock(t) {
  const T = G.teams[t]; if (G.over || T.out) return; T.out = 1; const L = G.teams.filter(q => !q.out); if (L.length === 1) { G.over = { win: L[0].i }; ev('over', G.over); return; }
  ev('out', { team: t }); for (const u of G.units.slice()) if (u.team === t && !u.dead) { if (UNITS[u.t].kid) { u.dead = 9; G.byId.delete(u.id); } else die(u); } for (const b of G.bld.slice()) if (b.team === t && !b.dead) removeBuilding(b);
}
export function resign(t) { knock(t); }

// ---------- Kommandon ----------
export const afford = (team, c) => { const r = G.teams[team].res; for (const k in c) if (r[k] < c[k]) return false; return true; };
export const lacking = (team, c) => Object.keys(c).filter(k => G.teams[team].res[k] < c[k]);
const pay = (team, c, m = -1) => { const r = G.teams[team].res; for (const k in c) r[k] += c[k] * m; };
export const rectOf = e => e.b ? { x0: e.x0, z0: e.z0, x1: e.x0 + e.s, z1: e.z0 + e.s } : { x0: e.x - .5, z0: e.z - .5, x1: e.x + .5, z1: e.z + .5 };
export const distTo = (u, e) => { if (!e.b) return hyp(u.x - e.x, u.z - e.z) - (e.u ? ur(e) : .45); return hyp(Math.max(e.x0 - u.x, 0, u.x - e.x0 - e.s), Math.max(e.z0 - u.z, 0, u.z - e.z0 - e.s)); };
// Framme = tillräckligt nära, eller på rutan intill. Då spelar det ingen roll om man knuffas lite
const by = (u, e, d) => { if (distTo(u, e) < d) return true; const r = rectOf(e), x = u.x | 0, z = u.z | 0; return x >= r.x0 - 1.01 && x <= r.x1 + .01 && z >= r.z0 - 1.01 && z <= r.z1 + .01; };
function setOrder(u, o) { if (u.in) leave(u); release(u); u.o = o; u.path = null; u.cd = Math.min(u.cd, .4); u.stuck = 0; u.repath = 0; }
function release(u) { const o = u.o;
  if (o.pen) { const p = G.byId.get(o.pen); if (p) for (const a of p.animals) if (a.claim === u.id) a.claim = 0; }
  if (u.lead) { const p = G.bld.find(b => b.t === 'pen' && b.team === u.team && b.animals.length < PEN_MAX); if (p) p.animals.push({ k: u.lead.k, g: 1, x: p.x, z: p.z, rot: 0, w: 0 }); u.lead = null; } if (o.k === 'gather' || o.k === 'drop') { const n = G.byId.get(o.n); if (n) { if (n.b) { if (n.worker === u.id) n.worker = 0; } else if (o.counted) n.users--; } } }
export function cmdMove(us, x, z, attack) {
  us = us.filter(u => !UNITS[u.t].kid); if (!us.length) return; for (const u of us) u.wx = undefined;
  if (us[0]) PT = us[0].team;
  const n = us.length, w = Math.ceil(Math.sqrt(n)); let cx = 0, cz = 0; for (const u of us) { cx += u.x / n; cz += u.z / n; }
  const a = atan2(x - cx, z - cz), c = cos(a), s = sin(a), gap = us.some(u => UNITS[u.t].cav || UNITS[u.t].siege) ? 1.15 : .8;
  // Närstrid längst fram, skyttar bakom
  const ord = us.slice().sort((p, q) => (UNITS[p.t].ranged || 0) - (UNITS[q.t].ranged || 0));
  ord.forEach((u, i) => { const col = i % w - (Math.min(w, n) - 1) / 2, row = -(i / w | 0) + (Math.ceil(n / w) - 1) / 2; let tx = x + (col * c + row * s) * gap, tz = z + (-col * s + row * c) * gap; if (!free(tx, tz)) { tx = x; tz = z; } setOrder(u, { k: attack ? 'amove' : 'move', x: tx, z: tz }); u.hx = tx; u.hz = tz; });
}
export function cmdAttack(us, e) { if (e.u && UNITS[e.t].kid) return; for (const u of us) if (!UNITS[u.t].fam) setOrder(u, { k: 'attack', e: e.id, man: 1 }); }
export function cmdGather(us, n) {
  for (const u of us) if (u.t === 'vill') {
    let m = n; if (BUILD[n.t]?.crew) { if (u.o.n === n.id) continue; if (n.done && crewOf(n).length < BUILD[n.t].crew) startGather(u, n); else setOrder(u, { k: 'move', x: n.x, z: n.z + 2.4 }); continue; }
    if (n.b) { if (!BUILD[n.t].work || n.worker && n.worker !== u.id) m = CROP[n.t] || !BUILD[n.t].work ? nearFarm(u, n) : G.bld.find(b => b.t === n.t && b.team === u.team && b.done && !b.worker); if (!m) { setOrder(u, { k: 'move', x: n.x, z: n.z + 2 }); continue; } }
    else if (n.users >= NODE[n.k].max || !exposed(n)) m = nearNode(n, n.k, 9, u) || n;
    startGather(u, m);
  }
}
function startGather(u, n) { setOrder(u, { k: 'gather', n: n.id, kind: n.b ? n.t : n.k, nx: n.x, nz: n.z }); if (n.b) { if (!BUILD[n.t].crew) n.worker = u.id; } else { n.users++; u.o.counted = 1; } const r = n.t === 'mine' ? 'gold' : n.t === 'plant' ? 'power' : n.b ? 'food' : NODE[n.k].r; if (u.cr !== r) { u.carry = 0; u.cr = r; } }
export function cmdBuild(us, b) { for (const u of us) if (u.t === 'vill') setOrder(u, { k: 'build', b: b.id }); }
export const hasOne = (team, t) => G.bld.filter(b => b.team === team && b.t === t).length >= (BUILD[t].one || 1e9);
export function cheat(team) { for (const k of RESA) G.teams[team].res[k] += 100000; }
// Gruvan: så här mycket per jobbare och sekund
export const MINE = { gold: .17, stone: .1 }, YIELD = { mine: MINE, plant: { power: .42 } };
export const crewOf = b => G.units.filter(u => u.o.n === b.id && !u.dead);
export function cmdLeave(b) { for (const u of crewOf(b)) setOrder(u, { k: 'idle' }); }
export function cmdPlace(us, t, x, z, team, dry) {
  const d = BUILD[t]; if (G.teams[team].age < d.age && t !== 'tc') return 'age'; if (d.one && hasOne(team, t)) return 'one'; if (!afford(team, d.cost)) return 'cost'; if (!canPlace(t, x, z, team)) return 'place'; if (dry) return true;
  pay(team, d.cost); const b = addBuilding(t, team, x, z, false); cmdBuild(us, b); return b;
}
// Rutorna mellan två punkter, utan diagonala glipor
export function wallLine(x0, z0, x1, z1) { const o = [[x0, z0]], dx = Math.abs(x1 - x0), dz = Math.abs(z1 - z0), sx = Math.sign(x1 - x0), sz = Math.sign(z1 - z0); let x = x0, z = z0, a = 0, b = 0; while ((a < dx || b < dz) && o.length < 60) { if ((1 + 2 * a) * dz < (1 + 2 * b) * dx) { x += sx; a++; } else { z += sz; b++; } o.push([x, z]); } return o; }
export function cmdWall(us, L, team) { let n = 0, first = null; for (const [x, z] of L) { if (!canPlace('wall', x, z, team)) continue; if (!afford(team, BUILD.wall.cost)) break; pay(team, BUILD.wall.cost); const b = addBuilding('wall', team, x, z, false); first ||= b; n++; } if (first) cmdBuild(us, first); return n; }
export function cmdGate(b, dry) { if (!afford(b.team, BUILD.gate.cost)) return 'cost'; if (dry) return true; if (b.t !== 'wall') return; pay(b.team, BUILD.gate.cost); const f = b.hp / b.max; b.t = 'gate'; b.max = bhp('gate', b.team); b.hp = b.max * f; G.block[b.x0 + b.z0 * N] = 5 + b.team; G.version++; return b; }
// Marknaden: priset rör sig när man handlar och går sakta tillbaka
export const BASE_PRICE = { food: 100, wood: 100, stone: 130 };
export const priceOf = (team, r, buy) => Math.round(G.teams[team].price[r] * (buy ? 1.25 : .75));
export function cmdTrade(team, r, buy, dry) { const T = G.teams[team], p = priceOf(team, r, buy); if (buy ? T.res.gold < p : T.res[r] < 100) return 'cost'; if (dry) return 'ok'; T.res.gold += buy ? -p : p; T.res[r] += buy ? 100 : -100; T.price[r] = cl(T.price[r] + (buy ? 5 : -5), 40, 400); return 'ok'; }
export function cmdTech(b, k, dry) { const B = techBlock(b.team, k); if (B) return B; const c = techCost(b.team, k); if (!afford(b.team, c)) return 'cost'; if (dry) return 'ok'; pay(b.team, c); const time = 30 + 12 * techLvl(b.team, k); b.q.push({ t: 'tech:' + k, left: time, time, c }); return 'ok'; }
export function cmdDrop(us) { for (const u of us) if (u.t === 'vill' && u.carry > 0) { setOrder(u, { k: 'drop' }); } }
export function cmdBuy(b, k, dry) { const c = ANIMAL[k].cost; if (b.animals.length >= PEN_MAX) return 'full'; if (!afford(b.team, c)) return 'cost'; if (dry) return 'ok'; pay(b.team, c); b.animals.push({ k, g: .35, x: b.x + G.R() - .5, z: b.z + G.R() - .5, rot: G.R() * 6, w: 0 }); return 'ok'; }
// Skicka närmaste lediga bybo, annars någon som hugger ved
export function cmdMan(b) { let best = null, bd = 1e9; for (const u of G.units) if (u.team === b.team && u.t === 'vill' && !u.dead && !u.in) { const d = hyp(u.x - b.x, u.z - b.z) + (u.o.n === b.id ? 999 : u.o.k === 'idle' ? 0 : u.o.kind === 'tree' || u.o.kind === 'berry' ? 40 : 200); if (d < bd) { bd = d; best = u; } } if (best && bd < 190) { cmdGather([best], b); return best; } return null; }
// Larmklockan: alla bybor in i skydd, och tillbaka till jobbet
const ROOM = { tc: 20, tower: 6, castle: 25 };
export function cmdBell(team) {
  const T = G.teams[team], vs = G.units.filter(u => u.team === team && (u.t === 'vill' || UNITS[u.t].fam) && !u.dead); T.bell = !T.bell;
  if (T.bell) { const left = new Map(G.bld.filter(b => b.team === team && b.done && ROOM[b.t]).map(b => [b, ROOM[b.t] - (b.gar || 0)])); for (const u of vs) { if (u.in) continue; let b = null, bd = 1e9; for (const [q, n] of left) if (n > 0) { const d = distTo(u, q); if (d < bd) { bd = d; b = q; } } if (!b) continue; left.set(b, left.get(b) - 1); const o = u.o; u.prev = { k: o.k, n: o.n, kind: o.kind, nx: o.nx, nz: o.nz, b: o.b }; const c = u.carry; setOrder(u, { k: 'hide', b: b.id }); u.carry = c; } }
  else for (const u of vs) if (u.in && !BUILD[G.byId.get(u.in)?.t]?.crew || u.o.k === 'hide') { const p = u.prev || {}, n = G.byId.get(p.n), b = G.byId.get(p.b), c = u.carry, r = u.cr; setOrder(u, { k: 'idle' }); if ((p.k === 'gather' || p.k === 'drop') && n && !n.dead) cmdGather([u], n); else if (p.k === 'gather' && NODE[p.kind]) { const m = nearNode({ x: p.nx, z: p.nz }, p.kind, 13, u); if (m) startGather(u, m); } else if (p.k === 'build' && b && !b.done) cmdBuild([u], b); if (u.cr === r) u.carry = c; u.prev = null; }
  return T.bell;
}
function leave(u) { const b = G.byId.get(u.in); u.in = 0; if (b) { if (BUILD[b.t].crew) b.crew = Math.max(0, (b.crew || 1) - 1); else b.gar = Math.max(0, (b.gar || 1) - 1); [u.x, u.z] = door(b, u.prev?.nx ?? b.x, u.prev?.nz ?? b.z + 9); } }
function door(b, ax, az) { let bx = b.x, bz = b.z + b.s / 2 + .6, bd = 1e9; for (let j = b.z0 - 1; j <= b.z0 + b.s; j++) for (let i = b.x0 - 1; i <= b.x0 + b.s; i++) if (free(i + .5, j + .5)) { const e = hyp(i + .5 - ax, j + .5 - az); if (e < bd) { bd = e; bx = i + .5; bz = j + .5; } } return [bx + G.R() * .3 - .15, bz + G.R() * .3 - .15]; }
// ---------- Jobbmenyn och utforskning ----------
const isKnown = (x, z, team) => G.kn[team][(x | 0) + (z | 0) * N];
export function look() { const mark = (K, x, z, r) => { const x0 = Math.max(0, x - r | 0), x1 = Math.min(N - 1, x + r | 0), z0 = Math.max(0, z - r | 0), z1 = Math.min(N - 1, z + r | 0), r2 = r * r; for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) if (sq(i + .5 - x) + sq(j + .5 - z) < r2) K[i + j * N] = 1; }; for (const u of G.units) if (!u.dead && !u.in) mark(G.kn[u.team], u.x, u.z, sightOf(u)); for (const b of G.bld) mark(G.kn[b.team], b.x, b.z, b.done ? BUILD[b.t].sight + b.s / 2 : 3); }
const JOB = { food: ['berry', 'deer'], wood: ['tree'], gold: ['gold'], stone: ['stone'] };
// Närmaste upptäckta ställe för ett jobb, sett från bybon
export function findJob(u, r) {
  let b = null, bd = 1e9; for (const n of G.nodes) { if (n.dead || !JOB[r].includes(n.k) || n.users >= NODE[n.k].max || !isKnown(n.x, n.z, u.team)) continue; const d = hyp(n.x - u.x, n.z - u.z) + nearDropDist(n, u.team, r) * .8; if (d < bd && exposed(n)) { bd = d; b = n; } }
  if (r === 'food') for (const f of G.bld) if (f.team === u.team && f.done && CROP[f.t] && !f.worker) { const d = hyp(f.x - u.x, f.z - u.z) + nearDropDist(f, u.team, r) * .8 + 3; if (d < bd) { bd = d; b = f; } }
  return b;
}
function nearDropDist(p, team, r) { let m = 60; for (const b of G.bld) if (b.team === team && b.done && BUILD[b.t].drop?.includes(r)) m = Math.min(m, hyp(b.x - p.x, b.z - p.z)); return m; }
export function cmdJob(us, r) { let n = 0, first = null; for (const u of us) if (u.t === 'vill') { if (u.in) leave(u); const m = findJob(u, r); if (m) { cmdGather([u], m); first ||= m; n++; } } return n ? first : null; }
export function cmdExplore(us) { for (const u of us) if (!UNITS[u.t].siege && !UNITS[u.t].fam) setOrder(u, { k: 'explore', bad: [] }); }
// Alla rutor som går att nå härifrån. Med wood får man tränga sig genom träd och buskar
function reach(u, wood) { rm.fill(0); PT = u.team; const B = G.block; let a = 0, b = 0; const s = ti(cl(u.x, 1, N - 2), cl(u.z, 1, N - 2)); rm[s] = 1; rq[b++] = s; while (a < b) { const c = rq[a++], x = c % N, z = c / N | 0; for (let d = 0; d < 4; d++) { const nx = x + DX[d], nz = z + DZ[d]; if (nx < 1 || nz < 1 || nx > N - 2 || nz > N - 2) continue; const n = nx + nz * N; if (rm[n] || !pass(B[n]) && !(wood && B[n] === 2)) continue; rm[n] = 1; rq[b++] = n; } } return rm; }
function explore(u, dt) {
  const o = u.o; if (u.hp < u.max * .45) { const h = G.bld.find(b => b.team === u.team && b.t === 'tc') || G.bld.find(b => b.team === u.team); ev('scoutHurt', u); u.o = h ? { k: 'move', x: h.x, z: h.z + h.s / 2 + 1.5 } : { k: 'idle' }; u.path = null; return; }
  o.chk = (o.chk || 0) - dt; if (o.x !== undefined && o.chk <= 0) { o.chk = .5; if (isKnown(o.x, o.z, u.team)) { o.x = undefined; u.path = null; } }
  if (o.x === undefined) {
    if (o.wait > G.t) { u.anim = 'idle'; return; } const others = G.units.filter(q => q !== u && !q.dead && q.team === u.team && q.o.k === 'explore' && q.o.x !== undefined); let bs = 1e9, bx, bz, left = 0; const air = UNITS[u.t].air;
    for (let W = 0; W < 2 && bx === undefined; W++) { const ok = air ? null : reach(u, W); left = 0; o.gt = 0; for (let z = 3; z < N - 3; z++) for (let x = 3; x < N - 3; x++) { if (G.kn[u.team][x + z * N] || (G.block[x + z * N] === 1 || G.block[x + z * N] === 4) && !air) continue; left++; if (ok && !ok[x + z * N]) continue; if ((x * 7 + z * 13 + (G.t | 0)) % 3) continue; if (o.bad.some(q => Math.abs(q[0] - x) < 4 && Math.abs(q[1] - z) < 4)) continue; let s = hyp(x - u.x, z - u.z); for (const q of others) if (hyp(q.o.x - x, q.o.z - z) < 16) s += 25; if (s < bs) { bs = s; bx = x; bz = z; } } if (air) break; }
    if (bx === undefined) { if (left > 40 && o.bad.length && !o.again) { o.again = 1; o.bad = []; o.wait = G.t + 1; return; } u.o = { k: 'idle' }; u.hx = u.x; u.hz = u.z; ev(left > 400 ? 'sealed' : 'explored', u); return; }
    o.x = bx + .5; o.z = bz + .5; u.path = null; u.repath = 0;
  }
  if (follow(u, dt, { x0: o.x, z0: o.z, x1: o.x, z1: o.z })) { if (!isKnown(o.x, o.z, u.team)) { o.bad.push([o.x | 0, o.z | 0]); if (o.bad.length > 60) o.bad.shift(); } o.x = undefined; }
}
export function cmdStop(us) { for (const u of us) { setOrder(u, { k: 'idle' }); u.hx = u.x; u.hz = u.z; } }
// Finns det en man till?
export const wifeRoom = team => { let n = 0; for (const u of G.units) if (u.team === team && !u.dead) n += u.t === 'vill' ? 1 : u.t === 'kvinna' ? -1 : 0; for (const b of G.bld) if (b.team === team) for (const q of b.q) if (q.t === 'kvinna') n--; return n > 0; };
export function cmdTrain(b, t, dry) {
  if (UNITS[t] && UNITS[t].age > G.teams[b.team].age && !BUILD[b.t].train.includes(t)) return 'age'; if (UNITS[t]?.air && UNITS[t].age > G.teams[b.team].age) return 'age';
  if (t === 'kvinna' && !wifeRoom(b.team)) return 'men'; const T = G.teams[b.team]; if (t === 'age' && ageBlock(b.team)) return 'age'; const c = t === 'age' ? AGES[T.age + 1].cost : ucost(t, b.team); if (b.q.length >= 8) return 'full'; if (!afford(b.team, c)) return 'cost'; if (dry) return 'ok';
  pay(b.team, c); const time = t === 'age' ? AGES[T.age + 1].time : UNITS[t].time; b.q.push({ t, left: time, time, c }); return 'ok';
}
export function ageBlock(team) {
  const T = G.teams[team]; if (T.age >= LAST_AGE) return 'max'; if (G.bld.some(b => b.team === team && b.q.some(q => q.t === 'age'))) return 'busy';
  const k = new Set(G.bld.filter(b => b.team === team && b.done && (T.age === 0 ? ['lager', 'mill', 'rax'] : T.age === 1 ? ['range', 'stable', 'tower', 'smith', 'market', 'orchard'] : T.age === 2 ? ['siege', 'castle', 'smith', 'market'] : T.age === 3 ? ['bastion', 'castle', 'siege', 'smith', 'market', 'mine'] : T.age === 4 ? ['plant', 'station', 'bastion', 'castle'] : ['airfield', 'plant', 'station', 'castle']).includes(b.t)).map(b => b.t)); return k.size >= (T.age === 3 ? 3 : 2) ? null : 'need';
}
export function cmdRally(b, r) { b.rally = r; }
export function cmdCancel(b, i) { const q = b.q[i]; if (!q) return; pay(b.team, q.c, 1); b.q.splice(i, 1); recount(); }
export function cmdDelete(e) { if (e.u && UNITS[e.t].kid) return; if (e.b) { if (!e.done) pay(e.team, BUILD[e.t].cost, .75); removeBuilding(e); } else die(e); }

// ---------- Leta ----------
export function exposed(n) { if (n.k === 'deer') return true; const i = ti(n.x, n.z), B = G.block; return !B[i + 1] || !B[i - 1] || !B[i + N] || !B[i - N]; }
export function nearNode(p, k, R, u) { let b = null, bd = R; for (const n of G.nodes) { if (n.dead || n.k !== k || n.users >= NODE[k].max && !(u && u.o.n === n.id)) continue; const d = hyp(n.x - p.x, n.z - p.z) + (u ? hyp(n.x - u.x, n.z - u.z) * .25 : 0); if (d < bd && exposed(n)) { bd = d; b = n; } } return b; }
function nearFarm(u, p) { let b = null, bd = 14; for (const f of G.bld) if (CROP[f.t] && f.team === u.team && f.done && (!f.worker || f.worker === u.id)) { const d = hyp(f.x - p.x, f.z - p.z); if (d < bd) { bd = d; b = f; } } return b; }
function nearDrop(u, r) { let b = null, bd = 1e9; for (const d of G.bld) if (d.team === u.team && d.done && BUILD[d.t].drop && BUILD[d.t].drop.includes(r)) { const q = distTo(u, d); if (q < bd) { bd = q; b = d; } } return b; }
export function nearEnemy(e, R, pref) {
  let b = null, bs = 1e9; for (const u of G.units) if (u.team !== e.team && !u.dead && !u.in) { if (UNITS[u.t].kid || UNITS[u.t].air && !canHit(e, u)) continue; const d = distTo(e, u); if (d > R) continue; const s = d + (u.t === 'vill' || u.t === 'kvinna' ? 2 : 0) + (pref === 'b' ? 6 : 0); if (s < bs) { bs = s; b = u; } }
  if (e.u && (!b || pref === 'b')) for (const q of G.bld) if (q.team !== e.team && !BUILD[q.t].wall) { const d = distTo(e, q); if (d > R) continue; const s = d + (pref === 'b' ? 0 : 3) + (BUILD[q.t].walk ? 5 : 0); if (s < bs) { bs = s; b = q; } }
  return b;
}

// ---------- Ett steg framåt ----------
const cells = new Map(), BOOM = { shot: 1.5, rocket: 1.3, gren: 1.3, plasma: 1.5 };
export function step(dt) {
  if (G.over && G.over.t > 9) return; if (G.over) G.over.t = (G.over.t || 0) + dt;
  G.t += dt; if ((G.knT -= dt) <= 0) { G.knT = .25; look(); }
  for (const u of G.units) if (!u.dead) stepUnit(u, dt);
  separate(dt);
  for (const b of G.bld) stepBuilding(b, dt);
  for (const p of G.proj) { p.t += dt; const e = G.byId.get(p.e); if (e && !e.dead && !e.in) { p.tx = e.x; p.tz = e.z; p.ty = heightAt(e.x, e.z) + (e.b ? BUILD[e.t].h * .4 : isAir(e) ? AIR + .3 : .6); } if (p.t >= p.dur) { p.dead = 1; ev('land', p); if (e && !e.dead && !e.in) damage(e, p.dmg, G.byId.get(p.by), p.team); if (BOOM[p.k]) for (const u of G.units) if (u.team !== p.team && !u.dead && !u.in && u !== e && !isAir(u) === !(e && isAir(e)) && hyp(u.x - p.tx, u.z - p.tz) < BOOM[p.k]) damage(u, p.dmg * .35, null, p.team); } }
  if (G.proj.some(p => p.dead)) G.proj = G.proj.filter(p => !p.dead);
  let gone = false; for (const u of G.units) if (u.dead) { u.dead += dt; if (u.dead > 9) gone = true; } if (gone) G.units = G.units.filter(u => u.dead <= 9 || !u.dead);
  if (G.nodes.some(n => n.dead)) G.nodes = G.nodes.filter(n => !n.dead);
}
const uspd = u => val(UNITS[u.t].spd, ageOf(u));
function follow(u, dt, goal) {
  if (UNITS[u.t].air) { const tx = cl(cl(u.x, goal.x0, goal.x1), 1, N - 1), tz = cl(cl(u.z, goal.z0, goal.z1), 1, N - 1), dx = tx - u.x, dz = tz - u.z, d = hyp(dx, dz), sp = uspd(u) * dt; u.anim = 'walk'; u.ph += dt; if (d <= sp) { u.x = tx; u.z = tz; return true; } turn(u, dx, dz, dt); u.x += dx / d * sp; u.z += dz / d * sp; return false; }
  if (!u.path) {
    if (u.repath > G.t) { u.anim = 'idle'; return false; }
    u.path = findPath(u.x, u.z, goal); u.pi = 0;
    // Instängd mellan buskar och träd: kliv igenom i stället för att stå kvar
    if (!u.path.ok && u.path.length < 2 && u.o.k !== 'move' && u.o.k !== 'amove' && u.o.k !== 'explore') { const p = findPath(u.x, u.z, goal, 5200, true); if (p.ok) { u.path = p; u.ghost = G.t + 6; } } // Skogen spärrar vägen helt: tränga sig igenom
    else if (!u.path.ok && !u.o.gt && (u.o.k === 'move' || u.o.k === 'amove' || u.o.k === 'explore') && G.block[ti(goal.x0, goal.z0)] !== 1 && G.block[ti(goal.x0, goal.z0)] !== 4) { u.o.gt = 1; const p = findPath(u.x, u.z, goal, 9000, true); if (p.ok) { u.path = p; u.ghost = G.t + 60; } }
    u.repath = G.t + .5; if (!u.path.length) { u.path = null; u.repath = G.t + 1; return u.o.k === 'move' || u.o.k === 'amove' || u.o.k === 'explore'; }
  }
  if (u.path.ok === false && u.pi === 0 && UNITS[u.t].mil && (u.o.k === 'amove' || u.o.k === 'attack')) { const l = u.path.at(-1) || [u.x, u.z]; let w = null, wd = 3; for (const b of G.bld) if (b.team !== u.team && BUILD[b.t].wall) { const d = hyp(b.x - l[0], b.z - l[1]); if (d < wd) { wd = d; w = b; } } if (w && u.o.e !== w.id) { u.o = { k: 'attack', e: w.id, man: 1, then: u.o.k === 'amove' ? u.o : u.o.then || { k: 'amove', x: goal.x0, z: goal.z0 } }; u.path = null; u.repath = 0; return false; } }
  const p = u.path[u.pi]; if (!p) { u.path = null; return true; }
  const last = u.pi === u.path.length - 1, dx = p[0] - u.x, dz = p[1] - u.z, d = hyp(dx, dz), sp = uspd(u) * dt; turn(u, dx, dz, dt); u.anim = 'walk'; u.ph += dt * uspd(u);
  if (d <= sp + (last ? .02 : .12)) { u.pi++; if (last) { u.x = p[0]; u.z = p[1]; u.path = null; return true; } return false; }
  const nx = u.x + dx / d * sp, nz = u.z + dz / d * sp; if (free(nx, nz) || !free(u.x, u.z) || u.ghost > G.t && G.block[ti(nx, nz)] === 2) { u.x = nx; u.z = nz; } else if (free(nx, u.z) && Math.abs(dx) > .05) u.x = nx; else if (free(u.x, nz) && Math.abs(dz) > .05) u.z = nz; else { u.path = null; u.x += ((u.x | 0) + .5 - u.x) * .3; u.z += ((u.z | 0) + .5 - u.z) * .3; }
  if (last && (u.stuck += dt) > 2.5 && d < 1.6) { u.path = null; u.stuck = 0; return true; } if (!last) u.stuck = 0;
  return false;
}
const turn = (u, dx, dz, dt) => { let a = atan2(dx, dz) - u.rot; a = atan2(sin(a), cos(a)); u.rot += a * Math.min(1, dt * (UNITS[u.t].siege ? 2.5 : UNITS[u.t].cav && ageOf(u) > 3 ? 5 : 11)); };
const face = (u, e, dt) => turn(u, e.x - u.x, e.z - u.z, dt);
function goPoint(u, x, z, dt) { if (hyp(x - u.x, z - u.z) < .15) return true; const r = follow(u, dt, { x0: x, z0: z, x1: x, z1: z }); if (r && hyp(x - u.x, z - u.z) < 1.2 && free(x, z) && los(u.x, u.z, x, z)) { u.path = [[x, z]]; u.pi = 0; return hyp(x - u.x, z - u.z) < .15; } return r; }

// ---------- Familjen ----------
export const BIRTH = 180, GROW = 120; // sekunder mellan barnen, och tills barnet är vuxet
function hearth(u) { let b = null, bd = 1e9; for (const q of G.bld) if (q.team === u.team && q.done && (q.t === 'house' || q.t === 'tc')) { const d = hyp(q.x - u.x, q.z - u.z) + (q.t === 'tc' ? 4 : 0); if (d < bd) { bd = d; b = q; } } return b ? { x: b.x, z: b.z + b.s / 2 + 1.1 } : u; }
// Strosa runt en plats
function stroll(u, dt, p, R, wait) {
  if (u.wx === undefined || G.t > u.wt) { const a = G.R() * 6.28, d = R * Math.sqrt(G.R()), x = p.x + cos(a) * d, z = p.z + sin(a) * d; u.wt = G.t + wait * (.6 + G.R()); if (free(x, z)) { u.wx = x; u.wz = z; u.wa = 0; u.path = null; u.repath = 0; } }
  if (u.wx === undefined || u.wa) { u.anim = 'idle'; return true; } if (goPoint(u, u.wx, u.wz, dt)) { u.wa = 1; u.anim = 'idle'; } return false;
}
function family(u, dt) {
  const T = G.teams[u.team], ok = m => m && !m.dead && m.t === 'vill' && m.wife === u.id; let m = G.byId.get(u.man); if (!ok(m)) m = null; u.o = { k: 'idle' };
  if (!m) { u.man = 0; u.love = 0; if ((u.seek = (u.seek || 0) - dt) <= 0) { u.seek = 1.5; let bd = 1e9; for (const q of G.units) if (q.team === u.team && q.t === 'vill' && !q.dead && q.mom !== u.id) { const w = G.byId.get(q.wife); if (w && w.man === q.id) continue; const d = hyp(q.x - u.x, q.z - u.z); if (d < bd) { bd = d; m = q; } } if (m) { u.man = m.id; m.wife = u.id; if (!u.preg) u.cy = 0; } } }
  if (m || u.preg) u.cy = (u.cy || 0) + dt;
  if (u.preg && u.cy >= BIRTH && T.pop < T.cap) { let x = u.x, z = u.z; for (let i = 0; i < 8; i++) if (free(u.x + cos(i * .785) * .6, u.z + sin(i * .785) * .6)) { x = u.x + cos(i * .785) * .6; z = u.z + sin(i * .785) * .6; break; } const c = addUnit('barn', u.team, x, z); c.mom = u.id; c.gro = 0; u.preg = 0; u.cy = 0; recount(); ev('fodd', c); return; }
  if (!u.preg && m && u.cy > 5) {
    // Gå till sin man. Han jobbar på som vanligt
    const b = m.in && G.byId.get(m.in), near = b ? by(u, b, 1.2) : hyp(m.x - u.x, m.z - u.z) < .95;
    if (near) { u.path = null; u.wx = undefined; u.anim = 'idle'; if (!b) face(u, m, dt); const l = u.love || 0; u.love = l + dt; if ((l / .6 | 0) !== (u.love / .6 | 0)) ev('heart', u); if (u.love > 3) { u.preg = 1; u.love = 0; ev('gravid', u); } return; }
    if (hyp(m.x - u.x, m.z - u.z) < N * .6) { if (u.path && hyp((u.mx || 0) - m.x, (u.mz || 0) - m.z) > 1.4) { u.path = null; u.repath = 0; } if (!u.path) { u.mx = m.x; u.mz = m.z; } follow(u, dt, b ? rectOf(b) : { x0: m.x, z0: m.z, x1: m.x, z1: m.z }); return; }
  }
  if (u.wx === undefined || G.t > u.wt) u.hm = hearth(u); stroll(u, dt, u.hm || u, 2.2, 14);
}
function child(u, dt) {
  u.o = { k: 'idle' }; u.gro = (u.gro || 0) + dt; const mom = G.byId.get(u.mom);
  if (u.gro >= GROW) { const T = G.teams[u.team]; u.t = 'vill'; u.max = u.hp = val(UNITS.vill.hp, T.age); u.path = null; u.wx = undefined; u.gro = 0; recount(); ev('vuxen', u); const tc = G.bld.find(b => b.team === u.team && b.t === 'tc' && b.done && b.rally), n = tc && tc.rally.n && G.byId.get(tc.rally.n); if (n && !n.dead && (!n.b || !n.worker)) cmdGather([u], n); else { const a = T.res.food <= T.res.wood ? 'food' : 'wood'; cmdJob([u], a) || cmdJob([u], a === 'food' ? 'wood' : 'food'); } return; }
  const p = mom && !mom.dead && !mom.in ? mom : (u.hm ||= hearth(u)); if (hyp(p.x - u.x, p.z - u.z) > 7 && u.wa) u.wt = 0; if (stroll(u, dt, p, 2.8, 5)) u.anim = (G.t * .5 + u.id | 0) % 3 ? 'lek' : 'idle';
}
function stepUnit(u, dt) {
  PT = u.team;
  const d = UNITS[u.t], age = G.teams[u.team].age, o = u.o; u.cd -= dt; u.hit = Math.max(0, u.hit - dt * 4); u.scan -= dt;
  if (u.in) { u.anim = 'idle'; if (BUILD[G.byId.get(u.in)?.t]?.crew && o.n !== u.in) leave(u); u.hp = Math.min(u.max, u.hp + dt * .6); if (!G.byId.get(u.in)) { u.in = 0; u.o = { k: 'idle' }; } return; }
  if (o.k === 'hide') { const b = G.byId.get(o.b); if (!b) { u.o = { k: 'idle' }; return; } if (by(u, b, 1)) { u.in = b.id; b.gar = (b.gar || 0) + 1; u.x = b.x; u.z = b.z; u.path = null; u.anim = 'idle'; return; } follow(u, dt, rectOf(b)); return; }
  if (d.fam && (o.k === 'idle' || o.k !== 'move')) return d.kid ? child(u, dt) : family(u, dt);
  const RG = d.ranged || d.mil && age > 3;
  const look = R => { if (u.scan > 0) return null; u.scan = .45 + u.v * .2; return nearEnemy(u, R, d.siege ? 'b' : null); };
  if (o.k === 'idle') { u.anim = 'idle'; if (d.mil) { const e = look(d.siege ? 12 : Math.max(8.5, val(d.range, age) + 1.5)); if (e && !(e.b && !d.siege && distTo(u, e) > 6)) { u.o = { k: 'attack', e: e.id, back: 1 }; u.path = null; } } return; }
  if (o.k === 'explore') return explore(u, dt);
  if (o.k === 'move') { if (goPoint(u, o.x, o.z, dt)) { u.o = { k: 'idle' }; } return; }
  if (o.k === 'amove') { const e = look(d.siege ? 12 : Math.max(8, val(d.range, age) + 1)); if (e) { u.o = { k: 'attack', e: e.id, then: o }; u.path = null; return; } if (goPoint(u, o.x, o.z, dt)) u.o = { k: 'idle' }; return; }
  if (o.k === 'attack') {
    let e = G.byId.get(o.e); if (!e || e.dead) { const n = d.mil && nearEnemy(u, 8, d.siege ? 'b' : null); if (n) { o.e = n.id; u.path = null; return; } u.path = null; u.o = o.then || (o.back ? { k: 'move', x: u.hx, z: u.hz } : { k: 'idle' }); return; }
    // Byt från byggnad till farligare mål
    if (!o.man && e.b && !d.siege) { const n = look(6); if (n && n.u) { o.e = n.id; e = n; u.path = null; } }
    if (!canHit(u, e)) { u.path = null; u.o = o.then || { k: 'idle' }; return; }
    const r = rngOf(u), ds = distTo(u, e), dmin = val(d.min || 0, age);
    if (o.back && ds > 15) { u.o = { k: 'move', x: u.hx, z: u.hz }; u.path = null; return; }
    if (dmin && ds < dmin) { u.anim = 'idle'; if (!o.man) { const n = G.bld.find(b => b.team !== u.team && distTo(u, b) > dmin && distTo(u, b) < r); if (n) o.e = n.id; } return; }
    if (ds <= r + .12 || e.b && !RG && by(u, e, 0)) {
      u.path = null; face(u, e, dt); const cyc = val(d.rate, age), gun = age > 2; u.anim = d.siege ? 'siege' : RG ? 'bow' : u.t === 'spear' ? 'thrust' : 'hit'; u.ph = 1 - Math.max(0, u.cd) / cyc;
      if (u.cd <= 0) {
        u.cd = cyc; let dm = atkOf(u); if (d.bonus && e.u && (UNITS[e.t].cav || UNITS[e.t].air)) dm += val(d.bonus.cav, age);
        if (e.b) dm = d.siege ? dm : Math.max(1, dm * (age > 3 && d.vb ? d.vb : d.ranged ? .22 : d.cav ? .7 : u.t === 'vill' ? .5 : 1)); else if (d.siege) dm *= .4;
        if (RG) { const n = age > 4 && d.siege ? 2 : 1; for (let i = 0; i < n; i++) shoot(u, e, dm / n, age > 3 && d.wp ? d.wp[age - 4] : d.siege ? gun ? 'shot' : 'rock' : gun ? 'ball' : 'arrow', heightAt(u.x, u.z) + (d.air ? AIR : age > 3 && (d.siege || d.cav) ? [.7, .95, 1.15][age - 4] + i * .1 : d.siege ? gun ? .6 : 2.6 : .85)); } else { damage(e, dm, u, u.team); ev('melee', { u, e }); }
      }
      return;
    }
    if (u.path && (u.rt = (u.rt || 0) - dt) < 0) { u.rt = e.u ? .7 : 3; if (e.u) { u.path = null; u.repath = 0; } }
    if (e.u && ds < 1.6 && free(u.x + (e.x - u.x) * .3, u.z + (e.z - u.z) * .3)) { const q = hyp(e.x - u.x, e.z - u.z), sp = uspd(u) * dt; face(u, e, dt); u.anim = 'walk'; u.ph += dt * uspd(u); const nx = u.x + (e.x - u.x) / q * sp, nz = u.z + (e.z - u.z) / q * sp; if (free(nx, nz)) { u.x = nx; u.z = nz; } u.path = null; return; }
    if (follow(u, dt, rectOf(e)) && distTo(u, e) > r + .3 && e.b) { u.repath = G.t + 1; if (++u.stuck > 6) { u.stuck = 0; u.o = o.then || { k: 'idle' }; } }
    return;
  }
  if (o.k === 'gather') {
    let n = G.byId.get(o.n);
    if (!n || n.dead) { release(u); const nn = CROP[o.kind] ? nearFarm(u, { x: o.nx, z: o.nz }) : NODE[o.kind] ? nearNode({ x: o.nx, z: o.nz }, o.kind, 13, u) || (NODE[o.kind].r === 'food' && (nearNode({ x: o.nx, z: o.nz }, o.kind === 'deer' ? 'berry' : 'deer', 10, u) || nearFarm(u, u))) : null; if (nn) { const c = u.carry; o.counted = 0; startGather(u, nn); u.carry = c; } else if (u.carry > 0) { u.o = { k: 'drop' }; u.path = null; } else u.o = { k: 'idle' }; return; }
    if (BUILD[n.t]?.crew) { if (by(u, n, 1)) { u.path = null; u.in = n.id; u.x = n.x; u.z = n.z; n.crew = (n.crew || 0) + 1; } else follow(u, dt, rectOf(n)); return; }
    if (n.b && n.worker !== u.id) { if (n.worker && G.byId.get(n.worker)) { const f = CROP[n.t] && nearFarm(u, n); if (f) startGather(u, f); else u.o = { k: 'idle' }; return; } n.worker = u.id; }
    if (n.t === 'butcher') return butcher(u, n, dt);
    if (u.carry >= 10) { o.k = 'drop'; u.path = null; return; }
    const near = n.b ? distTo(u, n) < .01 && hyp(u.x - n.x, u.z - n.z) < 1.6 : by(u, n, 1.3);
    if (near) {
      u.path = null; const m = skill(u.team);
      if (n.b) {
        const orch = n.t === 'orchard', pen = n.t === 'pen', pick = n.ripe; u.fs = (u.fs || 0) + dt; const a = Math.floor(u.fs / 5) * 1.9 + u.v * 6, w = orch ? .3 : pen ? 1.25 : .95, fx = n.x + cos(a) * w, fz = orch ? n.z + sin(a) * .9 : n.z + sin(a) * w, q = hyp(fx - u.x, fz - u.z);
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
  if (o.pen) { const p = G.byId.get(o.pen), a = p && p.animals.find(a => a.claim === u.id); if (!a) { o.pen = 0; u.path = null; return; } if (hyp(u.x - a.x, u.z - a.z) < .75) { p.animals.splice(p.animals.indexOf(a), 1); u.lead = { k: a.k }; o.pen = 0; u.path = null; return; } goPoint(u, a.x, a.z, dt); return; }
  if (u.scan <= 0) { u.scan = .7; b.need = 1; let bp = null, bd = 40, ba = null; for (const p of G.bld) if (p.t === 'pen' && p.team === u.team && p.done) { const ad = p.animals.filter(a => a.g >= 1 && !a.claim), a = ad.find(a => p.all || ad.filter(q => q.k === a.k).length > 2), d = distTo(u, p); if (a && d < bd) { bd = d; bp = p; ba = a; } } if (bp) { ba.claim = u.id; o.pen = bp.id; b.need = 0; u.path = null; return; } }
  if (!by(u, b, 1.2)) follow(u, dt, rectOf(b)); else { u.path = null; u.anim = 'idle'; }
}
function penStep(b, dt) {
  const L = b.animals, k = b.tend > 0 ? 1 : .4; for (const a of L) { if (a.g < 1) a.g = Math.min(1, a.g + dt * k / ANIMAL[a.k].t); a.mv = 0; if (a.claim) { const u = G.byId.get(a.claim); if (!u || u.o.pen !== b.id) a.claim = 0; continue; } a.w -= dt; if (a.w < 0) { a.w = 3 + G.R() * 7; a.tx = b.x + (G.R() - .5) * (b.s - 1.3); a.tz = b.z + (G.R() - .5) * (b.s - 1.3); } if (a.tx !== undefined) { const dx = a.tx - a.x, dz = a.tz - a.z, d = hyp(dx, dz); if (d > .08) { a.mv = 1; a.ph = (a.ph || 0) + dt; const t = atan2(dx, dz) - a.rot; a.rot += atan2(sin(t), cos(t)) * Math.min(1, dt * 4); a.x += dx / d * dt * .45; a.z += dz / d * dt * .45; } } }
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
  if (!b) return; if (BUILD[b.t].crew && crewOf(b).length < BUILD[b.t].crew) { startGather(u, b); return; } if (BUILD[b.t].work) { const m = !b.worker || b.worker === u.id ? b : CROP[b.t] ? nearFarm(u, b) : null; if (m) startGather(u, m); return; }
  if (b.t === 'mill') { const n = nearNode(b, 'berry', 9, u) || nearNode(b, 'deer', 9, u); if (n) startGather(u, n); }
  if (b.t === 'lager') { let best = null, bd = 9; for (const k of ['gold', 'stone', 'tree']) { const n = nearNode(b, k, 8); if (n) { const d = hyp(n.x - b.x, n.z - b.z); if (d < bd) { bd = d; best = n; } } } if (best) startGather(u, best); }
}
function shoot(from, e, dmg, k, y) { const d = hyp(e.x - from.x, e.z - from.z), p = { k, x: from.x, z: from.z, y, tx: e.x, tz: e.z, ty: heightAt(e.x, e.z) + .5 + (isAir(e) ? AIR : 0), t: 0, dur: Math.max(k === 'laser' ? .13 : .15, d / ({ rock: 7.5, shot: 17, ball: 40, gren: 8, rocket: 13, plasma: 18, laser: 400 }[k] || 13)), dmg, e: e.id, by: from.id, team: from.team }; G.proj.push(p); ev('shoot', p); }
const armOf = u => val(UNITS[u.t].arm, G.teams[u.team].age) + (UNITS[u.t].mil ? techLvl(u.team, 'arm') : 0);
export const atkOf = u => { const d = UNITS[u.t]; return val(d.atk, G.teams[u.team].age) + (d.siege || u.t === 'vill' ? 0 : ageOf(u) > 3 ? techLvl(u.team, u.t === 'archer' || d.air ? 'bow' : 'atk') * (val(d.atk, ageOf(u)) > 25 ? 4 : 1) : d.ranged ? techLvl(u.team, 'bow') * (ageOf(u) > 2 ? 3 : 1) : techLvl(u.team, 'atk') * 2); };
export const rngOf = u => val(UNITS[u.t].range, G.teams[u.team].age) + (u.t === 'archer' ? techLvl(u.team, 'bow') * .4 : 0);
export const shielded = (e, team) => G.bld.some(b => b.t === 'shield' && b.team === team && b.done && hyp(b.x - e.x, b.z - e.z) < SHIELD_R);
export function damage(e, dm, by, team) {
  if (G.teams[e.team].age > 5 && shielded(e, e.team)) { dm *= .5; ev('shield', e); }
  if (e.dead || e.u && UNITS[e.t].kid) return; if (e.u) dm = Math.max(1, dm * .15, dm - armOf(e)); e.hp -= dm; e.hit = 1; ev('hurt', { e, by });
  if (e.hp <= 0) { G.teams[team].kills += e.u ? 1 : 0; if (e.b) { removeBuilding(e); ev('razed', e); } else die(e); return; }
  if (e.u && by && !by.dead) { if (UNITS[e.t].mil && canHit(e, by) && (e.o.k === 'idle' || e.o.k === 'attack' && !e.o.man && G.byId.get(e.o.e)?.b && by.u)) { if (!UNITS[e.t].siege) { e.o = { k: 'attack', e: by.id, back: 1, then: e.o.then }; e.path = null; } } }
}
function die(u) { release(u); u.dead = .001; u.hp = 0; u.anim = 'die'; G.byId.delete(u.id); G.teams[u.team].lost++; recount(); ev('die', u); }
function stepBuilding(b, dt) {
  const d = BUILD[b.t]; b.hit = Math.max(0, b.hit - dt * 3); if (!b.done) return; const T = G.teams[b.team], A = T.age; if (d.wall) return;
  if (b.t === 'plant' && b.crew) { const k = b.crew * skill(b.team) * dt * YIELD.plant.power; T.res.power += k; T.got += k; b.on = 1; } else if (b.t === 'plant') b.on = 0;
  if (b.t === 'station') { b.train = (b.train || 0) + dt; if (b.train >= 20) { b.train = 0; const a = 40 + (T.age - 4) * 25; T.res.gold += a; T.got += a; ev('income', { b, a }); } }
  if (b.t === 'rocket') { if (b.count === undefined) { b.count = LAUNCH; ev('launch', b); } b.count -= dt; if (b.count <= 0 && !G.over) { G.over = { win: b.team, rocket: b.id }; ev('over', G.over); } }
  if (b.t === 'mine' && b.crew) { const k = b.crew * skill(b.team) * dt; for (const q in MINE) { T.res[q] += MINE[q] * k; T.got += MINE[q] * k; } b.dig = (b.dig || 0) + dt * b.crew; b.puff = (b.puff || 0) + dt; if (b.puff > 4) { b.puff = 0; ev('mine', { b }); } if (b.dig > 480) { b.dig = 0; const g = G.R() < .65 ? 'gold' : 'stone', a = 25 + (G.R() * 4 | 0) * 5; T.res[g] += a; T.got += a; ev('find', { b, r: g, a }); } }
  if (b.t === 'market') for (const k in T.price) T.price[k] += (BASE_PRICE[k] - T.price[k]) * dt * .006;
  if (d.work) { b.tend = Math.max(0, (b.tend || 0) - dt); if (b.worker) { const w = G.byId.get(b.worker); if (!w || w.dead || w.o.n !== b.id) b.worker = 0; } if (b.t === 'orchard') { if (b.mat < 1) b.mat = Math.min(1, b.mat + dt * (b.tend > 0 ? 1.4 : .7) / CROP.orchard.m); else grow(b, dt * .45 / CROP.orchard.g); } if (b.t === 'pen') penStep(b, dt); return; }
  const gar = Math.floor((b.gar || 0) / 2); if (d.shoot && !(b.t === 'tc' && T.age === 0 && !gar)) { b.cd -= dt; if (b.cd <= 0) { b.cd = .5; const e = nearEnemy(b, val(d.rng, A)); if (e) { b.cd = d.ball ? 3.4 : 2; for (let i = 0; i < (d.shots || 1) + gar; i++) shoot({ x: b.x + (i % 2 ? 1 : -1) * (d.shots ? 1.3 : i * .1), z: b.z + (i > 1 ? 1 : -1) * (d.shots ? 1.3 : i * .1), id: b.id, team: b.team }, e, val(d.shoot, A) + (d.ball ? 0 : techLvl(b.team, 'bow')), d.ball ? ['shot', 'shot', 'shot', 'shot', 'shot', 'rocket', 'plasma'][A] : A > 5 ? 'laser' : A > 2 ? 'ball' : 'arrow', heightAt(b.x, b.z) + d.h * .85); } } }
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
      for (const v of c) { if (v.id <= u.id) continue; let dx = v.x - u.x, dz = v.z - u.z, d = hyp(dx, dz); const m = ur(u) + ur(v); if (d >= m || !UNITS[u.t].air !== !UNITS[v.t].air) continue; const w = u.t === 'vill' && v.t === 'vill' && u.anim === 'walk' && v.anim === 'walk' ? .25 : 1; if (d < .01) { dx = cos(u.id); dz = sin(u.id); d = 1; } const q = (m - Math.min(d, m)) * Math.min(1, dt * 7) * w / d, a = still(u) ? .1 : .5, b = still(v) ? .1 : .5; push(u, -dx * q * a, -dz * q * a); push(v, dx * q * b, dz * q * b); }
    }
  }
}
const push = (u, x, z) => { PT = u.team; if (UNITS[u.t].air) { u.x = cl(u.x + x, 1, N - 1); u.z = cl(u.z + z, 1, N - 1); return; } if (free(u.x + x, u.z)) u.x += x; if (free(u.x, u.z + z)) u.z += z; };
