---
name: iagora-short
description: "Produz episódios curtos 2.5D do IAgora a partir de roteiro e áudios aprovados."
disable-model-invocation: true
---

# Produção de Shorts
Entrada: $ARGUMENTS (identificador ou caminho do roteiro e dos áudios).
1. Inspecione CLAUDE.md, infraestrutura existente, referências oficiais e arquivos do episódio. Não sobrescreva protótipos anteriores. Se faltar roteiro, voz oficial ou referência visual, informe o bloqueio antes de renderizar a versão final.
2. Aplique o fluxo audio-first da skill iagora-audio. Preserve todas as falas e cenas aprovadas; não invente informações educativas nem substitua vozes.
3. Use IAgo 2D fiel à referência (cabelo castanho bagunçado, rosto arredondado, olhos ovais, moletom preto e calça escura); ambientes e objetos 3D estilizados, iluminação e sombras coerentes. Mochila apenas quando fizer sentido. Reutilize rig, biblioteca e motor existentes; não reconstrua sem necessidade.
4. Monte todas as cenas com atuação corporal, expressões, piscadas, sincronização labial aproximada e interação com objetos. Varie enquadramentos de forma motivada. O narrador é carismático e levemente sarcástico; IAgo é curioso e atrapalhado. Preserve o bordão e a vinheta aprovada.
5. Gere prévia em baixa resolução (540x960), confira todos os trechos e execute a revisão iagora-qa. Corrija falhas localmente. Se houver alteração substancial do estilo aprovado, solicite aprovação da prévia antes do render final.
6. Renderize 1080x1920, 30 fps, H.264/AAC, MP4; duração alvo 60–90 s, ajustada ao áudio sem cortar falas. Entregue MP4, SRT, thumbnail se houver arte adequada, caminho do projeto e relatório QA. Não publique automaticamente.
