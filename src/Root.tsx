import React from 'react';
import {AbsoluteFill, Composition} from 'remotion';
import {Cierre, CIERRE_FRAMES} from './marca/Cierre';
import {LogoColumnas} from './marca/Columna';
import {C} from './marca/tokens';
import {Ley001, LEY001_DEF} from './videos/Ley001';
import {Ley002, LEY002_DEF} from './videos/Ley002';
import {Ley003, LEY003_DEF} from './videos/Ley003';
import {Fab001, FAB001_DEF} from './videos/Fab001';
import {Ley004, LEY004_DEF} from './videos/Ley004';
import {Nvp001, NVP001_DEF} from './videos/Nvp001';
import {Ley005, LEY005_DEF} from './videos/Ley005';
import {Ley006, LEY006_DEF} from "./videos/Ley006";
import {MarcoFinal, MarcoGancho} from './videos/Marcos';
import {Car001, CAR001_DEF} from './videos/Car001';
import {CAP_DEF,Capitulo, FINAL_DEF, FinalLargo, Miniatura, TITULO_DEF, TituloLargo} from './videos/Largo';

const Avatar: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: C.negro, alignItems: 'center', justifyContent: 'center'}}>
    <LogoColumnas size={760} />
  </AbsoluteFill>
);

// V = vertical 9:16 (Instagram, Reels, Shorts). H = horizontal 16:9 (TikTok largo, Facebook).
export const Root: React.FC = () => (
  <>
    <Composition id="CierreV" component={Cierre} width={1080} height={1920} fps={30} durationInFrames={CIERRE_FRAMES} defaultProps={{idioma: 'es' as const}} />
    <Composition id="CierreH" component={Cierre} width={1920} height={1080} fps={30} durationInFrames={CIERRE_FRAMES} defaultProps={{idioma: 'es' as const}} />
    <Composition id="Avatar" component={Avatar} width={1080} height={1080} fps={30} durationInFrames={1} />
    <Composition id="Ley001H" component={Ley001} width={1920} height={1080} fps={30} durationInFrames={LEY001_DEF.durationInFrames} defaultProps={LEY001_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Ley001V" component={Ley001} width={1080} height={1920} fps={30} durationInFrames={LEY001_DEF.durationInFrames} defaultProps={LEY001_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Ley002H" component={Ley002} width={1920} height={1080} fps={30} durationInFrames={LEY002_DEF.durationInFrames} defaultProps={LEY002_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Ley002V" component={Ley002} width={1080} height={1920} fps={30} durationInFrames={LEY002_DEF.durationInFrames} defaultProps={LEY002_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Ley003H" component={Ley003} width={1920} height={1080} fps={30} durationInFrames={LEY003_DEF.durationInFrames} defaultProps={LEY003_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Ley003V" component={Ley003} width={1080} height={1920} fps={30} durationInFrames={LEY003_DEF.durationInFrames} defaultProps={LEY003_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Fab001H" component={Fab001} width={1920} height={1080} fps={30} durationInFrames={FAB001_DEF.durationInFrames} defaultProps={FAB001_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Fab001V" component={Fab001} width={1080} height={1920} fps={30} durationInFrames={FAB001_DEF.durationInFrames} defaultProps={FAB001_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Ley004H" component={Ley004} width={1920} height={1080} fps={30} durationInFrames={LEY004_DEF.durationInFrames} defaultProps={LEY004_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Ley004V" component={Ley004} width={1080} height={1920} fps={30} durationInFrames={LEY004_DEF.durationInFrames} defaultProps={LEY004_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Nvp001H" component={Nvp001} width={1920} height={1080} fps={30} durationInFrames={NVP001_DEF.durationInFrames} defaultProps={NVP001_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Nvp001V" component={Nvp001} width={1080} height={1920} fps={30} durationInFrames={NVP001_DEF.durationInFrames} defaultProps={NVP001_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Ley005H" component={Ley005} width={1920} height={1080} fps={30} durationInFrames={LEY005_DEF.durationInFrames} defaultProps={LEY005_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Ley005V" component={Ley005} width={1080} height={1920} fps={30} durationInFrames={LEY005_DEF.durationInFrames} defaultProps={LEY005_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Ley006H" component={Ley006} width={1920} height={1080} fps={30} durationInFrames={LEY006_DEF.durationInFrames} defaultProps={LEY006_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Ley006V" component={Ley006} width={1080} height={1920} fps={30} durationInFrames={LEY006_DEF.durationInFrames} defaultProps={LEY006_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="Car001" component={Car001} width={1080} height={1350} fps={30} durationInFrames={1} defaultProps={CAR001_DEF} />
    <Composition id="LargoCapitulo"component={Capitulo} width={1920} height={1080} fps={30} durationInFrames={CAP_DEF.durationInFrames} defaultProps={CAP_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="LargoTitulo" component={TituloLargo} width={1920} height={1080} fps={30} durationInFrames={TITULO_DEF.durationInFrames} defaultProps={TITULO_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="LargoFinal" component={FinalLargo} width={1920} height={1080} fps={30} durationInFrames={FINAL_DEF.durationInFrames} defaultProps={FINAL_DEF} calculateMetadata={({props}) => ({durationInFrames: props.durationInFrames})} />
    <Composition id="LargoMiniatura" component={Miniatura} width={1280} height={720} fps={30} durationInFrames={1} />
    <Composition id="MarcoGanchoV"component={MarcoGancho} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="MarcoGanchoH" component={MarcoGancho} width={1920} height={1080} fps={30} durationInFrames={1} />
    <Composition id="MarcoFinalV" component={MarcoFinal} width={1080} height={1920} fps={30} durationInFrames={1} />
    <Composition id="MarcoFinalH" component={MarcoFinal} width={1920} height={1080} fps={30} durationInFrames={1} />
  </>
);
