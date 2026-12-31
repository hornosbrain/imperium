// Láminas fijas de personajes de LF04. Fotograma 0 = reparto, 1 = gestos y caras, 2 = paletas, 3-7 = pensión (habitación, cocina, cuatro épocas y escala con personajes), 8-13 = lugares de 1920, 14 = variantes, 15-16 = lugares con personajes a escala, 17-21 = lugares del buffet, 22-23 = buffet con personajes a escala, 24-29 = lugares de «fingir un trabajo», 30-31 = los mismos con personajes a escala, 32-36 = resto de lugares de 1920, 37-38 = los mismos con personajes a escala, 39-43 = lugares del guion, 44-45 = variantes y escala, 46-50 = secundarios, 51-52 = secundarios a escala en su sitio.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CabezaConsuelo, CabezaTu, CARAS, Consuelo, POSES, Tu} from './Personajes';
import {CocinaBuffet, Comedor, Entrada, ESCALA_BUFFET, LineaBuffet, Sushi} from './Buffet';
import {Cabina, Campo, Consulta, ESCALA_TRABAJO, Oficina, Restaurante, Reuniones} from './Trabajo';
import {Bolsa, Calle, CarroCompra, CarroManzanas, Coche, ESCALA, Garaje, Playa, Supermercado, Tienda} from './Lugares';
import {Banco, Barberia, CampoPatatas, Escuela, ESCALA_1920, Mercado} from './Lugares1920';
import {CasaLizzie, Despacho, ESCALA_GUION, Imprenta, Piso, Taller} from './LugaresGuion';
import {Cocina, Habitacion, Plano} from './Pension';
import {Aprendiz, Bisnieta, CabezaLizzie, CabezaSenor, Cliente, Corredor, Empleado, Estanquero, Ficha, HijaJoven, HijaMadura, Huesped, Lizzie, Nina, Operario, Panadero} from './Reparto2';
import {Linea, Pal, Paleta, PALETAS, Txt} from './tinta';

const Fondo: React.FC<{p: Paleta; children: React.ReactNode}> = ({p, children}) => (
  <Pal.Provider value={p}><AbsoluteFill style={{backgroundColor: '#efe3c4'}}><svg viewBox="0 0 1920 1080" width="100%" height="100%">{children}</svg></AbsoluteFill></Pal.Provider>
);

