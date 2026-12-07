// Entrada aparte para los largos 3D (no toca Root.tsx de los shorts).
import React from "react";
import { Composition, registerRoot } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./Bridge";

const Root: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BridgeH" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1920} height={1080} />
  </>
);
registerRoot(Root);
