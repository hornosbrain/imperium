// Plan de planos: cada línea de voz → fotogramas clave (quietos), cámara y rótulos.
// k = fotogramas clave que se reparten el plano. cam = [x, y, zoom] inicial y [x, y, zoom] final, en unidades del decorado.
import React from 'react';
import {CARAS, Consuelo, POSES, Tu} from './Personajes';
import {Cocina, Habitacion, Plano} from './Pension';
import {Bolsa, ESCALA, Tienda, Calle, Coche} from './Lugares';
import {Banco, ESCALA_1920, Mercado} from './Lugares1920';
import {CasaLizzie, Despacho, ESCALA_GUION as G, Imprenta, Piso, Taller} from './LugaresGuion';
import {Aprendiz, Bisnieta, CabezaLizzie, CabezaSenor, Cliente, Corredor, Empleado, Estanquero, Ficha, HijaJoven, HijaMadura, Huesped, Lizzie, Nina, Operario, Panadero} from './Reparto2';
import * as D from './Docs';

export type Cam = [number, number, number];
export type Toma = {id: string; off?: number; k: React.ReactNode[]; cam?: [Cam, Cam]; plano?: boolean};

const C = CARAS, P = POSES;
const W: [Cam, Cam] = [[1120, -450, 1], [1120, -440, 1.08]];
const cerca = (x: number, y = -330, z = 1.6): [Cam, Cam] => [[x, y, z], [x, y, z + 0.1]];
const va = (a: Cam, b: Cam): [Cam, Cam] => [a, b];
/** plano sobre un decorado */
const T = (id: string, k: React.ReactNode | React.ReactNode[], cam: [Cam, Cam] = W, off = 0): Toma => ({id, off, cam, plano: true, k: ([] as React.ReactNode[]).concat(k)});
/** plano de papel (pantalla completa) */
const F = (id: string, k: React.ReactNode | React.ReactNode[], off = 0, cam: [Cam, Cam] = [[960, 540, 1], [960, 540, 1.06]]): Toma => ({id, off, cam, plano: false, k: ([] as React.ReactNode[]).concat(k)});

// Pensión
const hab = (kids: React.ReactNode, persiana?: number, abierta?: boolean) => <Habitacion persiana={persiana} abierta={abierta}>{kids}</Habitacion>;
const coc = (año: number, kids: React.ReactNode, detras?: React.ReactNode, abierta?: boolean) => <Cocina año={año} detras={detras} abierta={abierta}>{kids}</Cocina>;
const casera = (q: Partial<React.ComponentProps<typeof Consuelo>> = {}) => <Consuelo x={420} y={70} pose={P.apunta} izq="libreta" der="lapiz" cara={C.sospecha} {...q} />;
const sentada = (q: Partial<React.ComponentProps<typeof Consuelo>> = {}) => <Consuelo x={1022} y={62} sentada pose={{...P.regazo, la2: -110, ra2: -110}} cara={C.sospecha} {...q} />;
const yo = (x: number, q: Partial<React.ComponentProps<typeof Tu>> = {}, y = 115) => <Tu x={x} y={y} {...q} />;

// Escenas que se repiten
const nochevieja = (cara: keyof typeof C, caraTu: keyof typeof C, extra: Partial<React.ComponentProps<typeof Tu>> = {}, q: Partial<React.ComponentProps<typeof Consuelo>> = {}) =>
  coc(1925, yo(1600, {cara: C[caraTu], flip: true, ...extra}), sentada({cara: C[cara], gafas: true, ...q}));
const boston = (emp: React.ReactNode, kids: React.ReactNode) => <Banco detras={emp}>{kids}</Banco>;
const emp = (v: 'cobrar' | 'renovar') => <Empleado x={640} y={-90} s={ESCALA_1920.banco} ventanilla={v} />;
const tuB = (q: Partial<React.ComponentProps<typeof Tu>> = {}, x = 950) => <Tu x={x} y={130} s={ESCALA_1920.banco} {...q} />;
const pan = (x: number, q: Partial<React.ComponentProps<typeof Panadero>> = {}) => <Panadero x={x} y={130} s={ESCALA_1920.banco} {...q} />;
const taller = (kids: React.ReactNode, aprendices = false, vendida = false) => <Taller vendida={vendida} detras={aprendices ? <g><Aprendiz x={915} y={0} s={G.taller} /><Aprendiz x={1105} y={0} s={G.taller} n={2} /></g> : undefined}>{kids}</Taller>;
const tuT = (q: Partial<React.ComponentProps<typeof Tu>> = {}, x = 1470) => <Tu x={x} y={120} s={G.taller} {...q} />;
const liz = (kids: React.ReactNode, q: Partial<React.ComponentProps<typeof Lizzie>> = {}) => <CasaLizzie detras={<Lizzie x={1000} y={20} s={G.lizzie} {...q} />}>{kids}</CasaLizzie>;
const tuL = (q: Partial<React.ComponentProps<typeof Tu>> = {}) => <Tu x={1500} y={130} s={G.lizzie} flip {...q} />;
const desp = (año: 1957 | 1974 | 1980, q: Partial<React.ComponentProps<typeof Tu>> = {}, abierta = false) =>
  <Despacho año={año} abierta={abierta}><Tu x={600} y={130} s={G.despacho} edad={año === 1957 ? 56 : 80} {...q} /></Despacho>;
