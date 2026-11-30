// Kit toon 3D (three.js en Chromium, sin Blender). Personajes hechos con piezas, material toon y contorno negro.
import * as THREE from 'three';
export { THREE };
export const letra = { f: 'monospace' };   // la pone el motor (letra del HUD)

// Calidad HD (texturas, luz de borde, detalles y vida). La activa el motor si config.py tiene CALIDAD = 'hd'.
export const HD = false;   // la calidad HD no se nota con el pixelado: se deja apagada (más rápido)
const grad = (() => { const c = document.createElement('canvas'); const tonos = HD ? ['#7c7c7c', '#b6b6b6', '#e4e4e4', '#ffffff'] : ['#8a8a8a', '#c8c8c8', '#ffffff']; c.width = tonos.length; c.height = 1; const x = c.getContext('2d'); tonos.forEach((k, i) => { x.fillStyle = k; x.fillRect(i, 0, 1, 1); }); const t = new THREE.CanvasTexture(c); t.minFilter = t.magFilter = THREE.NearestFilter; return t; })();
let semilla = 7; const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
function lienzo(w, h, fn, rep = 1) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
// textura neutra (blanca con manchitas y pelitos suaves): se multiplica por el color de cada pieza
const RUIDO = HD ? lienzo(256, 256, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 2200; i++) { const r = 1 + rnd() * 7, v = 222 + Math.floor(rnd() * 33); x.fillStyle = `rgba(${v},${v},${v},0.22)`; x.beginPath(); x.arc(rnd() * w, rnd() * h, r, 0, 7); x.fill(); }
  x.lineWidth = 1; for (let i = 0; i < 1400; i++) { const X = rnd() * w, Y = rnd() * h; x.strokeStyle = 'rgba(60,40,30,0.035)'; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (rnd() - 0.5) * 5, Y + 3 + rnd() * 5); x.stroke(); } }) : null;
const MADERA = HD ? lienzo(256, 256, (x, w, h) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const y = rnd() * h; x.strokeStyle = `rgba(70,40,20,${0.08 + rnd() * 0.12})`; x.lineWidth = 1 + rnd() * 2.5; x.beginPath(); x.moveTo(0, y); for (let X = 0; X <= w; X += 16) x.lineTo(X, y + Math.sin(X * 0.05 + i) * 3); x.stroke(); }
  for (let i = 0; i < 6; i++) { x.strokeStyle = 'rgba(60,30,15,0.25)'; x.lineWidth = 2; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 6, 3 + rnd() * 3, 0, 0, 7); x.stroke(); } }) : null;
const PAJA = HD ? lienzo(256, 256, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const X = rnd() * w, Y = rnd() * h, a = (rnd() - 0.5) * 0.6; x.strokeStyle = `rgba(${150 + rnd() * 60},${110 + rnd() * 50},40,0.28)`; x.lineWidth = 1 + rnd(); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * 18, Y + Math.sin(a) * 18); x.stroke(); } }) : null;
const COL_MADERA = new Set([0xb07a45, 0xc98e52, 0x8a5a33, 0x7a4e2c, 0xa8703a, 0xb98149, 0x8a5a33, 0x6e4a24, 0xb88c52]);
const COL_PAJA = new Set([0xe6c36a, 0xd8b45a]);
const COL_LISO = new Set([0xf5f5f0, 0xf4f1e8, 0x9c6b45, 0x8a5a3a, 0x7a4a2e, 0xb07a52, 0xa06a42, 0xffffff, 0x111111, 0x1e1410, 0xf0cfa6, 0xe9e5da, 0xd9d4cc]);   // piel, ojos, bigote: sin textura
function bordeLuz(m) {   // luz de borde cálida: los personajes «se despegan» del fondo
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', 'float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0);\n gl_FragColor.rgb += vec3(1.0, 0.92, 0.78) * rimF * 0.26;\n#include <dithering_fragment>'); };
}
const MATS = {};
export const mat = (c) => { if (MATS[c]) return MATS[c];
  const o = { color: c, gradientMap: grad }; if (HD && !COL_LISO.has(c)) o.map = COL_MADERA.has(c) ? MADERA : COL_PAJA.has(c) ? PAJA : RUIDO;
  const m = new THREE.MeshToonMaterial(o); if (HD) bordeLuz(m); return (MATS[c] = m); };
const TINTA = new THREE.MeshBasicMaterial({ color: 0x1e1410, side: THREE.BackSide });
export const G = {
  esf: (r = 1, w = 22, h = 16) => new THREE.SphereGeometry(r, w, h),
  cil: (r1, r2, h, n = 18) => new THREE.CylinderGeometry(r1, r2, h, n),
  caja: (x, y, z) => new THREE.BoxGeometry(x, y, z),
  cono: (r, h, n = 16) => new THREE.ConeGeometry(r, h, n),
};
// pieza con contorno: p(padre, geo, color, [x,y,z], [rx,ry,rz], [sx,sy,sz], borde)
export function p(padre, geo, color, pos = [0, 0, 0], rot = [0, 0, 0], esc = [1, 1, 1], borde = 0.035) {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.set(...rot); padre.add(g);
  const m = new THREE.Mesh(geo, mat(color)); m.scale.set(...esc); m.castShadow = true; m.receiveShadow = true; g.add(m);
  if (borde) { const o = new THREE.Mesh(geo, TINTA); o.scale.set(...esc.map(s => s * (1 + borde * 0.6 / Math.max(0.12, Math.abs(s))))); g.add(o); }
  g.userData.mesh = m; return g;
}
export const grupo = (padre, pos = [0, 0, 0], rot = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); g.rotation.set(...rot); padre.add(g); return g; };

