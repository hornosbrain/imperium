// LF01 Ponzi: sets F (cell, Rio hospital), H (Lexington mansion), J (courtroom), K (Boston Post + Barron), L (dark closing stage).
// Same rules as sets.ts: open stage rooms, shell casts no shadow, props do. Quads go bl, br, tr, tl as seen from the front.
import * as THREE from "three";
import { Batch, boxGeo, quad, tri, V, lam } from "./build";
import { ctex, planksHD, stoneHD, roofHD, grassHD, cobbleHD } from "./paint";
import { ORIGIN } from "./lf01";

const D0 = 6.0;
const INK = "#221f2e";

const sign = (key: string, text: string, bg: string, fg: string, w = 1024, h = 192, font = "bold 92px Georgia, serif") => ctex(key, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
  g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 8; g.strokeText(text, w / 2, h / 2 + 6);
  g.fillStyle = fg; g.fillText(text, w / 2, h / 2 + 6);
});
const flat = (key: string, color: string) => lam(key, () => ({ color }));

/** open room around ORIGIN[k]: floor, back + side walls, downward ceiling; returns helpers in local coords */
export const room = (k: string, w: number, d: number, h: number, floor: THREE.Material, wall: THREE.Material, ceil: string) => {
  const [ox, oz] = ORIGIN[k], shell = new Batch(), props = new Batch();
  const P = (x: number, y: number, z: number) => V(ox + x, D0 + y, oz + z);
  const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, b = props) => b.add(boxGeo(P(x0, y0, z0), P(x1, y1, z1)), m);
  const W = w / 2, Dd = d / 2;
  shell.add(quad(P(-W, 0.01, Dd), P(W, 0.01, Dd), P(W, 0.01, -Dd), P(-W, 0.01, -Dd), w / 2, d / 2), floor);
  shell.add(quad(P(-W, 0, -Dd), P(W, 0, -Dd), P(W, h, -Dd), P(-W, h, -Dd), w / 3, h / 3), wall);
  shell.add(quad(P(-W, 0, Dd), P(-W, 0, -Dd), P(-W, h, -Dd), P(-W, h, Dd), d / 3, h / 3), wall);
  shell.add(quad(P(W, 0, -Dd), P(W, 0, Dd), P(W, h, Dd), P(W, h, -Dd), d / 3, h / 3), wall);
  shell.add(quad(P(-W - 0.1, h, -Dd - 0.1), P(W + 0.1, h, -Dd - 0.1), P(W + 0.1, h, Dd + 0.1), P(-W - 0.1, h, Dd + 0.1)), flat(k + "Ceil", ceil));
  /** picture on the back wall (z = -Dd), left x0..x1, y0..y1 */
  const onBack = (x0: number, y0: number, x1: number, y1: number, m: THREE.Material, dz = 0.02) => props.add(quad(P(x0, y0, -Dd + dz), P(x1, y0, -Dd + dz), P(x1, y1, -Dd + dz), P(x0, y1, -Dd + dz)), m);
  const done = (root: THREE.Object3D) => { shell.build(root, false); props.build(root); };
  return { P, box, props, onBack, done, ox, oz };
};

