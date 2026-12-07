# IAgora? — pipeline 2.5D (Remotion + React Three Fiber + Three.js)

IAgo continua sendo o **mesmo rig vetorial 2D** (`legacy-src/engine.js`): é desenhado em um canvas por quadro e aplicado
como sprite em um mundo 3D (sombra projetada por `customDepthMaterial`). Tudo ao redor é 3D estilizado (toon + contorno).

- `src/legacy/iago2d.js` — gerado por `node scripts/mklegacy.mjs` a partir de `legacy-src/*` (roteiro/poses do ep. 2D). Não editar à mão.
- `src/Ep001.tsx` — composição: câmera 3D (paralaxe), luzes, itens nas mãos, física das quedas, partículas.
- `src/components/` — `Kitchen` (cenário), `Iago` (sprite), `Props` (celular, copo, pote, secador, pano, água), `Edu` (medalhões 3D educativos), `Overlay` (UI/FX 2D).
- `src/lib/` — conversões px→3D, material toon, contorno (casco invertido).
- Reuso: cada episódio novo = novo `R*` de poses + componentes 3D de `Props`/`Edu`. Sem APIs pagas; só npm/open source.

```bash
npm install
npm run studio          # pré-visualização
npm run render          # MP4 final (public/mix.wav é a trilha/SFX)
```
