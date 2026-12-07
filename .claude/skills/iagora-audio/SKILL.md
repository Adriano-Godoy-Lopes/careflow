---
name: iagora-audio
description: "Organiza e sincroniza vozes oficiais da ElevenLabs antes de animar os episódios do IAgora."
disable-model-invocation: true
---

# Fluxo audio-first
Entrada: $ARGUMENTS (roteiro e arquivos de áudio).
1. Leia o roteiro e associe cada fala ao arquivo correspondente, preferencialmente 01_Iago.mp3, 02_Narrador.mp3 etc. Confira ordem, locutor, falas ausentes, duplicadas ou sem correspondência. Se houver áudio agrupado, use alinhamento disponível ou marcação manual validada; não invente timestamps precisos.
2. Meça duração real com ffprobe ou ferramenta instalada. Crie manifesto de linha do tempo contendo ID da fala, cena, locutor, texto, caminho, duração, início e fim. Inclua pausas naturais e ações sem fala.
3. Ajuste duração das cenas ao áudio, preserve a voz oficial de cada personagem. Não gere novas vozes nem use serviços pagos sem autorização. Não exponha chaves de API.
4. Sincronize legendas e movimentos labiais aproximados, normalize níveis com cuidado, evite clipping e sobreposição; mantenha trilha e efeitos abaixo das falas. Confira inteligibilidade por audição quando possível; caso contrário informe a limitação.
5. Entregue manifesto, SRT e lista de inconsistências. Não inicie render final com falas faltando.
