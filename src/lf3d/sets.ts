// LF01 Ponzi: interior / extra sets, each around its own origin from lf01.ts ORIGIN.
// Rooms are open stage sets (no ceiling, no fourth wall toward the lens) so the sun and the ink read like the town.
import * as THREE from "three";
import { Batch, boxGeo, quad, V, lam } from "./build";
import { ctex, planksHD, facadeHD, cobbleHD } from "./paint";
import { ORIGIN, OFFICE_FULL, SET, LF } from "./lf01";
const HAN = SET === "hanover" || SET === "zarossi"; // set I: the same room dressed as Hanover Trust (no money, other sign)

const D0 = 6.0;
const INK = "#221f2e";
const GOLD = "#D9A93A", GOLD_D = "#a87a22"; // money only (brand rule)
const CASH = "#2f8a55", CASH_D = "#1d5a37"; // banknotes: money green (survives the B/N brand grade with the gold)

const tex = {
  wallpaper: () => ctex("wallpaperOffice", 512, 512, (g) => {
    g.fillStyle = "#e6d6b0"; g.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 64) { g.fillStyle = "#d8c59a"; g.fillRect(x + 26, 0, 12, 512); }
    for (let y = 32; y < 512; y += 128) for (let x = 0; x < 512; x += 64) { g.fillStyle = "#c9b27f"; g.beginPath(); g.arc(x + 32, y, 6, 0, 7); g.fill(); }
  }),
  wainscot: () => ctex("wainscot", 512, 256, (g) => {
    g.fillStyle = "#6a4128"; g.fillRect(0, 0, 512, 256);
    g.strokeStyle = "#4a2c1a"; g.lineWidth = 6;
    for (let x = 16; x < 512; x += 128) g.strokeRect(x, 30, 96, 196);
    g.fillStyle = "#7e5032"; g.fillRect(0, 0, 512, 16);
  }),
  wood: () => ctex("darkWood", 256, 256, (g, r) => {
    g.fillStyle = "#7a4a2c"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(60,30,15,${0.1 + r() * 0.15})`; g.lineWidth = 1 + r() * 2; g.beginPath(); const y = r() * 256; g.moveTo(0, y); g.bezierCurveTo(80, y + 6, 170, y - 6, 256, y + 3); g.stroke(); }
  }),
  street: () => ctex("windowStreet", 512, 384, (g) => {
    const sk = g.createLinearGradient(0, 0, 0, 160); sk.addColorStop(0, "#8ec5ef"); sk.addColorStop(1, "#cfe6f7");
    g.fillStyle = sk; g.fillRect(0, 0, 512, 384);
    g.fillStyle = "#b8573e"; g.fillRect(0, 70, 512, 314); // brick block across the street
    for (let y = 90; y < 260; y += 60) for (let x = 20; x < 512; x += 80) { g.fillStyle = "#3c6f9e"; g.fillRect(x, y, 34, 42); g.strokeStyle = "#efe3c8"; g.lineWidth = 4; g.strokeRect(x, y, 34, 42); }
    g.fillStyle = "#cfc4ae"; g.fillRect(0, 300, 512, 84);
    for (let i = 0; i < 14; i++) { // the queue outside, heads and hats
      const x = 14 + i * 37, y = 300 + (i % 2) * 6;
      g.fillStyle = ["#3a4458", "#6b5a48", "#4a4f5a"][i % 3]; g.fillRect(x - 12, y, 24, 70);
      g.fillStyle = "#f2d3b3"; g.beginPath(); g.ellipse(x, y - 10, 12, 14, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
      g.fillStyle = i % 3 === 1 ? "#e9cf8a" : "#4a4f5a"; g.fillRect(x - 13, y - 26, 26, 8);
    }
  }),
  clock: () => ctex("officeClock", 256, 256, (g) => {
    g.fillStyle = "#f7f1e1"; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill(); g.stroke();
    g.lineCap = "round"; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.stroke();
    g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(176, 152); g.stroke();
  }),
  calendar: () => ctex("calendar1920", 256, 320, (g) => {
    g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 256, 320); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(4, 4, 248, 312);
    g.fillStyle = "#b8433a"; g.fillRect(4, 4, 248, 70);
    g.fillStyle = "#f4efe2"; g.font = "bold 44px Georgia, serif"; g.textAlign = "center"; g.fillText("JULIO", 128, 56);
    g.fillStyle = INK; g.font = "bold 120px Georgia, serif"; g.fillText("1920", 128, 220);
  }),
  sign: () => ctex(HAN ? SET + "Sign" : "officeSign", 1024, 160, (g) => {
    const T = SET === "zarossi" ? "BANCO ZAROSSI" : HAN ? "HANOVER TRUST CO." : "SECURITIES EXCHANGE CO.";
    g.fillStyle = HAN ? "#2a2f4a" : "#24331f"; g.fillRect(0, 0, 1024, 160); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 1014, 150);
    g.font = "bold 64px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 8; g.strokeText(T, 512, 82); g.fillStyle = "#efe3c8"; g.fillText(T, 512, 82);
  }),
  bill: () => ctex("cashBill", 256, 128, (g) => {
    g.fillStyle = CASH; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = CASH_D; g.lineWidth = 10; g.strokeRect(10, 10, 236, 108);
    g.fillStyle = GOLD; g.fillRect(112, 0, 32, 128); // gold paper band round the bundle
    g.fillStyle = CASH_D; g.beginPath(); g.ellipse(128, 64, 30, 34, 0, 0, 7); g.fill();
    g.fillStyle = GOLD; g.font = "bold 40px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$", 128, 66);
  }),
};

const M = {
  floor: () => lam("officeFloor", () => ({ map: planksHD() })),
  paper: () => lam("officePaper", () => ({ map: tex.wallpaper() })),
  wains: () => lam("officeWains", () => ({ map: tex.wainscot() })),
  wood: () => lam("officeWood", () => ({ map: tex.wood() })),
  trim: () => lam("officeTrim", () => ({ color: "#4a2c1a" })),
  brass: () => lam("officeBrass", () => ({ color: "#c9a65a" })), // the grille: brass, not money gold
  iron: () => lam("officeIron", () => ({ color: "#3a3e48" })),
  bill: () => lam("cashBill", () => ({ map: tex.bill() })),
  billEdge: () => lam("cashBillEdge", () => ({ color: CASH })), // green all round, so bundles never read as gold bars
};

/** a pile of banknote bundles: up to 3 neat columns, each bundle sitting exactly on the one below (no overlaps) */
export const bills = (b: Batch, o: [number, number], x: number, y: number, z: number, n: number, seed: number, spread = 0.5) => {
  let s = seed;
  x += o[0]; y += D0; z += o[1];
  const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < n; i++) {
    const w = 0.3, d = 0.14, h = 0.05, cols = Math.min(3, n), c = i % cols, gap = 0.32; // 0.3 m bricks, tiny jitter: columns never touch
    const px = x + (c - (cols - 1) / 2) * gap, pz = z + (r() - 0.5) * 0.02, py = y + Math.floor(i / cols) * h;
    const m = new THREE.Matrix4().makeRotationY((r() - 0.5) * 0.03).setPosition(px, py + h / 2, pz);
    b.add(new THREE.BoxGeometry(w, h, d), M.billEdge(), m);
    b.add(quad(V(-w / 2, h / 2 + 0.002, d / 2), V(w / 2, h / 2 + 0.002, d / 2), V(w / 2, h / 2 + 0.002, -d / 2), V(-w / 2, h / 2 + 0.002, -d / 2)), M.bill(), m);
  }
};

/** set B: Ponzi's office. Room x -5..5, z -4..4 around ORIGIN.oficina; open to +z (the lens) and to the sky */
export const buildOffice = (root: THREE.Object3D) => {
  const [ox, oz] = ORIGIN.oficina, shell = new Batch(), props = new Batch(), full = OFFICE_FULL && !HAN;
  let b = shell; // walls/floor/ceiling: no shadows (the sun reaches in through the open set); props cast
  const P = (x: number, y: number, z: number) => V(ox + x, D0 + y, oz + z);
  const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => b.add(boxGeo(P(x0, y0, z0), P(x1, y1, z1)), m);
  // floor + walls (back z=-4, sides x=+-5): wainscot to 1.1 m, wallpaper above, picture rail, skirting
  b.add(quad(P(-5, 0.01, 4), P(5, 0.01, 4), P(5, 0.01, -4), P(-5, 0.01, -4), 5, 4), M.floor());
  const wall = (a: THREE.Vector3, c: THREE.Vector3, len: number) => { // a -> c along the floor, facing into the room
    const up = (v: THREE.Vector3, y: number) => v.clone().setY(D0 + y);
    b.add(quad(up(a, 0), up(c, 0), up(c, 1.1), up(a, 1.1), len / 2, 1), M.wains());
    b.add(quad(up(a, 1.1), up(c, 1.1), up(c, 4.2), up(a, 4.2), len / 2, 3), M.paper());
  };
  wall(P(-5, 0, -4), P(5, 0, -4), 10); wall(P(-5, 0, 4), P(-5, 0, -4), 8); wall(P(5, 0, -4), P(5, 0, 4), 8);
  box(-5.35, 0, -4.35, 5.35, 4.3, -4.05, M.trim()); box(-5.35, 0, -4.05, -5.05, 4.3, 4, M.trim()); box(5.05, 0, -4.05, 5.35, 4.3, 4, M.trim()); // wall thickness (ink edge)
  box(-5, 1.1, -4, 5, 1.18, -3.95, M.trim()); box(-5, 3.3, -4, 5, 3.36, -3.96, M.trim());
  // back window onto the street with the queue
  b.add(quad(P(-1.9, 1.3, -3.94), P(1.9, 1.3, -3.94), P(1.9, 3.15, -3.94), P(-1.9, 3.15, -3.94)), lam("winStreet", () => ({ map: tex.street() })));
  for (const [x0, x1, y0, y1] of [[-2.05, 2.05, 1.18, 1.3], [-2.05, 2.05, 3.15, 3.27], [-2.05, -1.9, 1.18, 3.27], [1.9, 2.05, 1.18, 3.27], [-0.04, 0.04, 1.3, 3.15]])
    box(x0, y0, -3.95, x1, y1, -3.85, M.wood());
  b.add(quad(P(-1.6, 3.4, -3.94), P(1.6, 3.4, -3.94), P(1.6, 3.9, -3.94), P(-1.6, 3.9, -3.94)), lam(HAN ? SET + "Sign" : "officeSign", () => ({ map: tex.sign() })));
  b.add(quad(P(-4.0, 2.2, -3.94), P(-3.2, 2.2, -3.94), P(-3.2, 3.0, -3.94), P(-4.0, 3.0, -3.94)), lam("officeClock", () => ({ map: tex.clock(), alphaTest: 0.5 })));
  if (full) b.add(quad(P(3.2, 1.8, -3.94), P(3.8, 1.8, -3.94), P(3.8, 2.55, -3.94), P(3.2, 2.55, -3.94)), lam("calendar1920", () => ({ map: tex.calendar() }))); // JULIO 1920: only in the 1920 office
  b = props;
  // counter in front of Ponzi (z 1.3..1.9) with a brass teller grille on the left half
  box(-3.2, 0, 1.3, 2.4, 0.86, 1.9, M.wood()); box(-3.3, 0.86, 1.25, 2.5, 0.93, 1.95, M.trim());
  for (let x = -3.1; x <= -1.4; x += 0.17) box(x - 0.015, 0.93, 1.58, x + 0.015, 1.75, 1.62, M.brass());
  box(-3.15, 1.73, 1.56, -1.35, 1.79, 1.64, M.brass());
  // desk + chair (back left), filing cabinet (back right), safe, wastebasket
  box(-4.4, 0.72, -3.2, -2.4, 0.8, -2.1, M.wood()); for (const [x, z] of [[-4.3, -3.1], [-2.5, -3.1], [-4.3, -2.2], [-2.5, -2.2]]) box(x - 0.05, 0, z - 0.05, x + 0.05, 0.72, z + 0.05, M.trim());
  box(-3.6, 0, -1.7, -3.1, 0.45, -1.2, M.wood()); box(-3.6, 0.45, -1.25, -3.1, 1.0, -1.18, M.wood());
  box(2.4, 0, -3.9, 4.6, 1.6, -3.3, M.wood());
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const x0 = 2.5 + i * 0.52, y0 = 0.1 + j * 0.5, open = full && (i + j) % 2 === 0 ? 0.35 : 0;
    box(x0, y0, -3.3 + open - 0.02, x0 + 0.46, y0 + 0.42, -3.28 + open, M.trim());
    if (open) { box(x0, y0, -3.3, x0 + 0.46, y0 + 0.02, -3.3 + open, M.wood()); bills(b, [ox, oz], x0 + 0.23, y0 + 0.02, -3.3 + open / 2, 4, i * 7 + j, 0.2); }
  }
  box(4.0, 0, -2.8, 4.8, 1.0, -2.0, M.iron()); box(4.05, 0.3, -2.0, 4.75, 0.9, -1.98, lam("safeDoor", () => ({ color: "#4a4f5c" })));
  b.add(new THREE.CylinderGeometry(0.22, 0.17, 0.42, 14, 1, true).translate(ox - 1.6, D0 + 0.21, oz - 2.6), lam("basket", () => ({ color: "#8a6a3c", side: THREE.DoubleSide })));
  if (full) { // money everywhere: counter, desk, basket, floor
    bills(b, [ox, oz], 0.6, 0.93, 1.6, 12, 3, 1.0); bills(b, [ox, oz], 1.7, 0.93, 1.6, 9, 5, 0.7);
    bills(b, [ox, oz], -3.4, 0.8, -2.65, 10, 11, 1.2);
    bills(b, [ox, oz], -1.6, 0.42, -2.6, 5, 13, 0.25);
    bills(b, [ox, oz], 0.8, 0.01, -1.6, 14, 17, 1.6); bills(b, [ox, oz], -1.2, 0.01, -3.2, 9, 19, 1.2);
  }
  // ceiling (faces down) + front header beam framing the open side
  shell.add(quad(P(-5.4, 4.25, -4.4), P(5.4, 4.25, -4.4), P(5.4, 4.25, 4.2), P(-5.4, 4.25, 4.2)), lam("officeCeil", () => ({ color: "#d9c9a3" })));
  shell.add(boxGeo(P(-5.3, 3.9, 3.9), P(5.3, 4.35, 4.2)), M.trim());
  shell.build(root, false);
  props.build(root);
};

// ---------------- set G: lesson table (diorama room) ----------------
const ltex = {
  felt: () => ctex("felt", 256, 256, (g, r) => { g.fillStyle = "#2f5a43"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},.04)`; g.fillRect(r() * 256, r() * 256, 3, 3); } }),
  shelves: () => ctex("bookshelf", 512, 512, (g, r) => {
    g.fillStyle = "#4a2c1a"; g.fillRect(0, 0, 512, 512);
    const cols = ["#8c3b4a", "#2f5f6a", "#b5653f", "#3f6fb5", "#5d7a3a", "#d8c59a", "#6b5a48"];
    for (let y = 20; y < 512; y += 124) {
      g.fillStyle = "#6a4128"; g.fillRect(0, y + 100, 512, 18);
      for (let x = 8; x < 500;) { const w = 14 + r() * 18, h = 70 + r() * 28; g.fillStyle = cols[Math.floor(r() * cols.length)]; g.fillRect(x, y + 100 - h, w, h); g.strokeStyle = INK; g.lineWidth = 2; g.strokeRect(x, y + 100 - h, w, h); x += w + 2; }
    }
  }),
  board: () => ctex("chalkboard", 1024, 512, (g, r) => {
    g.fillStyle = "#26332c"; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 60; i++) { g.fillStyle = "rgba(255,255,255,.035)"; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 40 + r() * 80, 10 + r() * 20, r(), 0, 7); g.fill(); }
    g.strokeStyle = "#7a4a2c"; g.lineWidth = 24; g.strokeRect(12, 12, 1000, 488);
  }),
  map: () => ctex("mapItalyUS", 1024, 640, (g) => {
    g.fillStyle = "#7fb7d9"; g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 3; for (let y = 40; y < 640; y += 60) { g.beginPath(); for (let x = 0; x <= 1024; x += 32) g.lineTo(x, y + 8 * Math.sin(x / 50 + y)); g.stroke(); }
    const land = (pts: number[][], c: string) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); };
    land([[0, 60], [250, 40], [300, 160], [270, 300], [320, 420], [250, 560], [0, 600]], "#e2c992"); // US east coast
    land([[760, 0], [1024, 0], [1024, 260], [900, 230], [840, 160], [780, 120]], "#d8b87a"); // Europe
    land([[790, 150], [860, 130], [900, 230], [960, 320], [1010, 360], [1000, 420], [960, 400], [940, 470], [900, 470], [910, 400], [860, 320], [810, 240]], "#9fc77a"); // Italy (boot)
    g.fillStyle = INK; g.font = "bold 44px Georgia, serif"; g.fillText("EE. UU.", 40, 330); g.fillText("ITALIA", 760, 540);
  }),
  keys: () => ctex("calcKeysTex", 256, 256, (g) => { // 4 x 4 calculator keys
    g.fillStyle = "#2b2a30"; g.fillRect(0, 0, 256, 256);
    const L = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "=", "+"];
    L.forEach((t, i) => { const x = (i % 4) * 64 + 6, y = Math.floor(i / 4) * 64 + 6; g.fillStyle = i % 4 === 3 ? "#7a2630" : "#d9d6cf"; g.fillRect(x, y, 52, 52);
      g.fillStyle = i % 4 === 3 ? "#f4f1ea" : "#26242a"; g.font = "bold 34px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, x + 26, y + 28); });
  }),
  label: (t: string) => ctex("lbl" + t, 512, 128, (g) => {
    g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 512, 128); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(5, 5, 502, 118);
    g.fillStyle = INK; g.font = `bold ${t.length > 8 ? 46 : 60}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, 256, 68);
  }),
};

/** set G: a study with a big felt table (props per lesson), bookshelves, a chalkboard and a green-shaded lamp */
export const buildLessons = (root: THREE.Object3D) => {
  const [ox, oz] = ORIGIN.leccion, shell = new Batch(), props = new Batch();
  const P = (x: number, y: number, z: number) => V(ox + x, D0 + y, oz + z);
  const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => b.add(boxGeo(P(x0, y0, z0), P(x1, y1, z1)), m);
  const L3 = SET === "estudio3"; // LF03: no green or honey-yellow anywhere but the money (brand grade keeps those hues)
  shell.add(quad(P(-6, 0.01, 5), P(6, 0.01, 5), P(6, 0.01, -5), P(-6, 0.01, -5), 6, 5), L3 ? lam("studyFloor3", () => ({ color: "#6e6a64" })) : M.floor());
  const dark = L3 ? lam("studyWall3", () => ({ color: "#3a3a40" })) : lam("studyWall", () => ({ color: "#3d4a3f" }));
  shell.add(quad(P(-6, 0, -5), P(6, 0, -5), P(6, 4.6, -5), P(-6, 4.6, -5)), dark);
  shell.add(quad(P(-6, 0, 5), P(-6, 0, -5), P(-6, 4.6, -5), P(-6, 4.6, 5)), dark);
  shell.add(quad(P(6, 0, -5), P(6, 0, 5), P(6, 4.6, 5), P(6, 4.6, -5)), dark);
  shell.add(quad(P(-6.1, 4.55, -5.1), P(6.1, 4.55, -5.1), P(6.1, 4.55, 5.1), P(-6.1, 4.55, 5.1)), (L3 ? lam("studyCeil3", () => ({ color: "#2c2c32" })) : lam("studyCeil", () => ({ color: "#2e3830" }))));
  const sh = lam("bookshelf", () => ({ map: ltex.shelves() }));
  for (const [x0, x1] of [[-5.8, -3.2], [3.2, 5.8]]) { box(props, x0, 0, -4.98, x1, 3.6, -4.5, M.trim()); props.add(quad(P(x0 + 0.1, 0.1, -4.49), P(x1 - 0.1, 0.1, -4.49), P(x1 - 0.1, 3.5, -4.49), P(x0 + 0.1, 3.5, -4.49), 1, 2), sh); }
  props.add(quad(P(-2.8, 1.2, -4.97), P(2.8, 1.2, -4.97), P(2.8, 3.9, -4.97), P(-2.8, 3.9, -4.97)), (L3 ? lam("chalkboard3", () => ({ color: "#26252b" })) : lam("chalkboard", () => ({ map: ltex.board() }))));
  // table: wooden frame, felt top
  box(props, -2.4, 0.82, -1.4, 2.4, 0.92, 1.4, M.wood());
  props.add(quad(P(-2.3, 0.925, 1.3), P(2.3, 0.925, 1.3), P(2.3, 0.925, -1.3), P(-2.3, 0.925, -1.3), 3, 2), (L3 ? lam("felt3", () => ({ color: "#4a4a52" })) : lam("felt", () => ({ map: ltex.felt() }))));
  for (const [x, z] of [[-2.2, -1.2], [2.2, -1.2], [-2.2, 1.2], [2.2, 1.2]]) box(props, x - 0.09, 0, z - 0.09, x + 0.09, 0.82, z + 0.09, M.wood());
  // lamp over the table (emissive shade underside)
  if (!(SET === "leccion_embudo")) { // the funnel shot looks down from above: no lamp in the way
  props.add(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 6).translate(ox, D0 + 3.85, oz), M.iron());
  props.add(new THREE.ConeGeometry(0.55, 0.4, 20, 1, true).translate(ox, D0 + 2.95, oz), (L3 ? lam("lampShade3", () => ({ color: "#2b2a30", side: THREE.DoubleSide })) : lam("lampShade", () => ({ color: "#2f6a43", side: THREE.DoubleSide })))); }
  const VAR = SET.startsWith("leccion") ? LF.variant ?? "mapa" : "mapa";
  if (VAR === "embudo") { // lesson 3: huge funnel, tiny spout, coupons jammed in the neck
    props.add(new THREE.CylinderGeometry(0.95, 0.06, 1.3, 32, 1, true).translate(ox, D0 + 1.85, oz), lam("funnel", () => ({ color: "#9aa3ad", side: THREE.DoubleSide })));
    props.add(new THREE.CylinderGeometry(0.06, 0.06, 0.25, 12, 1, true).translate(ox, D0 + 1.08, oz), lam("funnel", () => ({ color: "#9aa3ad", side: THREE.DoubleSide })));
    box(props, -0.5, 0.93, -0.4, 0.5, 0.98, 0.4, M.wood()); // stand
    const cp = lam("coupon", () => ({ map: ltex.label("CUPÓN") }));
    for (let i = 0; i < 60; i++) { const a = i * 2.4, rr = 0.08 + (i % 8) * 0.09, y = 1.3 + rr * 1.35 + (i % 3) * 0.05; // jammed along the inner wall
      props.add(new THREE.PlaneGeometry(0.34, 0.1).rotateX(-1.1 + (i % 5) * 0.3).rotateY(a).translate(ox + Math.cos(a) * rr * 0.8, D0 + y, oz + Math.sin(a) * rr * 0.8), cp); }
    props.add(new THREE.PlaneGeometry(0.34, 0.1).rotateX(-1.4).translate(ox + 0.02, D0 + 0.99, oz + 0.05), cp); // the one that made it through
  } else if (VAR === "servilleta") { // lesson 7: bar napkin with Barron's three-line sum
    const nap = ctex("napkinBarron", 512, 512, (g) => {
      g.fillStyle = "#fbf8f0"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#e3ddcc"; g.lineWidth = 6; g.strokeRect(20, 20, 472, 472);
      g.fillStyle = "#3a3a44"; g.font = "italic 40px Georgia, serif";
      g.fillText("necesita:  160.000.000", 60, 150); g.fillText("existen:          27.000", 60, 250);
      g.strokeStyle = "#3a3a44"; g.lineWidth = 4; g.beginPath(); g.moveTo(46, 285); g.lineTo(466, 285); g.stroke();
      g.font = "bold italic 58px Georgia, serif"; g.fillStyle = "#b0302a"; g.fillText("NO CABE", 120, 380);
    });
    props.add(quad(P(0.45, 0.935, 0.75), P(1.55, 0.935, 0.75), P(1.55, 0.935, -0.35), P(0.45, 0.935, -0.35)), lam("napkinBarron", () => ({ map: nap })));
    props.add(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 6).rotateZ(1.45).rotateY(0.5).translate(ox + 1.75, D0 + 0.95, oz + 0.5), lam("pencil", () => ({ color: "#e2b23c" })));
  } else if (VAR === "puerta") { // lesson 8: a narrow bank door on the table, everyone trying to get through at once
    box(props, -0.9, 0.93, -0.6, 0.9, 2.3, -0.4, lam("bankStone", () => ({ color: "#d8cdb8" })));
    box(props, -0.12, 0.93, -0.41, 0.12, 1.5, -0.38, lam("bankDoorHole", () => ({ color: "#1a1820" })));
    props.add(quad(P(-0.7, 2.0, -0.39), P(0.7, 2.0, -0.39), P(0.7, 2.22, -0.39), P(-0.7, 2.22, -0.39)), lam("lblBANCO", () => ({ map: ltex.label("BANCO") })));
    const pts = [[0, 0], [0.32, 0], [0.32, 0.08], [0.22, 0.14], [0.14, 0.5], [0.22, 0.56], [0.12, 0.62], [0.16, 0.74], [0.12, 0.86], [0, 0.88]].map(([x, y]) => new THREE.Vector2(x, y));
    const pawn = new THREE.LatheGeometry(pts, 20).scale(0.22, 0.22, 0.22), pm = lam("pawnLight", () => ({ color: "#e9e4d8" }));
    for (let i = 0; i < 40; i++) { const r = 0.12 + Math.sqrt(i) * 0.09, a = Math.PI * (0.08 + 0.84 * ((i * 0.618) % 1));
      props.add(pawn.clone().translate(ox + Math.cos(a) * r, D0 + 0.935, oz - 0.38 + Math.sin(a) * r), pm); }
  } else if (SET === "estudio3") { // LF03 estudio: share blocks rising like a bar chart, cash, a giant calculator
    const blk = lam("lblACCIONES", () => ({ map: ltex.label("ACCIONES") })), side = lam("blkSide", () => ({ color: "#d9d6cf" }));
    [1, 2, 4, 7].forEach((n, c) => { for (let k = 0; k < n; k++) { const x = -2.0 + c * 0.42, y = 0.93 + k * 0.2, z = 0.2;
      props.add(boxGeo(P(x - 0.18, y, z - 0.12), P(x + 0.18, y + 0.19, z + 0.12)), side);
      props.add(quad(P(x - 0.18, y + 0.02, z + 0.121), P(x + 0.18, y + 0.02, z + 0.121), P(x + 0.18, y + 0.17, z + 0.121), P(x - 0.18, y + 0.17, z + 0.121)), blk); } });
    bills(props, [ox, oz], 1.45, 0.93, 0.45, 12, 29, 0.5);
    const calc = lam("calcBody", () => ({ color: "#2b2a30" })), keys = lam("calcKeys", () => ({ map: ltex.keys() })), scr = lam("calcScreen", () => ({ map: ltex.label("3 %") }));
    props.add(new THREE.BoxGeometry(0.7, 0.95, 0.12).rotateX(-0.3).translate(ox + 0.55, D0 + 1.38, oz - 0.55), calc);
    props.add(new THREE.PlaneGeometry(0.56, 0.5).rotateX(-0.3).translate(ox + 0.55, D0 + 1.26, oz - 0.44), keys);
    props.add(new THREE.PlaneGeometry(0.56, 0.16).rotateX(-0.3).translate(ox + 0.55, D0 + 1.7, oz - 0.33), scr);
    box(props, 0.3, 0.93, -0.78, 0.8, 0.98, -0.4, M.wood()); // stand
  } else if (SET === "estudio") { // LF02 estudio: the jackpot on the table (2D graphics go on top)
    bills(props, [ox, oz], -1.3, 0.93, 0.25, 18, 11, 0.6); bills(props, [ox, oz], 1.35, 0.93, 0.35, 12, 29, 0.5);
    const tk = lam("ticket", () => ({ map: ltex.label("LOTERÍA") }));
    for (let i = 0; i < 14; i++) { const a = i * 2.1, r = 0.35 + (i % 5) * 0.22, tx = Math.cos(a) * r * 1.6, tz = 0.2 + Math.sin(a) * r * 0.7; // loose tickets
      if (Math.hypot(tx + 1.3, tz - 0.25) < 0.7 || Math.hypot(tx - 1.35, tz - 0.35) < 0.6 || Math.hypot(tx - 0.75, tz - 0.75) < 0.4) continue; // not under the cash or the piggy
      props.add(new THREE.PlaneGeometry(0.34, 0.14).rotateX(-Math.PI / 2).rotateY(a).translate(ox + tx, D0 + 0.937 + i * 0.004, oz + tz), tk); } // 4 mm apart: no z-fighting
    box(props, 0.15, 0.93, -0.75, 1.25, 0.97, -0.55, M.wood()); // easel foot, right of the economist
    props.add(new THREE.BoxGeometry(1.2, 0.5, 0.03).rotateX(-0.25).translate(ox + 0.7, D0 + 1.2, oz - 0.62), tk); // giant ticket on its stand
    const piggy = lam("piggy", () => ({ color: "#f2a0b4" }));
    props.add(new THREE.SphereGeometry(0.2, 20, 14).scale(1.25, 1, 1).translate(ox + 0.75, D0 + 1.13, oz + 0.75), piggy);
    props.add(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 12).rotateZ(Math.PI / 2).translate(ox + 1.0, D0 + 1.13, oz + 0.75), piggy);
    for (const dx of [-0.12, 0.12]) for (const dz of [-0.09, 0.09]) props.add(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 8).translate(ox + 0.75 + dx, D0 + 0.98, oz + 0.75 + dz), piggy);
  } else {
  // prop 1: map Italy - US (lesson 3 / coupon), on the left half of the table
  props.add(quad(P(-2.15, 0.935, 1.1), P(-0.15, 0.935, 1.1), P(-0.15, 0.935, -1.1), P(-2.15, 0.935, -1.1)), lam("mapItalyUS", () => ({ map: ltex.map() })));
  // prop 2: balance (lesson 2), on the right half: RENTABILIDAD vs RIESGO
  const bx = 1.2, by = 0.93;
  props.add(new THREE.CylinderGeometry(0.06, 0.12, 1.1, 12).translate(ox + bx, D0 + by + 0.55, oz), M.brass());
  props.add(new THREE.CylinderGeometry(0.3, 0.32, 0.06, 20).translate(ox + bx, D0 + by + 0.03, oz), M.brass());
  box(props, bx - 0.75, by + 1.08, -0.04, bx + 0.75, by + 1.14, 0.04, M.brass());
  for (const [dx, t] of [[-0.7, "RENTABILIDAD"], [0.7, "RIESGO"]] as const) {
    for (const s of [-1, 1]) props.add(new THREE.CylinderGeometry(0.008, 0.008, 0.6, 4).translate(ox + bx + dx + s * 0.12, D0 + by + 0.8, oz), M.iron());
    props.add(new THREE.CylinderGeometry(0.22, 0.16, 0.06, 20).translate(ox + bx + dx, D0 + by + 0.5, oz), M.brass());
    const lx = bx + dx;
    props.add(quad(P(lx - 0.28, by + 0.2, 0.25), P(lx + 0.28, by + 0.2, 0.25), P(lx + 0.28, by + 0.34, 0.25), P(lx - 0.28, by + 0.34, 0.25)), lam("lbl" + t, () => ({ map: ltex.label(t) })));
  }
  bills(props, [ox, oz], bx - 0.7, by + 0.53, 0, 4, 23, 0.12); // money on the RENTABILIDAD pan
  }
  shell.build(root, false);
  props.build(root);
};

// ---------------- set C: Boston harbour 1903 (fog): steamship at the river quay, sheds, crates ----------------
const ptex = {
  porthole: () => ctex("shipWhite", 512, 128, (g) => {
    g.fillStyle = "#efe9da"; g.fillRect(0, 0, 512, 128);
    for (let x = 24; x < 512; x += 48) { g.fillStyle = "#3c6f9e"; g.beginPath(); g.arc(x, 64, 13, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); }
  }),
  hull: () => ctex("shipHull", 512, 256, (g) => {
    g.fillStyle = "#26242c"; g.fillRect(0, 0, 512, 256);
    g.fillStyle = "#b8433a"; g.fillRect(0, 200, 512, 56); g.fillStyle = "#efe9da"; g.fillRect(0, 8, 512, 12);
    for (let x = 30; x < 512; x += 64) { g.fillStyle = "#3a3846"; g.beginPath(); g.arc(x, 60, 8, 0, 7); g.fill(); }
  }),
  crate: () => ctex("crate", 256, 256, (g) => {
    g.fillStyle = "#b07a45"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#6a4128"; g.lineWidth = 16; g.strokeRect(8, 8, 240, 240);
    g.beginPath(); g.moveTo(8, 8); g.lineTo(248, 248); g.stroke();
  }),
};

export const buildPort = (root: THREE.Object3D) => {
  const [ox, oz] = ORIGIN.puerto, b = new Batch();
  const P = (x: number, y: number, z: number) => V(ox + x, D0 + y, oz + z);
  // ship: extruded hull in the water (y 0 = water), pointed bow toward +x
  const L = 46, B = 10, cz = 6.2; // centre 6.2 m out from the quay edge
  const sh = new THREE.Shape();
  sh.moveTo(-L / 2, -B / 2); sh.lineTo(L / 2 - 8, -B / 2); sh.quadraticCurveTo(L / 2, -B / 4, L / 2 + 1, 0); sh.quadraticCurveTo(L / 2, B / 4, L / 2 - 8, B / 2);
  sh.lineTo(-L / 2, B / 2); sh.quadraticCurveTo(-L / 2 - 2, 0, -L / 2, -B / 2);
  const hull = new THREE.ExtrudeGeometry(sh, { depth: 8.4, bevelEnabled: false });
  hull.rotateX(-Math.PI / 2); hull.translate(ox, -1, oz + cz); // extrude along +y, from y -1 (below the water) to 7.4
  b.add(hull, lam("shipHull", () => ({ map: ptex.hull() })));
  const deck = new THREE.ShapeGeometry(sh); deck.rotateX(-Math.PI / 2); deck.translate(ox, 7.41, oz + cz);
  b.add(deck, lam("shipDeck", () => ({ map: planksHD() })));
  const white = lam("shipWhite", () => ({ map: ptex.porthole() }));
  b.add(boxGeo(V(ox - 14, 7.4, oz + cz - 3.2), V(ox + 8, 10.2, oz + cz + 3.2), 4), white);
  b.add(boxGeo(V(ox - 9, 10.2, oz + cz - 2.4), V(ox + 3, 12.4, oz + cz + 2.4), 3), white);
  for (const x of [-6, 1]) {
    b.add(new THREE.CylinderGeometry(1.1, 1.2, 7, 16).translate(ox + x, 15.5, oz + cz), lam("funnel", () => ({ color: "#d9b46a" })));
    b.add(new THREE.CylinderGeometry(1.15, 1.15, 1.4, 16).translate(ox + x, 18.4, oz + cz), lam("funnelTop", () => ({ color: "#26242c" })));
  }
  for (const x of [-18, 16]) b.add(new THREE.CylinderGeometry(0.15, 0.2, 14, 8).translate(ox + x, 14.4, oz + cz), M.trim());
  // gangway from the quay to the deck
  const gw = new THREE.BoxGeometry(1.2, 0.12, 4.6); gw.rotateX(-0.33); gw.translate(ox - 2, D0 + 0.75, oz + 2.2);
  b.add(gw, M.wood());
  b.add(quad(P(-40, 0.015, -0.6), P(40, 0.015, -0.6), P(40, 0.015, -24), P(-40, 0.015, -24), 10, 3), lam("quayCobble", () => ({ map: cobbleHD() })));
  // quay dressing: bollards, crates, barrels, lamp posts, two brick sheds behind
  for (let x = -30; x <= 30; x += 7.5) b.add(new THREE.CylinderGeometry(0.25, 0.3, 0.7, 12).translate(ox + x, D0 + 0.35, oz - 0.8), M.iron());
  const crate = lam("crate", () => ({ map: ptex.crate() }));
  for (const [x, z, s] of [[4, -3, 1.1], [5.2, -3.4, 0.9], [4.5, -3.2, 0.8], [-10, -4, 1.2], [-11.3, -3.6, 1]] as const)
    b.add(boxGeo(P(x - s / 2, s > 0.85 && x === 4.5 ? 1.1 : 0, z - s / 2), P(x + s / 2, (s > 0.85 && x === 4.5 ? 1.1 : 0) + s, z + s / 2)), crate);
  for (const [x, z] of [[7, -2.5], [7.7, -3.3], [-8, -2.8]]) b.add(new THREE.CylinderGeometry(0.38, 0.38, 1.0, 14).translate(ox + x, D0 + 0.5, oz + z), lam("barrel", () => ({ color: "#8a5a34" })));
  for (const x of [-16, 12]) { b.add(new THREE.CylinderGeometry(0.07, 0.1, 3.6, 8).translate(ox + x, D0 + 1.8, oz - 1.6), M.iron()); b.add(boxGeo(P(x - 0.2, 3.6, -1.8), P(x + 0.2, 4.1, -1.4)), lam("bosLampP", () => ({ color: "#fff4d6", emissive: new THREE.Color("#ffe8b0"), emissiveIntensity: 0.4 }))); }
  for (const [x0, x1] of [[-34, -6], [2, 30]]) {
    const w = x1 - x0;
    b.add(boxGeo(P(x0, 0, -22), P(x1, 8, -12)), lam("shedWall", () => ({ color: "#a84a36" })));
    b.add(quad(P(x0, 0, -11.98), P(x1, 0, -11.98), P(x1, 8, -11.98), P(x0, 8, -11.98)), lam("shed" + w, () => ({ map: facadeHDsafe("shed" + w, w, 8) })));
  }
  b.build(root);
};
const facadeHDsafe = (k: string, w: number, h: number) => facadeHD(k, w, h, { wall: "#a84a36", shutter: "#2f3a4a", brick: true, door: true });

// ---------------- set D: restaurant kitchen (Ponzi washing up) ----------------
const ktex = {
  tiles: () => ctex("kitchenTiles", 256, 256, (g) => {
    g.fillStyle = "#f1ede2"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#c9c2b0"; g.lineWidth = 4;
    for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
  }),
  floor: () => ctex("kitchenFloor", 256, 256, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#2e2c34" : "#e9e2d0"; g.fillRect(x * 32, y * 32, 32, 32); } }),
  dining: () => ctex("diningRoom", 512, 512, (g) => {
    g.fillStyle = "#8c3b4a"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#e6d6b0"; g.fillRect(0, 300, 512, 212);
    for (const x of [60, 260, 440]) { g.fillStyle = "#f4efe2"; g.fillRect(x - 70, 330, 140, 60); g.strokeStyle = INK; g.lineWidth = 4; g.strokeRect(x - 70, 330, 140, 60);
      g.fillStyle = "#f2d3b3"; g.beginPath(); g.ellipse(x - 40, 300, 20, 24, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x + 40, 300, 20, 24, 0, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = "#f7e7a8"; for (const x of [120, 380]) { g.beginPath(); g.arc(x, 90, 30, 0, 7); g.fill(); }
  }),
};
export const buildKitchen = (root: THREE.Object3D) => {
  const [ox, oz] = ORIGIN.cocina, shell = new Batch(), props = new Batch();
  const P = (x: number, y: number, z: number) => V(ox + x, D0 + y, oz + z);
  const box = (b: Batch, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material) => b.add(boxGeo(P(x0, y0, z0), P(x1, y1, z1)), m);
  const tiles = lam("kitchenTiles", () => ({ map: ktex.tiles() }));
  shell.add(quad(P(-5, 0.01, 4), P(5, 0.01, 4), P(5, 0.01, -4), P(-5, 0.01, -4), 5, 4), lam("kitchenFloor", () => ({ map: ktex.floor() })));
  shell.add(quad(P(-5, 0, -4), P(5, 0, -4), P(5, 4.2, -4), P(-5, 4.2, -4), 5, 2), tiles);
  shell.add(quad(P(-5, 0, 4), P(-5, 0, -4), P(-5, 4.2, -4), P(-5, 4.2, 4), 4, 2), tiles);
  shell.add(quad(P(5, 0, -4), P(5, 0, 4), P(5, 4.2, 4), P(5, 4.2, -4), 4, 2), tiles);
  shell.add(quad(P(-5.1, 4.2, -4.1), P(5.1, 4.2, -4.1), P(5.1, 4.2, 4.1), P(-5.1, 4.2, 4.1)), lam("kitchenCeil", () => ({ color: "#d8d0bc" })));
  // swing door to the dining room (right of the back wall) showing the diners
  shell.add(quad(P(2.2, 0, -3.97), P(3.8, 0, -3.97), P(3.8, 2.6, -3.97), P(2.2, 2.6, -3.97)), lam("diningRoom", () => ({ map: ktex.dining() })));
  box(props, 2.1, 0, -4, 2.2, 2.7, -3.85, M.trim()); box(props, 3.8, 0, -4, 3.9, 2.7, -3.85, M.trim()); box(props, 2.1, 2.6, -4, 3.9, 2.7, -3.85, M.trim());
  // sink counter + a mountain of plates, stove with pots, shelf of pans
  box(props, -3.6, 0, -2.0, 0.6, 0.9, -0.9, M.wood()); box(props, -3.6, 0.9, -2.0, 0.6, 0.96, -0.9, lam("zinc", () => ({ color: "#aab0b8" })));
  const plate = lam("plate", () => ({ color: "#f7f4ec" }));
  for (const [x, z, n] of [[-3.0, -1.5, 30], [-2.6, -1.3, 26], [-2.95, -1.1, 22], [-2.25, -1.6, 18], [-3.35, -1.25, 24], [-1.9, -1.2, 14], [-1.5, -1.55, 10]] as const)
    for (let i = 0; i < n; i++) props.add(new THREE.CylinderGeometry(0.16, 0.13, 0.035, 18).translate(ox + x + Math.sin(i * 1.7) * 0.015, D0 + 0.98 + i * 0.045, oz + z), plate);
  box(props, -4.9, 0, -3.9, -3.9, 0.95, -2.6, M.iron());
  for (const [x, z, r] of [[-4.6, -3.5, 0.18], [-4.2, -3.0, 0.22]] as const) props.add(new THREE.CylinderGeometry(r, r * 0.9, r * 1.3, 16).translate(ox + x, D0 + 0.95 + r * 0.65, oz + z), lam("pot", () => ({ color: "#6c7380" })));
  box(props, -4.9, 2.2, -3.95, -1.0, 2.28, -3.6, M.wood());
  for (const x of [-4.5, -3.9, -3.2, -2.5, -1.8]) props.add(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 14).rotateX(Math.PI / 2).translate(ox + x, D0 + 2.05, oz - 3.75), lam("pan", () => ({ color: "#3a3e48" })));
  shell.build(root, false);
  props.build(root);
};

// ---------------- set E: Montreal 1907 in the snow, Banco Zarossi ----------------
const mtex = {
  snow: () => ctex("snowGround", 256, 256, (g, r) => { g.fillStyle = "#f3f6fa"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(150,170,200,${0.05 + r() * 0.08})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 20, 3 + r() * 8, 0, 0, 7); g.fill(); } }),
  bankSign: () => ctex("signZarossi", 1024, 192, (g) => {
    g.fillStyle = "#5a2f2a"; g.fillRect(0, 0, 1024, 192); g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, 1012, 180);
    g.font = "bold 92px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 10; g.strokeText("BANCO ZAROSSI", 512, 100);
    g.fillStyle = "#efe3c8"; g.fillText("BANCO ZAROSSI", 512, 100);
  }),
};
export const buildMontreal = (root: THREE.Object3D) => {
  const [ox, oz] = ORIGIN.montreal, b = new Batch();
  const P = (x: number, y: number, z: number) => V(ox + x, D0 + y, oz + z);
  const snow = lam("snowGround", () => ({ map: mtex.snow() })), snowCap = lam("snowCap", () => ({ color: "#f6f9fc" }));
  b.add(quad(P(-60, 0.02, 30), P(60, 0.02, 30), P(60, 0.02, -30), P(-60, 0.02, -30), 30, 15), snow);
  const walls = [{ wall: "#c9b89a", brick: false }, { wall: "#b5543c", brick: true }, { wall: "#d8c8a8", brick: false }, { wall: "#8f97a8", brick: false }];
  for (const side of [-1, 1]) { // facades on z = -8 (facing +z) and z = +8 (facing -z)
    let x = -40, i = side > 0 ? 2 : 0;
    while (x < 40) {
      const w = [8, 10, 7, 9][i % 4], h = [9, 11, 8.5, 12][(i + 1) % 4], st = walls[i % 4];
      const zf = side * 8, zb = side * 18, n = -side; // front at |z| = 8, facing the street centre (normal n along z)
      b.add(boxGeo(P(x, 0, Math.min(zf, zb)), P(x + w, h, Math.max(zf, zb))), lam("mw" + st.wall, () => ({ color: st.brick ? "#b8573e" : st.wall })));
      const k = `mtl${i}_${w}_${h}`, fac = lam(k, () => ({ map: facadeHD(k, w, h, { wall: st.wall, shutter: "#2f5f6a", brick: st.brick, door: true }) }));
      const zq = zf + n * 0.02, xa = n > 0 ? x : x + w, xc = n > 0 ? x + w : x; // left-to-right as seen from the street
      b.add(quad(P(xa, 0, zq), P(xc, 0, zq), P(xc, h, zq), P(xa, h, zq)), fac);
      b.add(boxGeo(P(x - 0.05, h, Math.min(zf, zb) - 0.05), P(x + w + 0.05, h + 0.35, Math.max(zf, zb) + 0.05)), snowCap); // snow on the flat roof
      b.add(boxGeo(P(x, 0, Math.min(zf, zf + n * 0.6)), P(x + w, 0.25, Math.max(zf, zf + n * 0.6))), snowCap); // drift at the wall foot
      if (side > 0 && x <= 2 && x + w > 2) { const zs = zf + n * 0.05; b.add(quad(P(x + w - 0.5, 3.2, zs), P(x + 0.5, 3.2, zs), P(x + 0.5, 4.3, zs), P(x + w - 0.5, 4.3, zs)), lam("signZarossi", () => ({ map: mtex.bankSign() }))); }
      x += w; i++;
    }
  }
  for (let x = -35; x <= 35; x += 14) for (const z of [-6.5, 6.5]) { // lamp posts with snow caps
    b.add(new THREE.CylinderGeometry(0.06, 0.1, 3.6, 8).translate(ox + x, D0 + 1.8, oz + z), M.iron());
    b.add(boxGeo(P(x - 0.2, 3.6, z - 0.2), P(x + 0.2, 4.1, z + 0.2)), lam("bosLampP", () => ({ color: "#fff4d6", emissive: new THREE.Color("#ffe8b0"), emissiveIntensity: 0.4 })));
    b.add(boxGeo(P(x - 0.24, 4.1, z - 0.24), P(x + 0.24, 4.22, z + 0.24)), snowCap);
  }
  b.build(root);
};
