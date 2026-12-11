// LF03 Impuestos de los ricos: sets P (Madrid café-bar), Q (Víctor's glass office high up), R (bank hall inside),
// S (notary's office). Same rules as sets2.ts: open stage rooms around their own ORIGIN, shell casts no shadow, props do.
// Brand grade (B/N + gold + green): nothing here is money, so no saturated gold-yellow or green paint anywhere.
import * as THREE from "three";
import { Batch, boxGeo, quad, V, lam } from "./build";
import { ctex, stoneHD } from "./paint";
import { room } from "./sets2";

const INK = "#221f2e";
const flat = (key: string, color: string, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => ({ color, ...extra }));
const text = (g: CanvasRenderingContext2D, t: string, x: number, y: number, font: string, fill: string, stroke = INK, lw = 8) => {
  g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
  if (lw) { g.strokeStyle = stroke; g.lineWidth = lw; g.strokeText(t, x, y); }
  g.fillStyle = fill; g.fillText(t, x, y);
};

const tex = {
  checker: (key: string, a: string, b: string, n = 8) => ctex(key, 512, 512, (g, r) => {
    const s = 512 / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
    for (let k = 0; k < 120; k++) { g.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.05})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 30, 1 + r() * 3); }
    g.strokeStyle = "rgba(30,30,40,0.35)"; g.lineWidth = 2;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 512); g.moveTo(0, i * s); g.lineTo(512, i * s); g.stroke(); }
  }),
  azulejo: () => ctex("barAzulejo", 512, 256, (g) => { // white tiles with a blue-grey corner pattern, 8 x 4 tiles
    g.fillStyle = "#f1efe8"; g.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) {
      const x = i * 64, y = j * 64; g.fillStyle = "#3f5a86";
      for (const [cx, cy] of [[x, y], [x + 64, y], [x, y + 64], [x + 64, y + 64]]) { g.beginPath(); g.arc(cx, cy, 14, 0, 7); g.fill(); }
      g.strokeStyle = "#c9c6bd"; g.lineWidth = 3; g.strokeRect(x, y, 64, 64);
    }
    g.fillStyle = "#3f5a86"; g.fillRect(0, 0, 512, 10); // border row on top
  }),
  street: () => ctex("barStreetMadrid", 512, 384, (g) => { // Madrid block across the street: cream plaster, iron balconies
    g.fillStyle = "#bcd2e6"; g.fillRect(0, 0, 512, 384);
    g.fillStyle = "#e2d6bf"; g.fillRect(0, 40, 512, 300);
    for (let y = 70; y < 300; y += 80) for (let x = 24; x < 512; x += 96) {
      g.fillStyle = "#4a556a"; g.fillRect(x, y, 40, 56); g.strokeStyle = "#f6f1e6"; g.lineWidth = 5; g.strokeRect(x, y, 40, 56);
      g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x - 8, y + 40, 56, 22); for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(x - 8 + k * 9, y + 40); g.lineTo(x - 8 + k * 9, y + 62); g.stroke(); }
    }
    g.fillStyle = "#9a9892"; g.fillRect(0, 330, 512, 54);
  }),
  barSign: () => ctex("barSignEsquina", 1024, 160, (g) => {
    g.fillStyle = "#7a2630"; g.fillRect(0, 0, 1024, 160); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 1014, 150);
    text(g, "CAFETERÍA LA ESQUINA", 512, 84, "bold 76px Georgia, serif", "#f4eee0");
  }),
  skyline: () => ctex("torreSkyline", 1024, 512, (g, r) => { // city seen from a high floor: roofs below the horizon, haze
    const sk = g.createLinearGradient(0, 0, 0, 300); sk.addColorStop(0, "#9fc0de"); sk.addColorStop(1, "#dfe7ee");
    g.fillStyle = sk; g.fillRect(0, 0, 1024, 512);
    for (const [base, col, hmax] of [[250, "#b7c0cb", 80], [300, "#8f99a6", 140], [360, "#6a7381", 200]] as const) {
      for (let x = -20; x < 1024;) {
        const w = 30 + r() * 60, h = 30 + r() * hmax; g.fillStyle = col; g.fillRect(x, base - h, w, 512);
        g.fillStyle = "rgba(255,255,255,0.25)"; for (let wy = base - h + 8; wy < 512; wy += 14) for (let wx = x + 5; wx < x + w - 6; wx += 10) if (r() > 0.4) g.fillRect(wx, wy, 4, 6);
        x += w + 4;
      }
    }
    g.fillStyle = "rgba(223,231,238,0.35)"; g.fillRect(0, 0, 1024, 512);
  }),
  chart: () => ctex("torreChart", 512, 288, (g) => { // wall screen: a share price that only goes up (white on black)
    g.fillStyle = "#101216"; g.fillRect(0, 0, 512, 288);
    g.strokeStyle = "#2c3038"; g.lineWidth = 2; for (let y = 40; y < 288; y += 48) { g.beginPath(); g.moveTo(20, y); g.lineTo(492, y); g.stroke(); }
    g.strokeStyle = "#f2f2f2"; g.lineWidth = 7; g.lineJoin = "round"; g.beginPath();
    const pts = [[30, 250], [80, 236], [120, 242], [170, 205], [220, 214], [270, 170], [320, 150], [360, 160], [410, 100], [470, 46]];
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    text(g, "▲ +9.900 %", 380, 250, "bold 34px Arial, sans-serif", "#f2f2f2", INK, 0);
  }),
  bankSign: () => ctex("bancoinSign", 1024, 160, (g) => {
    g.fillStyle = "#1f2a3a"; g.fillRect(0, 0, 1024, 160); g.strokeStyle = "#d9d6cf"; g.lineWidth = 8; g.strokeRect(12, 12, 1000, 136);
    text(g, "BANCO CENTRAL DE CRÉDITO", 512, 84, "bold 66px Georgia, serif", "#efe9dc");
  }),
  vault: () => ctex("bancoinVault", 512, 512, (g) => { // round vault door: rings, bolts, spoked wheel
    g.fillStyle = "#00000000"; g.clearRect(0, 0, 512, 512);
    g.fillStyle = "#6c727c"; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke();
    g.fillStyle = "#8a919b"; g.beginPath(); g.arc(256, 256, 200, 0, 7); g.fill(); g.stroke();
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; g.fillStyle = "#4a4f58"; g.beginPath(); g.arc(256 + Math.cos(a) * 226, 256 + Math.sin(a) * 226, 10, 0, 7); g.fill(); }
    g.strokeStyle = "#3a3e46"; g.lineWidth = 22; g.lineCap = "round";
    for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI; g.beginPath(); g.moveTo(256 - Math.cos(a) * 110, 256 - Math.sin(a) * 110); g.lineTo(256 + Math.cos(a) * 110, 256 + Math.sin(a) * 110); g.stroke(); }
    g.fillStyle = "#3a3e46"; g.beginPath(); g.arc(256, 256, 34, 0, 7); g.fill();
  }),
  clock: () => ctex("lf03Clock", 256, 256, (g) => {
    g.fillStyle = "#f7f3ea"; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill(); g.stroke();
    g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 56); g.stroke();
    g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(84, 150); g.stroke();
  }),
  notPaper: () => ctex("notariaPaper", 512, 512, (g) => { // muted grey-blue damask
    g.fillStyle = "#b9c0c8"; g.fillRect(0, 0, 512, 512);
    for (let y = 0; y < 512; y += 64) for (let x = (y / 64) % 2 ? 32 : 0; x < 512; x += 64) { g.fillStyle = "#a7afb9"; g.beginPath(); g.ellipse(x + 16, y + 32, 10, 18, 0, 0, 7); g.fill(); }
  }),
  wains: () => ctex("notariaWains", 512, 256, (g) => {
    g.fillStyle = "#5a3a26"; g.fillRect(0, 0, 512, 256); g.strokeStyle = "#3e2618"; g.lineWidth = 6;
    for (let x = 16; x < 512; x += 128) g.strokeRect(x, 28, 96, 200);
    g.fillStyle = "#6e4a32"; g.fillRect(0, 0, 512, 14);
  }),
  portrait: () => ctex("notariaPortrait", 256, 320, (g) => { // Víctor's framed photo: turtleneck + glasses silhouette
    g.fillStyle = "#d9d4c8"; g.fillRect(0, 0, 256, 320);
    g.fillStyle = "#1c1c22"; g.beginPath(); g.ellipse(128, 300, 100, 90, 0, Math.PI, 0); g.fill(); g.fillRect(100, 196, 56, 40);
    g.fillStyle = "#f2ece0"; g.beginPath(); g.ellipse(128, 140, 62, 72, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    g.lineWidth = 7; g.strokeRect(84, 120, 36, 24); g.strokeRect(136, 120, 36, 24); g.beginPath(); g.moveTo(120, 130); g.lineTo(136, 130); g.stroke();
    g.beginPath(); g.arc(128, 172, 18, 0.2, Math.PI - 0.2); g.stroke();
  }),
  greyPlanks: () => ctex("notariaPlanks", 512, 512, (g, r) => {
    for (let y = 0; y < 512; y += 64) { g.fillStyle = ["#8a8580", "#7d7873", "#948f89"][(y / 64) % 3]; g.fillRect(0, y, 512, 64); g.fillStyle = "#4a4642"; g.fillRect(0, y, 512, 3); const cut = r() * 512; g.fillRect(cut, y, 3, 64); }
    for (let i = 0; i < 60; i++) { g.strokeStyle = "rgba(60,55,50,0.15)"; g.beginPath(); const y = r() * 512; g.moveTo(0, y); g.lineTo(512, y + (r() - 0.5) * 6); g.stroke(); }
  }),
  books: (key: string) => ctex(key, 512, 128, (g, r) => { // one shelf of book spines (no green, no gold: brand grade)
    g.fillStyle = "#3e2618"; g.fillRect(0, 0, 512, 128);
    const cols = ["#7a2630", "#2f4a7a", "#6b5040", "#9a9286", "#3a3a44", "#8a4a3a", "#c9c2b4"];
    for (let x = 4; x < 508;) { const w = 14 + r() * 18, h = 80 + r() * 44; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, 128 - h, w, h); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, 128 - h, w, h); x += w + 1; }
  }),
};

