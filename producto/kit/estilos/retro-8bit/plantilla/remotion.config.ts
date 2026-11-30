import {Config} from '@remotion/cli/config';

// El estilo dibuja en 3D (WebGL): sin esto, el render en segundo plano sale negro.
Config.setChromiumOpenGlRenderer('angle');