const Reparto: React.FC = () => (
  <Fondo p={PALETAS.azul}>
    <Txt x={960} y={76} t="REPARTO" s={52} />
    <Linea d="M60,930 H1860" w={5} />
    <Tu x={220} y={930} s={1.12} oreja cara={CARAS.sonrisa} /><Txt x={220} y={1000} t="Tú · 20 años" />
    <Tu x={590} y={930} s={1.12} edad={56} cara={CARAS.neutra} /><Txt x={590} y={1000} t="Tú · 56 años" />
    <Tu x={940} y={930} s={1.12} edad={80} pose={POSES.viejo} der="lapiz" cara={CARAS.triste} /><Txt x={950} y={1000} t="Tú · 80 años" />
    <Consuelo x={1320} y={930} s={1.12} pose={POSES.apunta} izq="libreta" der="lapiz" cara={CARAS.sospecha} /><Txt x={1320} y={1000} t="Consuelo · 1920" />
    <Consuelo x={1710} y={930} s={1.12} pose={POSES.caderas} canas gafas cara={CARAS.neutra} /><Txt x={1710} y={1000} t="Consuelo · 1933" />
  </Fondo>
);
const Gestos: React.FC = () => (
  <Fondo p={PALETAS.azul}>
    {([['sonrisa', 'Se fía'], ['susto', 'Susto'], ['picara', 'Se cree listo'], ['apuro', 'Apuro']] as const).map(([c, t], i) => (
      <g key={c}><g transform={`translate(${135 + i * 222} 225) scale(1.1)`}><CabezaTu cara={CARAS[c]} /></g><Txt x={140 + i * 222} y={378} t={t} s={26} /></g>))}
    {([['sospecha', 'Sospecha', false], ['neutra', 'Se pone las gafas', true], ['sonrisa', 'Contenta', false], ['triste', 'Disgusto', false]] as const).map(([c, t, g], i) => (
      <g key={c}><g transform={`translate(${1110 + i * 235} 225) scale(1)`}><CabezaConsuelo cara={CARAS[c]} gafas={g} /></g><Txt x={1105 + i * 235} y={378} t={t} s={26} /></g>))}
    <Linea d="M60,970 H1860" w={5} />
    <Tu x={230} y={970} s={0.84} pose={POSES.lapiz} izq="hoja" der="lapiz" cara={CARAS.picara} /><Txt x={230} y={1035} t="Lápiz y cuenta" />
    <Tu x={600} y={970} s={0.84} pose={POSES.ofrece} delantal der="plato" cara={CARAS.apuro} /><Txt x={600} y={1035} t="Con delantal" />
    <Tu x={990} y={970} s={0.84} pose={POSES.manosArriba} abiertas cara={CARAS.susto} /><Txt x={990} y={1035} t="Sin nada" />
    <Consuelo x={1340} y={970} s={0.84} pose={POSES.caderas} cara={CARAS.sospecha} /><Txt x={1340} y={1035} t="No cuela" />
    <Consuelo x={1680} y={970} s={0.84} sentada pose={POSES.regazo} cara={CARAS.sospecha} /><Txt x={1680} y={1035} t="Se sienta y espera" />
  </Fondo>
);
const Paletas: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#efe3c4', flexDirection: 'row'}}>
    {(['azul', 'menta', 'violeta'] as const).map((k, i) => (
      <Pal.Provider key={k} value={PALETAS[k]}><svg viewBox="0 0 640 1080" width={640} height={1080}>
        <Txt x={320} y={110} t={`${'ABC'[i]} · ${PALETAS[k].nombre}`} s={54} /><Linea d="M30,930 H610" w={5} />
        <Tu x={138} y={930} s={1.05} pose={POSES.enseña} der="billetes" cara={CARAS.sonrisa} /><Consuelo x={450} y={930} s={1.05} pose={POSES.caderas} cara={CARAS.sospecha} flip />
      </svg></Pal.Provider>))}
  </AbsoluteFill>
);
const Epocas: React.FC = () => (
  <Fondo p={PALETAS.azul}>
    {[1920, 1921, 1929, 1961].map((a, i) => <svg key={a} x={(i % 2) * 964} y={Math.floor(i / 2) * 544} width={956} height={536} viewBox="0 0 1920 1080"><Plano><Cocina año={a} /></Plano><rect x={820} y={1000} width={280} height={72} fill={PALETAS.azul.papel} stroke={PALETAS.azul.tinta} strokeWidth={7} /><Txt x={960} y={1056} t={`${a}`} s={60} /></svg>)}
  </Fondo>
);
const EscalaHabitacion: React.FC = () => (
  <Fondo p={PALETAS.azul}><Plano><Habitacion abierta>
    <Consuelo x={270} y={70} pose={POSES.apunta} izq="libreta" der="lapiz" cara={CARAS.sospecha} /><Tu x={650} y={120} pose={POSES.manosArriba} abiertas cara={CARAS.apuro} flip />
  </Habitacion></Plano></Fondo>
);
const EscalaCocina: React.FC = () => (
  <Fondo p={PALETAS.azul}><Plano><Cocina año={1925} abierta detras={<Consuelo x={1022} y={62} sentada pose={{...POSES.regazo, la2: -110, ra2: -110}} gafas cara={CARAS.sospecha} />}>
    <Tu x={1770} y={110} delantal pose={POSES.ofrece} der="plato" cara={CARAS.apuro} flip />
  </Cocina></Plano></Fondo>
);
const CalleLlena: React.FC<{children?: React.ReactNode}> = ({children}) => <Calle><CarroManzanas x={690} y={150} /><Coche x={1880} y={150} />{children}</Calle>;
const SuperLleno: React.FC<{children?: React.ReactNode; detras?: React.ReactNode}> = ({children, detras}) => <Supermercado detras={detras}><CarroCompra x={620} y={140} />{children}</Supermercado>;
/** Rejilla de 2 × 2 planos con rótulo. */
const Rejilla: React.FC<{planos: [string, React.ReactNode][]}> = ({planos}) => (
  <Fondo p={PALETAS.azul}>{planos.map(([t, n], i) => <svg key={t} x={(i % 2) * 964} y={Math.floor(i / 2) * 544} width={956} height={536} viewBox="0 0 1920 1080"><Plano>{n}</Plano><rect x={24} y={20} width={t.length * 34 + 60} height={72} fill={PALETAS.azul.papel} stroke={PALETAS.azul.tinta} strokeWidth={7} /><Txt x={54 + t.length * 17} y={73} t={t} s={48} /></svg>)}</Fondo>
);
const Variantes: React.FC = () => <Rejilla planos={[['Tienda, 1932', <Tienda crisis />], ['Florida, 1925', <Playa lugar="solares" />], ['Bolsa, 1929', <Bolsa crac />], ['Calle sin coches', <Calle />]]} />;
const EscalaA: React.FC = () => <Rejilla planos={[
  ['Calle, 1920', <CalleLlena><Tu x={1120} y={110} s={ESCALA.calle} pose={POSES.manosArriba} abiertas cara={CARAS.susto} /></CalleLlena>],
  ['Tienda, 1920', <Tienda detras={<Consuelo x={1560} y={-72} s={ESCALA.tienda} pose={POSES.apunta} izq="libreta" der="lapiz" cara={CARAS.sospecha} />}><Tu x={440} y={110} s={ESCALA.tienda} cara={CARAS.apuro} /></Tienda>],
  ['Playa, 1920', <Playa><Tu x={1180} y={90} s={ESCALA.playa} cara={CARAS.sonrisa} /></Playa>],
  ['Florida, 1925', <Playa lugar="solares"><Tu x={1180} y={90} s={ESCALA.playa} pose={POSES.enseña} der="billetes" cara={CARAS.picara} /></Playa>]]} />;