const steel = () => flat("lf03Steel", "#a7adb5"), dark = () => flat("lf03Dark", "#26242a"), white = () => flat("lf03White", "#f4f1ea");
const cup = (b: Batch, P: (x: number, y: number, z: number) => THREE.Vector3, x: number, y: number, z: number) => {
  b.add(new THREE.CylinderGeometry(0.09, 0.08, 0.015, 16).translate(P(x, y, z).x, P(x, y, z).y + 0.008, P(x, y, z).z), white()); // saucer
  b.add(new THREE.CylinderGeometry(0.045, 0.035, 0.07, 14).translate(P(x, y, z).x, P(x, y, z).y + 0.05, P(x, y, z).z), white());
};

// ---------------- P: Madrid café-bar (Carlos) ----------------
export const buildBar = (root: THREE.Object3D) => {
  const floor = lam("barFloor", () => ({ map: tex.checker("barFloorTex", "#e9e6df", "#2b2a30") }));
  const wall = flat("barWall", "#e6dcc6");
  const r = room("bar", 10, 8, 3.6, floor, wall, "#efe8d8"), { P, box, props: b, onBack } = r;
  const azul = lam("barAzulejo", () => ({ map: tex.azulejo() }));
  // tiled dado 1.3 m high on back and side walls
  b.add(quad(P(-5, 0, -3.98), P(5, 0, -3.98), P(5, 1.3, -3.98), P(-5, 1.3, -3.98), 2.5, 1), azul);
  b.add(quad(P(-4.98, 0, 4), P(-4.98, 0, -4), P(-4.98, 1.3, -4), P(-4.98, 1.3, 4), 2, 1), azul);
  b.add(quad(P(4.98, 0, -4), P(4.98, 0, 4), P(4.98, 1.3, 4), P(4.98, 1.3, -4), 2, 1), azul);
  onBack(-2.4, 2.75, 2.4, 3.3, lam("barSignEsquina", () => ({ map: tex.barSign() })));
  onBack(-1.6, 1.55, 1.6, 2.55, flat("barMirror", "#c9d3dc")); box(-1.7, 1.48, -3.99, 1.7, 2.62, -3.95, flat("barTrim", "#4a2c1a")); onBack(-1.6, 1.55, 1.6, 2.55, flat("barMirror", "#c9d3dc"), 0.05);
  // back counter with the espresso machine, cash register, bottles on two shelves, hams hanging
  const wood = flat("barWood", "#6a4128"), top = flat("barTop", "#3a3840");
  box(-4.6, 0, -3.95, 4.6, 0.95, -3.3, wood); box(-4.65, 0.95, -3.98, 4.65, 1.0, -3.25, top);
  box(-3.2, 1.0, -3.85, -1.9, 1.55, -3.35, steel()); box(-3.15, 1.55, -3.8, -1.95, 1.62, -3.4, dark()); // espresso machine + cup tray
  for (const x of [-2.9, -2.55, -2.2]) b.add(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 10).translate(P(x, 1.1, -3.3).x, P(x, 1.1, -3.3).y, P(x, 1.1, -3.3).z), dark()); // group heads
  for (const x of [-3.05, -2.75, -2.45, -2.15]) cup(b, P, x, 1.62, -3.6);
  box(2.4, 1.0, -3.8, 3.1, 1.35, -3.35, dark()); box(2.45, 1.35, -3.75, 3.05, 1.55, -3.6, flat("barTill", "#5a5f68")); // cash register
  for (const y of [1.75, 2.25]) for (const s of [-1, 1]) {
    box(s > 0 ? 1.9 : -4.6, y - 0.04, -3.98, s > 0 ? 4.6 : -1.9, y, -3.7, wood);
    for (let k = 0; k < 9; k++) {
      const x = (s > 0 ? 2.05 : -4.45) + k * 0.28, h = 0.3 + ((k * 7) % 3) * 0.05, col = ["#7a2630", "#d9d6cf", "#3a3e48", "#8a4a3a", "#a7c0d6"][(k + (y > 2 ? 2 : 0)) % 5];
      b.add(new THREE.CylinderGeometry(0.045, 0.06, h, 10).translate(P(x, y + h / 2, -3.84).x, P(x, y + h / 2, -3.84).y, P(x, y + h / 2, -3.84).z), flat("bottle" + col, col));
    }
  }
  const ham = flat("barHam", "#b07a5a"), hamEnd = flat("barHamEnd", "#e8d6c2");
  for (const x of [-4.2, -3.7, 3.5, 4.1]) { // jamones hanging from the beam, hoof up
    const c = P(x, 2.75, -3.55);
    b.add(new THREE.SphereGeometry(0.2, 12, 10).scale(1, 1.2, 0.8).translate(c.x, c.y - 0.12, c.z), ham); // ham: fat round end down,
    b.add(new THREE.ConeGeometry(0.17, 0.5, 12).scale(1, 1, 0.8).translate(c.x, c.y + 0.2, c.z), ham); //   tapering to the hoof
    b.add(new THREE.CylinderGeometry(0.035, 0.05, 0.3, 8).translate(c.x, c.y + 0.45, c.z), hamEnd);
    b.add(new THREE.CylinderGeometry(0.008, 0.008, 0.25, 6).translate(c.x, c.y + 0.72, c.z), dark());
  }
  box(-4.8, 3.2, -3.7, 4.8, 3.28, -3.5, wood); // the beam
  // main bar: wooden front, dark top, napkin holders and cups for the customers
  box(-3.6, 0, -3.3, 2.6, 0.25, -1.25, flat("barDuck", "#4a4642")); // raised duckboard behind the bar: the waiter stands 25 cm up
  box(-3.6, 0, -1.25, 2.6, 1.05, -0.6, wood); box(-3.7, 1.05, -1.3, 2.7, 1.12, -0.5, top);
  box(-3.6, 0, -0.62, 2.6, 0.12, -0.55, flat("barFoot", "#8a8e96")); // foot rail
  for (const x of [-2.6, -0.4, 1.8]) { box(x - 0.08, 1.12, -0.95, x + 0.08, 1.26, -0.85, white()); cup(b, P, x + 0.35, 1.12, -0.75); }
  for (const x of [-2.9, -1.6, -0.3, 1.0, 2.2]) { // stools
    const c = P(x, 0, 0.1);
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.75, 8).translate(c.x, c.y + 0.375, c.z), steel());
    b.add(new THREE.CylinderGeometry(0.22, 0.25, 0.02, 14).translate(c.x, c.y + 0.01, c.z), steel());
    b.add(new THREE.CylinderGeometry(0.2, 0.18, 0.08, 16).translate(c.x, c.y + 0.79, c.z), flat("barStool", "#7a2630"));
  }
  for (const [x, z] of [[-3.9, 2.3], [3.8, 2.1]] as const) { // small marble tables + two chairs each
    const c = P(x, 0, z);
    b.add(new THREE.CylinderGeometry(0.35, 0.35, 0.03, 20).translate(c.x, c.y + 0.75, c.z), flat("barMarble", "#e9e6df"));
    b.add(new THREE.CylinderGeometry(0.03, 0.03, 0.74, 8).translate(c.x, c.y + 0.37, c.z), dark());
    b.add(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 12).translate(c.x, c.y + 0.01, c.z), dark());
    cup(b, P, x + 0.1, 0.765, z);
    for (const s of [-1, 1]) { box(x + s * 0.55 - 0.2, 0.45, z - 0.2, x + s * 0.55 + 0.2, 0.5, z + 0.2, wood); box(x + s * 0.75 - 0.03, 0.5, z - 0.2, x + s * 0.75 + 0.03, 0.95, z + 0.2, wood);
      for (const [lx, lz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) box(x + s * 0.55 + lx - 0.02, 0, z + lz - 0.02, x + s * 0.55 + lx + 0.02, 0.45, z + lz + 0.02, wood); }
  }
  // street window on the left wall, three pendant lamps, a clock
  b.add(quad(P(-4.96, 1.35, 1.6), P(-4.96, 1.35, -1.6), P(-4.96, 3.0, -1.6), P(-4.96, 3.0, 1.6)), lam("barStreetMadrid", () => ({ map: tex.street() })));
  for (const [z0, z1, y0, y1] of [[-1.7, 1.7, 1.28, 1.38], [-1.7, 1.7, 3.0, 3.1], [-1.7, -1.6, 1.28, 3.1], [1.6, 1.7, 1.28, 3.1], [-0.04, 0.04, 1.38, 3.0]]) box(-4.98, y0, z0, -4.88, y1, z1, wood);
  for (const x of [-2.4, -0.5, 1.4]) {
    const c = P(x, 2.3, -0.9); // low enough that the shades sit under the sign, not over it
    b.add(new THREE.CylinderGeometry(0.008, 0.008, 1.3, 6).translate(c.x, c.y + 0.65, c.z), dark());
    b.add(new THREE.ConeGeometry(0.22, 0.2, 18, 1, true).translate(c.x, c.y - 0.05, c.z), flat("barLamp", "#2b2a30", { side: THREE.DoubleSide }));
    b.add(new THREE.SphereGeometry(0.06, 10, 8).translate(c.x, c.y - 0.14, c.z), flat("barBulb", "#fff6e6", { emissive: new THREE.Color("#fff1d6"), emissiveIntensity: 0.8 }));
  }
  b.add(quad(P(4.97, 2.1, 0.6), P(4.97, 2.1, 1.4), P(4.97, 2.9, 1.4), P(4.97, 2.9, 0.6)), lam("lf03Clock", () => ({ map: tex.clock(), alphaTest: 0.5 })));
  r.done(root);
};