// ---------- escena base: sol, cielo (CSS), suelo, cerca, casa, árboles ----------
export function mundo(r) {
  const sc = new THREE.Scene();
  sc.add(new THREE.HemisphereLight(0xffffff, 0x88aa66, 1.5));
  const sol = new THREE.DirectionalLight(0xfff2dd, 2.3); sol.position.set(5, 9, 7); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, far: 40 }); sol.shadow.bias = -0.0008; sc.add(sol);
  const suelo = new THREE.Mesh(new THREE.CircleGeometry(40, 48), mat(0x7ccf55)); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; sc.add(suelo);
  const camino = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40), mat(0xd9b77a)); camino.rotation.x = -Math.PI / 2; camino.position.y = 0.01; camino.receiveShadow = true; sc.add(camino);
  // colinas al fondo
  [[-14, -18, 9], [2, -22, 12], [16, -17, 8], [-26, -10, 8], [26, -8, 9]].forEach(([x, z, rr]) => p(sc, G.esf(rr, 20, 12), 0x5db84a, [x, -rr * 0.55, z], [0, 0, 0], [1, 0.6, 1], 0));
  // cerca
  for (let x = -7; x <= 7; x += 1) { p(sc, G.caja(0.12, 1.0, 0.12), 0xb07a45, [x, 0.5, -3.6]); }
  p(sc, G.caja(14.2, 0.12, 0.08), 0xc98e52, [0, 0.75, -3.55]); p(sc, G.caja(14.2, 0.12, 0.08), 0xc98e52, [0, 0.4, -3.55]);
  // casa con techo rojo
  const casa = grupo(sc, [-5.2, 0, -6.5], [0, 0.35, 0]);
  p(casa, G.caja(3, 2.2, 2.4), 0xf7e6c4, [0, 1.1, 0]); p(casa, G.cil(0, 2.0, 1.4, 4), 0xe2463c, [0, 2.9, 0], [0, Math.PI / 4, 0], [1.25, 1, 1]);
  p(casa, G.caja(0.7, 1.3, 0.05), 0x2e86de, [0.5, 0.65, 1.21]); p(casa, G.caja(0.6, 0.55, 0.05), 0xbfe6ff, [-0.8, 1.35, 1.21]);
  // árboles
  [[4.8, -6], [7.5, -5], [-8.5, -4.5], [9.5, -8]].forEach(([x, z]) => { const a = grupo(sc, [x, 0, z]); p(a, G.cil(0.18, 0.24, 1.6), 0x8a5a33, [0, 0.8, 0]); p(a, G.esf(1.1, 16, 12), 0x3fa34d, [0, 2.2, 0]); p(a, G.esf(0.8, 16, 12), 0x4bb553, [0.6, 2.7, 0.2]); });
  if (HD) mundoHD(sc, suelo, camino);
  return sc;
}
// ---------- detalles HD de la granja: pasto, tierra, flores, molino, nubes, mariposas, pájaros ----------
function mundoHD(sc, suelo, camino) {
  const PASTO = lienzo(512, 512, (x, w, h) => { x.fillStyle = '#7ccf55'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${90 + rnd() * 40},${170 + rnd() * 50},${60 + rnd() * 30},0.35)`; x.beginPath(); x.arc(rnd() * w, rnd() * h, 8 + rnd() * 26, 0, 7); x.fill(); }
    for (let i = 0; i < 5200; i++) { const X = rnd() * w, Y = rnd() * h, g = 120 + rnd() * 90; x.strokeStyle = `rgba(${50 + rnd() * 40},${g},${40 + rnd() * 30},0.55)`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (rnd() - 0.5) * 4, Y - 4 - rnd() * 6); x.stroke(); } }, 22);
  const TIERRA = lienzo(512, 512, (x, w, h) => { x.fillStyle = '#d9b77a'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(${150 + rnd() * 50},${110 + rnd() * 40},${60 + rnd() * 30},0.16)`; x.beginPath(); x.ellipse(rnd() * w, rnd() * h, 6 + rnd() * 30, 4 + rnd() * 16, rnd() * 3, 0, 7); x.fill(); }
    for (let i = 0; i < 700; i++) { const v = 120 + rnd() * 80; x.fillStyle = `rgb(${v + 30},${v + 10},${v - 20})`; x.beginPath(); x.arc(rnd() * w, rnd() * h, 1 + rnd() * 2.5, 0, 7); x.fill(); } }, 4);
  suelo.material = new THREE.MeshToonMaterial({ color: 0xffffff, map: PASTO, gradientMap: grad });
  camino.material = new THREE.MeshToonMaterial({ color: 0xffffff, map: TIERRA, gradientMap: grad });
  sc.children.filter(o => o.isHemisphereLight).forEach(h => { h.color.set(0xdff0ff); h.groundColor.set(0x9cb86a); h.intensity = 1.55; });
  const rel = new THREE.DirectionalLight(0xbcd8ff, 0.55); rel.position.set(-6, 4, -5); sc.add(rel);   // luz de relleno fría desde atrás
  const deco = grupo(sc);   // adornos sin sombras propias (más rápido de dibujar)
  // matas de pasto y flores (fuera del camino)
  for (let i = 0; i < 70; i++) { const a = rnd() * Math.PI * 2, d = 3.6 + rnd() * 9, x = Math.cos(a) * d, z = Math.sin(a) * d * 0.9; if (z < -3.4 && Math.abs(x) < 7.5) continue;
    const m = grupo(deco, [x, 0, z], [0, rnd() * 3, 0]); for (let k = 0; k < 4; k++) p(m, G.cono(0.05, 0.28 + rnd() * 0.2, 5), 0x4fae45, [(rnd() - 0.5) * 0.18, 0.12, (rnd() - 0.5) * 0.18], [(rnd() - 0.5) * 0.5, 0, (rnd() - 0.5) * 0.5], [1, 1, 1], 0); }
  const colFl = [0xff6f91, 0xffd23f, 0xffffff, 0xb57bff, 0xff8a3d];
  for (let i = 0; i < 55; i++) { const a = rnd() * Math.PI * 2, d = 3.6 + rnd() * 8, x = Math.cos(a) * d, z = Math.sin(a) * d * 0.9; if (z < -3.4 && Math.abs(x) < 7.5) continue;
    const f = grupo(deco, [x, 0, z]); p(f, G.cil(0.012, 0.012, 0.25, 5), 0x3f9a3f, [0, 0.12, 0], [0, 0, 0], [1, 1, 1], 0); const cc = colFl[i % colFl.length];
    for (let k = 0; k < 5; k++) p(f, G.esf(0.045, 8, 6), cc, [Math.cos(k * 1.26) * 0.05, 0.26, Math.sin(k * 1.26) * 0.05], [0, 0, 0], [1, 0.6, 1], 0.01); p(f, G.esf(0.03, 8, 6), 0xffe14a, [0, 0.27, 0], [0, 0, 0], [1, 1, 1], 0); }
  for (let i = 0; i < 12; i++) { const a = rnd() * 6.28, d = 3.8 + rnd() * 7; p(deco, G.esf(0.18 + rnd() * 0.2, 9, 7), 0xa49e94, [Math.cos(a) * d, 0.05, Math.sin(a) * d], [rnd(), rnd(), 0], [1.3, 0.6, 1], 0.02); }
  deco.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  // pacas de paja
  for (const [x, z] of [[6.2, -2.6], [7.0, -1.8], [-6.6, -2.2]]) p(sc, G.cil(0.45, 0.45, 0.8, 18), 0xe6c36a, [x, 0.45, z], [0, 0, Math.PI / 2], [1, 1, 1], 0.03);
  // arbustos pegados a la cerca
  for (let x = -6.5; x <= 6.5; x += 2.6) p(sc, G.esf(0.5 + rnd() * 0.25, 12, 10), 0x3d9b47, [x + rnd(), 0.35, -4.1], [0, 0, 0], [1.4, 0.8, 0.9], 0.02);
  // casa con más detalle: chimenea, marcos y jardinera
  const casa = sc.children.find(o => o.isGroup && Math.abs(o.position.x + 5.2) < 0.01);
  if (casa) { p(casa, G.caja(0.35, 0.9, 0.35), 0xb5523a, [0.8, 3.3, -0.4]); p(casa, G.caja(0.72, 0.08, 0.1), 0xffffff, [-0.8, 1.66, 1.24]); p(casa, G.caja(0.72, 0.08, 0.1), 0xffffff, [-0.8, 1.04, 1.24]); p(casa, G.caja(0.8, 0.14, 0.2), 0x8a5a33, [-0.8, 0.98, 1.32]);
    for (let k = 0; k < 4; k++) p(casa, G.esf(0.07, 8, 6), colFl[k], [-1.08 + k * 0.18, 1.1, 1.34], [0, 0, 0], [1, 1, 1], 0.01); p(casa, G.caja(1.0, 0.1, 0.5), 0xa49e94, [0.5, 0.05, 1.45]); }
  // molino junto a la casa
  const mol = grupo(sc, [-9.2, 0, -8.5]); p(mol, G.cil(0.25, 0.7, 4.2, 8), 0xf2e6cf, [0, 2.1, 0]); p(mol, G.cono(0.62, 0.9, 8), 0xc24a36, [0, 4.6, 0]);
  const aspas = grupo(mol, [0, 4.0, 0.7]); for (let k = 0; k < 4; k++) { const as = grupo(aspas, [0, 0, 0], [0, 0, -k * Math.PI / 2]); p(as, G.caja(0.28, 1.9, 0.04), 0xf7f0e0, [0, 0.95, 0], [0, 0, 0], [1, 1, 1], 0.02); }
  // nubes, pájaros lejanos y mariposas
  const nubes = []; for (let i = 0; i < 6; i++) { const n = grupo(sc, [-30 + i * 12, 9 + rnd() * 4, -32 - rnd() * 8]); for (let k = 0; k < 4; k++) p(n, G.esf(1.6 + rnd(), 12, 10), 0xffffff, [k * 1.5 - 2.2, rnd() * 0.7, 0], [0, 0, 0], [1, 0.62, 0.7], 0); nubes.push(n); }
  const aves = []; for (let i = 0; i < 4; i++) { const b = grupo(sc, [0, 0, 0]); for (const sgn of [-1, 1]) p(b, G.caja(0.5, 0.06, 0.06), 0x333338, [sgn * 0.22, 0, 0], [0, 0, sgn * 0.35], [1, 1, 1], 0); aves.push(b); }
  const mars = []; for (let i = 0; i < 4; i++) { const m = grupo(sc, [0, 0, 0]); const c2 = [0xffb21f, 0x6fd3ff, 0xff6fa5, 0xffffff][i]; const al = [];
    for (const sgn of [-1, 1]) { const a = grupo(m, [0, 0, 0]); p(a, G.esf(0.07, 8, 6), c2, [sgn * 0.07, 0, 0], [0, 0, 0], [1, 0.2, 1.2], 0.01); al.push(a); } p(m, G.cil(0.012, 0.012, 0.12, 5), 0x222222, [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1], 0); m.alas = al; mars.push(m); }
  [...nubes, ...aves, ...mars].forEach(g => g.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } }));
  sc.userData.tick = (t) => {
    aspas.rotation.z = -t * 0.8;
    nubes.forEach((n, i) => n.position.x = ((-34 + i * 12 + t * 0.35) % 72 + 72) % 72 - 36);
    aves.forEach((b, i) => { const k = ((t * 0.05 + i * 0.27) % 1); b.position.set(-28 + k * 56, 12 + i * 0.8 + Math.sin(t * 0.7 + i) * 0.4, -26 - i * 2); b.children.forEach((w, j) => w.rotation.z = (j ? 1 : -1) * (0.35 + 0.3 * Math.sin(t * 6 + i))); });
    mars.forEach((m, i) => { const a = t * (0.35 + i * 0.07) + i * 1.7, R = 4.6 + i * 0.8; m.position.set(Math.cos(a) * R, 1.1 + 0.4 * Math.sin(t * 1.3 + i), Math.sin(a) * R * 0.5 - 2.4); m.rotation.y = -a; m.alas.forEach((al, j) => al.rotation.z = (j ? 1 : -1) * 0.9 * Math.abs(Math.sin(t * 14 + i))); });
  };
}

// ---------- burro (y yegua / mula con parámetros). Mira hacia -x ----------
export function burro(padre, o = {}) {
  const c = Object.assign({ cuerpo: 0x8e8a88, claro: 0xe6dfd5, oscuro: 0x3a3330, orejas: 1, crin: 0x2e2a28, escala: 1 }, o);
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const tronco = grupo(r, [0, 0, 0]);
  p(tronco, G.esf(1), c.cuerpo, [0, 0.98, 0], [0, 0, 0], [0.72, 0.42, 0.36]);
  p(tronco, G.esf(1), c.claro, [0.02, 0.84, 0], [0, 0, 0], [0.55, 0.26, 0.3], 0);
  const patas = [];
  for (const [x, z] of [[-0.42, 0.17], [-0.42, -0.17], [0.42, 0.17], [0.42, -0.17]]) {
    const pa = grupo(tronco, [x, 0.82, z]); p(pa, G.cil(0.075, 0.06, 0.72), c.cuerpo, [0, -0.38, 0]); p(pa, G.cil(0.07, 0.08, 0.1), c.oscuro, [0, -0.77, 0]); patas.push(pa);
  }
  const cola = grupo(tronco, [0.7, 1.1, 0]); p(cola, G.cil(0.025, 0.02, 0.5, 8), c.cuerpo, [0.05, -0.24, 0], [0, 0, 0.25]); p(cola, G.esf(0.08), c.oscuro, [0.12, -0.5, 0], [0, 0, 0], [0.8, 1.5, 0.8]);
  // cuello y cabeza
  p(tronco, G.cil(0.15, 0.2, 0.62), c.cuerpo, [-0.66, 1.3, 0], [0, 0, 0.6]);
  p(tronco, G.caja(0.06, 0.6, 0.06), c.crin, [-0.62, 1.42, 0], [0, 0, 0.6], [1, 1, 1], 0.02);
  const cab = grupo(tronco, [-0.86, 1.56, 0]);
  p(cab, G.esf(1), c.cuerpo, [-0.14, 0, 0], [0, 0, -0.35], [0.3, 0.17, 0.16]);
  p(cab, G.esf(0.16), c.claro, [-0.4, -0.12, 0], [0, 0, 0], [1.1, 0.9, 0.95]);
  for (const z of [0.07, -0.07]) p(cab, G.esf(0.03), 0x3a2a26, [-0.53, -0.08, z], [0, 0, 0], [1, 1, 1], 0);
  const boca = grupo(cab, [-0.44, -0.24, 0]); const bocaM = p(boca, G.esf(0.07), 0x5a1a24, [0, 0, 0], [0, 0, 0], [1.2, 0.35, 0.9], 0.02);
  for (const z of [0.12, -0.12]) { p(cab, G.esf(0.055), 0xffffff, [-0.18, 0.06, z], [0, 0, 0], [1, 1, 0.6], 0.02); p(cab, G.esf(0.03), 0x111111, [-0.21, 0.06, z * 1.25], [0, 0, 0], [1, 1, 1], 0); }
  const orejas = [];
  for (const z of [0.08, -0.08]) { const or = grupo(cab, [0.0, 0.12, z], [z > 0 ? 0.35 : -0.35, 0, -0.25]); p(or, G.esf(1, 14, 10), c.cuerpo, [0, 0.19 * c.orejas, 0], [0, 0, 0], [0.07, 0.21 * c.orejas, 0.045]); p(or, G.esf(1, 12, 8), 0xe8b8b0, [0.012, 0.19 * c.orejas, 0], [0, 0, 0], [0.04, 0.15 * c.orejas, 0.03], 0); orejas.push(or); }
  p(cab, G.caja(0.14, 0.08, 0.05), c.crin, [0.02, 0.17, 0], [0, 0, 0.3], [1, 1, 1], 0.02);
  return { r, tronco, patas, cola, cab, boca, bocaM, orejas };
}

