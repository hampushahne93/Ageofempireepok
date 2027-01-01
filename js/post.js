// Ambient occlusion i hela bilden och speglingar i vatten och is
import * as THREE from 'three'; import { U } from './core.js';
export const Q = { ao: true, mir: true }; // det här orkar enheten
const dot = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); dot.needsUpdate = true;
export const ref = { uRef: { value: dot }, uRefM: { value: new THREE.Matrix4() }, uRefOn: { value: 0 } };
let R, rt, ao, bl, mir, W = 0, H = 0, aoM, blM, outM, qs, qm, lite = false; const qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), mc = new THREE.PerspectiveCamera(), bias = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1), BG = new THREE.Color(.03, .035, .046);
const VS = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', mat = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 vU;\n' + fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
// Samma färgrymd som skärmen, så att materialen inte behöver byggas om
const asScreen = t => { t.texture.colorSpace = THREE.SRGBColorSpace; t.texture.internalFormat = 'RGBA8'; t.isXRRenderTarget = true; return t; };
export function initPost(r, mobile) {
  R = r; lite = mobile; const n = mobile ? 9 : 14;
  aoM = mat(`uniform sampler2D tD;uniform vec2 px;uniform mat4 iP;uniform float uF,uA;
uniform vec2 rs;vec3 vp(vec2 u){u=(floor(u*rs)+.5)/rs;float d=texture2D(tD,u).r;vec4 q=iP*vec4(u*2.-1.,d*2.-1.,1.);return q.xyz/q.w;}
void main(){ if(texture2D(tD,vU).r>.99999){gl_FragColor=vec4(1.);return;} vec3 p=vp(vU),r=vp(vU+vec2(px.x,0.)),l=vp(vU-vec2(px.x,0.)),t=vp(vU+vec2(0.,px.y)),b=vp(vU-vec2(0.,px.y));
vec3 dx=abs(r.z-p.z)<abs(l.z-p.z)?r-p:p-l,dy=abs(t.z-p.z)<abs(b.z-p.z)?t-p:p-b,n=normalize(cross(dx,dy)); const float RA=.95,R2=RA*RA; float sc=min(.16,RA*uF*.5/-p.z),a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.;
for(int i=0;i<${n};i++){ float k=(float(i)+.6)/${n}.; vec3 v=vp(vU+vec2(cos(a),sin(a)*uA)*k*sc)-p; a+=2.39996; float vv=dot(v,v),f=max(R2-vv,0.); s+=f*f*f*max((dot(v,n)-.012-.0012*-p.z)/(.02+vv),0.); }
gl_FragColor=vec4(vec3(max(0.,1.-1.15*5.*s/(R2*R2*R2*${n}.)*.52)),1.); }`, { tD: { value: null }, px: { value: new THREE.Vector2() }, rs: { value: new THREE.Vector2() }, iP: { value: new THREE.Matrix4() }, uF: { value: 1 }, uA: { value: 1 } });
  blM = mat(`uniform sampler2D tA,tD;uniform vec2 dr;uniform vec2 nf; float lz(vec2 u){float d=texture2D(tD,u).r;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
void main(){ float z=lz(vU),s=texture2D(tA,vU).r,w=1.; for(int i=1;i<4;i++)for(int k=-1;k<2;k+=2){ vec2 u=vU+dr*float(i*k); float q=exp(-float(i*i)*.16)*max(0.,1.-abs(lz(u)-z)*3.); s+=texture2D(tA,u).r*q; w+=q; } gl_FragColor=vec4(vec3(s/w),1.); }`, { tA: { value: null }, tD: { value: null }, dr: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() } });
  outM = mat('uniform sampler2D tC,tA;void main(){ vec4 c=texture2D(tC,vU); float a=texture2D(tA,vU).r; a=mix(1.,a,.9); gl_FragColor=vec4(c.rgb*mix(vec3(a),vec3(1.),c.rgb*.25),1.); }', { tC: { value: null }, tA: { value: null } });
  qs = new THREE.Scene(); qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), aoM); qm.frustumCulled = false; qs.add(qm);
}
function size() {
  const v = R.getDrawingBufferSize(new THREE.Vector2()); if (v.x === W && v.y === H && rt) return; W = v.x; H = v.y; for (const t of [rt, ao, bl, mir]) { t?.depthTexture?.dispose(); t?.dispose(); }
  rt = asScreen(new THREE.WebGLRenderTarget(W, H, { samples: 4 })); rt.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); const w = W >> 1, h = H >> 1, o = { depthBuffer: false }; ao = new THREE.WebGLRenderTarget(w, h, o); bl = new THREE.WebGLRenderTarget(w, h, o); const k = lite ? .34 : .5; mir = asScreen(new THREE.WebGLRenderTarget(Math.max(2, W * k | 0), Math.max(2, H * k | 0)));
}
const pass = (m, t) => { qm.material = m; R.setRenderTarget(t); R.render(qs, qc); };
const pl = new THREE.Plane(), v4 = new THREE.Vector4(), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q4 = new THREE.Vector4(), L = .035;
function mirror(scene, cam, hide) {
  // Kameran speglas i vattenytan
  v1.setFromMatrixPosition(cam.matrixWorld); v2.set(0, 0, -1).transformDirection(cam.matrixWorld).add(v1); mc.position.set(v1.x, 2 * L - v1.y, v1.z); mc.up.set(0, 1, 0).transformDirection(cam.matrixWorld); mc.up.y *= -1; mc.lookAt(v2.x, 2 * L - v2.y, v2.z); mc.near = cam.near; mc.far = cam.far; mc.updateMatrixWorld(); mc.projectionMatrix.copy(cam.projectionMatrix);
  ref.uRefM.value.copy(bias).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
  // Allt under ytan skärs bort
  pl.normal.set(0, 1, 0); pl.constant = -L; pl.applyMatrix4(mc.matrixWorldInverse); v4.set(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant); const P = mc.projectionMatrix, e = P.elements; q4.set((Math.sign(v4.x) + e[8]) / e[0], (Math.sign(v4.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); v4.multiplyScalar(2 / v4.dot(q4)); e[2] = v4.x; e[6] = v4.y; e[10] = v4.z + 1; e[14] = v4.w; mc.projectionMatrixInverse.copy(P).invert();
  const was = hide.map(m => m && m.visible), bg = scene.background, au = R.shadowMap.autoUpdate; hide.forEach(m => { if (m) m.visible = false; }); scene.background = null; R.shadowMap.autoUpdate = false; ref.uRef.value = dot; ref.uRefOn.value = 0;
  R.setRenderTarget(mir); R.setClearColor(0, 0); R.clear(); R.render(scene, mc); R.setRenderTarget(null); hide.forEach((m, i) => { if (m) m.visible = was[i]; }); scene.background = bg; R.shadowMap.autoUpdate = au; ref.uRef.value = mir.texture; ref.uRefOn.value = 1;
}
let n = 0; export function draw(scene, cam, wet, hide) {
  if (!Q.ao && !Q.mir) { ref.uRefOn.value = 0; R.render(scene, cam); return; } size(); cam.updateMatrixWorld();
  if (Q.mir && wet) { if (n++ < 2 || !lite || n % 2) mirror(scene, cam, hide); } else { ref.uRefOn.value = 0; n = 0; }
  if (!Q.ao) { R.render(scene, cam); return; }
  const bg = scene.background; scene.background = BG; R.setRenderTarget(rt); R.render(scene, cam); scene.background = bg; const D = rt.depthTexture, w = W >> 1, h = H >> 1;
  aoM.uniforms.tD.value = blM.uniforms.tD.value = D; aoM.uniforms.px.value.set(1 / w, 1 / h); aoM.uniforms.rs.value.set(W, H); aoM.uniforms.iP.value.copy(cam.projectionMatrixInverse); aoM.uniforms.uF.value = cam.projectionMatrix.elements[0]; aoM.uniforms.uA.value = W / H; blM.uniforms.nf.value.set(cam.near, cam.far);
  pass(aoM, ao); blM.uniforms.tA.value = ao.texture; blM.uniforms.dr.value.set(1 / w, 0); pass(blM, bl); blM.uniforms.tA.value = bl.texture; blM.uniforms.dr.value.set(0, 1 / h); pass(blM, ao); outM.uniforms.tC.value = rt.texture; outM.uniforms.tA.value = ao.texture; pass(outM, null);
}
// Snö, löv, blommor eller damm i luften runt kameran
export function weather(mobile) {
  const n = mobile ? 420 : 900, p = new Float32Array(n * 3), c = new Float32Array(n * 4); for (let i = 0; i < n * 3; i++) p[i] = Math.random(); for (let i = 0; i < n * 4; i++) c[i] = Math.random(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('sd', new THREE.BufferAttribute(c, 4));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uT: U.time, uC: { value: new THREE.Vector3() }, uB: { value: 30 }, uK: { value: 0 }, uH: { value: 800 }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, uFow: U.fow, uN: U.n }, vertexShader: `attribute vec4 sd;uniform float uT,uB,uK,uH,uN;uniform vec3 uC,c1,c2,c3;uniform sampler2D uFow;varying vec4 vS;varying vec3 vC;varying float vA;
void main(){ float fall=uK<.5?.75+sd.x*.5:uK<1.5?.42+sd.x*.35:.03,ht=uK>1.5?3.:9.; vec3 w=uK<.5?vec3(.35,0.,.2):uK<1.5?vec3(.5,0.,.25):vec3(1.5,0.,.7); vec3 q=position*vec3(uB,ht,uB); q.y=mod(q.y-uT*fall,ht); q.xz+=uT*w.xz+vec2(sin(uT*(.6+sd.y)+sd.z*6.),cos(uT*(.5+sd.z)+sd.y*6.))*(uK<.5?.35:uK<1.5?.8:.5); q.xz=mod(q.xz-uC.xz+uB*.5,uB)-uB*.5+uC.xz; q.y+=uC.y;
vec4 mv=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*mv; float s=uK<.5?.045+sd.w*.05:uK<1.5?.13+sd.w*.08:.5+sd.w*.9; gl_PointSize=max(1.5,s*uH/-mv.z); vS=sd; vC=sd.y<.4?c1:sd.y<.72?c2:c3; float e=max(abs(q.x-uC.x),abs(q.z-uC.z))/(uB*.5); vA=(1.-smoothstep(.8,1.,e))*texture2D(uFow,q.xz/uN).r*smoothstep(0.,.5,q.y-uC.y)*(1.-smoothstep(ht-1.,ht,q.y-uC.y)); }`, fragmentShader: `uniform float uK,uT;varying vec4 vS;varying vec3 vC;varying float vA;
void main(){ vec2 p=gl_PointCoord*2.-1.; float a; if(uK<.5){ a=smoothstep(1.,.25,length(p))*.85; } else if(uK<1.5){ float r=vS.z*6.28+uT*(vS.x-.5)*3.; p=mat2(cos(r),-sin(r),sin(r),cos(r))*p; p.y/=.35+.45*abs(sin(uT*1.7*(.5+vS.x)+vS.w*6.)); float w=.62*(1.-p.x*p.x); a=step(abs(p.y),w)*step(abs(p.x),1.); } else a=smoothstep(1.,0.,length(p))*.05; a*=vA; if(a<.01)discard; gl_FragColor=vec4(vC*(uK>.5&&uK<1.5?.82+.3*vS.w:1.),a); }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 5; return o;
}
