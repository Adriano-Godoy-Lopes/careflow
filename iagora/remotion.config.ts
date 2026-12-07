import {Config} from '@remotion/cli/config';
// Chromium pre-instalado no ambiente; WebGL por software (SwiftShader/ANGLE).
Config.setBrowserExecutable('/opt/pw-browsers/chromium');
Config.setChromiumOpenGlRenderer('swangle');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(95);
Config.setConcurrency(4);
