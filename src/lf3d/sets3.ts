// LF02 Lotería: sets M (English terraced street 2002 + private bank + bin lorry), N (Scottish coal yard),
// and the party dressing of the mansion (cars, string lights) when the preset variant is "fiesta".
// Same rules as sets.ts / sets2.ts: everything around its own ORIGIN, shell casts no shadow, props do.
import * as THREE from "three";
import { Batch, boxGeo, quad, V, lam } from "./build";
import { ctex, facadeHD, planksHD, roofHD } from "./paint";
import { ORIGIN, LF } from "./lf01";

const D0 = 6.0;
const INK = "#221f2e";
const flat = (key: string, color: string, extra: THREE.MeshLambertMaterialParameters = {}) => lam(key, () => ({ color, ...extra }));

const tex = {
  asphalt: () => ctex("ukAsphalt", 512, 512, (g, r) => {
    g.fillStyle = "#55575e"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "30,30,36" : "120,122,130"},${0.08 + r() * 0.1})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); }
  }),
  paving: () => ctex("ukPaving", 512, 512, (g, r) => {
    g.fillStyle = "#b9b5ab"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#8f8a80"; g.lineWidth = 4;
    for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(90,86,80,${0.05 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 8 + r() * 20, 4 + r() * 10, 0, 0, 7); g.fill(); }
  }),
  bankSign: () => ctex("signPrivateBank", 1024, 192, (g) => {
    g.fillStyle = "#1f2a3a"; g.fillRect(0, 0, 1024, 192); g.strokeStyle = "#c9b27f"; g.lineWidth = 10; g.strokeRect(10, 10, 1004, 172);
    g.font = "bold 84px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#efe3c8"; g.fillText("PRIVATE BANK", 512, 100);
  }),
  lorry: () => ctex("binLorrySide", 1024, 384, (g) => {
    g.fillStyle = "#3f7a3a"; g.fillRect(0, 0, 1024, 384); g.fillStyle = "#e4e1da"; g.fillRect(0, 300, 1024, 26);
    g.fillStyle = "#2f5a2c"; for (let x = 40; x < 1000; x += 120) g.fillRect(x, 30, 60, 250);
    g.font = "bold 70px Arial, sans-serif"; g.fillStyle = "#f4f1ea"; g.textAlign = "center"; g.fillText("REFUSE", 512, 180);
    g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, 1012, 372);
  }),
  sack: () => ctex("coalSack", 256, 256, (g, r) => {
    g.fillStyle = "#8a7254"; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 6) { g.fillStyle = `rgba(60,45,30,${0.12 + r() * 0.1})`; g.fillRect(0, y, 256, 2); }
    for (let x = 0; x < 256; x += 6) { g.fillStyle = "rgba(60,45,30,0.08)"; g.fillRect(x, 0, 2, 256); }
    g.fillStyle = "#2a2622"; g.font = "bold 34px Arial"; g.textAlign = "center"; for (const x of [64, 192]) g.fillText("COAL", x, 150); // twice: the bag wraps the texture once
  }),
  dirt: () => ctex("coalYard", 512, 512, (g, r) => {
    g.fillStyle = "#6a6258"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 700; i++) { g.fillStyle = r() > 0.6 ? "rgba(30,28,30,0.25)" : "rgba(150,140,120,0.15)"; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 4, 0, 7); g.fill(); }
  }),
};

/** a parked hatchback (2002), nose toward +x; x, z = centre on the ground, rotY in radians */
const car = (b: Batch, ox: number, oz: number, x: number, z: number, col: string, rotY = 0) => {
  const m = new THREE.Matrix4().makeRotationY(rotY).setPosition(ox + x, D0, oz + z);
  const body = flat("car" + col, col), glass = flat("carGlass", "#9fc3d8"), tyre = flat("carTyre", "#26242a"), light = flat("carLight", "#fff4d6", { emissive: new THREE.Color("#ffe8b0"), emissiveIntensity: 0.3 });
  b.add(boxGeo(V(-2.0, 0.35, -0.85), V(2.0, 1.05, 0.85)), body, m);
  b.add(boxGeo(V(-1.6, 1.05, -0.78), V(0.9, 1.6, 0.78)), body, m);
  b.add(boxGeo(V(-1.5, 1.1, -0.8), V(0.8, 1.5, 0.8)), glass, m);
  for (const [wx, wz] of [[-1.3, -0.82], [1.3, -0.82], [-1.3, 0.82], [1.3, 0.82]]) b.add(new THREE.CylinderGeometry(0.36, 0.36, 0.25, 16).rotateX(Math.PI / 2).translate(wx, 0.36, wz), tyre, m);
  for (const wz of [-0.55, 0.55]) b.add(boxGeo(V(1.98, 0.7, wz - 0.18), V(2.03, 0.9, wz + 0.18)), light, m);
};