const EscalaB: React.FC = () => <Rejilla planos={[
  ['Bolsa, 1928', <Bolsa><Tu x={760} y={110} s={ESCALA.bolsa} pose={POSES.enseña} der="billetes" cara={CARAS.picara} /></Bolsa>],
  ['Bolsa, 1929', <Bolsa crac><Tu x={760} y={110} s={ESCALA.bolsa} pose={POSES.manosArriba} abiertas cara={CARAS.susto} /></Bolsa>],
  ['Supermercado, 1956', <SuperLleno><Tu x={420} y={140} s={ESCALA.super} edad={56} cara={CARAS.sonrisa} /></SuperLleno>],
  ['Garaje, 1976', <Garaje><Tu x={1260} y={120} s={ESCALA.garaje} edad={80} cara={CARAS.sonrisa} flip /></Garaje>]]} />;
const Lugar: React.FC<{children: React.ReactNode}> = ({children}) => <Fondo p={PALETAS.azul}><Plano>{children}</Plano></Fondo>;
const BuffetA: React.FC = () => <Rejilla planos={[
  ['Entrada', <Entrada><Tu x={1120} y={120} s={ESCALA_BUFFET.entrada} pose={POSES.enseña} der="billetes" cara={CARAS.picara} /></Entrada>],
  ['Entrada, lluvia', <Entrada lluvia><Tu x={1120} y={120} s={ESCALA_BUFFET.entrada} delantal cara={CARAS.triste} /></Entrada>],
  ['Buffet lleno', <LineaBuffet><Tu x={760} y={130} s={ESCALA_BUFFET.linea} pose={POSES.ofrece} der="plato" cara={CARAS.picara} /></LineaBuffet>],
  ['Buffet vacío', <LineaBuffet vacio><Tu x={1300} y={130} s={ESCALA_BUFFET.linea} delantal pose={POSES.manosArriba} abiertas cara={CARAS.susto} /></LineaBuffet>]]} />;
const BuffetB: React.FC = () => <Rejilla planos={[
  ['Comedor', <Comedor><Tu x={1420} y={140} s={ESCALA_BUFFET.comedor} cara={CARAS.sonrisa} /></Comedor>],
  ['Comedor, lluvia', <Comedor lluvia><Tu x={1420} y={140} s={ESCALA_BUFFET.comedor} delantal cara={CARAS.apuro} flip /></Comedor>],
  ['Cocina', <CocinaBuffet><Tu x={1120} y={130} s={ESCALA_BUFFET.cocina} delantal cara={CARAS.apuro} /></CocinaBuffet>],
  ['Sushi', <Sushi><Tu x={610} y={140} s={ESCALA_BUFFET.sushi} pose={POSES.manosArriba} abiertas cara={CARAS.picara} /></Sushi>]]} />;
