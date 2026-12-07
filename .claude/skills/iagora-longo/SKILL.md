---
name: iagora-longo
description: "Monta vídeos narrativos longos do IAgora com imagens originais fornecidas, narração e edição dinâmica."
disable-model-invocation: true
---

# Produção de histórias longas
Entrada: $ARGUMENTS (roteiro, áudio e pasta de imagens).
1. Leia roteiro completo e inventário de imagens. Identifique arquivos ausentes ou duplicados inadequados; não substitua artes oficiais por imagens aleatórias. Use imagens geradas e aprovadas pelo usuário, sem copiar outros canais.
2. Use iagora-audio para mapear falas e tempos. Mantenha narrativa imersiva, preferencialmente em segunda pessoa quando previsto no roteiro. Preserve fatos verificados e diferencie ficção de fatos.
3. Planeje a sequência por capítulos e batidas narrativas, associe imagens aos trechos. Como ponto de partida, 60–75 artes para 10 min; ajuste ao ritmo. Não estenda imagens repetitivamente só para preencher tempo.
4. Use composição 2D/2.5D: movimentos de câmera, recortes, paralaxe quando houver camadas, pequenas animações, transições motivadas e efeitos sonoros licenciados. Preserve a aparência oficial de IAgo quando presente. Não prometa animação de membros independentes se a arte estiver achatada.
5. Renderize prévias por capítulo, confira a narrativa, sincronização e legibilidade. Reutilize a montagem aprovada; render final 1920x1080, 30 fps, H.264/AAC, MP4, duração alvo 8–12 min sem preencher artificialmente.
6. Execute iagora-qa; entregue vídeo, SRT, thumbnail se houver arte aprovada, capítulos e relatório. Não publique automaticamente.