/** wheelie bin (green or black), lid slightly proud */
const bin = (b: Batch, P: (x: number, y: number, z: number) => THREE.Vector3, x: number, z: number, col: string) => {
  b.add(boxGeo(P(x - 0.3, 0.05, z - 0.35), P(x + 0.3, 1.0, z + 0.35)), flat("bin" + col, col));
  b.add(boxGeo(P(x - 0.34, 1.0, z - 0.4), P(x + 0.34, 1.07, z + 0.38)), flat("binLid" + col, col === "#2f6a34" ? "#3f7a3a" : "#3a3a40"));
};

// ---------------- M: terraced street, England 2002 (also the private bank and the bin lorry) ----------------
export const buildUK = (root: THREE.Object3D) => {
  const [ox, oz] = ORIGIN.calle_uk, b = new Batch(), shell = new Batch();
  const P = (x: number, y: number, z: number) => V(ox + x, D0 + y, oz + z);
  shell.add(quad(P(-70, 0.02, 5), P(70, 0.02, 5), P(70, 0.02, -5), P(-70, 0.02, -5), 20, 2), lam("ukAsphalt", () => ({ map: tex.asphalt() })));
  const pave = lam("ukPaving", () => ({ map: tex.paving() }));
  for (const s of [-1, 1]) b.add(boxGeo(P(-70, 0, s > 0 ? 5 : -8), P(70, 0.14, s > 0 ? 8 : -5)), pave); // pavements 3 m, kerb 14 cm
  const line = flat("ukLine", "#f2efe6");
  for (let x = -66; x < 66; x += 6) b.add(quad(P(x, 0.03, 0.08), P(x + 3, 0.03, 0.08), P(x + 3, 0.03, -0.08), P(x, 0.03, -0.08)), line);
  // terraced houses: 5 m wide, 2 storeys, brick, on both sides; fronts at z = -8 (facing +z) and z = +8 (facing -z)
  const walls = ["#b5543c", "#a84a36", "#c46a48", "#9a4634"], doors = ["#2f5a8a", "#8a2f3a", "#2f6a4a", "#1f1f26", "#d9d6cf"];
  for (const side of [-1, 1]) {
    for (let i = 0, x = -60; x < 60; x += 5, i++) {
      const w = 5, h = 7, zf = side * 8, zb = side * 16, n = -side;
      b.add(boxGeo(P(x, 0, Math.min(zf, zb)), P(x + w, h, Math.max(zf, zb))), flat("ukWall" + (i % 4), walls[i % 4]));
      const bank = side < 0 && x === 10; // the private bank: a stone front with a sign
      const k = bank ? "ukBank" : `ukH${(i + (side > 0 ? 2 : 0)) % 5}`;
      const fac = lam(k, () => ({ map: facadeHD(k, w, h, bank ? { wall: "#d8d0bf", shutter: "#1f2a3a", door: true } : { wall: walls[i % 4], shutter: doors[i % 5], brick: true, door: true }) }));
      const zq = zf + n * 0.02, xa = n > 0 ? x : x + w, xc = n > 0 ? x + w : x;
      b.add(quad(P(xa, 0, zq), P(xc, 0, zq), P(xc, h, zq), P(xa, h, zq)), fac);
      if (bank) b.add(quad(P(x + 0.3, 3.0, zf + 0.06), P(x + w - 0.3, 3.0, zf + 0.06), P(x + w - 0.3, 3.9, zf + 0.06), P(x + 0.3, 3.9, zf + 0.06)), lam("signPrivateBank", () => ({ map: tex.bankSign() })));
      // pitched slate roof along the street
      const roof = lam("ukRoof", () => ({ map: roofHD("#4a4f5a", true) }));
      b.add(quad(P(x, h, zf), P(x + w, h, zf), P(x + w, h + 2.6, (zf + zb) / 2), P(x, h + 2.6, (zf + zb) / 2), 2, 1), roof);
      if (i % 2 === 0) b.add(boxGeo(P(x + w - 0.6, h + 1.6, (zf + zb) / 2 - 0.4), P(x + w + 0.2, h + 3.4, (zf + zb) / 2 + 0.4)), flat("ukChim", "#8a3f2e"));
      if (!bank && i % 3 !== 1) bin(b, P, x + 1.0, side * 7.0, i % 2 ? "#2f6a34" : "#2a2a30"); // bins out on the pavement
    }
  }
  for (let x = -55; x <= 55; x += 18) for (const s of [-1, 1]) { // street lamps
    b.add(new THREE.CylinderGeometry(0.07, 0.1, 5.2, 8).translate(ox + x, D0 + 2.6, oz + s * 5.6), flat("ukIron", "#3a3e48"));
    b.add(boxGeo(P(x - 0.25, 5.1, s * 5.6 - 0.6), P(x + 0.25, 5.3, s * 5.6)), flat("ukLamp", "#fff4d6", { emissive: new THREE.Color("#ffe8b0"), emissiveIntensity: 0.3 }));
  }
  // bin lorry parked at x 6..16 on the near lane (z 1.5..4), cab toward +x
  const lorry = lam("binLorrySide", () => ({ map: tex.lorry() })), green = flat("lorryGreen", "#3f7a3a"), dark = flat("lorryDark", "#26242a"), hopper = flat("lorryHopper", "#4a5058"), cabGlass = flat("carGlass", "#9fc3d8");
  b.add(boxGeo(P(6, 0.6, 1.4), P(13.5, 4.0, 4.0)), green);
  b.add(quad(P(13.5, 0.6, 1.38), P(6, 0.6, 1.38), P(6, 4.0, 1.38), P(13.5, 4.0, 1.38)), lorry); // side facing the camera (-z)
  b.add(boxGeo(P(13.6, 0.6, 1.5), P(16.2, 3.3, 3.9)), flat("lorryCab", "#f4f1ea"));
  b.add(boxGeo(P(14.6, 2.1, 1.45), P(16.0, 3.0, 3.95)), cabGlass);
  b.add(boxGeo(P(5.4, 0.8, 1.5), P(6.0, 3.2, 3.9)), hopper); // rear hopper
  for (const y of [1.4, 2.0, 2.6]) b.add(boxGeo(P(5.36, y, 1.55), P(5.4, y + 0.08, 3.85)), dark); // hopper ribs
  for (const x of [7.5, 11.5, 15]) for (const z of [1.45, 3.95]) b.add(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 18).rotateX(Math.PI / 2).translate(ox + x, D0 + 0.55, oz + z), dark);
  b.add(boxGeo(P(5.3, 0.6, 1.6), P(5.5, 0.75, 3.8)), flat("lorryStep", "#e4e1da")); // the step at the back where Mickey hangs on
  car(b, ox, oz, -12, 3.2, "#8a2f3a"); car(b, ox, oz, -26, -3.2, "#2f5a8a", Math.PI); car(b, ox, oz, 30, -3.2, "#c9c4b6", Math.PI);
  shell.build(root, false); b.build(root);
};