// ---------- perro sencillo, mira hacia -x ----------
export function perro(padre, o = {}) {
  const c = Object.assign({ cuerpo: 0xd9a066, oscuro: 0x7a4a24 }, o);
  const r = grupo(padre);
  p(r, G.esf(1), c.cuerpo, [0, 0.42, 0], [0, 0, 0], [0.36, 0.2, 0.18]);
  const patas = []; for (const [x, z] of [[-0.22, 0.09], [-0.22, -0.09], [0.22, 0.09], [0.22, -0.09]]) { const pa = grupo(r, [x, 0.34, z]); p(pa, G.cil(0.045, 0.04, 0.34), c.cuerpo, [0, -0.17, 0]); patas.push(pa); }
  const cab = grupo(r, [-0.36, 0.6, 0]); p(cab, G.esf(0.17), c.cuerpo, [0, 0, 0]); p(cab, G.esf(0.09), 0xf1d2ae, [-0.15, -0.05, 0], [0, 0, 0], [1.2, 0.8, 0.9]); p(cab, G.esf(0.035), 0x111111, [-0.26, -0.02, 0], [0, 0, 0], [1, 1, 1], 0);
  for (const z of [0.08, -0.08]) { p(cab, G.esf(0.03), 0x111111, [-0.12, 0.06, z], [0, 0, 0], [1, 1, 1], 0); p(cab, G.esf(0.07), c.oscuro, [0.04, 0.1, z * 1.6], [0, 0, 0], [0.6, 1.2, 0.4]); }
  const cola = grupo(r, [0.34, 0.5, 0], [0, 0, -0.9]); p(cola, G.cil(0.025, 0.015, 0.3, 8), c.cuerpo, [0, 0.15, 0]);
  return { r, patas, cab, cola };
}

// ---------- persona (protagonista, granjero, gente), mira hacia +z ----------
export function persona(padre, o = {}) {
  const c = Object.assign({ piel: 0x8a5a3a, camisa: 0xf5f5f0, pant: 0x6b5b45, zap: 0x3a2a1e, sombrero: null, gorra: null, bigote: null, panza: 0 }, o);
  const r = grupo(padre);
  const piernas = []; for (const x of [-0.13, 0.13]) { const pi = grupo(r, [x, 0.66, 0]); p(pi, G.cil(0.1, 0.09, 0.62), c.pant, [0, -0.32, 0]); p(pi, G.esf(0.12), c.zap, [0, -0.62, 0.05], [0, 0, 0], [1, 0.55, 1.5]); piernas.push(pi); }
  p(r, G.cil(0.27, 0.3, 0.12), 0x5a3a22, [0, 0.7, 0]);
  if (c.panza) p(r, G.esf(0.33), c.camisa, [0, 0.95, 0.05], [0, 0, 0], [1, 0.95, 0.95]);
  p(r, G.cil(0.25, 0.3, 0.45), c.camisa, [0, 1.0, 0]);
  const brazos = []; for (const s of [-1, 1]) { const b = grupo(r, [s * 0.33, 1.2, 0]); p(b, G.cil(0.07, 0.065, 0.45), c.camisa, [0, -0.22, 0]); p(b, G.esf(0.075), c.piel, [0, -0.47, 0]); brazos.push(b); }
  const cab = grupo(r, [0, 1.48, 0]);
  p(cab, G.esf(0.25), c.piel, [0, 0.05, 0], [0, 0, 0], [1, 1.05, 0.95]);
  const ojos = [], cejas = [];
  for (const s of [-1, 1]) { const oj = grupo(cab, [s * 0.09, 0.1, 0.21]); p(oj, G.esf(0.045), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1.1, 0.6], 0.02); p(oj, G.esf(0.022), 0x111111, [0, 0, 0.035], [0, 0, 0], [1, 1, 1], 0); ojos.push(oj); p(cab, G.esf(0.06), c.piel, [s * 0.25, 0.04, 0], [0, 0, 0], [0.5, 1, 0.8]);
    if (HD) { const ce = grupo(cab, [s * 0.09, 0.19, 0.22], [0, 0, -s * 0.12]); p(ce, G.caja(0.09, 0.022, 0.02), 0x2a1a14, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0); cejas.push(ce); } }
  p(cab, G.esf(0.05), c.piel, [0, 0.03, 0.25]);
  const boca = p(cab, G.esf(0.05), 0x5a1a24, [0, -0.07, 0.21], [0, 0, 0], [1.4, 0.5, 0.5], 0.015);
  if (c.bigote) for (const s of [-1, 1]) p(cab, G.esf(0.07), c.bigote, [s * 0.07, -0.02, 0.22], [0, 0, s * 0.4], [1.3, 0.5, 0.7], 0.02);
  if (c.sombrero) { p(cab, G.cil(0.5, 0.5, 0.035, 26), c.sombrero, [0, 0.27, 0], [0.1, 0, 0]); p(cab, G.cil(0.2, 0.24, 0.2, 22), c.sombrero, [0, 0.37, -0.01], [0.1, 0, 0]); }
  let gorra = null;
  if (c.gorra) { gorra = grupo(cab, [0, 0.16, 0]); p(gorra, G.esf(0.255, 20, 10), c.gorra, [0, 0, 0], [0, 0, 0], [1, 0.6, 1]); p(gorra, G.caja(0.26, 0.03, 0.22), c.gorra, [0, -0.02, 0.27]); }
  return { r, piernas, brazos, cab, boca, gorra, ojos, cejas };
}
export const TU = { piel: 0x9c6b45, camisa: 0x2e6fd8, pant: 0x2b3550, gorra: 0xd7263d };
export const GRANJERO = { sombrero: 0xe6c36a, bigote: 0xd9d4cc, panza: 1 };


// ---------- cabra (hembra, macho, cabritos con parámetros). Mira hacia -x ----------
export function cabra(padre, o = {}) {
  const c = Object.assign({ cuerpo: 0xf4f0e6, mancha: 0xb07a4a, oscuro: 0x3a2e26, cuernos: 0xd8c7a0, cuernosL: 1, barba: 1, escala: 1, ojo: 0xf2c230 }, o);
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const tronco = grupo(r, [0, 0, 0]);
  p(tronco, G.esf(1), c.cuerpo, [0, 0.66, 0], [0, 0, 0], [0.5, 0.27, 0.24]);
  if (c.mancha) { p(tronco, G.esf(1), c.mancha, [0.15, 0.78, 0.0], [0, 0, 0.2], [0.24, 0.13, 0.245], 0); p(tronco, G.esf(1), c.mancha, [-0.22, 0.7, 0.0], [0, 0, 0], [0.13, 0.12, 0.25], 0); }
  const patas = [];
  for (const [x, z] of [[-0.3, 0.12], [-0.3, -0.12], [0.3, 0.12], [0.3, -0.12]]) {
    const pa = grupo(tronco, [x, 0.54, z]); p(pa, G.cil(0.055, 0.045, 0.5), c.cuerpo, [0, -0.25, 0]); p(pa, G.cil(0.05, 0.06, 0.07), c.oscuro, [0, -0.51, 0]); patas.push(pa);
  }
  const cola = grupo(tronco, [0.48, 0.78, 0]); p(cola, G.cono(0.05, 0.16, 10), c.mancha || c.cuerpo, [0, 0.07, 0], [0, 0, -0.5]);
  p(tronco, G.cil(0.1, 0.14, 0.42), c.cuerpo, [-0.45, 0.85, 0], [0, 0, 0.55]);
  const cab = grupo(tronco, [-0.6, 1.02, 0]);
  p(cab, G.esf(1), c.cuerpo, [-0.08, 0, 0], [0, 0, -0.55], [0.2, 0.12, 0.11]);
  p(cab, G.esf(0.085), c.cuerpo, [-0.2, -0.1, 0], [0, 0, 0], [1.1, 0.85, 0.95]);
  for (const z of [0.04, -0.04]) p(cab, G.esf(0.016), 0x3a2a26, [-0.29, -0.08, z], [0, 0, 0], [1, 1, 1], 0);
  const boca = grupo(cab, [-0.25, -0.16, 0]); const bocaM = p(boca, G.esf(0.045), 0x5a1a24, [0, 0, 0], [0, 0, 0], [1.2, 0.35, 0.9], 0.015);
  const ojos = [];
  for (const z of [0.085, -0.085]) {  // ojo amarillo con la pupila rectangular (horizontal) de las cabras
    const oj = grupo(cab, [-0.06, 0.035, z]); p(oj, G.esf(0.042), c.ojo, [0, 0, 0], [0, 0, 0], [1, 1, 0.6], 0.015);
    p(oj, G.caja(0.05, 0.014, 0.012), 0x111111, [0, 0, Math.sign(z) * 0.024], [0, 0, 0], [1, 1, 1], 0); ojos.push(oj);
  }
  const orejas = [];
  for (const z of [1, -1]) { const or = grupo(cab, [0.03, 0.03, z * 0.08], [z * 0.35, 0, 0]); p(or, G.esf(1, 12, 8), c.cuerpo, [0, 0, z * 0.09], [0, 0, 0], [0.045, 0.025, 0.1]); p(or, G.esf(1, 10, 8), 0xf0b8b0, [0, 0.008, z * 0.09], [0, 0, 0], [0.03, 0.016, 0.075], 0); orejas.push(or); }
  const cuernos = [];
  for (const z of [0.045, -0.045]) { const cu = grupo(cab, [0.0, 0.1, z], [z > 0 ? 0.15 : -0.15, 0, -0.95]); p(cu, G.cono(0.028, 0.2 * c.cuernosL, 10), c.cuernos, [0, 0.1 * c.cuernosL, 0], [0, 0, -0.3 * c.cuernosL]); cuernos.push(cu); }
  let barba = null; if (c.barba) { barba = grupo(cab, [-0.2, -0.15, 0]); p(barba, G.cono(0.03, 0.12 * c.barba, 8), c.barba > 1 ? c.oscuro : c.cuerpo, [0, -0.05 * c.barba, 0], [Math.PI, 0, 0]); }
  return { r, tronco, patas, cola, cab, boca, bocaM, ojos, orejas, cuernos, barba };
}