const TrabajoA: React.FC = () => <Rejilla planos={[
  ['Restaurante', <Restaurante><Tu x={890} y={140} s={ESCALA_TRABAJO.restaurante} delantal pose={POSES.ofrece} der="plato" cara={CARAS.apuro} /></Restaurante>],
  ['Oficina', <Oficina><Tu x={1490} y={150} s={ESCALA_TRABAJO.oficina} cara={CARAS.sonrisa} /></Oficina>],
  ['Reuniones', <Reuniones><Tu x={300} y={150} s={ESCALA_TRABAJO.reuniones} pose={POSES.enseña} der="hoja" cara={CARAS.picara} /></Reuniones>],
  ['Consulta', <Consulta><Tu x={860} y={150} s={ESCALA_TRABAJO.consulta} der="libreta" pose={POSES.enseña} cara={CARAS.apuro} /></Consulta>]]} />;
const TrabajoB: React.FC = () => <Rejilla planos={[
  ['Campo', <Campo><Tu x={1080} y={130} s={ESCALA_TRABAJO.campo} pose={POSES.manosArriba} abiertas cara={CARAS.susto} /></Campo>],
  ['Cabina', <Cabina><Tu x={1120} y={150} s={ESCALA_TRABAJO.cabina} cara={CARAS.sonrisa} /></Cabina>],
  ['Cabina, tormenta', <Cabina tormenta><Tu x={1120} y={150} s={ESCALA_TRABAJO.cabina} pose={POSES.manosArriba} abiertas cara={CARAS.susto} /></Cabina>],
  ['Oficina, noche', <Oficina noche><Tu x={1490} y={150} s={ESCALA_TRABAJO.oficina} cara={CARAS.triste} flip /></Oficina>]]} />;
const Resto1920A: React.FC = () => <Rejilla planos={[
  ['Mercado', <Mercado detras={<Consuelo x={1560} y={-95} s={ESCALA_1920.mercado} pose={POSES.apunta} izq="libreta" der="lapiz" cara={CARAS.sospecha} />}><Tu x={800} y={130} s={ESCALA_1920.mercado} pose={POSES.enseña} der="billetes" cara={CARAS.picara} /></Mercado>],
  ['Banco', <Banco><Tu x={800} y={130} s={ESCALA_1920.banco} der="hoja" pose={POSES.enseña} cara={CARAS.apuro} /></Banco>],
  ['Barbería', <Barberia><Tu x={1090} y={140} s={ESCALA_1920.barberia} cara={CARAS.sonrisa} /></Barberia>],
  ['Campo de patatas', <CampoPatatas><Tu x={1120} y={110} s={ESCALA_1920.patatas} edad={56} cara={CARAS.sonrisa} /></CampoPatatas>]]} />;
const Resto1920B: React.FC = () => <Rejilla planos={[
  ['Escuela', <Escuela><Tu x={1130} y={110} s={ESCALA_1920.escuela} cara={CARAS.apuro} /></Escuela>],
  ['Banco, caja abierta', <Banco abierta><Tu x={1130} y={140} s={ESCALA_1920.banco} pose={POSES.manosArriba} abiertas cara={CARAS.susto} /></Banco>],
  ['Mercado vacío', <Mercado />], ['Campo vacío', <CampoPatatas />]]} />;
const GuionA: React.FC = () => <Rejilla planos={[
  ['Taller, 1924', <Taller><Tu x={1470} y={120} s={ESCALA_GUION.taller} cara={CARAS.sonrisa} /></Taller>],
  ['Radio vendida, 1928', <Taller vendida><Tu x={1470} y={120} s={ESCALA_GUION.taller} pose={POSES.enseña} der="billetes" cara={CARAS.picara} /></Taller>],
  ['Casa de Lizzie, 1933', <CasaLizzie><Tu x={1500} y={130} s={ESCALA_GUION.lizzie} pose={POSES.enseña} der="hoja" cara={CARAS.apuro} flip /></CasaLizzie>],
  ['Imprenta', <Imprenta><Tu x={1210} y={130} s={ESCALA_GUION.imprenta} cara={CARAS.sonrisa} /></Imprenta>]]} />;
const GuionB: React.FC = () => <Rejilla planos={[
  ['Bonos, 1957', <Despacho abierta><Tu x={600} y={130} s={ESCALA_GUION.despacho} edad={56} cara={CARAS.sonrisa} /></Despacho>],
  ['Despacho, 1974', <Despacho año={1974}><Tu x={600} y={130} s={ESCALA_GUION.despacho} edad={80} cara={CARAS.apuro} /></Despacho>],
  ['Despacho, 1980', <Despacho año={1980}><Tu x={600} y={130} s={ESCALA_GUION.despacho} edad={80} pose={POSES.viejo} der="lapiz" cara={CARAS.triste} /></Despacho>],
  ['Piso, 2023 (solo escala)', <Piso caida><Tu x={1000} y={110} s={ESCALA_GUION.piso} cara={CARAS.neutra} /></Piso>]]} />;