// ---------------- N: coal yard, Scotland ----------------
export const buildCoal = (root: THREE.Object3D) => {
  const [ox, oz] = ORIGIN.carbon, b = new Batch(), shell = new Batch();
  const P = (x: number, y: number, z: number) => V(ox + x, D0 + y, oz + z);
  shell.add(quad(P(-60, 0.02, 40), P(60, 0.02, 40), P(60, 0.02, -40), P(-60, 0.02, -40), 20, 14), lam("coalYard", () => ({ map: tex.dirt() })));
  // open shed: plank back wall, posts, sloping roof
  const planks = lam("planksHD", () => ({ map: planksHD() })), post = flat("coalPost", "#5a3d2a");
  b.add(quad(P(-7, 0, -5.98), P(7, 0, -5.98), P(7, 4.2, -5.98), P(-7, 4.2, -5.98), 3, 1), planks);
  for (const x of [-7, -2.3, 2.3, 7]) b.add(boxGeo(P(x - 0.15, 0, -6), P(x + 0.15, 4.2, -5.7)), post);
  for (const x of [-7, 7]) b.add(boxGeo(P(x - 0.15, 0, -0.3), P(x + 0.15, 3.4, 0)), post); // only the corner posts in front: the lens looks in
  b.add(quad(P(-7.4, 3.4, 0.3), P(7.4, 3.4, 0.3), P(7.4, 4.4, -6.3), P(-7.4, 4.4, -6.3), 4, 2), lam("coalRoof", () => ({ map: roofHD("#5a5f66", false) })));
  // coal sacks
  const sack = lam("coalSack", () => ({ map: tex.sack() })), coal = flat("coalLump", "#1e1c22");
  for (let i = 0; i < 16; i++) { // upright sacks: fat at the bottom, gathered at the neck, coal showing on top
    const x = -5.6 + (i % 8) * 0.75, z = -4.9 + Math.floor(i / 8) * 0.8, h = 0.8 + ((i * 7) % 3) * 0.06;
    b.add(new THREE.SphereGeometry(0.34, 14, 10).scale(1, h / 0.68, 0.85).translate(ox + x, D0 + h / 2, oz + z), sack); // soft bag
    b.add(new THREE.CylinderGeometry(0.07, 0.12, 0.14, 8).translate(ox + x, D0 + h + 0.02, oz + z), sack); // gathered neck
    b.add(new THREE.SphereGeometry(0.09, 8, 6).translate(ox + x, D0 + h + 0.1, oz + z), coal);
  }
  for (let i = 0; i < 40; i++) b.add(new THREE.DodecahedronGeometry(0.12 + (i % 3) * 0.04).translate(ox + 2.5 + Math.sin(i * 2.3) * 1.6, D0 + 0.1 + (i % 4) * 0.08, oz - 3.6 + Math.cos(i * 1.7) * 1.0), coal);
  // log pile beside the shed
  const log = flat("coalLog", "#8a6a48"), cut = flat("coalLogEnd", "#d8b888");
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6 - r; k++) {
    const y = 0.22 + r * 0.38, z = 1.8 + (k + r * 0.5) * 0.42;
    b.add(new THREE.CylinderGeometry(0.2, 0.2, 2.4, 12).rotateZ(Math.PI / 2).translate(ox + 9.5, D0 + y, oz + z), log);
    for (const s of [-1, 1]) b.add(new THREE.CircleGeometry(0.19, 12).rotateY((s * Math.PI) / 2).translate(ox + 9.5 + s * 1.21, D0 + y, oz + z), cut);
  }
  // chopping block + axe, flatbed truck, fence, misty hills
  b.add(new THREE.CylinderGeometry(0.35, 0.38, 0.6, 14).translate(ox + 4.2, D0 + 0.3, oz + 1.6), log);
  car(b, ox, oz, -12, 2, "#5a6a7a");
  for (let x = -40; x <= 40; x += 2.5) b.add(boxGeo(P(x - 0.06, 0, -14), P(x + 0.06, 1.3, -13.9)), post);
  b.add(boxGeo(P(-40, 0.9, -14), P(40, 1.0, -13.9)), post);
  const hill = flat("coalHill", "#7a8a78"), hill2 = flat("coalHill2", "#95a392");
  for (const [x, z, r, m] of [[-30, -70, 30, hill], [10, -80, 40, hill2], [45, -65, 28, hill]] as const) b.add(new THREE.SphereGeometry(r, 24, 12).scale(1.4, 0.45, 1).translate(ox + x, D0 - 2, oz + z), m);
  shell.build(root, false); b.build(root);
};