// ---------- toro / vaca (opciones: vaca:true). Mira hacia -x. Misma API que cabra() ----------
export function toro(padre, o = {}) {
  const c = Object.assign({ cuerpo: 0x6e4630, mancha: 0xe9dcc4, oscuro: 0x2b1d16, cuernos: 0xf0e6c8, cuernosL: 1, vaca: false, escala: 1 }, o);
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const tronco = grupo(r, [0, 0, 0]);
  p(tronco, G.esf(1), c.cuerpo, [0, 0.95, 0], [0, 0, 0], [0.78, 0.4, 0.38]);
  if (!c.vaca) p(tronco, G.esf(1), c.cuerpo, [-0.4, 1.2, 0], [0, 0, 0], [0.34, 0.3, 0.3]);  // joroba de músculo
  if (c.mancha) { p(tronco, G.esf(1), c.mancha, [0.2, 1.08, 0], [0, 0, 0.1], [0.3, 0.17, 0.385], 0); p(tronco, G.esf(1), c.mancha, [-0.15, 0.78, 0], [0, 0, 0], [0.4, 0.12, 0.36], 0); }
  if (c.vaca) p(tronco, G.esf(0.13), 0xf2b8b0, [0.3, 0.58, 0], [0, 0, 0], [1.2, 0.8, 1.4], 0.02);
  const patas = [];
  for (const [x, z] of [[-0.5, 0.18], [-0.5, -0.18], [0.5, 0.18], [0.5, -0.18]]) {
    const pa = grupo(tronco, [x, 0.8, z]); p(pa, G.cil(0.09, 0.07, 0.7), c.cuerpo, [0, -0.35, 0]); p(pa, G.cil(0.085, 0.095, 0.1), c.oscuro, [0, -0.72, 0]); patas.push(pa);
  }
  const cola = grupo(tronco, [0.74, 1.15, 0]); p(cola, G.cil(0.02, 0.018, 0.6, 8), c.cuerpo, [0.05, -0.28, 0], [0, 0, 0.2]); p(cola, G.esf(0.09), c.oscuro, [0.12, -0.62, 0], [0, 0, 0], [0.8, 1.6, 0.8]);
  p(tronco, G.cil(0.24, 0.3, 0.55), c.cuerpo, [-0.8, 1.1, 0], [0, 0, 1.15]);
  const cab = grupo(tronco, [-1.0, 1.15, 0]);
  p(cab, G.esf(1), c.cuerpo, [-0.12, -0.04, 0], [0, 0, -0.35], [0.26, 0.2, 0.2]);
  p(cab, G.esf(0.14), 0xf2b8b0, [-0.34, -0.14, 0], [0, 0, 0], [1.1, 0.9, 1.1]);
  for (const z of [0.05, -0.05]) p(cab, G.esf(0.022), 0x2a1a16, [-0.46, -0.1, z], [0, 0, 0], [1, 1, 1], 0);
  const boca = grupo(cab, [-0.4, -0.22, 0]); const bocaM = p(boca, G.esf(0.06), 0x5a1a24, [0, 0, 0], [0, 0, 0], [1.4, 0.35, 1], 0.02);
  const ojos = [];
  for (const z of [0.15, -0.15]) { const oj = grupo(cab, [-0.2, 0.06, z]); p(oj, G.esf(0.055), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1, 0.6], 0.02); p(oj, G.esf(0.03), 0x111111, [-0.02, 0, Math.sign(z) * 0.02], [0, 0, 0], [1, 1, 1], 0); ojos.push(oj); }
  const orejas = [];
  for (const z of [1, -1]) { const or = grupo(cab, [0.02, 0.1, z * 0.18], [z * 0.2, 0, 0]); p(or, G.esf(1, 12, 8), c.cuerpo, [0, 0, z * 0.1], [0, 0, 0], [0.07, 0.04, 0.12]); orejas.push(or); }
  const cuernos = [];
  for (const z of [1, -1]) { const cu = grupo(cab, [0.02, 0.17, z * 0.13], [z * 0.5, 0, 0]); p(cu, G.cil(0.03, 0.05, 0.12, 10), c.oscuro, [0, 0.04, z * 0.04], [z * 0.9, 0, 0]);
    p(cu, G.cono(0.05, 0.38 * c.cuernosL, 12), c.cuernos, [-0.05 * c.cuernosL, 0.2, z * 0.16 * c.cuernosL], [z * 0.5, 0, 0.2]); cuernos.push(cu); }
  return { r, tronco, patas, cola, cab, boca, bocaM, ojos, orejas, cuernos };
}

// ---------- gallo / gallina (opciones: hen:true). Mira hacia -x ----------
export function gallo(padre, o = {}) {
  const c = Object.assign({ cuerpo: 0xc4562c, pecho: 0x3a2a22, cola: 0x1f7a52, cola2: 0xd4a21f, cresta: 0xe0262d, pico: 0xffb521, patas: 0xf2b630, hen: false, escala: 1 }, o);
  if (c.hen) Object.assign(c, { cuerpo: o.cuerpo || 0xd9a064, pecho: o.pecho || 0xf1d7a6, cola: o.cola || 0x8a5a2c, cola2: o.cola2 || 0x6e4420, escala: o.escala || 0.8 });
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const tronco = grupo(r, [0, 0, 0]);
  p(tronco, G.esf(1), c.cuerpo, [0.02, 0.68, 0], [0, 0, 0.35], [0.34, 0.26, 0.24]);
  const pecho = p(tronco, G.esf(1), c.pecho, [-0.22, 0.66, 0], [0, 0, 0], [0.2, 0.22, 0.2]);
  for (const z of [1, -1]) p(tronco, G.esf(1), c.cuerpo, [0.05, 0.7, z * 0.2], [0, 0, 0.25], [0.24, 0.14, 0.06]);   // alas
  const colas = [];
  const nC = c.hen ? 2 : 4;
  for (let k = 0; k < nC; k++) { const f = grupo(tronco, [0.3, 0.8, 0], [0, 0, 0]); const a = 0.3 + k * 0.38;
    p(f, G.cono(0.06, c.hen ? 0.3 : 0.5, 8), k % 2 ? c.cola2 : c.cola, [0.1 * Math.cos(a), 0.12 + 0.1 * Math.sin(a), (k - nC / 2 + 0.5) * 0.05], [0, 0, -(a + 0.6)], [1, 1, 0.5]); colas.push(f); }
  const patas = [];
  for (const z of [0.07, -0.07]) { const pa = grupo(tronco, [0, 0.45, z]); p(pa, G.cil(0.032, 0.026, 0.4), c.patas, [0, -0.2, 0]); p(pa, G.caja(0.14, 0.03, 0.05), c.patas, [-0.04, -0.42, 0]);
    if (!c.hen) p(pa, G.cono(0.014, 0.07, 6), 0xe9e0c8, [0.03, -0.25, 0], [0, 0, 1.4]); patas.push(pa); }
  p(tronco, G.cil(0.07, 0.11, 0.36), c.pecho, [-0.32, 0.9, 0], [0, 0, 0.4]);
  const cab = grupo(tronco, [-0.38, 1.1, 0]);
  p(cab, G.esf(0.105), c.cuerpo, [0, 0, 0], [0, 0, 0], [1, 1, 0.9]);
  const pico = grupo(cab, [-0.1, -0.015, 0]); p(pico, G.cono(0.04, 0.12, 8), c.pico, [-0.04, 0.01, 0], [0, 0, Math.PI / 2]);
  const bocaM = p(pico, G.cono(0.035, 0.1, 8), c.pico, [-0.03, -0.03, 0], [0, 0, Math.PI / 2], [1, 1, 0.8], 0.02);
  const cresta = grupo(cab, [0, 0.1, 0]);
  const nCr = c.hen ? 1 : 4; for (let k = 0; k < nCr; k++) p(cresta, G.esf(c.hen ? 0.03 : 0.05), c.cresta, [(k - nCr / 2 + 0.5) * 0.06, k % 2 ? 0.0 : 0.03, 0], [0, 0, 0], [0.8, 1.2, 0.55], 0.02);
  if (!c.hen) p(cab, G.esf(0.035), c.cresta, [-0.1, -0.1, 0], [0, 0, 0], [0.7, 1.4, 0.7], 0.02);
  for (const z of [0.07, -0.07]) { p(cab, G.esf(0.03), 0xffffff, [-0.055, 0.025, z], [0, 0, 0], [1, 1, 0.6], 0.015); p(cab, G.esf(0.016), 0x111111, [-0.075, 0.025, z * 1.2], [0, 0, 0], [1, 1, 1], 0); }
  return { r, tronco, patas, cola: colas[0], colas, cab, bocaM, pecho, cresta, boca: pico };
}

