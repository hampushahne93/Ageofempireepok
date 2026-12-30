// Delade material, texturer och skuggning
import * as THREE from 'three';
import { N, makeNoise, rng } from './sim.js';
export const U = { fow: { value: null }, fowOn: { value: 1 }, time: { value: 0 } };
// Blad och strån ska inte bli svarta på baksidan
export const soft = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
export const TEAM = [new THREE.Color('#1f56c4'), new THREE.Color('#b8201c')];
export const TEAM_CSS = ['#4d86ff', '#ff4a3d'];

// Dimman läggs på i alla material
export function fowPatch(s) {
  s.uniforms.uFow = U.fow; s.uniforms.uFowOn = U.fowOn; s.uniforms.uT = U.time;
  s.vertexShader = 'varying vec2 vFw; uniform float uT;\n' + s.vertexShader.replace('#include <fog_vertex>', `vec4 fwp=vec4(transformed,1.);
#ifdef USE_INSTANCING
fwp=instanceMatrix*fwp;
#endif
vFw=(modelMatrix*fwp).xz;
#include <fog_vertex>`);
  s.fragmentShader = 'varying vec2 vFw; uniform sampler2D uFow; uniform float uFowOn; uniform float uT;\n' + s.fragmentShader.replace('#include <fog_fragment>', `
{ float ed=smoothstep(0.,2.5,min(min(vFw.x,vFw.y),min(${N}.-vFw.x,${N}.-vFw.y)));
float fw=mix(1.,texture2D(uFow,vFw/${N}.).r*ed,uFowOn); vec3 fc=gl_FragColor.rgb; fc=mix(vec3(dot(fc,vec3(.3,.55,.15)))*vec3(.8,.9,1.),fc,smoothstep(.45,1.,fw));
gl_FragColor.rgb=mix(vec3(.035,.04,.05),fc,fw); }`);
}
export function mk(m, extra) { m.onBeforeCompile = s => { fowPatch(s); extra && extra(s); }; m.customProgramCacheKey = () => m.type + (extra ? extra.key || extra.toString().length : 'b'); return m; }

