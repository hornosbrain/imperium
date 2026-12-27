// Entrada aparte para los largos 3D (no toca Root.tsx de los shorts).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { BridgeShort, BRIDGE_FRAMES, LFSeg } from "./Bridge";
import { LF01Edit, LF01_TAIL, type LF01Props } from "./LF01Edit";
import { LF02Edit, LF02_TAIL, type LF02Props } from "./LF02Edit";
import { LF03Edit, LF03_TAIL, type LF03Props } from "./LF03Edit";
import { ShortPonzi, type ShortPonziProps } from "./ShortPonzi";

const Root: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LFSeg" component={LFSeg} durationInFrames={48} fps={24} width={1920} height={1080}
      calculateMetadata={({ props }) => ({ durationInFrames: (props as { seg?: { frames: number } }).seg?.frames ?? 48 })} />
    <Composition id="LF01" component={LF01Edit as React.FC<any>} durationInFrames={48} fps={24} width={1920} height={1080}
      defaultProps={{ clips: [], cards: [], lines: [], frames: 48 } as LF01Props}
      calculateMetadata={({ props }) => ({ durationInFrames: (props as LF01Props).frames + LF01_TAIL })} />
    <Composition id="LF02" component={LF02Edit as React.FC<any>} durationInFrames={48} fps={24} width={1920} height={1080}
      defaultProps={{ clips: [], cards: [], lines: [], frames: 48 } as LF02Props}
      calculateMetadata={({ props }) => ({ durationInFrames: (props as LF02Props).frames + LF02_TAIL })} />
    <Composition id="LF03" component={LF03Edit as React.FC<any>} durationInFrames={48} fps={24} width={1920} height={1080}
      defaultProps={{ clips: [], cards: [], lines: [], frames: 48 } as LF03Props}
      calculateMetadata={({ props }) => ({ durationInFrames: (props as LF03Props).frames + LF03_TAIL })} />
    <Composition id="S01" component={ShortPonzi as React.FC<any>} durationInFrames={48} fps={24} width={1080} height={1920}
      defaultProps={{ dur: 2, shots: [], texts: [], kicker: [], cta: { t: 0, text: "" } } as ShortPonziProps}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round((props as ShortPonziProps).dur * 24) })} />
    <Composition id="BridgeH" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1920} height={1080} />
  </>
);
registerRoot(Root);