// ---------------- Q: Víctor's office, top floor of a glass tower ----------------
export const buildTower = (root: THREE.Object3D) => {
  const floor = lam("torreFloor", () => ({ map: tex.checker("torreFloorTex", "#3c3c44", "#45454e", 6) }));
  const r = room("torre", 12, 9, 3.8, floor, flat("torreWall", "#d4d2cc"), "#e8e6e0"), { P, box, props: b } = r;
  // the back wall is all glass: skyline behind dark mullions
  b.add(quad(P(-6, 0, -4.46), P(6, 0, -4.46), P(6, 3.8, -4.46), P(-6, 3.8, -4.46)), lam("torreSkyline", () => ({ map: tex.skyline() })));
  const mull = flat("torreMullion", "#2a2c32");
  for (let x = -6; x <= 6.01; x += 2) box(x - 0.05, 0, -4.48, x + 0.05, 3.8, -4.38, mull);
  box(-6, 0, -4.48, 6, 0.12, -4.36, mull); box(-6, 3.7, -4.48, 6, 3.8, -4.36, mull);
  // left wall: dark wood panels; right wall: the big screen with the share price
  const walnut = flat("torreWalnut", "#4a3326");
  for (let z = -4.4; z < 4.4; z += 1.1) box(-5.99, 0, z + 0.02, -5.9, 3.8, z + 1.08, walnut);
  b.add(quad(P(5.9, 1.2, -3.0), P(5.9, 1.2, -0.2), P(5.9, 2.78, -0.2), P(5.9, 2.78, -3.0)), lam("torreChart", () => ({ map: tex.chart() })));
  box(5.92, 1.12, -3.08, 5.99, 2.86, -0.12, dark());
  // desk (dark top on two slab legs), laptop, lamp, executive chair behind
  const desk = flat("torreDesk", "#2e2a2a");
  box(-1.6, 0.74, -2.0, 1.6, 0.8, -0.9, desk); box(-1.55, 0, -1.95, -1.4, 0.74, -0.95, desk); box(1.4, 0, -1.95, 1.55, 0.74, -0.95, desk);
  box(0.75, 0.8, -1.7, 1.4, 0.82, -1.25, flat("torreLaptop", "#9aa0a8")); // laptop base, right of Víctor
  b.add(quad(P(0.75, 0.82, -1.7), P(1.4, 0.82, -1.7), P(1.4, 1.22, -1.78), P(0.75, 1.22, -1.78)), flat("torreLaptopLid", "#9aa0a8", { side: THREE.DoubleSide }));
  b.add(new THREE.CylinderGeometry(0.1, 0.12, 0.03, 14).translate(P(-1.2, 0.8, -1.7).x, P(-1.2, 0.8, -1.7).y + 0.015, P(-1.2, 0.8, -1.7).z), dark());
  b.add(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 6).translate(P(-1.2, 1.03, -1.7).x, P(-1.2, 1.03, -1.7).y, P(-1.2, 1.03, -1.7).z), dark());
  b.add(new THREE.ConeGeometry(0.13, 0.16, 14, 1, true).translate(P(-1.2, 1.28, -1.7).x, P(-1.2, 1.28, -1.7).y, P(-1.2, 1.28, -1.7).z), flat("torreLampShade", "#d9d6cf", { side: THREE.DoubleSide }));
  const leather = flat("torreLeather", "#6a6a72"); // grey, so Víctor's black roll-neck reads against it
  box(-0.4, 0.42, -3.05, 0.4, 0.55, -2.4, leather); box(-0.4, 0.55, -3.1, 0.4, 1.45, -2.95, leather); // chair seat + high back
  b.add(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 8).translate(P(0, 0.21, -2.72).x, P(0, 0.21, -2.72).y, P(0, 0.21, -2.72).z), steel());
  b.add(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 5).translate(P(0, 0.03, -2.72).x, P(0, 0.03, -2.72).y, P(0, 0.03, -2.72).z), steel());
  // mini fridge (the empty-fridge gag), leather sofa + glass coffee table, sculpture on a plinth
  box(3.9, 0, -4.2, 4.6, 0.9, -3.55, white()); box(4.5, 0.3, -3.56, 4.54, 0.75, -3.5, steel());
  box(-5.4, 0, 0.6, -3.4, 0.45, 1.5, leather); box(-5.4, 0.45, 1.35, -3.4, 0.95, 1.5, leather); box(-5.5, 0, 0.6, -5.3, 0.7, 1.5, leather); box(-3.5, 0, 0.6, -3.3, 0.7, 1.5, leather);
  box(-5.0, 0.38, -0.6, -3.8, 0.42, 0.2, flat("torreGlass", "#b9c6d0")); for (const [x, z] of [[-4.95, -0.55], [-3.85, -0.55], [-4.95, 0.15], [-3.85, 0.15]]) box(x - 0.02, 0, z - 0.02, x + 0.02, 0.38, z + 0.02, steel());
  box(2.6, 0, -3.9, 3.2, 1.0, -3.3, white());
  b.add(new THREE.TorusKnotGeometry(0.18, 0.05, 64, 8).translate(P(2.9, 1.3, -3.6).x, P(2.9, 1.3, -3.6).y, P(2.9, 1.3, -3.6).z), flat("torreSculpt", "#3a3e48"));
  r.done(root);
};