// ---------- cotorra / loro. Mira hacia -x. Opciones: cuerpo, vientre, cara, cola, pico, escala ----------
export function cotorra(padre, o = {}) {
  const c = Object.assign({ cuerpo: 0x3fb54a, vientre: 0x9ae06a, cara: 0xffd23f, ala: 0x23863a, cola: 0x1f9ec9, pico: 0xff6a2a, patas: 0x8a8480, escala: 1 }, o);
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const tronco = grupo(r, [0, 0, 0]);
  p(tronco, G.esf(1), c.cuerpo, [0.02, 0.42, 0], [0, 0, 0.45], [0.2, 0.3, 0.17]);
  const pecho = p(tronco, G.esf(1), c.vientre, [-0.08, 0.38, 0], [0, 0, 0.3], [0.13, 0.22, 0.14], 0.01);
  const alas = []; for (const z of [1, -1]) { const al = grupo(tronco, [0.04, 0.5, z * 0.15], [0, 0, 0]); p(al, G.esf(1), c.ala, [0.07, -0.12, 0], [0, 0, 0.4], [0.07, 0.24, 0.045]); alas.push(al); }
  const colas = []; for (let k = 0; k < 3; k++) { const f = grupo(tronco, [0.16, 0.2, 0]); p(f, G.cono(0.04, 0.45, 8), k === 1 ? c.cola : c.cuerpo, [0.1, -0.1, (k - 1) * 0.03], [0, 0, -0.35 - k * 0.04], [1, 1, 0.5]); colas.push(f); }
  const patas = []; for (const z of [0.05, -0.05]) { const pa = grupo(tronco, [0, 0.2, z]); p(pa, G.cil(0.02, 0.018, 0.16), c.patas, [0, -0.08, 0]); p(pa, G.caja(0.09, 0.025, 0.04), c.patas, [-0.02, -0.17, 0]); patas.push(pa); }
  const cab = grupo(tronco, [-0.12, 0.72, 0]);
  p(cab, G.esf(0.13), c.cuerpo, [0, 0, 0], [0, 0, 0], [1, 1, 0.92]);
  p(cab, G.esf(0.09), c.cara, [-0.06, -0.01, 0], [0, 0, 0], [0.9, 0.95, 1.0], 0.01);
  const pico = grupo(cab, [-0.12, -0.03, 0]);
  p(pico, G.esf(0.075), c.pico, [-0.01, 0.015, 0], [0, 0, 0], [1, 1.05, 0.8], 0.02);
  p(pico, G.cono(0.04, 0.09, 8), c.pico, [-0.04, -0.03, 0], [0, 0, Math.PI * 0.62], [1, 1, 0.8], 0.015);
  const bocaM = p(pico, G.esf(0.045), 0x6a2a1a, [-0.01, -0.06, 0], [0, 0, 0], [1.2, 0.5, 0.9], 0.01);
  for (const z of [0.09, -0.09]) { p(cab, G.esf(0.04), 0xffffff, [-0.07, 0.04, z * 0.95], [0, 0, 0], [1, 1, 0.55], 0.012); p(cab, G.esf(0.022), 0x111111, [-0.085, 0.04, z * 1.04], [0, 0, 0], [1, 1, 1], 0); }
  return { r, tronco, patas, cab, bocaM, boca: pico, pecho, colas, cola: colas[0], alas };
}

// ---------- avestruz. Mira hacia -x. Opciones: macho:true (negro con alas y cola blancas) ----------
export function avestruz(padre, o = {}) {
  const c = Object.assign({ macho: false, escala: 1, cuello: 0xf0b9a8 }, o);
  const cu = c.macho ? 0x24201f : 0x8c7560, al = c.macho ? 0xf7f4ea : 0x6f5b49;
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const tronco = grupo(r, [0, 0, 0]);
  p(tronco, G.esf(1), cu, [0.05, 1.25, 0], [0, 0, 0.15], [0.62, 0.5, 0.42]);
  for (const z of [1, -1]) p(tronco, G.esf(1), al, [0.12, 1.28, z * 0.38], [0, 0, 0.2], [0.42, 0.34, 0.07]);
  const cola = grupo(tronco, [0.62, 1.4, 0]); for (let k = 0; k < 4; k++) p(cola, G.esf(0.2), al, [0.08 * k, 0.07 * k - 0.1, (k - 1.5) * 0.12], [0, 0, 0], [1.2, 1, 0.7], 0.02);
  const patas = [];
  for (const z of [0.2, -0.2]) { const pa = grupo(tronco, [0.05, 1.05, z]); p(pa, G.cil(0.085, 0.06, 0.95), c.cuello, [0, -0.48, 0]); p(pa, G.esf(0.09), c.cuello, [0, -0.04, 0]);
    p(pa, G.caja(0.34, 0.07, 0.13), c.cuello, [-0.1, -0.97, 0]); p(pa, G.caja(0.14, 0.06, 0.08), c.cuello, [-0.24, -0.97, 0.06]); patas.push(pa); }
  const cuello = grupo(tronco, [-0.5, 1.45, 0], [0, 0, 0]); p(cuello, G.cil(0.075, 0.1, 1.0), c.cuello, [-0.1, 0.5, 0], [0, 0, 0.18]);
  const cab = grupo(cuello, [-0.2, 1.0, 0]);
  p(cab, G.esf(0.13), c.cuello, [0, 0, 0], [0, 0, 0], [1.1, 0.9, 0.95]);
  const pico = grupo(cab, [-0.14, -0.02, 0]); p(pico, G.caja(0.2, 0.05, 0.1), 0xf3d6c3, [-0.04, 0.0, 0], [0, 0, 0], [1, 1, 1], 0.02);
  const bocaM = p(pico, G.caja(0.17, 0.035, 0.09), 0xe9bfa8, [-0.03, -0.045, 0], [0, 0, 0], [1, 1, 1], 0.02);
  const ojos = []; for (const z of [0.1, -0.1]) { const oj = grupo(cab, [-0.05, 0.05, z]); p(oj, G.esf(0.075), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1, 0.6], 0.02); p(oj, G.esf(0.04), 0x111111, [-0.02, 0, Math.sign(z) * 0.03], [0, 0, 0], [1, 1, 1], 0); for (const q of [1, -1]) p(oj, G.caja(0.015, 0.05, 0.01), 0x111111, [-0.04 + q * 0.015, 0.07, Math.sign(z) * 0.02], [0, 0, q * 0.5], [1, 1, 1], 0); ojos.push(oj); }
  return { r, tronco, patas, cola, cuello, cab, bocaM, boca: pico, ojos };
}

// ---------- cerdo. Mira hacia -x. Misma API que cabra() ----------
export function cerdo(padre, o = {}) {
  const c = Object.assign({ cuerpo: 0xf7a8b8, oscuro: 0xe98aa0, escala: 1 }, o);
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const tronco = grupo(r, [0, 0, 0]);
  p(tronco, G.esf(1), c.cuerpo, [0, 0.5, 0], [0, 0, 0], [0.55, 0.34, 0.32]);
  const patas = []; for (const [x, z] of [[-0.3, 0.14], [-0.3, -0.14], [0.3, 0.14], [0.3, -0.14]]) { const pa = grupo(tronco, [x, 0.3, z]); p(pa, G.cil(0.06, 0.05, 0.3), c.cuerpo, [0, -0.15, 0]); p(pa, G.cil(0.055, 0.06, 0.05), 0x7a4a52, [0, -0.3, 0]); patas.push(pa); }
  const cola = grupo(tronco, [0.54, 0.6, 0]); p(cola, G.esf(0.045), c.oscuro, [0.03, 0.04, 0], [0, 0, 0], [1, 1, 1], 0.01); p(cola, G.esf(0.04), c.oscuro, [0.08, 0.1, 0], [0, 0, 0], [1, 1, 1], 0.01); p(cola, G.esf(0.035), c.oscuro, [0.05, 0.16, 0], [0, 0, 0], [1, 1, 1], 0.01);
  const cab = grupo(tronco, [-0.52, 0.55, 0]);
  p(cab, G.esf(0.24), c.cuerpo, [0, 0, 0], [0, 0, 0], [1, 0.95, 0.95]);
  const nariz = p(cab, G.cil(0.1, 0.1, 0.1, 18), c.oscuro, [-0.22, -0.04, 0], [0, 0, Math.PI / 2]);
  for (const z of [0.035, -0.035]) p(cab, G.esf(0.016), 0x5a2a36, [-0.275, -0.04, z], [0, 0, 0], [1, 1.4, 1], 0);
  const bocaM = p(cab, G.esf(0.05), 0x7a2a3c, [-0.2, -0.13, 0], [0, 0, 0], [1.5, 0.35, 1], 0.01);
  const ojos = []; for (const z of [0.12, -0.12]) { const oj = grupo(cab, [-0.12, 0.08, z]); p(oj, G.esf(0.04), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1, 0.6], 0.012); p(oj, G.esf(0.022), 0x111111, [-0.012, 0, Math.sign(z) * 0.015], [0, 0, 0], [1, 1, 1], 0); ojos.push(oj); }
  const orejas = []; for (const z of [1, -1]) { const or = grupo(cab, [0.05, 0.2, z * 0.13], [z * 0.5, 0, 0]); p(or, G.cono(0.09, 0.17, 3), c.oscuro, [0, 0.07, 0], [0, 0, 0.35], [1, 1, 0.5], 0.015); orejas.push(or); }
  return { r, tronco, patas, cola, cab, boca: cab, bocaM, ojos, orejas };
}