// Smuts, regnränder, slitage och bakad skugga i vrårna (aOc)
const wear = (g = 1) => { const f = s => {
  s.uniforms.uWz = { value: T.noise }; s.uniforms.uWg = { value: g };
  s.vertexShader = 'attribute float aOc;varying float vOc;varying vec3 vWl;varying vec3 vWn;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvOc=aOc;vWl=position;vWn=normal;');
  s.fragmentShader = 'varying float vOc;varying vec3 vWl;varying vec3 vWn;uniform sampler2D uWz;uniform float uWg;float wD;vec3 wN;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
{ float h=vWl.x+vWl.z*.83; wN=texture2D(uWz,vec2(h,vWl.y*.8+vWl.z*.4)*.55).rgb; float up=clamp(abs(vWn.y),0.,1.);
float st=texture2D(uWz,vec2(h*1.3,vWl.y*.09)).g; float low=exp(-max(vWl.y,0.)*4.5)*(1.-up);
wD=clamp(low*(.25+wN.r*.75)+smoothstep(.5,.72,st)*.34*(1.-up)+smoothstep(.52,.75,wN.r)*.3*up,0.,1.)*uWg;
diffuseColor.rgb*=.86+.28*wN.b; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.35+vec3(.045,.034,.022),wD);
diffuseColor.rgb*=mix(vec3(1.),vec3(.2,.17,.17),clamp(vOc,0.,1.)); }`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+(wN.g-.5)*.5+wD*.4,.06,1.);').replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectSpecular*=1.-vOc*.8;');
}; f.key = 'wear'; return f; };

// ---------- Texturer ----------
const cv = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function tex(c, srgb = true, rep = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
function normalFrom(c, k) {
  const w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, o = cv(w, h), x = o.getContext('2d'), im = x.createImageData(w, h), g = (i, j) => d[(((j + h) % h) * w + (i + w) % w) * 4];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = (g(i - 1, j) - g(i + 1, j)) * k / 255, dy = (g(i, j + 1) - g(i, j - 1)) * k / 255, l = 1 / Math.hypot(dx, dy, 1), q = (j * w + i) * 4; im.data[q] = (dx * l * .5 + .5) * 255; im.data[q + 1] = (dy * l * .5 + .5) * 255; im.data[q + 2] = (l * .5 + .5) * 255; im.data[q + 3] = 255; }
  x.putImageData(im, 0, 0); return tex(o, false);
}
// draw(färg, höjd, slump) ritar båda bilderna; allt ritas så att det går ihop i kanterna
function pair(sz, k, draw, seed = 1) { const a = cv(sz), b = cv(sz), x = a.getContext('2d'), y = b.getContext('2d'); draw(x, y, rng(seed), sz); return { map: tex(a), normalMap: normalFrom(b, k) }; }
const rgb = (r, g, b, a = 1) => `rgba(${r | 0},${g | 0},${b | 0},${a})`;
function grain(x, sz, r, n, a) { for (let i = 0; i < n; i++) { const v = r() < .5 ? 0 : 255; x.fillStyle = rgb(v, v, v, r() * a); const q = 1 + r() * 3; x.fillRect(r() * sz, r() * sz, q, q); } }
function blotch(x, sz, r, n, c, a, R) { for (let i = 0; i < n; i++) { const X = r() * sz, Y = r() * sz, q = R * (.4 + r()); for (const ox of [-sz, 0, sz]) for (const oy of [-sz, 0, sz]) { if (X + ox + q < 0 || X + ox - q > sz || Y + oy + q < 0 || Y + oy - q > sz) continue; const g = x.createRadialGradient(X + ox, Y + oy, 0, X + ox, Y + oy, q); g.addColorStop(0, rgb(...c, a)); g.addColorStop(1, rgb(...c, 0)); x.fillStyle = g; x.fillRect(X + ox - q, Y + oy - q, q * 2, q * 2); } } }

function masonry(base, vary, rows, mortar) {
  return (x, y, r, S) => {
    x.fillStyle = rgb(...mortar); x.fillRect(0, 0, S, S); y.fillStyle = '#222'; y.fillRect(0, 0, S, S); const h = S / rows;
    for (let j = 0; j < rows; j++) { let X = r() * 40; const st = X; while (X < S + st - 4) { let w = h * (1 + r() * 1.3); if (X + w > S + st - h * .6) w = S + st - X; const v = (r() - .5) * vary, t = r() * 8, m = 3; for (const o of [0, -S]) { const rr = 7; x.fillStyle = rgb(base[0] + v + t, base[1] + v + t * .5, base[2] + v); x.beginPath(); x.roundRect(X + o + m / 2, j * h + m / 2, w - m, h - m, rr); x.fill(); const g = y.createLinearGradient(0, j * h, 0, j * h + h), q = 150 + r() * 70; g.addColorStop(0, rgb(q, q, q)); g.addColorStop(.5, rgb(q + 25, q + 25, q + 25)); g.addColorStop(1, rgb(q - 20, q - 20, q - 20)); y.fillStyle = g; y.beginPath(); y.roundRect(X + o + m, j * h + m, w - m * 2, h - m * 2, rr); y.fill(); } X += w; } }
    blotch(x, S, r, 26, [40, 38, 30], .22, S * .12); blotch(x, S, r, 10, [90, 100, 50], .16, S * .08); grain(x, S, r, 9000, .13); grain(y, S, r, 9000, .3);
  };
}
function strands(cols, dir, len, n, wd, tilt) {
  return (x, y, r, S) => {
    x.fillStyle = rgb(...cols[0]); x.fillRect(0, 0, S, S); y.fillStyle = '#444'; y.fillRect(0, 0, S, S);
    for (let i = 0; i < n; i++) { const X = r() * S, Y = r() * S, c = cols[r() * cols.length | 0], v = (r() - .5) * 34, l = len * (.5 + r()), a = (r() - .5) * tilt, q = 60 + r() * 190; const ex = dir ? a * l : l, ey = dir ? l : a * l; for (const ox of [0, -S]) for (const oy of [0, -S]) { x.strokeStyle = rgb(c[0] + v, c[1] + v, c[2] + v, .85); x.lineWidth = wd * (.6 + r() * .8); x.beginPath(); x.moveTo(X + ox, Y + oy); x.lineTo(X + ox + ex, Y + oy + ey); x.stroke(); y.strokeStyle = rgb(q, q, q); y.lineWidth = x.lineWidth; y.beginPath(); y.moveTo(X + ox, Y + oy); y.lineTo(X + ox + ex, Y + oy + ey); y.stroke(); } }
  };
}
const planks = (x, y, r, S) => { const n = 6, w = S / n; for (let i = 0; i < n; i++) { const v = (r() - .5) * 34; x.fillStyle = rgb(118 + v, 84 + v, 54 + v * .8); x.fillRect(i * w, 0, w, S); y.fillStyle = '#aaa'; y.fillRect(i * w, 0, w, S); for (let k = 0; k < 60; k++) { const X = i * w + r() * w, d = r() < .6; x.strokeStyle = d ? rgb(50, 32, 18, .1 + r() * .22) : rgb(190, 150, 100, .13); x.lineWidth = .6 + r() * 1.6; const wob = (r() - .5) * 7; x.beginPath(); x.moveTo(X, 0); x.bezierCurveTo(X + wob, S * .3, X - wob, S * .7, X, S); x.stroke(); if (d) { y.strokeStyle = 'rgba(40,40,40,.25)'; y.beginPath(); y.moveTo(X, 0); y.bezierCurveTo(X + wob, S * .3, X - wob, S * .7, X, S); y.stroke(); } } x.fillStyle = 'rgba(25,15,8,.75)'; x.fillRect(i * w, 0, 3, S); y.fillStyle = '#111'; y.fillRect(i * w - 1, 0, 5, S); const J = r() * S; x.fillRect(i * w, J, w, 2); y.fillRect(i * w, J, w, 3); } blotch(x, S, r, 14, [40, 28, 18], .2, S * .14); };
const plaster = (x, y, r, S) => { x.fillStyle = '#d9cbb0'; x.fillRect(0, 0, S, S); y.fillStyle = '#888'; y.fillRect(0, 0, S, S); blotch(x, S, r, 40, [255, 246, 226], .25, S * .16); blotch(x, S, r, 34, [140, 112, 78], .17, S * .13); blotch(y, S, r, 60, [200, 200, 200], .3, S * .07); blotch(y, S, r, 60, [40, 40, 40], .22, S * .06); grain(x, S, r, 12000, .07); grain(y, S, r, 14000, .22); x.strokeStyle = 'rgba(90,70,50,.3)'; for (let i = 0; i < 9; i++) { let X = r() * S, Y = r() * S; x.beginPath(); x.moveTo(X, Y); for (let k = 0; k < 6; k++) x.lineTo(X += (r() - .5) * 40, Y += r() * 26); x.stroke(); } };
function tiles(base, vary, nx, ny, round) {
  return (x, y, r, S) => {
    x.fillStyle = rgb(base[0] * .4, base[1] * .4, base[2] * .4); x.fillRect(0, 0, S, S); y.fillStyle = '#111'; y.fillRect(0, 0, S, S); const w = S / nx, h = S / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i <= nx; i++) { const ox = !round && j % 2 ? -w / 2 : 0, id = i % nx, q = rng(id * 71 + j * 977 + 5), v = (q() - .5) * vary, X = i * w + ox, Y = j * h; const g = x.createLinearGradient(X, 0, X + w, 0), c = k => rgb(base[0] * k + v, base[1] * k + v * .8, base[2] * k + v * .7); if (round) { g.addColorStop(0, c(.5)); g.addColorStop(.35, c(1.08)); g.addColorStop(.65, c(1)); g.addColorStop(1, c(.45)); } else { g.addColorStop(0, c(1)); g.addColorStop(1, c(.92)); } x.fillStyle = g; x.beginPath(); x.roundRect(X + 1, Y, w - 2, h - 2, [0, 0, w * .2, w * .2]); x.fill(); x.fillStyle = 'rgba(0,0,0,.33)'; x.fillRect(X, Y, w, h * .13); const gy = round ? y.createLinearGradient(X, 0, X + w, 0) : y.createLinearGradient(0, Y, 0, Y + h); if (round) { gy.addColorStop(0, '#222'); gy.addColorStop(.5, '#eee'); gy.addColorStop(1, '#222'); } else { gy.addColorStop(0, '#444'); gy.addColorStop(.9, '#ddd'); gy.addColorStop(1, '#555'); } y.fillStyle = gy; y.beginPath(); y.roundRect(X + 1, Y, w - 2, h - 2, [0, 0, w * .2, w * .2]); y.fill(); }
    blotch(x, S, r, 22, [50, 50, 40], .2, S * .1); blotch(x, S, r, 8, [110, 120, 70], .2, S * .06); grain(x, S, r, 8000, .09);
  };
}
const hide = (x, y, r, S) => { x.fillStyle = '#8d6a45'; x.fillRect(0, 0, S, S); y.fillStyle = '#888'; y.fillRect(0, 0, S, S); blotch(x, S, r, 26, [60, 38, 20], .35, S * .15); blotch(x, S, r, 26, [190, 150, 105], .3, S * .13); strands([[120, 88, 58]], 1, 14, 2500, 1, .5)(x, cv(4).getContext('2d'), r, S); x.globalAlpha = 1; blotch(x, S, r, 26, [50, 32, 16], .4, S * .12); blotch(x, S, r, 20, [205, 170, 125], .3, S * .1); grain(y, S, r, 9000, .3); };
const cloth = (x, y, r, S) => { x.fillStyle = '#fff'; x.fillRect(0, 0, S, S); y.fillStyle = '#777'; y.fillRect(0, 0, S, S); for (let i = 0; i < S; i += 4) { x.fillStyle = `rgba(0,0,0,${.05 + r() * .07})`; x.fillRect(i, 0, 1.6, S); x.fillRect(0, i, S, 1.6); y.fillStyle = 'rgba(255,255,255,.3)'; y.fillRect(i, 0, 2, S); y.fillRect(0, i, S, 2); } blotch(x, S, r, 22, [60, 50, 40], .14, S * .13); };
const soil = (x, y, r, S) => { x.fillStyle = '#7d6343'; x.fillRect(0, 0, S, S); y.fillStyle = '#777'; y.fillRect(0, 0, S, S); blotch(x, S, r, 50, [70, 50, 32], .3, S * .1); blotch(x, S, r, 40, [165, 138, 98], .25, S * .1); for (let i = 0; i < 700; i++) { const X = r() * S, Y = r() * S, q = 1 + r() * r() * 6, v = 90 + r() * 80; x.fillStyle = rgb(v, v * .88, v * .72, .75); x.beginPath(); x.ellipse(X, Y, q, q * .7, r() * 3, 0, 7); x.fill(); y.fillStyle = rgb(230, 230, 230, .8); y.beginPath(); y.ellipse(X, Y, q, q * .7, 0, 0, 7); y.fill(); } grain(x, S, r, 14000, .12); grain(y, S, r, 12000, .3); };

export let M = {}, T = {};
export function initMaterials() {
  T.noise = (() => { const S = 256, c = cv(S), x = c.getContext('2d'), im = x.createImageData(S, S), n = makeNoise(77), w = (i, j, f, o) => { const u = i / S * f, v = j / S * f, a = i / S, b = j / S; return (n(u + o, v, 3) * (1 - a) + n(u - f + o, v, 3) * a) * (1 - b) + (n(u + o, v - f + 200, 3) * (1 - a) + n(u - f + o, v - f + 200, 3) * a) * b; }; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = (j * S + i) * 4; im.data[q] = w(i, j, 6, 20) * 255; im.data[q + 1] = w(i, j, 16, 60) * 255; im.data[q + 2] = w(i, j, 40, 110) * 255; im.data[q + 3] = 255; } x.putImageData(im, 0, 0); return tex(c, false); })();
  T.grass = pair(512, 2.2, strands([[74, 92, 38], [88, 106, 44], [104, 118, 54], [62, 82, 34], [122, 124, 66]], 1, 20, 9000, 1.7, .9), 3);
  T.soil = pair(512, 2, soil, 4);
  const std = (p, { wg = .55, ...o } = {}) => mk(new THREE.MeshStandardMaterial({ map: p.map, normalMap: p.normalMap, roughness: .9, metalness: 0, envMapIntensity: .55, ...o }), wear(wg));
  M.stone = std(pair(512, 3, masonry([148, 142, 130], 40, 8, [92, 86, 76]), 5));
  M.marble = std(pair(512, 1.6, masonry([214, 204, 184], 18, 6, [168, 156, 134]), 6), { roughness: .75 });
  M.wood = std(pair(512, 2.4, planks, 7));
  M.oak = std({ map: M.wood.map, normalMap: M.wood.normalMap }); M.rock = std(pair(512, 3.4, (x, y, q, S) => { x.fillStyle = '#85827a'; x.fillRect(0, 0, S, S); y.fillStyle = '#777'; y.fillRect(0, 0, S, S); blotch(x, S, q, 60, [60, 58, 52], .35, S * .09); blotch(x, S, q, 50, [170, 166, 154], .3, S * .08); blotch(x, S, q, 16, [92, 104, 52], .3, S * .08); blotch(y, S, q, 90, [220, 220, 220], .4, S * .06); blotch(y, S, q, 90, [20, 20, 20], .4, S * .05); for (let i = 0; i < 46; i++) { let X = q() * S, Y = q() * S; x.strokeStyle = 'rgba(40,38,34,.45)'; y.strokeStyle = 'rgba(0,0,0,.8)'; x.lineWidth = y.lineWidth = 1 + q() * 2.4; x.beginPath(); y.beginPath(); x.moveTo(X, Y); y.moveTo(X, Y); for (let k = 0; k < 6; k++) { X += (q() - .4) * 34; Y += (q() - .4) * 34; x.lineTo(X, Y); y.lineTo(X, Y); } x.stroke(); y.stroke(); } grain(x, S, q, 9000, .14); grain(y, S, q, 9000, .3); }, 31));
  M.goldv = mk(new THREE.MeshStandardMaterial({ color: '#f0b83c', roughness: .3, metalness: .9 }));
  M.log = std(pair(256, 2.6, strands([[92, 68, 46], [110, 84, 58], [74, 54, 36]], 1, 90, 1500, 2.4, .06), 8));
  M.timber = std(pair(256, 2, strands([[92, 66, 46], [106, 76, 52], [76, 55, 38]], 1, 100, 1400, 2.2, .05), 9));
  M.falu = std(pair(512, 2.4, (x, y, q, S) => { planks(x, y, q, S); x.globalCompositeOperation = 'color'; x.fillStyle = '#8c2418'; x.fillRect(0, 0, S, S); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#e8a090'; x.fillRect(0, 0, S, S); x.globalCompositeOperation = 'source-over'; }, 21), { roughness: .95 });
  M.white = std(pair(256, 1.4, strands([[226, 220, 206], [212, 205, 190], [236, 231, 219]], 1, 90, 1300, 2.2, .05), 22), { roughness: .8 });
  M.yellow = std(pair(512, 1.4, plaster, 23), { color: '#e6b04e' });
  M.copper = std(pair(256, 1.6, tiles([104, 156, 136], 26, 6, 6, false), 24), { roughness: .55, metalness: .25 });
  M.plaster = std(pair(512, 1.4, plaster, 10));
  M.thatch = std(pair(512, 3.4, strands([[172, 142, 86], [150, 120, 70], [192, 164, 104], [126, 100, 58]], 1, 60, 5200, 2.4, .16), 11), { roughness: 1 });
  M.tile = std(pair(512, 4, tiles([186, 92, 58], 46, 10, 7, true), 12), { roughness: .8 });
  M.slate = std(pair(512, 3, tiles([98, 104, 116], 36, 9, 11, false), 13), { roughness: .7 });
  M.hide = std(pair(256, 2, hide, 14)); const cl = pair(256, 1.4, cloth, 15);
  M.cloth0 = std(cl, { color: TEAM[0], side: THREE.DoubleSide }); M.cloth1 = std(cl, { color: TEAM[1], side: THREE.DoubleSide });
  M.linen = std(cl, { color: '#c9b48c', side: THREE.DoubleSide });
  M.straw = std(pair(256, 3, strands([[206, 172, 92], [186, 150, 76], [222, 190, 116]], 0, 40, 2600, 2, .7), 16), { roughness: 1 });
  M.earth = std(T.soil); M.iron = mk(new THREE.MeshStandardMaterial({ color: '#6d7078', roughness: .45, metalness: .85 }), wear(.6)); M.bronze = mk(new THREE.MeshStandardMaterial({ color: '#b98545', roughness: .38, metalness: .9 }));
  M.meat = mk(new THREE.MeshStandardMaterial({ color: '#a83a34', roughness: .42 })); M.bone = mk(new THREE.MeshStandardMaterial({ color: '#efe4cc', roughness: .6 }));
  M.ember = mk(new THREE.MeshStandardMaterial({ color: '#ff7a1c', emissive: '#ff4a08', emissiveIntensity: 2.2, roughness: 1 })); M.leafy = mk(new THREE.MeshStandardMaterial({ color: '#5f8a34', roughness: .8 }));
  M.brick = std(pair(512, 3, masonry([150, 74, 54], 34, 12, [150, 138, 122]), 41)); M.trim = std(pair(256, 1.2, masonry([206, 192, 164], 12, 4, [170, 156, 130]), 42));
  M.concrete = std(pair(512, 1.6, (x, y, q, S) => { x.fillStyle = '#a3a5a3'; x.fillRect(0, 0, S, S); y.fillStyle = '#888'; y.fillRect(0, 0, S, S); blotch(x, S, q, 40, [130, 132, 128], .3, S * .16); blotch(x, S, q, 26, [190, 192, 188], .3, S * .14); for (let i = 0; i < 4; i++) { const p = i * S / 4; x.fillStyle = 'rgba(60,62,62,.5)'; x.fillRect(p, 0, 2, S); x.fillRect(0, p, S, 2); y.fillStyle = '#222'; y.fillRect(p, 0, 4, S); y.fillRect(0, p, S, 4); for (let j = 0; j < 4; j++) for (const [a, b] of [[24, 24], [104, 24], [24, 104], [104, 104]]) { x.fillStyle = 'rgba(50,50,50,.55)'; x.beginPath(); x.arc(p + a, j * S / 4 + b, 3, 0, 7); x.fill(); } } for (let i = 0; i < 26; i++) { const X = q() * S, w = 2 + q() * 9, g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, 'rgba(60,58,52,.22)'); g.addColorStop(1, 'rgba(60,58,52,0)'); x.fillStyle = g; x.fillRect(X, 0, w, S); } grain(x, S, q, 14000, .1); grain(y, S, q, 14000, .2); }, 43), { roughness: .92, wg: .85 });
  M.panel = std(pair(512, 2, (x, y, q, S) => { x.fillStyle = '#e6eaee'; x.fillRect(0, 0, S, S); y.fillStyle = '#aaa'; y.fillRect(0, 0, S, S); const L = [[0, 0, 256, 170], [256, 0, 256, 100], [256, 100, 128, 156], [384, 100, 128, 156], [0, 170, 128, 172], [128, 170, 128, 172], [256, 256, 256, 86], [0, 342, 300, 170], [300, 342, 212, 170]]; for (const [a, b, w, h] of L) { const v = q() * 16; x.fillStyle = rgb(222 + v, 227 + v, 233 + v); x.fillRect(a, b, w, h); x.strokeStyle = 'rgba(70,84,100,.75)'; x.lineWidth = 3; x.strokeRect(a, b, w, h); y.strokeStyle = '#000'; y.lineWidth = 5; y.strokeRect(a, b, w, h); for (const [u, t] of [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12]]) { x.fillStyle = 'rgba(70,84,100,.7)'; x.beginPath(); x.arc(a + u, b + t, 2.6, 0, 7); x.fill(); } } grain(x, S, q, 4000, .04); }, 44), { roughness: .4, metalness: .12, envMapIntensity: .8, wg: .45 });
  M.deck = std(pair(512, 2.2, (x, y, q, S) => { x.fillStyle = '#7f868c'; x.fillRect(0, 0, S, S); y.fillStyle = '#999'; y.fillRect(0, 0, S, S); const n = 4, w = S / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = (q() - .5) * 22; x.fillStyle = rgb(126 + v, 133 + v, 139 + v); x.beginPath(); x.roundRect(i * w + 3, j * w + 3, w - 6, w - 6, 10); x.fill(); y.fillStyle = '#ccc'; y.beginPath(); y.roundRect(i * w + 4, j * w + 4, w - 8, w - 8, 10); y.fill(); x.strokeStyle = 'rgba(40,46,52,.7)'; x.lineWidth = 3; x.strokeRect(i * w, j * w, w, w); if (q() < .3) for (let k = 0; k < 7; k++) { x.fillStyle = 'rgba(40,46,52,.55)'; x.fillRect(i * w + 24, j * w + 26 + k * 11, w - 48, 4); y.fillStyle = '#222'; y.fillRect(i * w + 24, j * w + 26 + k * 11, w - 48, 4); } } blotch(x, S, q, 26, [60, 60, 58], .25, S * .1); grain(x, S, q, 9000, .1); grain(y, S, q, 9000, .15); }, 47), { roughness: .7, metalness: .2, wg: .8 });
  M.glass = std(pair(256, .6, (x, y, q, S) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const v = q() * 26, lit = q() < .2; x.fillStyle = lit ? '#e8cf8e' : rgb(26 + v, 48 + v, 66 + v); x.fillRect(i * 64, j * 64, 64, 64); x.fillStyle = 'rgba(190,200,208,.9)'; x.fillRect(i * 64, j * 64, 4, 64); x.fillRect(i * 64, j * 64, 64, 4); } y.fillStyle = '#888'; y.fillRect(0, 0, S, S); }, 45), { roughness: .1, metalness: .6, envMapIntensity: 1.6, wg: .15 });
  const plain = ({ wg, ...o }) => mk(new THREE.MeshStandardMaterial(o), wg ? wear(wg) : undefined); M.steel = plain({ wg: .7, color: '#a3abb2', roughness: .42, metalness: .75 }); M.gun = plain({ wg: .5, color: '#3d4247', roughness: .45, metalness: .7 }); M.asphalt = std(pair(256, 1.5, (x, y, q, S) => { x.fillStyle = '#3c3e40'; x.fillRect(0, 0, S, S); y.fillStyle = '#777'; y.fillRect(0, 0, S, S); grain(x, S, q, 16000, .2); grain(y, S, q, 16000, .4); blotch(x, S, q, 14, [30, 30, 32], .4, S * .16); }, 46), { roughness: .95 }); M.olive = plain({ wg: .8, color: '#5a6242', roughness: .8, metalness: .15 }); M.hazard = std({ map: tex((() => { const c = cv(128), x = c.getContext('2d'); x.fillStyle = '#e8b21c'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#1b1b1c'; for (let i = -2; i < 4; i++) { x.beginPath(); x.moveTo(i * 64, 128); x.lineTo(i * 64 + 32, 128); x.lineTo(i * 64 + 160, 0); x.lineTo(i * 64 + 128, 0); x.fill(); } return c; })()), normalMap: null });
  M.glow = plain({ color: '#0a8fc4', emissive: '#00a8ff', emissiveIntensity: 1.0, roughness: .4 }); M.glowo = plain({ color: '#e0701c', emissive: '#ff5a08', emissiveIntensity: 1.0, roughness: .4 }); M.lamp = plain({ color: '#fff3cc', emissive: '#ffd98a', emissiveIntensity: 1.5, roughness: .5 }); M.paintw = plain({ wg: .6, color: '#eceff1', roughness: .5 }); M.paint0 = plain({ wg: .5, color: TEAM[0], roughness: .4, metalness: .2 }); M.paint1 = plain({ wg: .5, color: TEAM[1], roughness: .4, metalness: .2 });
  M.shieldw = plain({ color: '#48d8ff', emissive: '#1fb4ff', emissiveIntensity: 1.1, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide });
  M.dome = mk(new THREE.MeshStandardMaterial({ color: '#9fe8ff', transparent: true, opacity: .28, roughness: .08, metalness: .3, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide }));
  M.dark = mk(new THREE.MeshStandardMaterial({ color: '#120d0a', roughness: 1 }));
  M.leaf = leafMat('oak'); M.birch = leafMat('birch'); M.pine = leafMat('pine'); M.bush = M.leaf; M.wheat = leafMat('wheat'); M.carrot = leafMat('carrot'); M.potato = leafMat('potato');
  M.bark = std(pair(256, 4, strands([[88, 72, 56], [106, 90, 72], [66, 52, 40]], 1, 70, 1300, 4, .25), 17)); M.birchBark = std(pair(256, 1.5, (x, y, r, S) => { x.fillStyle = '#d8d4c8'; x.fillRect(0, 0, S, S); y.fillStyle = '#aaa'; y.fillRect(0, 0, S, S); blotch(x, S, r, 20, [160, 150, 135], .3, 40); for (let i = 0; i < 70; i++) { x.fillStyle = rgb(40, 36, 32, .5 + r() * .5); const X = r() * S, Y = r() * S, w = 6 + r() * 40, h = 1 + r() * 5; x.fillRect(X, Y, w, h); y.fillStyle = '#333'; y.fillRect(X, Y, w, h); } }, 18));
}
function leafMat(kind) {
  const S = 256, c = cv(S * 2), x = c.getContext('2d'), r = rng(kind.length * 31 + 7); x.scale(2, 2);
  const leaf = (X, Y, a, l, w, col) => { x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .5, -w, l, 0); x.quadraticCurveTo(l * .5, w, 0, 0); x.fill(); x.strokeStyle = 'rgba(210,220,130,.22)'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, 0); x.lineTo(l, 0); x.stroke(); x.restore(); };
  if (kind === 'pine') { x.strokeStyle = '#4a3522'; x.lineWidth = 5; x.beginPath(); x.moveTo(S / 2, S); x.lineTo(S / 2, 8); x.stroke(); for (let y = S - 4; y > 6; y -= 2.2) { const w = 14 + (y / S) ** .8 * 104 * (.75 + r() * .3); for (const s of [-1, 1]) { const v = r() * 34; x.strokeStyle = rgb(34 + v, 60 + v * 1.1, 34 + v * .6); x.lineWidth = 2.2; x.beginPath(); x.moveTo(S / 2, y); x.lineTo(S / 2 + s * w, y - 18 - r() * 26); x.stroke(); } } }
  else if (kind === 'wheat') { for (let i = 0; i < 46; i++) { const X = 10 + r() * (S - 20), h = S * (.55 + r() * .4), b = (r() - .5) * 36, v = r() * 40; x.strokeStyle = rgb(112 + v, 108 + v, 58 + v * .6); x.lineWidth = 2.6; x.beginPath(); x.moveTo(X, S); x.quadraticCurveTo(X, S - h * .6, X + b, S - h); x.stroke(); for (let k = 0; k < 9; k++) { leaf(X + b * (1 - k * .03), S - h + k * 5, -1.57 + (k % 2 ? .5 : -.5), 13, 3.5, rgb(140 + v, 130 + v, 80)); } } }
  else if (kind === 'carrot') { for (let i = 0; i < 26; i++) { const a = -1.57 + (r() - .5) * 1.5, L = S * (.5 + r() * .42), X = S / 2, Y = S - 4, v = r() * 40; x.strokeStyle = rgb(70 + v, 116 + v, 38 + v * .4); x.lineWidth = 2.4; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * L, Y + Math.sin(a) * L); x.stroke(); for (let k = .3; k < 1; k += .05) for (const q of [-1, 1]) leaf(X + Math.cos(a) * L * k, Y + Math.sin(a) * L * k, a + q * .8, 26 * (1.2 - k), 4, rgb(74 + v, 122 + v, 42 + v * .4)); } }
  else { const pal = kind === 'potato' ? [[60, 90, 40], [74, 108, 48], [50, 78, 36], [84, 116, 52]] : kind === 'birch' ? [[88, 104, 40], [104, 116, 48], [74, 92, 36], [128, 124, 52]] : [[58, 82, 32], [74, 98, 40], [46, 68, 28], [92, 112, 48]]; x.strokeStyle = '#4b3826'; x.lineWidth = 3; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(S / 2, S / 2); x.lineTo(S / 2 + Math.cos(i * .9) * 95, S / 2 + Math.sin(i * .9) * 95); x.stroke(); } const n = kind === 'birch' ? 330 : 300; for (let i = 0; i < n; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 104, p = pal[r() * 4 | 0], v = (r() - .5) * 24, L = kind === 'birch' ? 15 : 21; leaf(S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, a + (r() - .5) * 2, L * (.7 + r() * .6), L * .38, rgb(p[0] + v, p[1] + v, p[2] + v)); } if (kind === 'potato') for (let i = 0; i < 3; i++) { const X = 50 + r() * 156, Y = 50 + r() * 156; for (let k = 0; k < 5; k++) { x.fillStyle = '#efe6f4'; x.beginPath(); x.ellipse(X + Math.cos(k * 1.257) * 6, Y + Math.sin(k * 1.257) * 6, 5.5, 4, k * 1.257, 0, 7); x.fill(); } x.fillStyle = '#e8b83a'; x.beginPath(); x.arc(X, Y, 3.4, 0, 7); x.fill(); } }
  // Fyll genomskinliga punkter med grönt så att kanterna inte blir svarta
  const im = x.getImageData(0, 0, S * 2, S * 2), d = im.data, f = kind === 'carrot' ? [70, 108, 40] : kind === 'potato' ? [58, 86, 38] : kind === 'wheat' ? [118, 112, 62] : kind === 'pine' ? [44, 68, 40] : kind === 'birch' ? [88, 102, 40] : [62, 84, 34]; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = f[0]; d[i + 1] = f[1]; d[i + 2] = f[2]; d[i + 3] = 1; } x.putImageData(im, 0, 0);
  const t = tex(c, true, false); const sway = s => { soft(s); s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
#ifdef USE_INSTANCING
float swp=instanceMatrix[3].x*.6+instanceMatrix[3].z*.5; float swa=.018*max(0.,position.y); transformed.x+=sin(uT*1.3+swp+position.y)*swa; transformed.z+=cos(uT*1.1+swp+position.x*2.)*swa;
#endif`); }; sway.key = 'sway';
  return mk(new THREE.MeshStandardMaterial({ map: t, alphaTest: .42, side: THREE.DoubleSide, roughness: .85, envMapIntensity: .4 }), sway);
}