const Tira: React.FC<{t: string; quien: [string, (x: number) => React.ReactNode][]}> = ({t, quien}) => (
  <Fondo p={PALETAS.azul}><Txt x={960} y={90} t={t} s={52} /><Linea d="M60,930 H1860" w={5} />
    {quien.map(([n, f], i) => <g key={n}>{f(195 + i * 355)}<Txt x={195 + i * 355} y={1000} t={n} /></g>)}</Fondo>
);
const Caras2: React.FC = () => (
  <Fondo p={PALETAS.azul}>
    {([['Hija, niña', 'nina'], ['Hija, joven', 'joven'], ['Hija, 1961', 'madura'], ['Bisnieta', 'hoy']] as const).map(([t, k], i) => (
      <g key={k}>{(['sonrisa', 'susto', 'triste'] as const).map((c, j) => <g key={c} transform={`translate(${200 + i * 320} ${200 + j * 250})`}><CabezaConsuelo cara={CARAS[c]} peinado={k} /></g>)}<Txt x={200 + i * 320} y={890} t={t} /></g>))}
    {(['sonrisa', 'sospecha', 'triste'] as const).map((c, j) => <g key={c} transform={`translate(1480 ${220 + j * 250})`}><CabezaLizzie cara={CARAS[c]} /></g>)}<Txt x={1480} y={890} t="Lizzie" />
    {(['sonrisa', 'susto', 'picara'] as const).map((c, j) => <g key={c} transform={`translate(1750 ${220 + j * 250})`}><CabezaSenor cara={CARAS[c]} /></g>)}<Txt x={1750} y={890} t="Ellos" />
  </Fondo>
);
const Fichas: React.FC = () => (
  <Fondo p={PALETAS.azul}>
    <Ficha x={400} y={540} nombre="Lizzie Magie" dato="Patente: 1904" ropa="#27335c"><CabezaLizzie cara={CARAS.sonrisa} /></Ficha>
    <Ficha x={960} y={540} nombre="Charles Ponzi" dato="Boston, 1920" ropa="#8d5f78"><CabezaSenor cara={CARAS.picara} gorro="canotier" color="#2f2a33" /></Ficha>
    <Ficha x={1520} y={540} nombre="Warren Buffett" dato="Omaha, 1956 · 25 años" ropa="#5a6076"><CabezaSenor cara={CARAS.sonrisa} gafas color="#4a3530" /></Ficha>
  </Fondo>
);
const SecA: React.FC = () => <Rejilla planos={[
  ['Pensión, 1920', <Habitacion abierta><Consuelo x={420} y={70} pose={POSES.apunta} izq="libreta" der="lapiz" cara={CARAS.sospecha} /><Nina x={560} y={110} cara={CARAS.susto} /><Tu x={900} y={120} cara={CARAS.apuro} flip /></Habitacion>],
  ['Cocina, 1961', <Cocina año={1961}><HijaMadura x={830} y={110} libreta /><Tu x={1560} y={110} edad={56} cara={CARAS.triste} flip /></Cocina>],
  ['Casa de Lizzie, 1933', <CasaLizzie detras={<Lizzie x={1000} y={20} s={ESCALA_GUION.lizzie} lapiz />}><Tu x={1500} y={130} s={ESCALA_GUION.lizzie} cara={CARAS.sonrisa} flip /></CasaLizzie>],
  ['Piso, 2023', <Piso caida><Bisnieta x={1010} y={110} s={ESCALA_GUION.piso} nota cara={CARAS.susto} /></Piso>]]} />;
const SecB: React.FC = () => <Rejilla planos={[
  ['Taller, 1924', <Taller detras={<g><Aprendiz x={915} y={0} s={ESCALA_GUION.taller} /><Aprendiz x={1105} y={0} s={ESCALA_GUION.taller} n={2} /></g>}><Cliente x={1470} y={120} s={ESCALA_GUION.taller} /></Taller>],
  ['Imprenta', <Imprenta><Operario x={1210} y={130} s={ESCALA_GUION.imprenta} /></Imprenta>],
  ['Bolsa, 1928', <Bolsa><Tu x={620} y={110} s={ESCALA.bolsa} cara={CARAS.sonrisa} /><Corredor x={880} y={110} s={ESCALA.bolsa} flip /></Bolsa>],
  ['Cumpleaños, 1940', <Cocina año={1940}><HijaJoven x={860} y={110} tarta /><Tu x={1500} y={110} cara={CARAS.sonrisa} flip /></Cocina>]]} />;
