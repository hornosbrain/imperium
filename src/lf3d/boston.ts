// Boston, 1920: School Street with Ponzi's office (Securities Exchange Co.) and the queue of investors.
// Its own patch of the world, 200 m south of the bridge town (street along x at z = BZ), built with the same
// Batch / lam / facadeHD pieces as the town so it inks and shades the same way.
import * as THREE from "three";
import { Batch, boxGeo, quad, V, lam } from "./build";
import { ctex, facadeHD, cobbleHD, stoneHD } from "./paint";
import { D0 } from "./story";

export const BZ = -200;          // street centre line (z)
const ZS = BZ - 8, ZN = BZ + 8;  // south / north facade lines
const CURB_S = BZ - 4, CURB_N = BZ + 4;

const INK = "#221f2e";
const SERIF = "bold {s}px Georgia, 'Times New Roman', serif";

/** ground-floor shopfront: sign band with lettering, two display windows, a glazed door in the middle */
const shopTex = (key: string, w: number, name: string, frame: string, sign: string, letters: string) =>
  ctex("shop" + key, Math.round(w * 64), Math.round(3.8 * 64), (g) => {
    const W = Math.round(w * 64), H = Math.round(3.8 * 64), m = (v: number) => v * 64;
    g.fillStyle = frame; g.fillRect(0, 0, W, H);
    // sign band
    g.fillStyle = sign; g.fillRect(m(0.15), m(0.12), W - m(0.3), m(0.72));
    g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(m(0.15), m(0.12), W - m(0.3), m(0.72));
    let s = 40; g.font = SERIF.replace("{s}", `${s}`);
    while (g.measureText(name).width > W - m(0.7) && s > 14) { s -= 2; g.font = SERIF.replace("{s}", `${s}`); }
    g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 5; g.strokeStyle = INK; g.strokeText(name, W / 2, m(0.49));
    g.fillStyle = letters; g.fillText(name, W / 2, m(0.49));
    // windows + door
    const dw = m(1.1), dx = W / 2 - dw / 2, top = m(1.05), bot = H - m(0.35);
    const glass = (x: number, y: number, ww: number, hh: number) => {
      const gg = g.createLinearGradient(x, y, x + ww, y + hh); gg.addColorStop(0, "#9fd3ef"); gg.addColorStop(1, "#3c6f9e");
      g.fillStyle = gg; g.fillRect(x, y, ww, hh);
      g.fillStyle = "rgba(255,255,255,.45)"; g.beginPath(); g.moveTo(x + 8, y + hh * 0.6); g.lineTo(x + ww * 0.35, y + 8); g.lineTo(x + ww * 0.5, y + 8); g.lineTo(x + 8, y + hh * 0.85); g.fill();
      g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x, y, ww, hh);
    };
    for (const [x0, x1] of [[m(0.35), dx - m(0.25)], [dx + dw + m(0.25), W - m(0.35)]]) if (x1 - x0 > m(0.5)) {
      glass(x0, top, x1 - x0, bot - top - m(0.5));
      g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(x0, bot - m(0.5), x1 - x0, m(0.5)); // stall riser
      g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(x0, bot - m(0.5), x1 - x0, m(0.5));
    }
    g.fillStyle = "#5a3a26"; g.fillRect(dx, top, dw, H - top);
    g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(dx, top, dw, H - top);
    glass(dx + m(0.15), top + m(0.15), dw - m(0.3), m(1.2));
    g.fillStyle = "#e8c45a"; g.beginPath(); g.arc(dx + dw - m(0.18), top + m(1.65), 4, 0, 7); g.fill();
    g.fillStyle = "rgba(60,45,40,.4)"; g.fillRect(0, H - m(0.35), W, m(0.35));
  });

/** striped canvas awning */
const awningTex = (a: string, b: string) => ctex("awn" + a + b, 256, 128, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 32, 0, 32, 128); }
  g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(0, 104, 256, 24);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.beginPath(); g.arc(i * 32 + 16, 112, 16, 0, Math.PI); g.fill(); }
});