// ---------- rata. Mira hacia -x. Misma API que cabra() ----------
export function rata(padre, o = {}) {
  const c = Object.assign({ cuerpo: 0x8a8480, claro: 0xc9c2b8, rosa: 0xf2a6b2, escala: 1 }, o);
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const tronco = grupo(r, [0, 0, 0]);
  p(tronco, G.esf(1), c.cuerpo, [0.05, 0.3, 0], [0, 0, 0.1], [0.38, 0.26, 0.24]);
  p(tronco, G.esf(1), c.claro, [-0.02, 0.2, 0], [0, 0, 0], [0.26, 0.16, 0.22], 0);
  const patas = []; for (const [x, z] of [[-0.2, 0.12], [-0.2, -0.12], [0.22, 0.12], [0.22, -0.12]]) { const pa = grupo(tronco, [x, 0.16, z]); p(pa, G.cil(0.04, 0.035, 0.16), c.rosa, [0, -0.08, 0]); p(pa, G.caja(0.1, 0.03, 0.05), c.rosa, [-0.03, -0.16, 0], [0, 0, 0], [1, 1, 1], 0.01); patas.push(pa); }
  const cola = grupo(tronco, [0.4, 0.28, 0]); p(cola, G.cil(0.02, 0.012, 0.6, 8), c.rosa, [0.25, 0.05, 0], [0, 0, Math.PI / 2 - 0.25], [1, 1, 1], 0.01);
  const cab = grupo(tronco, [-0.36, 0.34, 0]);
  p(cab, G.esf(0.15), c.cuerpo, [0, 0, 0], [0, 0, 0], [1.1, 0.95, 0.9]);
  p(cab, G.cono(0.11, 0.26, 12), c.cuerpo, [-0.2, -0.02, 0], [0, 0, Math.PI / 2 + 0.15], [1, 1, 0.85]);
  p(cab, G.esf(0.03), 0xf2a6b2, [-0.34, -0.03, 0], [0, 0, 0], [1, 1, 1], 0.01);
  const bocaM = p(cab, G.caja(0.04, 0.045, 0.045), 0xffffff, [-0.28, -0.09, 0.02], [0, 0, 0], [1, 1, 1], 0.012); p(cab, G.caja(0.04, 0.045, 0.045), 0xffffff, [-0.28, -0.09, -0.02], [0, 0, 0], [1, 1, 1], 0.012);
  for (const z of [0.07, -0.07]) { p(cab, G.esf(0.03), 0xffffff, [-0.1, 0.05, z], [0, 0, 0], [1, 1, 0.6], 0.012); p(cab, G.esf(0.017), 0x111111, [-0.118, 0.05, z * 1.1], [0, 0, 0], [1, 1, 1], 0); }
  for (const z of [1, -1]) for (const k of [0, 1]) p(cab, G.cil(0.004, 0.004, 0.2, 5), 0xdddddd, [-0.3, -0.04 - k * 0.025, z * 0.05], [Math.PI / 2 * 0 + z * 0.3, 0, Math.PI / 2 - 0.1 + k * 0.1], [1, 1, 1], 0);
  const orejas = []; for (const z of [1, -1]) { const or = grupo(cab, [0.05, 0.12, z * 0.1], [z * 0.4, 0, 0]); p(or, G.esf(0.09), c.cuerpo, [0, 0.03, 0], [0, 0, 0], [0.6, 1, 0.3], 0.015); p(or, G.esf(0.06), c.rosa, [0.005, 0.03, z * 0.01], [0, 0, 0], [0.5, 0.9, 0.3], 0); orejas.push(or); }
  return { r, tronco, patas, cola, cab, boca: cab, bocaM, orejas };
}

// ---------- mono (capuchino de caricatura). Mira hacia +z como las personas ----------
export function mono(padre, o = {}) {
  const c = Object.assign({ pelo: 0x6e4428, cara: 0xf0cfa6, claro: 0xe8c79c, escala: 1 }, o);
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const tronco = grupo(r, [0, 0, 0]);
  p(tronco, G.esf(1), c.pelo, [0, 0.62, 0], [0, 0, 0], [0.24, 0.3, 0.2]);
  p(tronco, G.esf(1), c.claro, [0, 0.58, 0.1], [0, 0, 0], [0.16, 0.22, 0.12], 0);
  const piernas = []; for (const s of [-1, 1]) { const pi = grupo(tronco, [s * 0.11, 0.38, 0]); p(pi, G.cil(0.065, 0.055, 0.3), c.pelo, [0, -0.15, 0]); p(pi, G.esf(0.075), c.cara, [0, -0.32, 0.05], [0, 0, 0], [1, 0.55, 1.5]); piernas.push(pi); }
  const brazos = []; for (const s of [-1, 1]) { const b = grupo(tronco, [s * 0.23, 0.8, 0], [0, 0, s * 0.25]); p(b, G.cil(0.055, 0.05, 0.48), c.pelo, [0, -0.24, 0]); p(b, G.esf(0.07), c.cara, [0, -0.5, 0]); brazos.push(b); }
  const cola = grupo(tronco, [0, 0.42, -0.18]); let prev = cola;
  for (let k = 0; k < 7; k++) { const sg = grupo(prev, [0, 0.12, -0.02], [-0.32, 0, 0]); p(sg, G.esf(0.045 - k * 0.003), c.pelo, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0.02); prev = sg; }
  const cab = grupo(tronco, [0, 1.06, 0]);
  p(cab, G.esf(0.22), c.pelo, [0, 0, 0], [0, 0, 0], [1, 0.95, 0.95]);
  p(cab, G.esf(0.16), c.cara, [0, -0.03, 0.1], [0, 0, 0], [1.0, 0.95, 0.72], 0.02);
  p(cab, G.esf(0.1), c.cara, [0, -0.09, 0.17], [0, 0, 0], [1.1, 0.75, 0.7], 0.02);
  for (const s of [-1, 1]) p(cab, G.esf(0.016), 0x3a2418, [s * 0.025, -0.06, 0.24], [0, 0, 0], [1, 0.7, 1], 0);
  const bocaM = p(cab, G.esf(0.05), 0x5a1a24, [0, -0.14, 0.22], [0, 0, 0], [1.4, 0.35, 0.6], 0.015);
  const ojos = []; for (const s of [-1, 1]) { const oj = grupo(cab, [s * 0.07, 0.04, 0.19]); p(oj, G.esf(0.052), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1.1, 0.6], 0.02); p(oj, G.esf(0.028), 0x24160e, [0, 0, 0.03], [0, 0, 0], [1, 1, 1], 0); p(oj, G.esf(0.009), 0xffffff, [0.01, 0.012, 0.045], [0, 0, 0], [1, 1, 1], 0); ojos.push(oj); }
  const orejas = []; for (const s of [-1, 1]) { const or = grupo(cab, [s * 0.22, 0.0, 0]); p(or, G.esf(0.07), c.cara, [0, 0, 0], [0, 0, 0], [0.5, 1, 1], 0.02); orejas.push(or); }
  const cejas = []; for (const s of [-1, 1]) { const ce = grupo(cab, [s * 0.07, 0.11, 0.2], [0, 0, -s * 0.15]); p(ce, G.caja(0.08, 0.02, 0.02), 0x3a2418, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0); cejas.push(ce); }
  return { r, tronco, piernas, brazos, cola, cab, bocaM, boca: bocaM, ojos, orejas, cejas };
}