// ---------------- F1: prison cell (1920s) ----------------
const winTex = (key: string, sky: string, extra?: (g: CanvasRenderingContext2D) => void) => ctex(key, 256, 256, (g) => {
  g.fillStyle = sky; g.fillRect(0, 0, 256, 256); extra?.(g);
  g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(7, 7, 242, 242);
});
const bed = (r: ReturnType<typeof room>, x0: number, z0: number, x1: number, z1: number, frame: THREE.Material, sheet: THREE.Material, blanket: THREE.Material) => {
  const { box } = r;
  for (const [x, z] of [[x0, z0], [x1 - 0.06, z0], [x0, z1 - 0.06], [x1 - 0.06, z1 - 0.06]]) box(x, 0, z, x + 0.06, 0.45, z + 0.06, frame);
  box(x0, 0.85, z0, x0 + 0.06, 0.88, z1, frame); box(x0, 0.45, z0, x0 + 0.06, 0.88, z0 + 0.06, frame); box(x0, 0.45, z1 - 0.06, x0 + 0.06, 0.88, z1, frame); // head rail
  box(x0 + 0.03, 0.4, z0, x1, 0.5, z1, sheet);              // mattress
  box(x0 + 0.08, 0.5, z0 + 0.1, x0 + 0.5, 0.6, z1 - 0.1, sheet); // pillow
  box(x0 + 0.55, 0.5, z0 - 0.02, x1 + 0.02, 0.55, z1 + 0.02, blanket);
};
export const buildCell = (root: THREE.Object3D) => {
  const r = room("celda", 6, 5, 3.6, lam("cellFloor", () => ({ map: stoneHD("cellFloorS", ["#8c8a86", "#7f7d79", "#96938e", "#85837e"], "#5f5d59") })),
    lam("cellWall", () => ({ map: stoneHD("cellWallS", ["#a9a59c", "#9d998f", "#b2aea4", "#a29e94"], "#76736b") })), "#5f5c58");
  const { box, onBack } = r, iron = flat("cellIron", "#2e3038");
  onBack(-0.6, 2.4, 0.6, 3.2, lam("cellWin", () => ({ map: winTex("cellWinT", "#bcd8f0") })));
  for (let x = -0.45; x <= 0.46; x += 0.3) box(x - 0.03, 2.4, -2.47, x + 0.03, 3.2, -2.43, iron); // window bars
  bed(r, -2.9, -2.4, -1.0, -1.6, iron, flat("cellSheet", "#d8d2c2"), flat("cellBlanket", "#6f6a5e"));
  box(1.6, 0, -2.2, 2.2, 0.75, -1.8, flat("cellTable", "#6b4a32")); box(1.75, 0, -1.6, 2.1, 0.45, -1.25, flat("cellStool", "#5c3f2a"));
  r.props.add(new THREE.CylinderGeometry(0.17, 0.14, 0.32, 14).translate(r.ox + 2.6, D0 + 0.16, r.oz - 2.1), flat("cellBucket", "#7c8088"));
  for (let z = -2.4; z <= 2.4; z += 0.22) box(2.94, 0, z - 0.025, 2.99, 3.6, z + 0.025, iron); // bars on the right wall: the cell door
  box(2.9, 1.0, -2.5, 3.0, 1.08, 2.5, iron); box(2.9, 2.9, -2.5, 3.0, 2.98, 2.5, iron);
  r.done(root);
};