/** streetcar side: cream window band over a red-orange body */
const tramTex = () => ctex("tramSide", 1024, 256, (g) => {
  g.fillStyle = "#c8552f"; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = "#efe0bd"; g.fillRect(0, 40, 1024, 100);
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 106;
    const gg = g.createLinearGradient(x, 50, x + 80, 130); gg.addColorStop(0, "#a8d8f0"); gg.addColorStop(1, "#4a7aa6");
    g.fillStyle = gg; g.fillRect(x, 52, 80, 78); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x, 52, 80, 78);
  }
  g.fillStyle = "#e8c45a"; g.font = "bold 34px Georgia, serif"; g.textAlign = "center"; g.fillText("BOSTON ELEVATED", 512, 200);
  g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(2, 2, 1020, 252);
});

const SHOPS: [string, string, string, string][] = [ // name, frame, sign, letters
  ["DRUG STORE", "#2f4a3a", "#1f3329", "#efe3c8"],
  ["LUNCH ROOM", "#5a2f2a", "#3a1e1b", "#f2d9a6"],
  ["HATS & CAPS", "#2c3a5a", "#1c2740", "#efe3c8"],
  ["TAILOR", "#4a3a2a", "#2e241a", "#f2d9a6"],
  ["TOBACCO", "#3a4a2a", "#26321b", "#efe3c8"],
  ["BARBER", "#5a2f2a", "#efe3c8", "#3a1e1b"],
  ["HANOVER TRUST CO.", "#2f3a4a", "#1d2531", "#efe3c8"],
  ["SHOES", "#4a2f4a", "#301e30", "#f2d9a6"],
];
const WALLS = [{ brick: true, wall: "#b5543c" }, { brick: false, wall: "#d8c8a8" }, { brick: true, wall: "#a84a36" }, { brick: false, wall: "#c9b89a" }];

/** one commercial block: wall box, painted upper facade, shopfront, cornice + parapet, optional awning */
const block = (b: Batch, x0: number, x1: number, south: boolean, h: number, i: number, shop?: [string, string, string, string]) => {
  const w = x1 - x0, zf = south ? ZS : ZN, zb = south ? ZS - 12 : ZN + 12, s = south ? 1 : -1; // s: facade normal (z)
  const st = WALLS[i % WALLS.length];
  b.add(boxGeo(V(x0, D0, Math.min(zf, zb)), V(x1, D0 + h, Math.max(zf, zb))), lam("bw" + st.wall, () => ({ color: st.brick ? "#b8573e" : st.wall })));
  const fk = `bos${i}_${w}_${h}`;
  const fac = lam(fk, () => ({ map: facadeHD(fk, w, h - 3.8, { wall: st.wall, shutter: "#2f3a4a", brick: st.brick }) }));
  const zq = zf + s * 0.02, a = south ? x0 : x1, c = south ? x1 : x0;
  b.add(quad(V(a, D0 + 3.8, zq), V(c, D0 + 3.8, zq), V(c, D0 + h, zq), V(a, D0 + h, zq)), fac);
  const sh = shop ?? SHOPS[i % SHOPS.length];
  const sk = `${i}_${sh[0]}_${w}`;
  const shopM = lam("shop" + sk, () => ({ map: shopTex(sk, w, ...sh) }));
  b.add(quad(V(a, D0, zq), V(c, D0, zq), V(c, D0 + 3.8, zq), V(a, D0 + 3.8, zq)), shopM);
  const trim = lam("bosTrim", () => ({ color: "#e9dcc0" }));
  const z0 = Math.min(zf, zf + s * 0.55), z1 = Math.max(zf, zf + s * 0.55);
  b.add(boxGeo(V(x0 - 0.1, D0 + h - 0.6, z0), V(x1 + 0.1, D0 + h - 0.1, z1)), trim);                       // cornice
  b.add(boxGeo(V(x0, D0 + h - 0.1, Math.min(zf, zf + s * 0.3)), V(x1, D0 + h + 0.7, Math.max(zf, zf + s * 0.3))), lam("bw" + st.wall, () => ({ color: st.brick ? "#b8573e" : st.wall }))); // parapet
  b.add(boxGeo(V(x0 - 0.05, D0 + 3.7, Math.min(zf, zf + s * 0.25)), V(x1 + 0.05, D0 + 3.95, Math.max(zf, zf + s * 0.25))), trim); // shop cornice
  if (i % 3 !== 1 && !shop) { // awning over the shop windows
    const am = lam("awn" + (i % 2), () => ({ map: awningTex(i % 2 ? "#2f6a43" : "#b8433a", "#efe3c8"), side: THREE.DoubleSide }));
    const zo = zf + s * 1.5;
    const dir = south ? 1 : -1; // a -> c runs along +x on the south side, -x on the north side
    b.add(quad(V(a + 0.2 * dir, D0 + 2.6, zo), V(c - 0.2 * dir, D0 + 2.6, zo), V(c - 0.2 * dir, D0 + 3.4, zf + s * 0.05), V(a + 0.2 * dir, D0 + 3.4, zf + s * 0.05), Math.round(w / 2), 1), am);
  }
};