// ---------- Leder: ett enda skinn böjs i grafikkortet ----------
const RIG = `attribute vec3 aMat; attribute vec3 aLimb; attribute vec4 aPiv; attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; attribute vec3 iTeam;
vec3 rx(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x,p.y*c+p.z*s,-p.y*s+p.z*c);}
vec3 ry(vec3 p,float a){float s=sin(a),c=cos(a);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}
void rig(inout vec3 p,inout vec3 n){float L=aLimb.x;vec2 g=L<.5?vec2(0.):L<1.5?iA.xy:L<2.5?iA.zw:L<3.5?iB.xy:L<4.5?iB.zw:vec2(iC.w,0.);
if(L>.5){float a=g.y*aLimb.z;vec3 q=vec3(0.,aPiv.zw);p=rx(p-q,a)+q;n=rx(n,a);a=g.x*aLimb.y;q=vec3(0.,aPiv.xy);p=rx(p-q,a)+q;n=rx(n,a);}
float up=L<.5?aLimb.y:(L>2.5?1.:0.);if(aLimb.z<0.)up=0.;if(up>0.){vec3 q=vec3(0.,.98,0.);float a=-iC.x*up;p=ry(rx(p-q,a),iC.y*up)+q;n=ry(rx(n,a),iC.y*up);}p.y+=iC.z;}`;
// Små ojämnheter i ytan, så att kläder, hud och sten inte ser ut som plast
const bump = (s, vary, k, f) => {
  s.uniforms.uNz = { value: T.noise }; s.vertexShader = 'varying vec3 vLp;\n' + s.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\nvLp=position;');
  s.fragmentShader = 'varying vec3 vLp;uniform sampler2D uNz;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
diffuseColor.rgb*=.86+.28*texture2D(uNz,vLp.xy*${f}+vLp.z*.9).b;`).replace('#include <normal_fragment_maps>', `
{ float hh=(texture2D(uNz,vec2(vLp.x+vLp.z*.8,vLp.y*.42)*${f}).g*.7+texture2D(uNz,vec2(vLp.z-vLp.x*.6,vLp.y)*${f}*2.3).b*.3)*${k}*(1.-vMt.y*.8)*smoothstep(.25,.75,vMt.z);
vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gd=sign(dt)*(dFdx(hh)*r1+dFdy(hh)*r2);normal=normalize(abs(dt)*normal-gd); }`);
};
const rigExtra = s => {
  s.vertexShader = RIG + '\nvarying vec3 vMt;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvColor.rgb=mix(vColor.rgb,vColor.rgb*iTeam,aMat.x);vMt=aMat;')
    .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normal; vec3 rp=position; rig(rp,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=rp;');
  s.fragmentShader = 'varying vec3 vMt;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', 'float roughnessFactor=min(vMt.z,1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMt.y;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=step(1.5,vMt.z)*vColor.rgb*1.25;');
  bump(s, 0, '.016', '1.6');
}; rigExtra.key = 'rig';
export function rigMaterial() { return mk(new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: .8 }), rigExtra); }
export function rigDepth() { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = s => { s.vertexShader = RIG + "\n" + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed=position; vec3 dn=vec3(0.,1.,0.); rig(transformed,dn);'); }; m.customProgramCacheKey = () => 'rigd'; return m; }
const vcExtra = s => { s.vertexShader = 'attribute vec3 aMat;varying vec3 vMt;\n' + s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvMt=aMat;'); s.fragmentShader = 'varying vec3 vMt;\n' + s.fragmentShader.replace('#include <roughnessmap_fragment>', `float roughnessFactor=vMt.z; float gV=0.; if(vMt.x>.5){ vec3 q=vLp; float a=texture2D(uNz,q.xy*.9+q.z*.6).r,c=texture2D(uNz,q.xz*2.+q.y).b; float v=sin(q.x*11.+q.y*7.+a*5.)+sin(q.z*13.-q.y*9.+a*7.)+sin((q.x+q.z)*21.)*.35+(c-.5)*2.2; gV=smoothstep(.95,1.12,v); diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.4*smoothstep(.6,.98,v)),vec3(.95,.56,.1)*(.7+.6*c),gV); roughnessFactor=mix(roughnessFactor,.34,gV); }`).replace('#include <metalnessmap_fragment>', 'float metalnessFactor=max(vMt.y,gV*.85);'); bump(s, 0, '.06', '1.1'); }; vcExtra.key = 'vc';
export function vcMaterial() { return mk(new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: .7 }), vcExtra); }
