import React from 'react';
import {Stage} from '../three/common';
import {ShopBack, ShopCounter} from '../three/Shop';
import {Phone, ScreenState} from '../three/Phone';
import {Glass, Sparkle} from '../three/Props';
import {IAgo, TECH_PAL} from '../iago/IAgo';
import {Pose} from '../iago/pose';
import {Cam, V3} from '../lib/camera';
import {IAGO_AT} from '../world';
import {Vignette} from '../ui/overlays';
import {TopHands} from './util';

export const IA_X = -0.3, TE_X = 0.34, GLASS_X = -0.52;
export const TECH_AT: V3 = [TE_X, 0.11, 0];
export const IA_SHOP_AT: V3 = [IA_X, 0.11, 0];
type P = {t: number; cam: Cam; ia: Pose; tech: Pose; iaMouth?: number; phone: {pos: V3; rot: V3; screen: ScreenState; glow?: number; wet?: number; scale?: number; xray?: number} | null; glass?: {tilt: number; wob: number} | null; extra?: React.ReactNode; overlay?: React.ReactNode; iaTop?: boolean; techTop?: boolean; qmark?: number};
export const ShopStage: React.FC<P> = ({t, cam, ia, tech, iaMouth = 0, phone, glass, extra, overlay, iaTop = true, techTop = true}) => (
  <Stage cam={cam}
    back={<ShopBack t={t} />}
    chars={<><IAgo cam={cam} at={TECH_AT} pose={tech} t={t + 1.3} pal={TECH_PAL} /><IAgo cam={cam} at={IA_SHOP_AT} pose={ia} t={t} mouth={iaMouth} /></>}
    front={<><ShopCounter t={t}>{glass && <Glass position={[GLASS_X, 0.5, 0.5]} tilt={glass.tilt} wob={glass.wob} />}</ShopCounter>
      {phone && <Phone position={phone.pos} rotation={phone.rot} scale={phone.scale ?? 0.9} screen={phone.screen} glow={phone.glow ?? 1} wet={phone.wet ?? 0} t={t} xray={phone.xray ?? 0} />}{extra}</>}
    tops={<>{techTop && <TopHands cam={cam} pose={tech} t={t} at={TECH_AT} pal={TECH_PAL} />}{iaTop && <TopHands cam={cam} pose={ia} t={t} at={IA_SHOP_AT} />}</>}
    overlay={<><Vignette a={0.4} />{overlay}</>}
  />
);