const piso = (q: Partial<React.ComponentProps<typeof Bisnieta>> = {}, caida = true) => <Piso caida={caida}><Bisnieta x={1000} y={110} s={G.piso} {...q} /></Piso>;
const ficha = (nombre: string, dato: string, ropa: string, cabeza: React.ReactNode) => (
  <g><rect width={1920} height={1080} fill="#efe3c4" /><Ficha x={960} y={540} nombre={nombre} dato={dato} ropa={ropa}>{cabeza}</Ficha></g>);

export const TOMAS: Toma[] = [
  // ---- 0. Intro
  F('S0_00', <D.Moneda />, 0, [[960, 540, 1.3], [960, 540, 1]]),
  T('S0_00', [hab(yo(900, {cara: C.susto}), 0.8), hab(yo(900, {cara: C.susto, pose: P.manosArriba, abiertas: true}), 0.2)], va([900, -450, 1.3], [1000, -450, 1.05]), 2.2),
  T('S0_00', <Calle><Coche x={1500} y={150} /><Tu x={900} y={110} s={ESCALA.calle} cara={C.apuro} /></Calle>, va([1120, -450, 1], [1000, -400, 1.25]), 5.4),
  T('S0_01', hab(yo(900, {cara: C.picara, pose: P.lapiz, izq: 'hoja', der: 'lapiz'})), cerca(900, -330, 1.6)),
  F('S0_01', <D.Meta />, 1.4),
  F('S0_02', <D.Meta crac />),
  T('S0_03', hab(yo(900, {cara: C.sonrisa, pose: P.lapiz, izq: 'hoja', der: 'lapiz'})), cerca(900, -360, 1.5)),
  F('S0_03', [<D.Calendario />, <D.Calendario duda />], 2.4),
  T('S0_04', hab(yo(900, {cara: C.apuro, pose: P.lapiz, izq: 'hoja', der: 'lapiz'})), cerca(900, -420, 2)),
  T('S0_05', [hab(yo(900, {cara: C.apuro})), hab(yo(900, {cara: C.triste}))], va([900, -380, 1.5], [900, -400, 1.75])),
  F('S0_05', <D.Calendario duda />, 3.9),
  T('S0_06', [hab(yo(900, {cara: C.susto}), 0.22), hab(yo(900, {cara: C.susto, flip: true}), 0.22, true)], va([800, -420, 1.3], [500, -420, 1.45])),
  T('S0_07', hab(<g>{casera()}<Nina x={560} y={110} />{yo(900, {cara: C.apuro, flip: true})}</g>, 0.22, true), va([500, -400, 1.5], [620, -420, 1.3])),
  T('S0_08', hab(<g>{casera()}{yo(900, {cara: C.picara, pose: P.jarras, flip: true})}</g>, 0.22, true), cerca(900, -340, 1.7)),
  T('S0_09', hab(<g>{casera({pose: P.lapiz})}{yo(900, {cara: C.sonrisa, flip: true})}</g>, 0.22, true), cerca(440, -340, 1.7)),
  T('S0_10', [hab(<g>{casera()}{yo(900, {cara: C.apuro, flip: true})}</g>, 0.22, true), hab(<g>{casera()}{yo(800, {cara: C.sonrisa, flip: true, pose: P.enseña})}</g>, 0.22, true)]),
  T('S0_11', hab(<g>{casera({pose: P.caderas, der: undefined, izq: undefined})}{yo(800, {cara: C.apuro, flip: true, pose: P.manosArriba, abiertas: true})}</g>, 0.22, true), cerca(600, -340, 1.5)),
  T('S0_12', hab(<g>{casera({pose: P.ofrece, cara: C.sonrisa, izq: undefined})}{yo(700, {cara: C.susto, flip: true, delantal: true})}</g>, 0.22, true), cerca(580, -350, 1.55)),
  // ---- 1. Boston
  T('S1_00', coc(1920, yo(1650, {delantal: true, pose: P.ofrece, der: 'plato', cara: C.apuro})), va([1500, -400, 1.3], [1620, -380, 1.5])),
  T('S1_00', [<Mercado><Tu x={800} y={130} s={ESCALA_1920.mercado} delantal cara={C.apuro} pose={P.manosArriba} abiertas /></Mercado>, <Mercado><Tu x={1100} y={130} s={ESCALA_1920.mercado} delantal cara={C.sonrisa} pose={P.enseña} der="billetes" /></Mercado>], W, 2.6),
  F('S1_00', <D.Extracto titulo="LA OFERTA" filas={[['Metes', '20 $'], ['45 días después', '30 $']]} />, 6.8),
  F('S1_01', ficha('Charles Ponzi', 'Boston, 1920', '#8d5f78', <CabezaSenor cara={C.picara} gorro="canotier" color="#2f2a33" />)),
  T('S1_02', boston(emp('cobrar'), tuB({cara: C.picara})), cerca(900, -330, 1.7)),
  T('S1_03', boston(emp('cobrar'), <g>{tuB({cara: C.sospecha, pose: P.lapiz, der: 'lapiz'})}{pan(1300, {cara: C.sonrisa, flip: true})}</g>)),
  F('S1_03', <D.Extracto titulo="EL CALENDARIO" filas={[['Ponzi cae', 'AGO 1920'], ['Hoy', 'ENE 1920']]} />, 5.6),
  T('S1_04', boston(emp('renovar'), tuB({cara: C.sonrisa, pose: P.enseña, der: 'billetes'}, 1050)), va([850, -380, 1.35], [850, -380, 1.5])),
  F('S1_04', [<D.Extracto titulo="SIN SACARLO" filas={[['Enero', '20 $'], ['45 días', '30 $']]} />, <D.Extracto titulo="SIN SACARLO" filas={[['45 días', '30 $'], ['90 días', '45 $']]} />, <D.Extracto titulo="SIN SACARLO" filas={[['90 días', '45 $'], ['135 días', '67,50 $']]} />, <D.Extracto titulo="SIN SACARLO" filas={[['135 días', '67,50 $'], ['180 días', '101,25 $']]} />], 2.6),
  T('S1_05', boston(emp('renovar'), tuB({cara: C.sospecha}, 1050)), cerca(850, -330, 1.6)),
  T('S1_06', boston(emp('cobrar'), <g>{tuB({cara: C.sonrisa, pose: P.enseña, der: 'billetes'}, 950)}{pan(1350, {flip: true})}</g>), va([1100, -350, 1.15], [1150, -340, 1.45])),
  T('S1_06', boston(emp('cobrar'), <g>{tuB({cara: C.apuro}, 950)}{pan(1350, {cara: C.apuro, flip: true})}</g>), cerca(1150, -340, 1.7), 4.6),
  T('S1_07', boston(emp('cobrar'), <g>{tuB({cara: C.apuro}, 950)}{pan(1350, {flip: true})}</g>), cerca(1350, -360, 2)),
  T('S1_08', boston(emp('cobrar'), <g>{tuB({cara: C.triste}, 950)}{pan(1350, {flip: true})}</g>), cerca(950, -370, 2)),
  T('S1_09', boston(emp('cobrar'), <g>{tuB({cara: C.picara}, 950)}{pan(1350, {cara: C.sonrisa, flip: true})}</g>), cerca(950, -370, 2.2)),
  T('S1_10', boston(emp('cobrar'), <g>{tuB({cara: C.neutra, flip: true}, 1450)}{pan(950, {cara: C.sonrisa, flip: true})}</g>), va([900, -380, 1.3], [800, -380, 1.5])),
  F('S1_10', <D.Extracto titulo="AGOSTO DE 1920" filas={[['Charles Ponzi', 'DETENIDO']]} />, 0.9),
  T('S1_11', coc(1920, yo(1650, {cara: C.triste, delantal: true})), cerca(1620, -380, 1.6)),
  // ---- 2. Radio
  F('S2_00', <D.Periodico />),
  T('S2_00', coc(1920, yo(1600, {cara: C.sospecha, pose: P.lapiz, izq: 'hoja', der: 'lapiz', flip: true})), cerca(1600, -360, 1.6), 4.6),
  F('S2_01', <D.Antena paso={0} />),
  F('S2_02', [<D.Antena paso={0} />, <D.Antena paso={1} />, <D.Antena paso={2} />]),
  T('S2_02', [coc(1921, yo(1700, {cara: C.sonrisa, flip: true, pose: P.enseña})), coc(1921, yo(1700, {cara: C.picara, flip: true, pose: P.ofrece}))], va([1700, -500, 1.25], [1650, -520, 1.4]), 8.5),
  T('S2_03', coc(1921, <g>{yo(1700, {cara: C.susto, flip: true})}<Consuelo x={560} y={110} pose={P.caderas} cara={C.sospecha} /></g>), va([1300, -700, 1.4], [600, -450, 1.45])),
  T('S2_04', [coc(1921, <g><Nina x={1500} y={100} auricular />{yo(1800, {cara: C.sonrisa, flip: true})}</g>, sentada({cara: C.neutra})), coc(1921, <g><Nina x={1500} y={100} auricular cara={C.susto} />{yo(1800, {cara: C.sonrisa, flip: true})}</g>, sentada({cara: C.sonrisa}))], va([1250, -360, 1.5], [1250, -360, 1.75])),
  T('S2_05', taller(tuT({cara: C.sonrisa, pose: P.enseña, der: 'hoja'})), cerca(1400, -360, 1.4)),
  F('S2_06', <D.Folleto />),
  T('S2_07', taller(tuT({cara: C.triste})), cerca(1470, -300, 1.7)),
  T('S2_08', [taller(<Cliente x={620} y={120} s={G.taller} />), taller(<g><Cliente x={620} y={120} s={G.taller} /><Huesped x={430} y={130} s={G.taller} />{tuT({cara: C.susto, flip: true})}</g>)], va([800, -360, 1.25], [850, -360, 1.15])),
  T('S2_09', taller(<g><Cliente x={700} y={120} s={G.taller} />{tuT({cara: C.picara, flip: true})}</g>), cerca(760, -320, 1.6)),
  T('S2_09', taller(<g><Cliente x={700} y={120} s={G.taller} cara={C.triste} />{tuT({cara: C.sonrisa, flip: true, pose: P.ofrece})}</g>), va([1000, -380, 1.3], [1100, -380, 1.2]), 4.6),
  T('S2_10', taller(tuT({cara: C.sonrisa}), true), va([900, -400, 1.3], [1100, -440, 1.08])),
  F('S2_10', <D.Extracto titulo="CIERRE DE 1924" filas={[['Radios vendidas', '5.000'], ['Por radio', '2 $'], ['Beneficio', '10.000 $']]} />, 6.6),
  T('S2_11', taller(tuT({cara: C.picara, pose: P.jarras}), true), cerca(1420, -360, 1.45)),
  T('S2_12', coc(1921, <Consuelo x={1700} y={110} pose={P.apunta} cara={C.sospecha} flip />), va([1600, -450, 1.3], [1340, -760, 1.5])),
  // ---- 3. Nochevieja
  T('S3_00', taller(tuT({cara: C.sonrisa, pose: P.enseña, der: 'billetes'}), true), W),
  T('S3_01', nochevieja('sospecha', 'sonrisa', {}, {gafas: false}), va([1200, -380, 1.3], [1100, -360, 1.45])),
  F('S3_01', <D.Libreta />, 1.8),
  F('S3_02', <D.Libreta />, 0, [[960, 900, 1.5], [960, 900, 1.6]]),
  T('S3_03', nochevieja('sospecha', 'apuro', {}, {gafas: false}), cerca(1022, -340, 2)),
  T('S3_04', nochevieja('neutra', 'apuro', {pose: P.ofrece, der: 'hoja'}, {gafas: false}), va([1400, -360, 1.35], [1500, -360, 1.5])),
  T('S3_04', <Tienda detras={<Estanquero x={1560} y={-72} s={ESCALA.tienda} />}><Tu x={1100} y={110} s={ESCALA.tienda} cara={C.sonrisa} /></Tienda>, va([1300, -340, 1.4], [1350, -340, 1.55]), 4.6),
  F('S3_05', <D.Certificado />),
  F('S3_05', <D.Certificado tasa />, 3.4),
  T('S3_06', nochevieja('neutra', 'triste', {der: 'hoja'}, {gafas: false}), cerca(1600, -380, 1.8)),
  F('S3_06', <D.Grande arriba="Tú recuerdas" cifra="FUMAR MATA" abajo="advertencias · juicios · campañas" s={170} />, 4.2),
  T('S3_07', nochevieja('neutra', 'picara', {pose: P.ofrece, der: 'hoja'}, {gafas: false}), cerca(1500, -340, 1.6)),
  T('S3_08', nochevieja('neutra', 'apuro'), cerca(1022, -350, 2.1)),
  T('S3_09', nochevieja('sospecha', 'sonrisa'), va([1022, -350, 1.9], [1022, -350, 2.15])),
  T('S3_10', nochevieja('sospecha', 'picara', {pose: P.lapiz, der: 'lapiz'}), cerca(1600, -380, 2)),
  T('S3_11', nochevieja('neutra', 'apuro', {pose: P.lapiz, izq: 'hoja', der: 'lapiz'}), va([1500, -350, 1.45], [1600, -340, 1.6])),
  T('S3_11', nochevieja('neutra', 'sonrisa', {}, {izq: 'hoja'}), va([1100, -360, 1.3], [1100, -380, 1.15]), 3.4),
  T('S3_12', nochevieja('sonrisa', 'sonrisa', {}, {izq: 'libreta', der: 'lapiz'}), cerca(1022, -340, 1.8)),
  F('S3_12', <D.Libreta tachadas={50} />, 1.5),
  T('S3_13', taller(tuT({cara: C.picara}), true), cerca(1300, -360, 1.3)),
  // ---- 4. El negocio perfecto
  F('S4_00', <D.Cheque de="Por los talleres de radios" cifra="30.000 $" />),
  T('S4_00', <Bolsa><Tu x={620} y={110} s={ESCALA.bolsa} cara={C.sonrisa} pose={P.enseña} der="billetes" /><Corredor x={880} y={110} s={ESCALA.bolsa} flip /></Bolsa>, va([1120, -450, 1], [800, -360, 1.4]), 3.6),
  F('S4_01', <D.Grande arriba="Todo a una empresa" cifra="R C A" abajo="la radio · 1926" s={260} />),
  F('S4_02', <D.Extracto titulo="TU DINERO EN RCA" filas={[['1926', '30.000 $'], ['Marzo de 1928', '90.000 $']]} />),
  T('S4_03', <Bolsa><Tu x={750} y={110} s={ESCALA.bolsa} cara={C.picara} pose={P.jarras} /><Corredor x={1000} y={110} s={ESCALA.bolsa} flip /></Bolsa>, cerca(850, -330, 1.6)),
  T('S4_04', <Bolsa><Tu x={750} y={110} s={ESCALA.bolsa} cara={C.apuro} pose={P.enseña} der="hoja" /></Bolsa>, cerca(750, -360, 1.9)),
  F('S4_05', <D.Meta crac />),
  T('S4_06', <Bolsa><Tu x={750} y={110} s={ESCALA.bolsa} cara={C.picara} /></Bolsa>, cerca(750, -370, 2)),
  T('S4_07', <Bolsa><Tu x={750} y={110} s={ESCALA.bolsa} cara={C.picara} pose={P.lapiz} der="lapiz" /><Corredor x={1000} y={110} s={ESCALA.bolsa} flip abrigo={false} /></Bolsa>, cerca(850, -340, 1.7)),
  T('S4_08', <Bolsa><Tu x={750} y={110} s={ESCALA.bolsa} cara={C.sospecha} /><Corredor x={1000} y={110} s={ESCALA.bolsa} flip /></Bolsa>, va([1120, -450, 1], [900, -380, 1.3])),
  F('S4_08', <D.Calendario />, 5.4),
  // ---- 5. El teléfono
  T('S5_00', taller(tuT({cara: C.sonrisa, pose: P.ofrece})), cerca(1300, -330, 1.5)),
  T('S5_00', taller(tuT({cara: C.picara, pose: P.enseña, der: 'billetes'}), false, true), va([1400, -340, 1.6], [1300, -340, 1.45]), 4.4),
  F('S5_00', <D.Extracto titulo="VENDER SIN TENERLA" filas={[['Vendes', '100 $'], ['Recompras', '30 $'], ['Te quedas', '70 $']]} />, 7),
  F('S5_01', <D.Extracto titulo="¿Y SI SUBE?" filas={[['Vendiste a', '100 $'], ['Ahora vale', '150 $']]} />),
  T('S5_02', taller(tuT({cara: C.susto, pose: P.manosArriba, abiertas: true}), false, true), cerca(1430, -330, 1.7)),
  F('S5_03', <D.Extracto titulo="OPERACIÓN SIMULADA" filas={[['Acciones prestadas', '1.800'], ['Precio de venta', '100 $'], ['En garantía', '90.000 $']]} />),
  F('S5_04', <D.Rca precio={100} saldo="90.000 $" />),
  F('S5_05', <D.Rca precio={110} saldo="72.000 $" />),
  F('S5_06', <D.Rca precio={120} saldo="54.000 $" />),
  F('S5_07', <D.Telefono suena />),
  F('S5_08', <D.Telefono dice="«¡El año que viene se hunde todo!»" />),
  F('S5_09', <D.Telefono dice="«¿Cuánto puede traer esta tarde?»" />),
  T('S5_10', [<Bolsa><Tu x={620} y={110} s={ESCALA.bolsa} cara={C.apuro} /></Bolsa>, <Bolsa><Tu x={620} y={110} s={ESCALA.bolsa} cara={C.susto} /><Cliente x={900} y={110} s={ESCALA.bolsa} /></Bolsa>, <Bolsa><Tu x={620} y={110} s={ESCALA.bolsa} cara={C.susto} /><Cliente x={900} y={110} s={ESCALA.bolsa} /><Huesped x={1150} y={110} s={ESCALA.bolsa} /><Panadero x={1400} y={110} s={ESCALA.bolsa} /></Bolsa>], va([900, -380, 1.3], [1000, -420, 1.15])),
  F('S5_10', <D.Rca precio={140} saldo="18.000 $" />, 6),
  F('S5_11', <D.Rca precio={150} saldo="0 $" />, 0, [[960, 540, 1], [960, 540, 1.12]]),
  T('S5_12', <Bolsa><Tu x={620} y={110} s={ESCALA.bolsa} cara={C.triste} /><Corredor x={900} y={110} s={ESCALA.bolsa} flip abrigo={false} /></Bolsa>, va([780, -360, 1.55], [780, -360, 1.4])),
  T('S5_13', coc(1925, yo(1650, {cara: C.triste, delantal: true}), sentada({cara: C.neutra}), true), va([900, -450, 1], [1100, -420, 1.15])),
  F('S5_13', <D.Extracto titulo="OCTUBRE DE 1929" filas={[['Wall Street', 'CRAC']]} />, 2.8),
  T('S5_14', coc(1929, yo(1650, {cara: C.susto, delantal: true}), sentada({cara: C.susto})), cerca(1620, -390, 1.6)),
  T('S5_15', coc(1929, yo(1650, {cara: C.triste, delantal: true, pose: P.ofrece, der: 'plato'})), cerca(1650, -320, 2)),
  // ---- 6. El juego
  T('S6_00', [coc(1929, yo(1800, {cara: C.sonrisa, flip: true}), sentada({cara: C.sonrisa})), coc(1929, yo(1800, {cara: C.susto, flip: true}), sentada({cara: C.susto, pose: P.manosArriba}))], va([1150, -360, 1.4], [1150, -340, 1.6])),
  F('S6_00', <D.Tablero />, 3),
  T('S6_01', coc(1929, <HijaJoven x={1560} y={110} flip cara={C.neutra} />, sentada({cara: C.triste})), cerca(1280, -340, 1.6)),
  F('S6_02', <D.Tablero intereses />),
  T('S6_03', coc(1929, yo(1700, {cara: C.sospecha, flip: true}), sentada({cara: C.triste})), cerca(1700, -370, 1.8)),
  T('S6_04', <Tienda detras={<Estanquero x={1560} y={-72} s={ESCALA.tienda} cara={C.apuro} />}><Tu x={1100} y={110} s={ESCALA.tienda} cara={C.apuro} pose={P.enseña} /></Tienda>, va([1300, -350, 1.3], [1300, -350, 1.5])),
  F('S6_05', ficha('Lizzie Magie', 'Patente: 1904', '#27335c', <CabezaLizzie cara={C.sonrisa} />)),
  F('S6_05', <D.Tablero intereses />, 4.8),
  F('S6_06', <D.Extracto titulo="AÑOS DESPUÉS" filas={[['Charles Darrow', 'SE HACE RICO']]} />),
  F('S6_07', <D.Extracto titulo="LA PATENTE DE LIZZIE" filas={[['Le pagaron', '500 $']]} />),
  T('S6_08', liz(tuL({cara: C.picara, pose: P.enseña, der: 'hoja'}), {lapiz: true}), va([1120, -450, 1], [1200, -380, 1.3])),
  T('S6_09', liz(tuL({cara: C.sonrisa})), cerca(1400, -330, 1.6)),
  F('S6_09', <D.Cheque cifra="500 $" de="Lizzie Magie · por su patente" />, 2.6),
  F('S6_10', <D.Cheque cifra="500 $" dorso />),
  T('S6_11', liz(tuL({cara: C.sonrisa, pose: P.ofrece, der: 'hoja'}), {cara: C.sospecha}), cerca(1250, -330, 1.6)),
  F('S6_12', <D.Cheque cifra="" dorso nombres={1} />),
  T('S6_12', <Imprenta><Operario x={1210} y={130} s={G.imprenta} /></Imprenta>, va([1600, -500, 1.4], [1400, -450, 1.1]), 2.4),
  F('S6_12', <D.Extracto titulo="LAS CUENTAS" filas={[['Para cada uno, por caja', '0,25 $'], ['Cajas en 7 años', '4.000.000']]} />, 7),
  F('S6_13', <D.Grande arriba="1940 · 40 años" cifra="1.000.000 $" abajo="por fin millonario" />),
  T('S6_14', coc(1940, <g><HijaJoven x={860} y={110} tarta />{yo(1500, {cara: C.sonrisa, flip: true})}</g>), va([1180, -380, 1.5], [1180, -380, 1.25])),
  F('S6_15', <D.Mil />),
  // ---- 7. Cuenta pendiente
  F('S7_00', <D.Bonos />),
  T('S7_00', desp(1957, {cara: C.sonrisa}, true), W, 3.8),
  T('S7_01', desp(1957, {cara: C.triste}), cerca(600, -330, 1.6)),
  F('S7_02', ficha('Warren Buffett', 'Omaha, 1956 · 25 años', '#5a6076', <CabezaSenor cara={C.sonrisa} gafas color="#4a3530" />)),
  T('S7_03', desp(1957, {cara: C.apuro, pose: P.lapiz}), cerca(600, -340, 1.9)),
  F('S7_04', <D.Extracto titulo="TU MILLÓN" filas={[['Gana lo mismo que', 'LOS SOCIOS'], ['De', 'BUFFETT']]} />),
  T('S7_04', desp(1957, {cara: C.sonrisa, pose: P.enseña, der: 'hoja'}, true), va([700, -360, 1.3], [700, -360, 1.45]), 3.4),
  F('S7_05', <D.Carta />),
  F('S7_06', <D.Carta abierta />),
  T('S7_07', coc(1961, yo(1560, {edad: 56, cara: C.triste, flip: true})), va([1120, -480, 1], [1300, -420, 1.25])),
  T('S7_07', coc(1961, <g><HijaMadura x={830} y={110} />{yo(1560, {edad: 56, cara: C.triste, flip: true})}</g>), va([1200, -360, 1.3], [1200, -360, 1.45]), 4),
  T('S7_08', coc(1961, <g><HijaMadura x={830} y={110} />{yo(1500, {edad: 56, cara: C.apuro, flip: true, pose: P.ofrece, der: 'billetes'})}</g>), cerca(1300, -320, 1.6)),
  T('S7_09', coc(1961, <g><HijaMadura x={830} y={110} cara={C.neutra} />{yo(1500, {edad: 56, cara: C.triste, flip: true})}</g>), va([1400, -380, 1.6], [1100, -380, 1.5])),
  T('S7_10', coc(1961, <g><HijaMadura x={830} y={110} libreta cara={C.neutra} />{yo(1500, {edad: 56, cara: C.apuro, flip: true})}</g>), cerca(880, -330, 1.8)),
  F('S7_10', <D.DosColumnas />, 2.4),
  F('S7_11', <D.DosColumnas marca />),
  T('S7_12', coc(1961, <g><HijaMadura x={1000} y={110} cara={C.sonrisa} />{yo(1500, {edad: 56, cara: C.susto, flip: true})}</g>), cerca(1250, -330, 1.7)),
  T('S7_13', coc(1961, yo(1560, {edad: 56, cara: C.triste, flip: true})), va([1560, -370, 1.8], [1200, -450, 1.05])),
  // ---- 8. Vuelve a sonar
  F('S8_00', <D.Extracto titulo="CIERRE DE 1969" filas={[['1956', '1.000.000 $'], ['1969', '16.027.000 $']]} />),
  F('S8_00', <D.Extracto titulo="TODO A UNA EMPRESA" filas={[['Ahora en', 'BERKSHIRE']]} />, 4.6),
  F('S8_01', <D.Extracto titulo="1974" filas={[['Tenías', '29,1 M$'], ['Te quedan', '14,9 M$']]} />),
  T('S8_02', desp(1974, {cara: C.apuro, pose: P.lapiz}), cerca(600, -330, 1.8)),
  T('S8_03', desp(1974, {cara: C.susto, pose: P.lapiz}), cerca(600, -350, 2.1)),
  T('S8_04', desp(1974, {cara: C.neutra}), va([600, -350, 1.9], [800, -400, 1.3])),
  T('S8_05', desp(1974, {cara: C.sonrisa, pose: P.manosArriba, abiertas: true}), cerca(620, -360, 1.5)),
  F('S8_05', <D.Extracto titulo="EXTRACTO" filas={[['Préstamos', '0 $']]} />, 2.2),
  T('S8_06', desp(1974, {cara: C.sonrisa}), cerca(900, -420, 1.3)),
  T('S8_07', desp(1974, {cara: C.neutra, pose: P.viejo}), va([620, -340, 1.5], [620, -340, 1.7])),
  F('S8_08', <D.Grande arriba="1980 · 80 años" cifra="158.500.000 $" abajo="tu cifra" />),
  T('S8_09', desp(1980, {cara: C.triste, pose: P.viejo, der: 'lapiz'}), va([1120, -450, 1], [700, -380, 1.5])),
  T('S8_10', desp(1980, {cara: C.sonrisa, pose: P.viejo, der: 'lapiz'}), cerca(600, -370, 2)),
  T('S8_11', <g><Despacho año={1980}><Tu x={600} y={130} s={G.despacho} edad={80} cara={C.triste} pose={P.viejo} /></Despacho><rect x={-200} y={-1300} width={2640} height={1600} fill="#0b0d1c" opacity={0.72} /></g>, cerca(700, -380, 1.3)),
  F('S8_12', <D.Grande arriba="1980 · tu contador se para" cifra="158.500.000 $" abajo="¿cuánto faltó?" />),
  F('S8_13', [<D.Curva hasta={0} />, <D.Curva hasta={2} />, <D.Curva hasta={4} />, <D.Curva hasta={6} />]),
  F('S8_14', <D.Curva hasta={6} />, 0, [[1500, 420, 1.6], [1500, 420, 1.7]]),
  F('S8_15', <D.Libreta tachadas={3} />),
  // ---- 9. Tres semanas
  T('S9_00', piso({}, false), va([1120, -450, 1], [1050, -380, 1.3])),
  T('S9_00', piso({cara: C.susto}), cerca(1000, -200, 1.5), 2.2),
  T('S9_01', piso({nota: true, cara: C.susto}), cerca(1000, -320, 1.9)),
  F('S9_02', <D.Extracto titulo="CASI UN SIGLO DE RECIBOS" filas={[['1926', 'Consuelo'], ['1961', 'su hija'], ['2001', 'su nieta']]} />),
  F('S9_03', <D.Extracto titulo="CADA REPARTO" filas={[['Dividendo', 'MÁS ACCIONES'], ['Otro dividendo', 'MÁS AÚN']]} />),
  T('S9_04', piso({nota: true, cara: C.neutra}), cerca(1000, -340, 2.1)),
  F('S9_05', <D.Tabla filas={0} />),
  F('S9_06', <D.Tabla filas={0} />, 0, [[960, 480, 1.3], [960, 480, 1.4]]),
  F('S9_07', <D.Tabla filas={1} />),
  F('S9_08', <D.Certificado altria />),
  F('S9_09', <D.Grande arriba="1 $ invertido en 1925" cifra="2.655.290 $" abajo="98 años · dividendos reinvertidos · antes de impuestos y costes" />),
  F('S9_10', <D.Grande arriba="Tú le diste" cifra="400 $" abajo="Nochevieja de 1925" s={220} />),
  F('S9_11', <D.Grande arriba="Familia de Consuelo · 2023 · valor teórico" cifra="1.062.116.000 $" abajo="400 $ × 2.655.290" />),
  F('S9_12', <D.Libreta tachadas={50} />),
  F('S9_13', [<D.Libreta tachadas={50} />, <D.Libreta borradas={3} tachadas={47} />]),
  F('S9_14', <D.Grande arriba="Con 376 $ en vez de 400 $" cifra="998.389.040 $" abajo="valor teórico" />),
  F('S9_15', <D.Libreta borradas={3} tachadas={47} />),
  T('S9_16', coc(1925, null, <Consuelo x={1022} y={62} sentada gafas pose={{...P.regazo, la2: -110, ra2: -110}} cara={C.sospecha} />), va([1022, -350, 2], [1022, -350, 2.3])),
  T('S9_17', nochevieja('sospecha', 'picara', {pose: P.lapiz, der: 'lapiz'}), cerca(1600, -380, 2)),
  F('S9_18', [<D.Nota firma={false} />, <D.Nota />]),
  T('S9_19', nochevieja('sonrisa', 'sonrisa', {}, {izq: 'hoja'}), va([1100, -360, 1.4], [1050, -350, 1.8])),
  T('S9_20', nochevieja('sonrisa', 'picara'), va([1600, -370, 1.7], [1600, -380, 2.2])),
];