// ---------------- F2: Rio de Janeiro charity hospital, 1949 ----------------
export const buildHospital = (root: THREE.Object3D) => {
  const r = room("hospital", 7, 5, 3.8, lam("hospFloor", () => ({ map: ctex("hospTiles", 256, 256, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#cfd6cf" : "#e9ece6"; g.fillRect(x * 32, y * 32, 32, 32); } }) })),
    lam("hospWall", () => ({ map: ctex("hospWallT", 256, 256, (g) => { g.fillStyle = "#cfe3d6"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#9fc4ad"; g.fillRect(0, 0, 256, 96); g.fillStyle = "#86ad95"; g.fillRect(0, 92, 256, 8); }) })), "#e6eee8");
  const { box, onBack } = r, white = flat("hospIron", "#e8ebee");
  onBack(-0.9, 1.3, 0.9, 3.1, lam("hospWin", () => ({ map: winTex("hospWinT", "#f6d9a8", (g) => { // late light over Rio: sea, Sugarloaf, a palm
    g.fillStyle = "#4f8fb8"; g.fillRect(0, 170, 256, 86); g.fillStyle = "#3f6a54"; g.beginPath(); g.moveTo(120, 175); g.quadraticCurveTo(150, 40, 190, 175); g.fill();
    g.strokeStyle = "#3b4a2a"; g.lineWidth = 8; g.beginPath(); g.moveTo(50, 256); g.quadraticCurveTo(60, 150, 40, 90); g.stroke();
    g.fillStyle = "#4b7a3c"; for (const a of [-2.6, -1.9, -1.2, -0.5, 0.2]) { g.beginPath(); g.ellipse(40 + Math.cos(a) * 34, 90 + Math.sin(a) * 18, 34, 9, a, 0, 7); g.fill(); }
  }) })));
  box(-0.95, 1.25, -2.5, 0.95, 1.32, -2.38, white); // sill
  bed(r, -1.2, -1.5, 1.2, -0.5, white, flat("hospSheet", "#f7f7f2"), flat("hospBlanket", "#e3e6ea"));
  box(1.5, 0, -1.4, 2.0, 0.7, -0.95, flat("hospStand", "#d9dde0")); // bedside table + a glass
  r.props.add(new THREE.CylinderGeometry(0.04, 0.035, 0.12, 10).translate(r.ox + 1.7, D0 + 0.76, r.oz - 1.2), flat("hospGlass", "#cfe6f2"));
  bed(r, -3.3, -2.2, -2.2, 0.1, white, flat("hospSheet", "#f7f7f2"), flat("hospBlanket2", "#d6dbe0")); // an empty bed to the side
  r.done(root);
};

// ---------------- H: Lexington mansion, golden hour ----------------
export const buildMansion = (root: THREE.Object3D) => {
  const [ox, oz] = ORIGIN.mansion, b = new Batch(), shell = new Batch();
  const P = (x: number, y: number, z: number) => V(ox + x, D0 + y, oz + z);
  const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: THREE.Material, bb = b) => bb.add(boxGeo(P(x0, y0, z0), P(x1, y1, z1)), m);
  shell.add(quad(P(-50, 0.02, 40), P(50, 0.02, 40), P(50, 0.02, -40), P(-50, 0.02, -40), 25, 20), lam("mansLawn", () => ({ map: grassHD() })));
  shell.add(quad(P(-1.6, 0.04, 30), P(1.6, 0.04, 30), P(1.6, 0.04, -4), P(-1.6, 0.04, -4), 1, 12), lam("mansPath", () => ({ map: cobbleHD() })));
  const white = flat("mansWhite", "#f3efe6"), trim = flat("mansTrim", "#2f4a3a"), win = lam("mansWin", () => ({ map: ctex("mansWinT", 128, 192, (g) => {
    g.fillStyle = "#f2c27a"; g.fillRect(0, 0, 128, 192); g.strokeStyle = "#f3efe6"; g.lineWidth = 10; g.strokeRect(5, 5, 118, 182); g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 192); g.moveTo(0, 96); g.lineTo(128, 96); g.stroke();
  }) }));
  // main house 20 x 10 x 8, front face at z = -4 facing +z
  box(-10, 0, -14, 10, 8, -4, white);
  for (const y of [1.2, 4.9]) for (let x = -8.5; x <= 8.6; x += 2.4) if (Math.abs(x) > 1.5 || y > 3) {
    b.add(quad(P(x - 0.55, y, -3.97), P(x + 0.55, y, -3.97), P(x + 0.55, y + 1.8, -3.97), P(x - 0.55, y + 1.8, -3.97)), win);
    for (const s of [-1, 1]) box(x + s * 0.6 - 0.25, y, -3.98, x + s * 0.6 + 0.25, y + 1.8, -3.9, trim); // shutters
  }
  box(-1.0, 0, -4.02, 1.0, 2.8, -3.95, flat("mansDoor", "#5a2f2a"));
  // hipped roof
  const roof = lam("mansRoof", () => ({ map: roofHD("#5c6470", true) }));
  b.add(quad(P(-10.6, 8, -3.4), P(10.6, 8, -3.4), P(6, 12, -9), P(-6, 12, -9), 4, 2), roof);
  b.add(quad(P(10.6, 8, -14.6), P(-10.6, 8, -14.6), P(-6, 12, -9), P(6, 12, -9), 4, 2), roof);
  b.add(tri(P(-10.6, 8, -14.6), P(-10.6, 8, -3.4), P(-6, 12, -9)), roof);
  b.add(tri(P(10.6, 8, -3.4), P(10.6, 8, -14.6), P(6, 12, -9)), roof);
  for (const x of [-4, 4]) box(x - 0.5, 9, -10, x + 0.5, 13, -9, flat("mansChim", "#9a4a36")); // chimneys
  // portico: 4 columns, pediment
  box(-4, 0, -4, 4, 0.4, -1.2, white); box(-4.2, 5.6, -4, 4.2, 6.2, -1.0, white);
  for (const x of [-3.3, -1.1, 1.1, 3.3]) b.add(new THREE.CylinderGeometry(0.28, 0.32, 5.2, 18).translate(ox + x, D0 + 3.0, oz - 1.5), white);
  b.add(tri(P(-4.2, 6.2, -1.0), P(4.2, 6.2, -1.0), P(0, 8.0, -1.0)), white);
  // trees + hedges
  const leaf = flat("mansLeaf", "#4f7a3a"), leaf2 = flat("mansLeaf2", "#6a8f3e"), trunk = flat("mansTrunk", "#5a3d2a");
  for (const [x, z, s] of [[-16, -2, 1.3], [16, -1, 1.2], [-22, 8, 1], [21, 10, 1.1], [-24, 16, 0.9], [14, 20, 1]] as const) {
    b.add(new THREE.CylinderGeometry(0.25 * s, 0.35 * s, 3 * s, 10).translate(ox + x, D0 + 1.5 * s, oz + z), trunk);
    for (const [dx, dy, dz, rr] of [[0, 4, 0, 2], [1.1, 3.4, 0.4, 1.4], [-1.0, 3.5, -0.3, 1.5], [0.2, 5.2, 0.2, 1.3]]) b.add(new THREE.SphereGeometry(rr * s, 16, 12).translate(ox + x + dx * s, D0 + dy * s, oz + z + dz * s), dy > 4 ? leaf2 : leaf);
  }
  for (const s of [-1, 1]) box(s * 2.2, 0, -3.6, s * 9.5, 0.9, -2.6, flat("mansHedge", "#3f6a34"));
  shell.build(root, false); b.build(root);
};

// ---------------- J: courtroom ----------------
export const buildCourt = (root: THREE.Object3D) => {
  const panel = lam("courtPanel", () => ({ map: ctex("courtPanelT", 512, 512, (g) => {
    g.fillStyle = "#6a4128"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#4a2c1a"; g.lineWidth = 8;
    for (let x = 16; x < 512; x += 128) for (let y = 16; y < 512; y += 256) g.strokeRect(x, y, 96, 224);
  }) }));
  const r = room("juzgado", 10, 7, 5, lam("courtFloor", () => ({ map: planksHD() })), panel, "#3e2a1e");
  const { box, onBack } = r, wood = flat("courtWood", "#7a4a2c"), dark = flat("courtDark", "#4a2c1a");
  box(-2.5, 0, -3.4, 2.5, 1.3, -2.3, dark); box(-2.6, 1.3, -3.4, 2.6, 1.42, -2.2, wood); // judge's bench, raised
  box(-0.4, 1.42, -3.3, 0.4, 2.5, -3.1, flat("courtChair", "#2a1c14"));
  onBack(-1.0, 2.8, 1.0, 4.4, lam("courtSeal", () => ({ map: ctex("courtSealT", 256, 256, (g) => { g.fillStyle = "#6a4128"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#c9a65a"; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); g.fillStyle = "#4a2c1a"; g.font = "bold 34px Georgia"; g.textAlign = "center"; g.fillText("JUSTICIA", 128, 140); }) })));
  box(-3.1, 2.6, -3.47, -2.9, 4.4, -3.4, flat("courtPole", "#c9a65a")); // flag pole + flag
  r.props.add(quad(r.P(-2.9, 3.4, -3.44), r.P(-1.7, 3.4, -3.44), r.P(-1.7, 4.3, -3.44), r.P(-2.9, 4.3, -3.44)), lam("courtFlag", () => ({ map: ctex("usFlag1920", 380, 200, (g) => {
    for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#f3efe6" : "#b22234"; g.fillRect(0, i * 200 / 13, 380, 200 / 13 + 1); }
    g.fillStyle = "#3c3b6e"; g.fillRect(0, 0, 152, 108); g.fillStyle = "#f3efe6"; for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) { g.beginPath(); g.arc(10 + x * 19, 9 + y * 18, 3.5, 0, 7); g.fill(); }
  }) })));
  box(3.0, 0, -2.8, 4.2, 1.1, -1.8, dark); box(3.2, 0, -2.6, 4.0, 1.5, -2.5, wood); // witness box
  for (const x of [-3.2, 1.0]) { box(x, 0.72, -0.6, x + 2.4, 0.78, 0.4, wood); for (const dx of [0.1, 2.24]) box(x + dx, 0, -0.5, x + dx + 0.06, 0.72, 0.3, dark); } // counsel tables
  box(-4.9, 0, 1.4, 4.9, 0.9, 1.5, dark); // the bar
  for (const z of [2.2, 3.0]) { box(-4.6, 0.45, z, -0.6, 0.52, z + 0.5, wood); box(-4.6, 0.52, z + 0.42, -0.6, 1.0, z + 0.5, wood); box(0.6, 0.45, z, 4.6, 0.52, z + 0.5, wood); box(0.6, 0.52, z + 0.42, 4.6, 1.0, z + 0.5, wood); } // gallery benches
  r.done(root);
};

// ---------------- K: Boston Post newsroom + Barron's office behind a glass partition ----------------
export const buildNewsroom = (root: THREE.Object3D) => {
  const r = room("redaccion", 12, 7, 4.2, lam("postFloor", () => ({ map: planksHD() })),
    lam("postWall", () => ({ map: ctex("postWallT", 256, 256, (g) => { g.fillStyle = "#d9cdb0"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#6b5a48"; g.fillRect(0, 190, 256, 66); }) })), "#cfc4ae");
  const { box, onBack, P } = r, wood = flat("postWood", "#7a4a2c"), iron = flat("postIron", "#2e3038"), paper = flat("postPaper", "#f4efe2");
  onBack(-5.2, 2.0, 0.2, 2.8, lam("postSign", () => ({ map: sign("postSignT", "THE BOSTON POST", "#22202a", "#efe3c8") })));
  // newsroom (left): desks with typewriters, paper piles, hanging lamps
  for (const [x, z] of [[-4.6, -2.2], [-2.2, -2.2], [-4.6, 0.2], [-2.2, 0.2]] as const) {
    box(x, 0.74, z, x + 1.6, 0.8, z + 0.9, wood); for (const [dx, dz] of [[0.05, 0.05], [1.49, 0.05], [0.05, 0.79], [1.49, 0.79]]) box(x + dx, 0, z + dz, x + dx + 0.06, 0.74, z + dz + 0.06, wood);
    box(x + 0.5, 0.8, z + 0.25, x + 1.0, 0.95, z + 0.6, iron); box(x + 0.55, 0.95, z + 0.25, x + 0.95, 1.05, z + 0.32, iron); // typewriter
    for (let i = 0; i < 6; i++) box(x + 1.15, 0.8 + i * 0.02, z + 0.2 + (i % 2) * 0.03, x + 1.5, 0.82 + i * 0.02, z + 0.65 + (i % 2) * 0.03, paper);
    r.props.add(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6).translate(r.ox + x + 0.8, D0 + 3.8, r.oz + z + 0.45), iron);
    r.props.add(new THREE.ConeGeometry(0.3, 0.25, 16, 1, true).translate(r.ox + x + 0.8, D0 + 3.35, r.oz + z + 0.45), flat("postShade", "#2f5f4a"));
  }
  // glass partition at x = 0.8 with Barron's door
  const glass = lam("postGlass", () => ({ color: "#bcd8e6", transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
  box(0.75, 0, -3.5, 0.85, 1.0, 3.0, wood);
  for (const z of [-3.5, -1.5, 0.5, 2.9]) box(0.75, 0, z, 0.85, 4.2, z + 0.1, wood);
  r.props.add(quad(P(0.8, 1.0, 3.0), P(0.8, 1.0, -3.5), P(0.8, 4.2, -3.5), P(0.8, 4.2, 3.0)), glass);
  r.props.add(quad(P(0.86, 1.8, 2.7), P(0.86, 1.8, 1.0), P(0.86, 2.3, 1.0), P(0.86, 2.3, 2.7)), lam("barronDoor", () => ({ map: sign("barronDoorT", "C. W. BARRON", "#bcd8e6", "#22202a", 512, 128, "bold 64px Georgia, serif"), transparent: true })));
  // Barron's office (right): big desk, ticker machine, shelves of ledgers
  box(2.4, 0.76, -1.8, 4.6, 0.84, -0.6, flat("barronDesk", "#5a3420")); box(2.45, 0, -1.75, 2.75, 0.76, -0.65, flat("barronDesk", "#5a3420")); box(4.25, 0, -1.75, 4.55, 0.76, -0.65, flat("barronDesk", "#5a3420"));
  r.props.add(new THREE.SphereGeometry(0.18, 16, 10).translate(r.ox + 3.9, D0 + 1.4, r.oz - 2.6), glass); // ticker dome
  r.props.add(new THREE.CylinderGeometry(0.06, 0.08, 1.2, 10).translate(r.ox + 3.9, D0 + 0.6, r.oz - 2.6), iron);
  for (let i = 0; i < 5; i++) box(3.5 + i * 0.12, 0.0, -2.3 + i * 0.07, 3.56 + i * 0.12, 0.02, -2.0 + i * 0.07, paper); // tape on the floor
  for (const y of [0.4, 1.2, 2.0, 2.8]) { box(5.2, y, -3.4, 5.95, y + 0.06, -0.2, wood); let k = 0; for (let z = -3.3; z < -0.3; z += 0.18, k++) box(5.3, y + 0.06, z, 5.75, y + 0.5, z + 0.14, flat("ledger" + (k % 3), ["#4a2c1a", "#2f4a3a", "#5a2f2a"][k % 3])); }
  r.done(root);
};

// ---------------- L: dark closing stage, pawns ----------------
export const buildStage = (root: THREE.Object3D) => {
  const [ox, oz] = ORIGIN.escenario, b = new Batch(), shell = new Batch();
  const P = (x: number, y: number, z: number) => V(ox + x, D0 + y, oz + z);
  shell.add(quad(P(-14, 0.01, 10), P(14, 0.01, 10), P(14, 0.01, -10), P(-14, 0.01, -10), 7, 5), lam("stageFloor", () => ({ map: ctex("stageBoard", 256, 256, (g) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? "#1c1b22" : "#2a2932"; g.fillRect(x * 64, y * 64, 64, 64); } }) })));
  const black = flat("stageBlack", "#121118");
  b.add(boxGeo(P(-15, 0, -11), P(15, 14, -10)), black); b.add(boxGeo(P(-15, 0, -11), P(-14, 14, 11)), black); b.add(boxGeo(P(14, 0, -11), P(15, 14, 11)), black);
  b.add(quad(P(-15, 14, -11), P(15, 14, -11), P(15, 14, 11), P(-15, 14, 11)), black);
  // pyramid of pawns: 1 on top, then 3, 9, 27-wide rows (each pays the one above)
  const pts = [[0, 0], [0.32, 0], [0.32, 0.08], [0.22, 0.14], [0.14, 0.5], [0.22, 0.56], [0.12, 0.62], [0.16, 0.74], [0.12, 0.86], [0, 0.88]].map(([x, y]) => new THREE.Vector2(x, y));
  const pawn = new THREE.LatheGeometry(pts, 24), light = flat("pawnLight", "#e9e4d8"), dark = flat("pawnDark", "#7d7a86");
  const rows = [1, 3, 9, 19];
  rows.forEach((n, ri) => { const z = -6 + ri * 1.6, s = 1.3 - ri * 0.15; for (let i = 0; i < n; i++) b.add(pawn.clone().scale(s, s, s).translate(ox + (i - (n - 1) / 2) * 0.75, D0 + 0.01 + (3 - ri) * 0.9, oz + z), ri === 0 ? light : dark);
    b.add(boxGeo(P(-(n * 0.75) / 2 - 0.3, 0, z - 0.6), P((n * 0.75) / 2 + 0.3, (3 - ri) * 0.9, z + 0.6)), flat("stageStep", "#24232c")); });
  shell.build(root, false); b.build(root);
};