const iron = () => lam("bosIron", () => ({ color: "#2e3138" }));

export const buildBoston = (root: THREE.Object3D) => {
  const b = new Batch();
  // ground: roadway setts, granite sidewalks with curbs
  const road = lam("bosRoad", () => ({ map: cobbleHD() }));
  const walk = lam("bosWalk", () => ({ map: stoneHD("copeHD") }));
  const flat = (x0: number, x1: number, z0: number, z1: number, y: number, ru: number, rv: number) =>
    quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), ru, rv);
  b.add(flat(-90, 90, CURB_S, CURB_N, D0 + 0.01, 45, 2), road);
  b.add(flat(-90, 90, ZS, CURB_S, D0 + 0.16, 60, 1.3), walk);
  b.add(flat(-90, 90, CURB_N, ZN, D0 + 0.16, 60, 1.3), walk);
  const curb = lam("bosCurb", () => ({ color: "#bdb5a6" }));
  b.add(boxGeo(V(-90, D0, CURB_S - 0.25), V(90, D0 + 0.16, CURB_S)), curb);
  b.add(boxGeo(V(-90, D0, CURB_N), V(90, D0 + 0.16, CURB_N + 0.25)), curb);
  // tram rails (one track, standard gauge) + overhead wire on span wires between curb poles
  for (const z of [BZ - 0.72, BZ + 0.72]) b.add(boxGeo(V(-90, D0 + 0.01, z - 0.04), V(90, D0 + 0.05, z + 0.04)), lam("bosRail", () => ({ color: "#8d9098" })));
  b.add(boxGeo(V(-90, D0 + 6.2, BZ - 0.02), V(90, D0 + 6.24, BZ + 0.02)), iron());
  for (let x = -90; x <= 90; x += 20) { // poles at x = ...-10, 10, 30: clear of the office front
    for (const z of [CURB_S + 0.35, CURB_N - 0.35]) b.add(new THREE.CylinderGeometry(0.09, 0.12, 7, 8).translate(x, D0 + 3.5, z), iron());
    b.add(boxGeo(V(x - 0.015, D0 + 6.4, CURB_S + 0.35), V(x + 0.015, D0 + 6.43, CURB_N - 0.35)), iron());
  }
  // street lamps
  const glow = lam("bosLamp", () => ({ color: "#fff4d6", emissive: new THREE.Color("#ffe8b0"), emissiveIntensity: 0.3 }));
  for (let x = -75; x <= 79; x += 14) for (const z of [CURB_S - 0.4, CURB_N + 0.4]) {
    b.add(new THREE.CylinderGeometry(0.06, 0.1, 3.6, 8).translate(x, D0 + 1.95, z), iron());
    b.add(boxGeo(V(x - 0.2, D0 + 3.75, z - 0.2), V(x + 0.2, D0 + 4.25, z + 0.2)), glow);
    b.add(new THREE.ConeGeometry(0.3, 0.3, 4).rotateY(Math.PI / 4).translate(x, D0 + 4.4, z), iron());
  }
  // blocks: south side (Ponzi's office at x -4..8), north side, and a closing block at each end of the street
  const H = [13, 15.5, 12, 17, 14, 16];
  let k = 0;
  for (let x = -90; x < 90; k++) {
    const w = [9, 11, 8, 10][k % 4], x1 = Math.min(90, x + w);
    if (x < 9 && x1 > 1) { if (x < 1) block(b, x, 1, true, H[k % 6], k); x = 9; continue; } // office plot x 1..9
    block(b, x, x1, true, H[k % 6], k);
    x = x1;
  }
  block(b, 1, 9, true, 15, 99, ["THE SECURITIES EXCHANGE CO.", "#24331f", "#16210f", "#efe3c8"]);
  k = 3;
  for (let x = -90; x < 90; k++) { const w = [10, 8, 12, 9][k % 4], x1 = Math.min(90, x + w); block(b, x, x1, false, H[(k + 2) % 6], k + 20); x = x1; }
  const endM = lam("bosEnd", () => ({ map: facadeHD("bosEnd", 40, 18, { wall: "#c9b89a", shutter: "#2f3a4a" }) }));
  for (const sx of [-1, 1]) {
    const xe = sx * 90;
    b.add(boxGeo(V(xe - (sx > 0 ? 0 : 12), D0, ZS - 12), V(xe + (sx > 0 ? 12 : 0), D0 + 18, ZN + 12)), lam("bwEnd", () => ({ color: "#c9b89a" })));
    b.add(sx > 0 ? quad(V(xe - 0.02, D0, ZN + 12), V(xe - 0.02, D0, ZS - 12), V(xe - 0.02, D0 + 18, ZS - 12), V(xe - 0.02, D0 + 18, ZN + 12))
      : quad(V(xe + 0.02, D0, ZS - 12), V(xe + 0.02, D0, ZN + 12), V(xe + 0.02, D0 + 18, ZN + 12), V(xe + 0.02, D0 + 18, ZS - 12)), endM);
  }
  // streetcar coming down the street (x 20..30)
  const tx0 = 20, tx1 = 30, tz0 = BZ - 1.3, tz1 = BZ + 1.3;
  b.add(boxGeo(V(tx0, D0 + 0.45, tz0), V(tx1, D0 + 3.1, tz1)), lam("tramBody", () => ({ color: "#c8552f" })));
  const ts = lam("tramSide", () => ({ map: tramTex() }));
  b.add(quad(V(tx0, D0 + 0.45, tz1 + 0.01), V(tx1, D0 + 0.45, tz1 + 0.01), V(tx1, D0 + 3.1, tz1 + 0.01), V(tx0, D0 + 3.1, tz1 + 0.01)), ts);
  b.add(quad(V(tx1, D0 + 0.45, tz0 - 0.01), V(tx0, D0 + 0.45, tz0 - 0.01), V(tx0, D0 + 3.1, tz0 - 0.01), V(tx1, D0 + 3.1, tz0 - 0.01)), ts);
  b.add(boxGeo(V(tx0 - 0.2, D0 + 3.1, tz0 - 0.1), V(tx1 + 0.2, D0 + 3.4, tz1 + 0.1)), lam("tramRoof", () => ({ color: "#6b6f78" })));
  b.add(boxGeo(V(tx0 + 0.5, D0 + 0.1, tz0 + 0.2), V(tx1 - 0.5, D0 + 0.45, tz1 - 0.2)), iron());
  const pole = new THREE.CylinderGeometry(0.03, 0.03, 4.2, 6);
  pole.rotateZ(-0.95); pole.translate(tx0 + 3.2, D0 + 4.8, BZ);
  b.add(pole, iron());
  b.build(root);
};