/** Rótulos: [línea, segundos tras su inicio, duración, texto, ¿es dinero?] */
export const ROTULOS: [string, number, number, string, boolean?][] = [
  ['S0_00', 3.1, 5, 'NUEVA YORK · 1920'], ['S0_00', 0.15, 2.8, 'FICCIÓN CON DATOS HISTÓRICOS'],
  ['S0_10', 0.3, 4.5, 'ENERO 1920 · HABITACIÓN Y COMIDA 8 $/SEMANA', true],
  ['S1_00', 0.2, 3, 'MERCADO · DE MADRUGADA'], ['S1_05', 0, 3, 'JULIO 1920 · 101,25 $', true],
  ['S1_09', 0, 1.9, '«A mí me ha pagado»'], ['S2_04', 0.5, 4, '1921'], ['S2_05', 0, 2.2, '6 PEDIDOS'],
  ['S3_00', 0, 3.5, '31 DE DICIEMBRE DE 1925'], ['S3_02', 0.3, 3, 'DEUDA · 400 $', true],
  ['S5_07', 0, 3, 'DOS TIMBRAZOS'], ['S5_13', 0, 2.6, '19 MESES DESPUÉS'],
  ['S6_08', 0, 4, 'EN NUESTRA HISTORIA · 1933'], ['S7_03', 0.3, 3.5, 'TIENES 56 AÑOS'],
  ['S7_07', 0.3, 3, 'CALLE CATORCE · 1961'], ['S8_02', 0, 2, '1974'],
  ['S9_00', 0.3, 3.5, 'DICIEMBRE DE 2023'], ['S9_16', 0, 3, 'NOCHEVIEJA · 1925'],
];

export const Cuadro: React.FC<{t: Toma; n: number}> = ({t, n}) => (t.plano ? <Plano>{t.k[n]}</Plano> : <g>{t.k[n]}</g>);
