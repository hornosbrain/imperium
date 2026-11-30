// Ejemplo de 10 s + cierre: el protagonista (camiseta del color de acento de la marca) junta monedas, un barril le quita
// una vida, salta el segundo, sube de nivel y sale la pantalla de cierre con el logo del canal.
// Todo se calcula desde t (segundos): cualquier fotograma se puede dibujar suelto, en cualquier orden.
export const CIERRE_S = 10.0;   // aquí entra la pantalla de cierre
export const DURACION_S = 13.6;

export function crearEjemplo() {
  let K, cam, ctx, YO, MON = [], BAR = [], TROFEO;
  const PI = Math.PI, hex = (s) => parseInt(s.replace('#', ''), 16);
  const COGE = [1.0, 1.6, 2.2, 2.8];          // segundos en que agarra cada moneda
  const GOLPE = 4.4, SALTO = 6.2, NIVEL = 7.2;  // golpe del barril, salto del segundo barril, sube de nivel
  const xYo = (t) => -3 + 1.6 * Math.min(t, 3.6) - (t > GOLPE ? 0.9 * K.tramo(t, GOLPE, GOLPE + 0.4) : 0) + (t > 5.2 ? 1.6 * K.clamp(t - 5.2, 0, 2.2) : 0);

  return {
    init(k, sc, c, cx) {
      K = k; cam = c; ctx = cx; const acento = hex(cx.marca.paleta.acento);
      YO = K.persona(sc, { ...K.TU, camisa: acento, gorra: hex(cx.marca.paleta.fondo) });
      COGE.forEach((_, i) => MON.push(K.p(sc, K.G.cil(0.22, 0.22, 0.06, 14), acento, [-1.4 + i * 0.96, 0.9, 0.5], [PI / 2, 0, 0], [1, 1, 1], 0.04)));
      for (let i = 0; i < 2; i++) BAR.push(K.p(sc, K.G.cil(0.3, 0.3, 0.7, 12), 0x8a5a33, [0, 0.3, 0.5], [PI / 2, 0, 0]));
      TROFEO = K.grupo(sc); K.p(TROFEO, K.G.cil(0.28, 0.12, 0.4, 12), acento, [0, 0.2, 0]); K.p(TROFEO, K.G.caja(0.3, 0.08, 0.3), acento, [0, -0.05, 0]);
    },
    frame(t) {
      const x = xYo(t), anda = (t < 3.6 || (t > 5.2 && t < 7.4)) ? 1 : 0;
      // salto del segundo barril: parábola de 0,7 s
      const ks = K.clamp((t - SALTO) / 0.7), y = 4 * 1.1 * ks * (1 - ks);
      YO.r.position.set(x, y, 0.5); YO.r.rotation.y = t > GOLPE && t < GOLPE + 0.5 ? PI / 2 - 0.4 : PI / 2;
      YO.piernas.forEach((p, i) => p.rotation.x = anda * 0.6 * Math.sin(t * 12 + i * PI));
      YO.brazos.forEach((b, i) => b.rotation.x = t > NIVEL && t < CIERRE_S ? -2.6 : anda * 0.6 * Math.sin(t * 12 + i * PI + PI));
      K.vida(YO, t);
      // monedas: giran y desaparecen al agarrarlas (saltan un poco)
      MON.forEach((m, i) => { const k = K.clamp((t - COGE[i]) / 0.25); m.rotation.z = t * 5; m.position.y = 0.9 + k * 0.8; m.scale.setScalar(1 - k); m.visible = k < 1; });
      // barril 1 rueda hacia el protagonista y le pega en GOLPE; el 2 pasa por debajo del salto
      const b1 = BAR[0], b2 = BAR[1];
      b1.position.x = 3.6 - 1.4 * (t - 3.0); b1.visible = t > 3.0 && t < GOLPE + 0.8; b1.rotation.y = t * 4;
      b2.position.x = 6.5 - 1.8 * (t - 4.6); b2.visible = t > 4.6 && t < 8.5; b2.rotation.y = t * 4;
      // trofeo sobre la cabeza al subir de nivel
      TROFEO.visible = t > NIVEL && t < CIERRE_S + 0.5; TROFEO.position.set(x, 2.3 + 0.1 * Math.sin(t * 4), 0.5); TROFEO.rotation.y = t * 2;
      // cámara: sigue al protagonista; tiembla en el golpe; empuja al subir de nivel
      const tiembla = t > GOLPE && t < GOLPE + 0.3 ? 0.08 * Math.sin(t * 90) : 0, cerca = K.tramo(t, NIVEL, NIVEL + 1.2);
      cam.position.set(x + 0.6 + tiembla, 2.7 - 0.9 * cerca, 8.6 - 3.6 * cerca); cam.lookAt(x + 0.6 * (1 - cerca), 1.0 + 0.5 * cerca, 0.5);
    },
    post(t) {
      return { rojo: t > GOLPE && t < GOLPE + 0.35 ? 1 - (t - GOLPE) / 0.35 : 0, oscuro: 0.85 * K.tramo(t, CIERRE_S, CIERRE_S + 0.5) };
    },
    hud(h, t) {
      const coger = COGE.filter((c) => t >= c).length, puntos = coger * 100 + (t > NIVEL ? 500 : 0);
      const fin = t >= CIERRE_S;
      if (!fin) {
        h.barraSup(puntos, t > NIVEL ? 'NIVEL 2' : 'NIVEL 1');
        for (let i = 0; i < 3; i++) h.corazon(8 + i * 18, 30, !(i === 2 && t > GOLPE), 2);
        COGE.forEach((c, i) => { const k = (t - c) / 0.7; if (k > 0 && k < 1) h.t('+100', h.W * 0.66, h.H * 0.38 - k * 30, { tam: 10, color: h.marca.paleta.acento }); });
        if (t > GOLPE && t < GOLPE + 0.9) h.t('¡AUCH!', h.W / 2, h.H * 0.36, { tam: 16, color: '#ff2e4d', alin: 'center', borde: 2 });
        if (t > NIVEL && t < CIERRE_S && h.luz(t, 3)) h.t('LEVEL UP!', h.W / 2, h.H * 0.3, { tam: 20, color: h.marca.paleta.acento, alin: 'center', borde: 2 });
        h.subs(t, h.H * 0.72, ['canal', 'videojuego']);
      }
      h.cierre(K.tramo(t, CIERRE_S + 0.2, CIERRE_S + 1.6), t);
    },
  };
}