// ---------------- H+: mansion party dressing (variant "fiesta"): cars on the drive, string lights, glowing windows ----------------
export const buildMansionParty = (root: THREE.Object3D) => {
  if (LF.variant !== "fiesta") return;
  const [ox, oz] = ORIGIN.mansion, b = new Batch();
  car(b, ox, oz, -6, 6, "#d8344a", 0.4); car(b, ox, oz, 6.5, 8, "#e4e1da", -0.5); car(b, ox, oz, -4, 14, "#1f1f26", 1.2);
  const bulb = flat("partyBulb", "#fff0b0", { emissive: new THREE.Color("#ffe9c4"), emissiveIntensity: 1.6 }), wire = flat("partyWire", "#2a2a30");
  for (const [x0, x1, z] of [[-9, 9, 0], [-12, 12, 10]] as const) for (let x = x0; x <= x1; x += 0.6) {
    const t = (x - x0) / (x1 - x0), y = 4.2 - Math.sin(t * Math.PI) * 0.9;
    b.add(new THREE.SphereGeometry(0.09, 8, 6).translate(ox + x, D0 + y, oz + z), bulb);
    b.add(boxGeo(P0(ox + x, D0 + y + 0.08, oz + z), P0(ox + x + 0.6, D0 + y + 0.1, oz + z + 0.02)), wire);
  }
  for (const x of [-11, 11]) b.add(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 8).translate(ox + x, D0 + 2.2, oz + 10), wire);
  b.build(root);
};
const P0 = (x: number, y: number, z: number) => V(x, y, z);