// ---------- serpiente: cadena de esferas. Mira hacia -x. pose(t, opciones) la acomoda cada fotograma ----------
export function serpiente(padre, o = {}) {
  const c = Object.assign({ cuerpo: 0x5fae3a, rombo: 0xe8d23a, vientre: 0xd9e8a0, escala: 1, n: 24 }, o);
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const segs = []; for (let k = 0; k < c.n; k++) { const rad = 0.095 * (1 - 0.72 * Math.pow(k / c.n, 1.3)) + 0.012; const g = grupo(r); p(g, G.esf(rad, 12, 10), k % 3 === 1 ? c.rombo : c.cuerpo, [0, 0, 0], [0, 0, 0], [1.15, 0.9, 1], 0.025); segs.push(g); }
  const cab = grupo(r);
  p(cab, G.esf(0.13, 16, 12), c.cuerpo, [0, 0, 0], [0, 0, 0], [1.25, 0.72, 1.0], 0.025);
  p(cab, G.esf(0.1, 14, 10), c.vientre, [-0.03, -0.035, 0], [0, 0, 0], [1.2, 0.45, 0.9], 0);
  const ojos = []; for (const z of [0.075, -0.075]) { const oj = grupo(cab, [-0.06, 0.045, z]); p(oj, G.esf(0.045), 0xffe35a, [0, 0, 0], [0, 0, 0], [1, 1, 0.7], 0.012); p(oj, G.caja(0.012, 0.055, 0.012), 0x111111, [0, 0, Math.sign(z) * 0.028], [0, 0, 0], [1, 1, 1], 0); ojos.push(oj); }
  const boca = grupo(cab, [0.02, -0.04, 0]); const bocaM = p(boca, G.esf(0.1, 12, 8), c.cuerpo, [-0.08, -0.01, 0], [0, 0, 0], [1.1, 0.25, 0.85], 0.015);
  const lengua = grupo(cab, [-0.16, -0.02, 0]); p(lengua, G.caja(0.12, 0.012, 0.016), 0xe0262d, [-0.06, 0, 0], [0, 0, 0], [1, 1, 1], 0);
  for (const z of [1, -1]) p(lengua, G.caja(0.06, 0.01, 0.012), 0xe0262d, [-0.14, 0, z * 0.015], [0, z * 0.45, 0], [1, 1, 1], 0);
  const B = { r, segs, cab, ojos, boca, bocaM, lengua, n: c.n };
  // pose: s0 = avance, amp = ondulación, alza = cabeza levantada, enrosca = 0..1 (espiral)
  B.pose = (t, { amp = 0.12, vel = 2.2, paso = 0.075, alza = 0.28, enrosca = 0, bulto = -1 } = {}) => {
    const pts = [];
    for (let k = 0; k < B.n; k++) {
      const sx = k * paso; let x = sx, z = amp * Math.sin(sx * 7 - t * vel), y = 0.07;
      if (enrosca > 0) { const an = k * 0.5, R = 0.12 + k * 0.012; x = K_lerp(x, Math.cos(an) * R, enrosca); z = K_lerp(z, Math.sin(an) * R, enrosca); y += enrosca * 0.012 * (B.n - k) * 0.4; }
      if (k < 6) y += alza * Math.pow(1 - k / 6, 1.6);
      pts.push([x, y, z]); const sg = B.segs[k]; sg.position.set(x, y, z); const sb = 1 + (bulto >= 0 ? 0.9 * Math.exp(-Math.pow(k - bulto, 2) / 3) : 0); sg.scale.set(sb, sb, sb);
    }
    const [x0, y0, z0] = pts[0], [x1, y1, z1] = pts[1]; cab.position.set(x0 - 0.12, y0 + 0.06, z0 - 0.4 * (z1 - z0));
    cab.rotation.set(0, Math.atan2(z0 - z1, x1 - x0) * 0.6, Math.atan2(y0 - y1, x1 - x0) * 0.5);
  };
  return B;
}
const K_lerp = (a, b, k) => a + (b - a) * k;
// ---------- zorro. Mira hacia -x ----------
export function zorro(padre, o = {}) {
  const c = Object.assign({ cuerpo: 0xe0702a, blanco: 0xfbf3e6, oscuro: 0x2a1d18, escala: 1 }, o);
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const tronco = grupo(r, [0, 0, 0]);
  p(tronco, G.esf(1), c.cuerpo, [0, 0.42, 0], [0, 0, 0.05], [0.36, 0.19, 0.17]);
  p(tronco, G.esf(1), c.blanco, [-0.2, 0.38, 0], [0, 0, 0], [0.16, 0.15, 0.14], 0);
  const patas = []; for (const [x, z] of [[-0.22, 0.09], [-0.22, -0.09], [0.22, 0.09], [0.22, -0.09]]) { const pa = grupo(tronco, [x, 0.34, z]); p(pa, G.cil(0.04, 0.035, 0.32), c.cuerpo, [0, -0.15, 0]); p(pa, G.cil(0.042, 0.04, 0.14), c.oscuro, [0, -0.27, 0], [0, 0, 0], [1, 1, 1], 0.015); patas.push(pa); }
  const cola = grupo(tronco, [0.34, 0.46, 0], [0, 0, -0.5]); p(cola, G.esf(1), c.cuerpo, [0.2, 0.02, 0], [0, 0, 0.1], [0.28, 0.11, 0.11]); p(cola, G.esf(1), c.blanco, [0.44, 0.04, 0], [0, 0, 0], [0.09, 0.08, 0.08], 0.02);
  const cab = grupo(tronco, [-0.36, 0.62, 0]);
  p(cab, G.esf(0.15), c.cuerpo, [0, 0, 0], [0, 0, 0], [1.05, 0.95, 1.0]);
  p(cab, G.esf(0.1), c.blanco, [-0.06, -0.06, 0], [0, 0, 0], [1.2, 0.7, 1.3], 0);
  p(cab, G.cono(0.07, 0.2, 10), c.cuerpo, [-0.19, -0.03, 0], [0, 0, Math.PI / 2 + 0.12], [1, 1, 0.85]);
  p(cab, G.esf(0.03), 0x111111, [-0.29, -0.02, 0], [0, 0, 0], [1, 1, 1], 0.01);
  const bocaM = p(cab, G.esf(0.05), 0x5a1a24, [-0.17, -0.08, 0], [0, 0, 0], [1.6, 0.3, 0.8], 0.012);
  const ojos = []; for (const z of [0.075, -0.075]) { const oj = grupo(cab, [-0.1, 0.04, z]); p(oj, G.esf(0.038), 0xffd23f, [0, 0, 0], [0, 0, 0], [1, 1.1, 0.6], 0.012); p(oj, G.caja(0.01, 0.045, 0.01), 0x111111, [-0.005, 0, Math.sign(z) * 0.022], [0, 0, 0], [1, 1, 1], 0); ojos.push(oj); }
  const orejas = []; for (const z of [1, -1]) { const or = grupo(cab, [0.04, 0.12, z * 0.08], [z * 0.25, 0, 0]); p(or, G.cono(0.07, 0.17, 4), c.cuerpo, [0, 0.07, 0], [0, Math.PI / 4, 0], [1, 1, 0.6], 0.02); p(or, G.cono(0.03, 0.06, 4), c.oscuro, [0, 0.135, 0], [0, Math.PI / 4, 0], [1, 1, 0.6], 0); orejas.push(or); }
  return { r, tronco, patas, cola, cab, bocaM, boca: bocaM, ojos, orejas };
}
// signo «!» rojo
// ---------- perezoso (tres dedos): mira hacia +z. brazos largos con garras; algas opcionales (B.algas.visible) ----------
export function perezoso(padre, o = {}) {
  const c = Object.assign({ pelo: 0x9c8466, claro: 0xd8c7a4, cara: 0xeadcc0, mascara: 0x4a3626, escala: 1 }, o);
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const tronco = grupo(r, [0, 0, 0]);
  p(tronco, G.esf(1), c.pelo, [0, 0.5, 0], [0, 0, 0], [0.27, 0.32, 0.24]);
  p(tronco, G.esf(1), c.claro, [0, 0.46, 0.1], [0, 0, 0], [0.19, 0.24, 0.15], 0);
  const garras = (g, y) => { for (const k of [-1, 0, 1]) p(g, G.cono(0.022, 0.13, 8), 0xe9e5da, [k * 0.035, y, 0.04], [0.5, 0, 0], [1, 1, 1], 0.015); };
  const piernas = []; for (const s of [-1, 1]) { const pi = grupo(tronco, [s * 0.14, 0.3, 0.02]); p(pi, G.cil(0.07, 0.06, 0.26), c.pelo, [0, -0.12, 0]); const pie = grupo(pi, [0, -0.26, 0.02]); p(pie, G.esf(0.07), c.pelo, [0, 0, 0], [0, 0, 0], [1, 0.7, 1.2]); garras(pie, -0.03); piernas.push(pi); }
  const brazos = [], manos = []; for (const s of [-1, 1]) { const b = grupo(tronco, [s * 0.24, 0.68, 0], [0, 0, s * 0.35]); p(b, G.cil(0.065, 0.055, 0.56), c.pelo, [0, -0.28, 0]); const m = grupo(b, [0, -0.58, 0]); p(m, G.esf(0.065), c.pelo, [0, 0, 0], [0, 0, 0], [1, 0.8, 1]); garras(m, -0.06); brazos.push(b); manos.push(m); }
  const cab = grupo(tronco, [0, 0.86, 0.03]);
  p(cab, G.esf(0.21), c.pelo, [0, 0, 0], [0, 0, 0], [1.05, 0.95, 0.95]);
  p(cab, G.esf(0.17), c.cara, [0, -0.02, 0.1], [0, 0, 0], [1.05, 0.85, 0.7], 0.02);
  p(cab, G.esf(0.035), 0x2a1e16, [0, -0.045, 0.215], [0, 0, 0], [1.3, 0.85, 0.8], 0.012);
  const bocaM = p(cab, G.esf(0.04), 0x5a1a24, [0, -0.1, 0.19], [0, 0, 0], [1.6, 0.3, 0.5], 0.012);
  const ojos = []; for (const s of [-1, 1]) { const oj = grupo(cab, [s * 0.08, 0.015, 0.195]); p(oj, G.esf(0.05, 16, 12), c.mascara, [s * 0.012, -0.012, -0.012], [0, 0, s * 0.5], [1.45, 0.85, 0.35], 0); p(oj, G.esf(0.028), 0x111111, [0, 0, 0], [0, 0, 0], [1, 1, 0.7], 0); p(oj, G.esf(0.009), 0xffffff, [0.008, 0.01, 0.02], [0, 0, 0], [1, 1, 1], 0); ojos.push(oj); }
  const cejas = []; for (const s of [-1, 1]) { const ce = grupo(cab, [s * 0.08, 0.075, 0.19], [0, 0, -s * 0.12]); p(ce, G.caja(0.07, 0.016, 0.016), 0x3a2418, [0, 0, 0], [0, 0, 0], [1, 1, 1], 0); cejas.push(ce); }
  const algas = grupo(tronco); [[0, 0.62, -0.18], [0.12, 0.45, -0.2], [-0.14, 0.5, -0.17], [0.05, 0.3, -0.19], [0, 1.02, -0.08], [0.1, 0.95, 0.05], [-0.18, 0.7, 0.05], [0.2, 0.55, 0.04]].forEach(([x, y, z], k) => p(algas, G.esf(0.07 + (k % 3) * 0.02, 10, 8), k % 2 ? 0x6fae3e : 0x89c24a, [x, y, z], [0, 0, 0], [1, 0.45, 1], 0.012));
  algas.visible = false;
  return { r, tronco, piernas, brazos, manos, cab, bocaM, boca: bocaM, ojos, cejas, algas };
}