export const LF04Hojas: React.FC = () => [
  <Reparto key={0} />, <Gestos key={1} />, <Paletas key={2} />,
  <Fondo key={3} p={PALETAS.azul}><Plano><Habitacion /></Plano></Fondo>, <Fondo key={4} p={PALETAS.azul}><Plano><Cocina /></Plano></Fondo>,
  <Epocas key={5} />, <EscalaHabitacion key={6} />, <EscalaCocina key={7} />,
  <Lugar key={8}><CalleLlena /></Lugar>, <Lugar key={9}><Tienda /></Lugar>, <Lugar key={10}><Playa /></Lugar>, <Lugar key={11}><Bolsa /></Lugar>, <Lugar key={12}><SuperLleno /></Lugar>, <Lugar key={13}><Garaje /></Lugar>,
  <Variantes key={14} />, <EscalaA key={15} />, <EscalaB key={16} />,
  <Lugar key={17}><Entrada /></Lugar>, <Lugar key={18}><LineaBuffet /></Lugar>, <Lugar key={19}><Comedor /></Lugar>, <Lugar key={20}><CocinaBuffet /></Lugar>, <Lugar key={21}><Sushi /></Lugar>, <BuffetA key={22} />, <BuffetB key={23} />,
  <Lugar key={24}><Restaurante /></Lugar>, <Lugar key={25}><Oficina /></Lugar>, <Lugar key={26}><Reuniones /></Lugar>, <Lugar key={27}><Consulta /></Lugar>, <Lugar key={28}><Campo /></Lugar>, <Lugar key={29}><Cabina /></Lugar>, <TrabajoA key={30} />, <TrabajoB key={31} />,
  <Lugar key={32}><Mercado /></Lugar>, <Lugar key={33}><Banco /></Lugar>, <Lugar key={34}><Barberia /></Lugar>, <Lugar key={35}><CampoPatatas /></Lugar>, <Lugar key={36}><Escuela /></Lugar>, <Resto1920A key={37} />, <Resto1920B key={38} />,
  <Lugar key={39}><Taller /></Lugar>, <Lugar key={40}><CasaLizzie /></Lugar>, <Lugar key={41}><Imprenta /></Lugar>, <Lugar key={42}><Despacho /></Lugar>, <Lugar key={43}><Piso caida /></Lugar>, <GuionA key={44} />, <GuionB key={45} />,
  <Tira key={46} t="LA FAMILIA Y LIZZIE" quien={[['Hija, niña', (x) => <Nina x={x} y={930} s={1.12} />], ['Hija, hacia 1940', (x) => <HijaJoven x={x} y={930} s={1.12} tarta />], ['Hija, 1961', (x) => <HijaMadura x={x} y={930} s={1.12} libreta />], ['Bisnieta, 2023', (x) => <Bisnieta x={x} y={930} s={1.12} nota />], ['Lizzie, 1933', (x) => <Lizzie x={x} y={930} s={1.12} lapiz />]]} />,
  <Tira key={47} t="LOS DEL DINERO" quien={[['Panadero', (x) => <Panadero x={x} y={930} s={1.12} />], ['Cobrar', (x) => <Empleado x={x} y={930} s={1.12} />], ['Renovar (el mismo)', (x) => <Empleado x={x} y={930} s={1.12} ventanilla="renovar" />], ['Estanquero', (x) => <Estanquero x={x} y={930} s={1.12} />], ['Corredor', (x) => <Corredor x={x} y={930} s={1.12} />]]} />,
  <Tira key={48} t="TALLER, IMPRENTA Y PENSIÓN" quien={[['Aprendiz', (x) => <Aprendiz x={x} y={930} s={1.12} />], ['Aprendiz', (x) => <Aprendiz x={x} y={930} s={1.12} n={2} />], ['Operario', (x) => <Operario x={x} y={930} s={1.12} />], ['Huésped', (x) => <Huesped x={x} y={930} s={1.12} />], ['Cliente', (x) => <Cliente x={x} y={930} s={1.12} />]]} />,
  <Caras2 key={49} />, <Fichas key={50} />, <SecA key={51} />, <SecB key={52} />,
][useCurrentFrame()];
