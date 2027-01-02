// Snabbkommandon på tangentbordet. W, A, S och D flyttar kartan och används därför aldrig här
export const ECO = { house: 'q', lager: 'e', mill: 'r', farm: 't', carrot: 'f', potato: 'g', orchard: 'z', pen: 'x', butcher: 'c', mine: 'v', market: 'b', plant: 'n', station: 'm', tc: 'y' };
export const MIL = { rax: 'q', range: 'e', stable: 'r', smith: 't', wall: 'f', tower: 'g', siege: 'z', castle: 'x', bastion: 'c', airfield: 'v', shield: 'b', rocket: 'n' };
const K = {
  job: { food: 'z', wood: 'x', gold: 'c', stone: 'v' }, minejob: 'b', plantjob: 'n',
  train: { vill: 'q', kvinna: 'e', sword: 'q', spear: 'e', archer: 'q', cav: 'q', treb: 'q', heli: 'q', drone: 'e' }, age: 'r', gate: 'q',
  only: { vill: 'z', sword: 'x', spear: 'c', archer: 'v', cav: 'b', treb: 'n', heli: 'm', drone: 'l', kvinna: 'o' },
  tech: { atk: 'q', arm: 'e', bow: 'r', tool: 't' }, sell: { food: 'q', wood: 'e', stone: 'r' }, get: { food: 'z', wood: 'x', stone: 'c' }, buy: ['q', 'e', 'r', 'f'],
  amove: 'f', explore: 'g', stop: 'r', drop: 't', near: 'y', rally: 't', man: 'g', out: 'v', bell: 'b', all: 't', del: 'delete', none: 'escape', sub: 'escape',
};
// Tangenten för ett kort. Hus har två: först Q eller E, sedan husets egen
export function keyOf(c, v, kb) { if (c === 'build') return kb ? [(ECO[v] || MIL[v])] : ECO[v] ? ['q', ECO[v]] : MIL[v] ? ['e', MIL[v]] : []; const k = K[c], q = typeof k === 'object' ? k[v] : k; return q ? [q] : []; }
export const NAME = { delete: 'Del', escape: 'Esc' };
export const HELP = [
  ['Hitta snabbt', [['H', 'Byhallen. En gång till går till nästa'], ['.', 'Nästa lediga bybo'], ['Shift .', 'Alla lediga bybor'], [',', 'Nästa lediga krigare'], ['J', 'Nästa barack, skjutbana eller stall'], ['K', 'Smedjan och marknaden'], ['Mellanslag', 'Flytta kartan till det du valt'], ['Home', 'Senaste händelsen, till exempel ett anfall']]],
  ['Grupper', [['Ctrl 1–9', 'Spara det du valt som en grupp. Alt går också bra'], ['1–9', 'Välj gruppen. Två gånger flyttar kartan dit'], ['Shift 1–9', 'Lägg till gruppen till det du valt'], ['Ctrl A', 'Alla krigare']]],
  ['Byhall och baracker', [['Q', 'Skapa en bybo, eller husets första krigare'], ['E', 'Skapa en kvinna, eller husets andra krigare'], ['Shift Q', 'Fem på en gång'], ['R', 'Gå till nästa epok'], ['T', 'Samlingsplats'], ['B', 'Larma byborna']]],
  ['Bybor', [['Q', 'Bygg hus för byn, välj sedan med bokstaven på kortet'], ['E', 'Bygg för krig: baracker, murar och torn'], ['Z', 'Mat'], ['X', 'Ved'], ['C', 'Guld'], ['V', 'Sten'], ['Shift klick', 'Bygg flera likadana hus'], ['T', 'Lämna det de bär']]],
  ['Krigare', [['F', 'Anfall mot en plats'], ['G', 'Utforska'], ['R', 'Stanna'], ['Y', 'Välj alla likadana i närheten'], ['Delete', 'Ta bort det du valt']]],
  ['Karta och match', [['W A S D', 'Flytta kartan, pilarna går också'], ['Shift ← →', 'Vrid kartan. Q och E vrider när inget är valt'], ['+ −', 'Fortare eller långsammare'], ['P', 'Paus och meny'], ['Esc', 'Ångra eller stäng'], ['F1', 'Den här listan']]],
];
