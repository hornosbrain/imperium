// Motor VIDEOJUEGO VIEJO: dibuja la escena 3D en 360x640 (o 640x360) sin suavizado, con vértices que «tiemblan»
// (se pegan a la rejilla de píxeles, como las consolas de los 90), pocos colores con tramado y un HUD pixelado encima.
// La escena exporta: init(K, sc, cam, ctx), frame(t) y, si quiere, hud(h, t), post(t) -> {gris, rojo, oscuro} y cielo(t) -> [arriba, medio, abajo].
import * as K from './lib3d.js';

// letra del HUD: pixelada (Google Fonts, licencia OFL). La carga Retro.tsx y llega en ctx.fuente.
let FUENTE = 'monospace';
// la letra pixelada no trae vocales con tilde: se escriben sin ella (la Ñ sí se queda)
const sinTildes = (s) => s.normalize('NFD').replace(/([nN])̃/g, '$1\u0000').replace(/[̀-ͯ]/g, '').replace(/\u0000/g, '̃').normalize('NFC');
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// salida: el <canvas> visible (W x H). ctx: {props, marca, C, logo} que se le pasa a la escena y al HUD.
export function crear(salida, E, W, H, ctx) {
  FUENTE = K.letra.f = `"${ctx.fuente}"`;
  const T = K.THREE;
  const gl = document.createElement('canvas'); gl.width = W; gl.height = H;
  const r = new T.WebGLRenderer({ canvas: gl, antialias: false, alpha: true, preserveDrawingBuffer: true });
  r.setSize(W, H, false); r.setPixelRatio(1); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const cam = new T.PerspectiveCamera(H > W ? 42 : 38, W / H, 0.05, 200);
  const sc = K.mundo(r); E.init(K, sc, cam, ctx);

  // vértices a la rejilla
  const vistos = new Set();
  sc.traverse(o => { const m = o.material; if (!m || vistos.has(m)) return; vistos.add(m);
    const previo = m.onBeforeCompile;
    m.onBeforeCompile = (sh, rr) => { if (previo) previo(sh, rr);
      sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        { vec2 rej = vec2(${(W * 0.4).toFixed(1)}, ${(H * 0.4).toFixed(1)}); gl_Position.xy = floor(gl_Position.xy / gl_Position.w * rej + 0.5) / rej * gl_Position.w; }`); };
    m.customProgramCacheKey = () => 'retro'; m.needsUpdate = true; });

  const x = salida.getContext('2d', { willReadFrequently: true });
  const hc = document.createElement('canvas'); hc.width = W; hc.height = H; const hx = hc.getContext('2d', { willReadFrequently: true });
  const P = ctx.marca.paleta;

  // ---------- ayudas del HUD (todas en píxeles de 360x640) ----------
  const h = { ctx: hx, W, H, marca: ctx.marca, C: ctx.C,
    // texto con borde de 1 px: t('HOLA', x, y, {tam, color, alin, borde, cborde})
    t(s, px, py, o = {}) { s = sinTildes(s); const tam = o.tam || 8; hx.font = `${tam}px ${FUENTE}`; hx.textAlign = o.alin || 'left'; hx.textBaseline = 'top';
      const b = o.borde === undefined ? 1 : o.borde; if (b) { hx.fillStyle = o.cborde || '#000';
        for (let dx = -b; dx <= b; dx++) for (let dy = -b; dy <= b + 1; dy++) if (dx || dy) hx.fillText(s, Math.round(px) + dx, Math.round(py) + dy); }
      hx.fillStyle = o.color || P.texto; hx.fillText(s, Math.round(px), Math.round(py)); return hx.measureText(s).width; },
    ancho(s, tam = 8) { s = sinTildes(s); hx.font = `${tam}px ${FUENTE}`; return hx.measureText(s).width; },
    caja(px, py, w, hh, color = '#000', borde = null, grosor = 1) { px = Math.round(px); py = Math.round(py); w = Math.round(w); hh = Math.round(hh);
      if (borde) { hx.fillStyle = borde; hx.fillRect(px - grosor, py - grosor, w + 2 * grosor, hh + 2 * grosor); } hx.fillStyle = color; hx.fillRect(px, py, w, hh); },
    barra(px, py, w, hh, k, color = P.acento, fondo = '#2a0d12') { h.caja(px, py, w, hh, fondo, '#000'); if (k > 0) h.caja(px, py, Math.max(1, w * Math.min(1, k)), hh, color); },
    // corazón de 7x6 píxeles (lleno o vacío), escala entera
    corazon(px, py, lleno = true, e = 1) { const F = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
      F.forEach((f, j) => [...f].forEach((v, i) => { if (v === '1') { hx.fillStyle = '#000'; hx.fillRect(Math.round(px) + i * e - 1, Math.round(py) + j * e - 1, e + 2, e + 2); } }));
      F.forEach((f, j) => [...f].forEach((v, i) => { if (v === '1') { hx.fillStyle = lleno ? '#ff2e4d' : '#4a2a30'; hx.fillRect(Math.round(px) + i * e, Math.round(py) + j * e, e, e); } })); },
    // parpadeo de arcade
    luz: (t, hz = 3) => Math.floor(t * hz * 2) % 2 === 0,
    // barra de arriba: nombre del canal a la izquierda y puntos a la derecha (los puntos los decide la escena)
    barraSup(puntos, nivel) { h.caja(0, 0, W, 22, 'rgba(0,0,0,0.75)');
      h.t('1P ' + ctx.marca.canal.toUpperCase().slice(0, 14), 6, 7, { tam: 8, color: P.texto });
      h.t(String(Math.round(puntos)).padStart(6, '0'), W - 6, 7, { tam: 8, color: P.acento, alin: 'right' });
      if (nivel) h.t(nivel, W / 2, 30, { tam: 10, color: P.texto, alin: 'center' }); },
    // subtítulos: el grupo de palabras (máx. 3) que se dice en t, abajo al centro. clave = palabras en color de acento.
    subs(t, y = H * 0.7, clave = []) { const P2 = ctx.props.palabras || []; const i = P2.findIndex(([a, b]) => t >= a && t < b + 0.25); if (i < 0) return;
      const ini = i - (i % 3), grupo = P2.slice(ini, ini + 3).filter(([a]) => a <= t + 0.05); if (!grupo.length) return;
      // tamaño fijo para todo el grupo (calculado con las 3 palabras), así no salta al aparecer cada una
      let tam = W > H ? 12 : 14; const todas = P2.slice(ini, ini + 3).map(g => g[2].toUpperCase()).join(' '); while (tam > 8 && h.ancho(todas, tam) > W - 20) tam -= 2;
      const sp = h.ancho(' ', tam), ws = grupo.map(g => g[2].toUpperCase()), anchos = ws.map(w => h.ancho(w, tam));
      let px = W / 2 - (anchos.reduce((a, b) => a + b, 0) + sp * (ws.length - 1)) / 2;
      ws.forEach((w, k) => { const lim = w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''); const es = clave.includes(lim);
        h.t(w, px, y, { tam, color: es ? P.acento : '#ffffff', borde: 2 }); px += anchos[k] + sp; }); },
    // pantalla de cierre: logo + nombre del canal + frase, k = 0..1 de entrada. El fundido a negro lo hace post(t) -> {oscuro}.
    cierre(k, t) { if (k <= 0) return;
      const L = ctx.logo, lado = Math.round(W > H ? 90 : 110), cy = H * 0.36;
      if (L && ctx.marca.cierre.muestra_logo) { const e = Math.min(1, k * 2); hx.drawImage(L, Math.round(W / 2 - lado * e / 2), Math.round(cy - lado * e / 2), Math.round(lado * e), Math.round(lado * e)); }
      const nom = ctx.marca.canal.toUpperCase(); let tam = 16; while (tam > 8 && h.ancho(nom, tam) > W - 24) tam -= 2;
      if (k > 0.35) h.t(nom, W / 2, cy + lado / 2 + 18, { tam, color: P.texto, alin: 'center', borde: 2 });
      if (k > 0.6) { const fr = ctx.marca.cierre.frase.toUpperCase(); let tf = 8; while (tf > 6 && h.ancho(fr, tf) > W - 20) tf -= 1;
        h.t(fr, W / 2, cy + lado / 2 + 18 + tam + 14, { tam: tf, color: P.acento, alin: 'center' }); }
      if (k > 0.8 && h.luz(t, 1.5)) h.t('PRESS START', W / 2, H * 0.82, { tam: 8, color: '#ffffff', alin: 'center' }); },
  };

  const grad = (cols) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, cols[0]); g.addColorStop(0.45, cols[1]); g.addColorStop(0.7, cols[2]); return g; };
  return (t) => {
    if (sc.userData.tick) sc.userData.tick(t); E.frame(t); r.render(sc, cam);
    x.fillStyle = grad(E.cielo ? E.cielo(t) : ['#6CC8FF', '#BFE8FF', '#FFF0B8']); x.fillRect(0, 0, W, H);
    x.imageSmoothingEnabled = false; x.drawImage(gl, 0, 0, W, H);
    // pocos colores + tramado + filtros
    const fx = E.post ? (E.post(t) || {}) : {}, gris = fx.gris || 0, rojo = fx.rojo || 0, osc = 1 - (fx.oscuro || 0);
    const im = x.getImageData(0, 0, W, H), d = im.data, PASO = 16;
    for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k += 4) {
      let R = d[k], G = d[k + 1], B = d[k + 2];
      if (gris) { const l = 0.3 * R + 0.59 * G + 0.11 * B; R += (l - R) * gris; G += (l - G) * gris; B += (l - B) * gris; }
      if (rojo) { R += (255 - R) * rojo * 0.45; G *= 1 - rojo * 0.45; B *= 1 - rojo * 0.45; }
      const b = (BAYER[(j & 3) * 4 + (i & 3)] / 16 - 0.5) * PASO;
      d[k] = Math.round((R * osc + b) / PASO) * PASO; d[k + 1] = Math.round((G * osc + b) / PASO) * PASO; d[k + 2] = Math.round((B * osc + b) / PASO) * PASO; d[k + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    // HUD con bordes duros
    if (E.hud) { hx.clearRect(0, 0, W, H); hx.save(); hx.imageSmoothingEnabled = false; E.hud(h, t); hx.restore();
      const hi = hx.getImageData(0, 0, W, H), hd = hi.data; for (let k = 3; k < hd.length; k += 4) hd[k] = hd[k] > 120 ? 255 : 0; hx.putImageData(hi, 0, 0);
      x.drawImage(hc, 0, 0); }
  };
}