// ---------------- R: bank hall (inside) ----------------
export const buildBankHall = (root: THREE.Object3D) => {
  const floor = lam("bancoinFloor", () => ({ map: tex.checker("bancoinFloorTex", "#e4e1da", "#5a5f68", 6) }));
  const stone = lam("bancoinStone", () => ({ map: stoneHD() }));
  const r = room("bancoin", 12, 9, 4.6, floor, stone, "#e6e1d6"), { P, box, props: b, onBack } = r;
  onBack(-4.6, 3.55, 1.6, 4.25, lam("bancoinSign", () => ({ map: tex.bankSign() })));
  b.add(quad(P(2.6, 0.3, -4.45), P(5.4, 0.3, -4.45), P(5.4, 3.1, -4.45), P(2.6, 3.1, -4.45)), lam("bancoinVault", () => ({ map: tex.vault(), transparent: true, alphaTest: 0.5 })));
  box(2.4, 0, -4.5, 5.6, 0.12, -4.0, flat("bancoinStep", "#8a8e96"));
  // counter: marble top on dark wood, glass screen with three teller windows (gaps), brass-free (grey metal frames)
  const wood = flat("bancoinWood", "#4a2c1a"), marble = flat("bancoinMarble", "#ecebe6"), frame = flat("bancoinFrame", "#3a3e48"), glass = flat("bancoinGlass", "#c6d4de", { transparent: true, opacity: 0.35 });
  box(-5.6, 0, -1.6, 1.8, 1.05, -0.9, wood); box(-5.7, 1.05, -1.65, 1.9, 1.12, -0.85, marble);
  for (const [x0, x1] of [[-5.6, -4.3], [-3.3, -2.5], [-1.5, -0.7], [0.3, 1.8]]) {
    box(x0, 1.12, -1.27, x0 + 0.06, 2.4, -1.21, frame); box(x1 - 0.06, 1.12, -1.27, x1, 2.4, -1.21, frame);
    b.add(quad(P(x0 + 0.06, 1.12, -1.24), P(x1 - 0.06, 1.12, -1.24), P(x1 - 0.06, 2.4, -1.24), P(x0 + 0.06, 2.4, -1.24)), glass);
  }
  box(-5.6, 2.4, -1.3, 1.8, 2.5, -1.18, frame);
  for (const x of [-3.8, -2.0, -0.2]) box(x - 0.5, 1.12, -1.3, x + 0.5, 1.2, -1.18, frame); // window sills under the gaps
  // columns, queue posts with rope, clock, a bench
  for (const x of [-5.2, 5.2]) {
    b.add(new THREE.CylinderGeometry(0.32, 0.36, 4.3, 20).translate(P(x, 2.15, 2.6).x, P(x, 2.15, 2.6).y, P(x, 2.15, 2.6).z), marble);
    box(x - 0.45, 0, 2.15, x + 0.45, 0.2, 3.05, marble); box(x - 0.45, 4.3, 2.15, x + 0.45, 4.5, 3.05, marble);
  }
  const rope = flat("bancoinRope", "#7a2630");
  for (const x of [-4.4, -2.9, -1.4]) { box(x - 0.04, 0, 0.6, x + 0.04, 0.95, 0.68, frame); b.add(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 12).translate(P(x, 0.02, 0.64).x, P(x, 0.02, 0.64).y, P(x, 0.02, 0.64).z), frame); }
  for (const x of [-4.4, -2.9]) box(x, 0.86, 0.62, x + 1.5, 0.9, 0.66, rope);
  b.add(quad(P(-5.98, 2.6, -0.4), P(-5.98, 2.6, -1.4), P(-5.98, 3.6, -1.4), P(-5.98, 3.6, -0.4)).rotateY(0), lam("lf03Clock", () => ({ map: tex.clock(), alphaTest: 0.5 })));
  box(3.0, 0, 1.0, 5.0, 0.45, 1.5, wood); box(3.0, 0.45, 1.4, 5.0, 0.9, 1.5, wood);
  r.done(root);
};