// ---------- pulpo goofy: cabezón, ojos saltones, 8 brazos de 6 tramos que se enroscan. Mira hacia +z ----------
// brazos[k] = lista de tramos (grupos anidados); rotar tramo.rotation.z enrosca. piel = mallas a recolorear con pintar().
export function pulpo(padre, o = {}) {
  const c = Object.assign({ cuerpo: 0xe8665a, claro: 0xf6b3a6, escala: 1 }, o);
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const tronco = grupo(r); const piel = [];
  const pp = (...a) => { const g = p(...a); piel.push(g.userData.mesh); return g; };
  const cab = grupo(tronco, [0, 0.62, 0]);
  pp(cab, G.esf(0.42, 24, 18), c.cuerpo, [0, 0.22, -0.04], [-0.25, 0, 0], [1, 1.25, 1.05]);
  pp(cab, G.esf(0.33, 20, 14), c.cuerpo, [0, -0.08, 0.04], [0, 0, 0], [1.15, 0.8, 1.05]);
  for (let k = 0; k < 5; k++) p(cab, G.esf(0.035, 8, 6), c.claro, [-0.2 + k * 0.1, 0.42 + (k % 2) * 0.06, 0.28 - Math.abs(k - 2) * 0.04], [0, 0, 0], [1, 1, 0.5], 0);
  const ojos = []; for (const s of [-1, 1]) { const oj = grupo(cab, [s * 0.16, 0.05, 0.3]); p(oj, G.esf(0.14, 18, 14), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1.15, 0.8], 0.025); const pu = p(oj, G.esf(0.06, 12, 10), 0x111111, [s * -0.02, -0.01, 0.1], [0, 0, 0], [1, 1, 0.6], 0); p(pu, G.esf(0.018, 8, 6), 0xffffff, [0.02, 0.025, 0.035], [0, 0, 0], [1, 1, 1], 0); oj.userData.pupila = pu; ojos.push(oj); }
  const bocaM = p(cab, G.cil(0.055, 0.07, 0.12, 14), 0xb83a3a, [0, -0.17, 0.33], [Math.PI / 2, 0, 0], [1, 1, 1], 0.02);
  p(bocaM, G.esf(0.045, 10, 8), 0x3a0f14, [0, -0.06, 0], [0, 0, 0], [1, 0.3, 1], 0);
  const brazos = [];
  for (let k = 0; k < 8; k++) {
    const an = (k + 0.5) / 8 * Math.PI * 2;
    const base = grupo(tronco, [Math.sin(an) * 0.2, 0.42, Math.cos(an) * 0.2], [0, an - Math.PI / 2, 0]);
    const segs = []; let pad = base;
    for (let j = 0; j < 6; j++) {
      const L = 0.15 - j * 0.012, rr = 0.075 - j * 0.01;
      const sg = grupo(pad, j ? [segs[j - 1].userData.L, 0, 0] : [0, 0, 0]); sg.userData.L = L;
      pp(sg, G.cil(rr * 0.85, rr, L + 0.03, 10), c.cuerpo, [L / 2, 0, 0], [0, 0, Math.PI / 2], [1, 1, 1], 0.025);
      if (j < 4) p(sg, G.esf(rr * 0.45, 8, 6), c.claro, [L / 2, -rr * 0.8, 0], [0, 0, 0], [1, 0.4, 1], 0);
      segs.push(sg); pad = sg;
    }
    segs[0].rotation.z = -0.9; brazos.push(segs);
  }
  return { r, tronco, cab, ojos, bocaM, boca: bocaM, brazos, piel, color: c.cuerpo };
}
// ---------- pavo real goofy. Mira hacia +z. abrirCola(B, k): 0 = cola cerrada hacia atrás, 1 = abanico abierto ----------
export function pavo(padre, o = {}) {
  const c = Object.assign({ cuerpo: 0x1f5fbf, cuello: 0x2a78d8, cola: 0x2e8b57, hembra: false, escala: 1 }, o);
  const r = grupo(padre); r.scale.setScalar(c.escala);
  const tronco = grupo(r);
  p(tronco, G.esf(1, 20, 14), c.cuerpo, [0, 0.62, 0], [0, 0, 0], [0.3, 0.34, 0.4]);
  const alas = []; for (const s of [-1, 1]) { const al = grupo(tronco, [s * 0.27, 0.68, -0.02]); p(al, G.esf(1, 14, 10), c.hembra ? 0x6e5e44 : 0x9c8a62, [s * 0.02, -0.05, -0.08], [0.3, 0, 0], [0.07, 0.2, 0.3], 0.025); alas.push(al); }
  const patas = []; for (const s of [-1, 1]) { const pa = grupo(r, [s * 0.11, 0.36, 0]); p(pa, G.cil(0.03, 0.025, 0.36, 8), 0x9a958e, [0, -0.18, 0]); for (const a of [-0.5, 0, 0.5]) p(pa, G.caja(0.025, 0.02, 0.13), 0x9a958e, [Math.sin(a) * 0.05, -0.36, Math.cos(a) * 0.05], [0, a, 0], [1, 1, 1], 0.01); patas.push(pa); }
  const cuello = grupo(tronco, [0, 0.82, 0.18], [0.25, 0, 0]);
  p(cuello, G.cil(0.075, 0.11, 0.4, 14), c.cuello, [0, 0.18, 0]);
  const cab = grupo(cuello, [0, 0.42, 0], [-0.25, 0, 0]);
  p(cab, G.esf(0.14, 18, 14), c.cuello, [0, 0, 0], [0, 0, 0], [1, 1.05, 1.1]);
  const cresta = grupo(cab, [0, 0.12, -0.02]); for (let k = -2; k <= 2; k++) { const v = grupo(cresta, [0, 0, 0], [-0.15, 0, k * 0.22]); p(v, G.cil(0.007, 0.007, 0.16, 5), 0x1e1410, [0, 0.08, 0], [0, 0, 0], [1, 1, 1], 0); p(v, G.esf(0.03, 8, 6), c.cuello, [0, 0.17, 0], [0, 0, 0], [1, 1, 1], 0.012); }
  const ojos = []; for (const s of [-1, 1]) { const oj = grupo(cab, [s * 0.075, 0.03, 0.1]); p(oj, G.esf(0.075, 14, 10), 0xffffff, [0, 0, 0], [0, 0, 0], [1, 1.1, 0.7], 0.02); const pu = p(oj, G.esf(0.035, 10, 8), 0x111111, [0, 0, 0.05], [0, 0, 0], [1, 1, 0.6], 0); oj.userData.pupila = pu; ojos.push(oj); }
  p(cab, G.cono(0.04, 0.13, 10), 0xd9c9a0, [0, -0.02, 0.18], [Math.PI / 2, 0, 0], [1, 1, 0.8], 0.015);
  const bocaM = p(cab, G.cono(0.03, 0.09, 8), 0xc9b78a, [0, -0.055, 0.16], [Math.PI / 2 + 0.25, 0, 0], [1, 1, 0.6], 0.01);
  // cola: plumas en abanico; cada una con su ojito
  const cola = grupo(tronco, [0, 0.62, -0.22]); const plumas = [];
  const N = c.hembra ? 7 : 15, L = c.hembra ? 0.45 : 1.25;
  for (let i = 0; i < N; i++) { const pl = grupo(cola); const pz = (i % 2) * -0.015;
    p(pl, G.esf(1, 12, 8), c.hembra ? 0x7a6a4e : c.cola, [0, L * 0.5, pz], [0, 0, 0], [0.11, L * 0.5, 0.02], 0.02);
    if (!c.hembra) { p(pl, G.esf(0.1, 14, 10), 0xd8b23a, [0, L * 0.86, pz + 0.02], [0, 0, 0], [1, 1.2, 0.2], 0); p(pl, G.esf(0.065, 12, 8), 0x2aa5c9, [0, L * 0.86, pz + 0.035], [0, 0, 0], [1, 1.2, 0.2], 0); p(pl, G.esf(0.035, 10, 8), 0x14233f, [0, L * 0.86, pz + 0.045], [0, 0, 0], [1, 1.2, 0.2], 0); }
    plumas.push(pl); }
  const B = { r, tronco, cab, cuello, cresta, ojos, bocaM, boca: bocaM, alas, patas, cola, plumas, hembra: c.hembra };
  abrirCola(B, 0); return B;
}
export function abrirCola(B, k, temblor = 0) {
  const N = B.plumas.length, abre = 0.25 + 1.2 * k;
  B.plumas.forEach((pl, i) => { const u = N > 1 ? i / (N - 1) - 0.5 : 0; pl.rotation.set(0, 0, -u * 2 * abre + temblor * Math.sin(i * 1.7 + temblor * 40) * 0.05); pl.position.z = -Math.abs(u) * 0.05; });
  B.cola.rotation.x = -(1 - k) * 1.25;   // cerrada: tendida hacia atrás
}
export function pintar(B, color) { const m = mat(color); B.piel.forEach(x => x.material = m); }

export function signo(padre, color = 0xe63946) { const g = grupo(padre); p(g, G.caja(0.09, 0.3, 0.09), color, [0, 0.22, 0]); p(g, G.esf(0.055), color, [0, 0, 0]); return g; }
// corazón 3D
export function corazon(padre, color = 0xff2e63) { const g = grupo(padre); for (const s of [-1, 1]) p(g, G.esf(0.12), color, [s * 0.085, 0.05, 0]); p(g, G.cono(0.17, 0.25, 4), color, [0, -0.1, 0], [Math.PI, Math.PI / 4, 0], [1, 1, 0.7]); return g; }
// cartel de madera con texto (canvas)
export function cartel(padre, lineas) {
  const g = grupo(padre); for (const x of [-0.9, 0.9]) p(g, G.cil(0.06, 0.06, 1.8), 0x7a4e2c, [x, 0.9, 0]);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const k = cv.getContext('2d');
  k.fillStyle = '#B98149'; k.fillRect(0, 0, 1024, 512); k.textAlign = 'center'; k.font = `92px ${letra.f}`; k.fillStyle = '#FFF4D6';
  lineas.forEach(([t, col, tam], i) => { let z = tam || 92; k.font = `${z}px ${letra.f}`; const an = k.measureText(t).width; if (an > 940) { z = Math.floor(z * 940 / an); k.font = `${z}px ${letra.f}`; } k.fillStyle = col || '#FFF4D6'; k.fillText(t, 512, 150 + i * 120); });  // encoge si no cabe
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  p(g, G.caja(2.3, 1.15, 0.08), 0x7a4e2c, [0, 1.9, -0.02]);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.1), new THREE.MeshBasicMaterial({ map: tx })); m.position.set(0, 1.9, 0.03); g.add(m);
  return g;
}
// vida: parpadeo cada ~3,5 s (con desfase por personaje) y cámara con un pelín de movimiento a mano
export function vida(B, t, f = 0) { if (!B || !B.ojos) return; const ph = ((t + f * 1.37) % 3.6); const k = ph < 0.13 ? 0.12 : 1; B.ojos.forEach(o => o.scale.y = k * o.scale.x); }
export function camVida(cam, t, k = 1) { cam.position.x += 0.018 * k * Math.sin(t * 0.83); cam.position.y += 0.012 * k * Math.sin(t * 1.17 + 1); cam.rotation.z += 0.004 * k * Math.sin(t * 0.61); }
// utilidades de tiempo
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const suave = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const tramo = (t, a, b) => suave((t - a) / (b - a));
export const osc = (t, per, amp = 1, fase = 0) => amp * Math.sin(2 * Math.PI * (t / per + fase));
