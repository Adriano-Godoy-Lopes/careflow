# CLAUDE.md

## Canal IAgora? — Diretrizes permanentes de produção de vídeo

Estas diretrizes valem para o Episódio 001 (refação) e para todos os episódios seguintes.
**Regra de fluxo:** não iniciar renderização antes de receber o roteiro completo do episódio.

### Especificações técnicas
- Resolução 1080x1920, vertical 9:16
- Duração: 65 a 80 segundos
- 30 FPS, MP4, codec H.264
- Idioma: português brasileiro
- Estilo híbrido 2.5D
- Identidade visual: preto, amarelo e branco (paleta de referência: #FFC107, #3B231A, #6B3E2E, #FCE4D6, #0D0D0D, #2E2E2E, #BDBDBD, #FFFFFF)

### Estilo 2.5D
- IAgo permanece em 2D.
- Cenários, objetos, móveis e demonstrações são 3D estilizado.
- Usar iluminação, sombras, profundidade, partículas e movimentos cinematográficos de câmera.
- Elementos 2D e 3D devem ter harmonia visual.

### Personagem IAgo
- **Regra permanente (definida pelo usuário):** nos próximos vídeos usar o modelo ORIGINAL do IAgo enviado pelo usuário (folha oficial), não uma releitura. O rig SVG atual (`iagora/src/iago/`) foi redesenhado à mão a partir da imagem vista no chat e é só aproximação. Folha oficial salva em `iagora/assets/iago/folha_oficial_iago.png` (e `.webp`); usá-la como fonte/referência direta; comparar lado a lado antes de renderizar.
- Reproduzir fielmente a folha oficial de personagem: cabeça arredondada, cabelo castanho bagunçado, olhos ovais pretos, sobrancelhas expressivas, moletom preto, calça cargo escura, tênis preto/branco, contorno amarelo.
- Personalidade: jovem, curiosa, carismática e atrapalhada (impulsivo).
- Mochila é opcional; no Episódio 001 NÃO usar mochila.
- Expressões oficiais: Neutro, Feliz, Animado, Surpreso, Preocupado, Pensativo, Confuso, Assustado, Bravo, Aliviado.
- Vistas oficiais: frente, 3/4 frente, lateral, costas, 3/4 costas.
- Ações oficiais: apresentando, pensando, investigando, planejando, comemorando, surpreso, em ação.
- Tagline: "Um problema. Uma pergunta. Uma solução."

### Animação
- Movimentos corporais fluidos e articulados.
- Expressões faciais coerentes com a situação.
- Braços, pernas e mãos com movimento natural.
- Piscadas e sincronização labial.
- Interações convincentes com objetos.
- Enquadramentos variados e transições suaves.
- Proibido produzir apresentação de imagens estáticas.

### Áudio
- Usar as vozes oficiais do IAgo e do narrador criadas na ElevenLabs, se disponíveis no projeto.
- IAgo: impulsivo e atrapalhado. Narrador: inteligente, carismático, levemente sarcástico. Os dois interagem.
- Trilha sonora discreta, efeitos sonoros e legendas sincronizadas (brancas com destaques amarelos).

### Implementação
- Ferramentas: Remotion, React, SVG, Three.js, React Three Fiber, Blender e FFmpeg, conforme necessário.
- Inspecionar a infraestrutura existente, corrigir componentes defeituosos e preservar os que funcionam.
- Personagens, cenários, objetos e animações devem ser reutilizáveis nos próximos episódios.
- Não usar serviços pagos adicionais sem autorização do usuário.

## Código do canal (pasta `iagora/`) — arquitetura reutilizável

- `iagora/src/iago/` — rig 2D articulado do IAgo em SVG (`IAgo.tsx`, `pose.ts`, `reach.ts`). Poses por keyframes
  (`poseAt`), 13 expressões, mãos, IK de braços (`armsTo`) para agarrar objetos 3D. `TECH_PAL` = variante técnico.
- `iagora/src/three/` — cenários/objetos 3D (R3F): cozinha, loja, celular, adereços, partículas.
- `iagora/src/scenes/` — uma cena por arquivo; `Episode.tsx` monta tudo. Cenas só dependem de cues (`lib/audio.ts`).
- Fonte única de tempo: `iagora/tools/build_audio.py` (cenas, cues, falas, legendas, SFX e trilha sintetizados).
  Fluxo: `python3 tools/tts.py` (vozes) → `python3 tools/build_audio.py` → `node tools/render.mjs`.
- Camadas 2.5D: 3D traseiro → IAgo 2D → 3D dianteiro (oclusão pelo balcão) → mãos 2D por cima → overlays.
- Ambiente sem ElevenLabs/Blender: vozes via Kokoro (local, gratuito); sem Blender (todo 3D é three.js).
  Modelos TTS ficam em `iagora/assets/models` (ignorados no git; baixar do release `kokoro-onnx model-files-v1.0`).

## Skills do projeto (`.claude/skills/`, acionamento manual)
`/iagora-short`, `/iagora-longo`, `/iagora-audio`, `/iagora-qa`, `/iagora-render`. Seguir daqui para frente:
audio-first, prévia 540x960 antes do render final, QA obrigatório (não declarar ter assistido/ouvido o que só foi amostrado),
nunca publicar automaticamente e nunca sobrescrever versões anteriores.

## Série "IAgo: Sozinho no Mundo" (briefing recebido; produção aguarda a próxima mensagem do usuário)
- Série de episódios interligados de ficção, mistério e sobrevivência. Usar as Skills do IAgora Studio e a infraestrutura do EP.001.
- Formato: vertical 9:16 1080x1920, 30 FPS, MP4, 2.5D híbrido. **Duração determinada pelos áudios fornecidos** (não forçar 65–80 s).
- Referência visual obrigatória: `iagora/assets/serie_sozinho_no_mundo/referencia_visual.png` (personagens, cenários, iluminação, objetos, enquadramentos).
  IAgo em 2D, fiel à ficha oficial; ambientes e objetos em 3D estilizado, com profundidade, sombras, perspectiva e luz cinematográfica.
- Atmosfera: mundo aparentemente intacto, porém deserto (sem pessoas, veículos em movimento ou personagens secundários). Evolui de tranquilidade para estranhamento, solidão e suspense.
- Usar atuação corporal, expressões, sincronização labial, câmera e interação com objetos. Proibido apresentação de slides.
- Áudio: usar EXCLUSIVAMENTE as vozes oficiais já disponibilizadas no projeto; NÃO gerar novas falas. Animação segue a duração real dos áudios.
  Legendas reproduzem exatamente as palavras pronunciadas, sem alterações. Trilha de suspense discreta, silêncio ambiental, SFX coerentes.
- Preservar e organizar cenários e objetos produzidos: serão reutilizados nos próximos episódios.