// ---------------- S: notary's office (the will) ----------------
export const buildNotary = (root: THREE.Object3D) => {
  const floor = lam("notariaFloor", () => ({ map: tex.greyPlanks() })); // planksHD is honey-yellow: the brand grade would keep it as gold
  const r = room("notaria", 10, 8, 3.6, floor, lam("notariaPaper", () => ({ map: tex.notPaper() })), "#e6e0d4"), { P, box, props: b, onBack } = r;
  const wains = lam("notariaWains", () => ({ map: tex.wains() }));
  b.add(quad(P(-5, 0, -3.98), P(5, 0, -3.98), P(5, 1.1, -3.98), P(-5, 1.1, -3.98), 2.5, 1), wains);
  b.add(quad(P(-4.98, 0, 4), P(-4.98, 0, -4), P(-4.98, 1.1, -4), P(-4.98, 1.1, 4), 2, 1), wains);
  b.add(quad(P(4.98, 0, -4), P(4.98, 0, 4), P(4.98, 1.1, 4), P(4.98, 1.1, -4), 2, 1), wains);
  const wood = flat("notariaWood", "#5a3a26");
  // bookshelves left and right of the portrait
  for (const [x0, x1] of [[-4.6, -2.0], [2.0, 4.6]]) {
    box(x0, 0, -3.98, x1, 2.9, -3.55, wood);
    for (let k = 0; k < 4; k++) b.add(quad(P(x0 + 0.08, 0.25 + k * 0.68, -3.54), P(x1 - 0.08, 0.25 + k * 0.68, -3.54), P(x1 - 0.08, 0.85 + k * 0.68, -3.54), P(x0 + 0.08, 0.85 + k * 0.68, -3.54)), lam("notariaBooks" + k, () => ({ map: tex.books("notariaBooksTex" + k) })));
  }
  onBack(-0.55, 1.75, 0.55, 3.1, lam("notariaPortrait", () => ({ map: tex.portrait() })), 0.1); box(-0.65, 1.65, -3.98, 0.65, 3.2, -3.93, flat("notariaFrame", "#2a1c14"));
  // the desk: papers, pen, stamp; the empty high-backed chair behind; two plain chairs for the heirs
  box(-1.4, 0.74, -1.6, 1.4, 0.82, -0.5, wood); box(-1.35, 0, -1.55, -0.9, 0.74, -0.55, wood); box(0.9, 0, -1.55, 1.35, 0.74, -0.55, wood);
  const paper = flat("notariaSheet", "#f4f1ea");
  for (let k = 0; k < 6; k++) box(-0.6 + k * 0.004, 0.82 + k * 0.006, -1.3, -0.1 + k * 0.004, 0.826 + k * 0.006, -0.95, paper);
  box(0.3, 0.82, -1.2, 0.7, 0.824, -0.9, paper);
  b.add(new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6).rotateZ(Math.PI / 2.3).translate(P(0.55, 0.84, -1.0).x, P(0.55, 0.84, -1.0).y, P(0.55, 0.84, -1.0).z), dark());
  box(0.9, 0.82, -1.35, 1.02, 0.9, -1.23, dark()); b.add(new THREE.SphereGeometry(0.04, 8, 6).translate(P(0.96, 0.95, -1.29).x, P(0.96, 0.95, -1.29).y, P(0.96, 0.95, -1.29).z), wood);
  const leather = flat("notariaLeather", "#6a2a2a");
  box(-0.4, 0.45, -2.6, 0.4, 0.58, -1.95, leather); box(-0.45, 0.58, -2.7, 0.45, 1.7, -2.55, leather);
  for (const [x, z] of [[-0.35, -2.55], [0.35, -2.55], [-0.35, -2.0], [0.35, -2.0]]) box(x - 0.03, 0, z - 0.03, x + 0.03, 0.45, z + 0.03, wood);
  for (const x of [-1.0, 1.0]) { // visitor chairs, backs toward the lens
    box(x - 0.25, 0.45, 0.2, x + 0.25, 0.5, 0.7, wood); box(x - 0.25, 0.5, 0.65, x + 0.25, 1.0, 0.7, wood);
    for (const [lx, lz] of [[-0.22, 0.23], [0.22, 0.23], [-0.22, 0.67], [0.22, 0.67]]) box(x + lx - 0.02, 0, lz - 0.02, x + lx + 0.02, 0.45, lz + 0.02, wood);
  }
  // window with curtains on the right wall, floor lamp, clock
  b.add(quad(P(4.96, 1.3, -1.6), P(4.96, 1.3, 1.0), P(4.96, 3.0, 1.0), P(4.96, 3.0, -1.6)).rotateY(0), lam("barStreetMadrid", () => ({ map: tex.street() })));
  const curtain = flat("notariaCurtain", "#7a2630");
  box(4.85, 1.1, -2.1, 4.95, 3.2, -1.55, curtain); box(4.85, 1.1, 0.95, 4.95, 3.2, 1.5, curtain); box(4.8, 3.2, -2.2, 4.95, 3.28, 1.6, wood);
  b.add(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 6).translate(P(-3.6, 0.8, -2.6).x, P(-3.6, 0.8, -2.6).y, P(-3.6, 0.8, -2.6).z), dark());
  b.add(new THREE.ConeGeometry(0.25, 0.3, 16, 1, true).translate(P(-3.6, 1.7, -2.6).x, P(-3.6, 1.7, -2.6).y, P(-3.6, 1.7, -2.6).z), flat("notariaShade", "#e8dcc4", { side: THREE.DoubleSide }));
  b.add(quad(P(-4.97, 2.3, 2.0), P(-4.97, 2.3, 1.2), P(-4.97, 3.1, 1.2), P(-4.97, 3.1, 2.0)).rotateY(0), lam("lf03Clock", () => ({ map: tex.clock(), alphaTest: 0.5 })));
  r.done(root);
};
