---
name: iagora-render
description: "Otimiza e executa a renderização de episódios do IAgora preservando a qualidade e os arquivos anteriores."
disable-model-invocation: true
---

# Renderização eficiente
Entrada: $ARGUMENTS (episódio e modo previa ou final).
1. Inspecione scripts existentes, ferramentas, hardware e dependências. Use Remotion/Three.js/Blender/FFmpeg apenas conforme a arquitetura instalada; não instale dependências pagas nem altere permissões sem autorização.
2. Meça tempo de preparação, renderização e codificação separadamente. Faça teste representativo em baixa resolução; ajuste concorrência conforme memória e estabilidade. Use aceleração disponível apenas se compatível e verificada.
3. Reutilize assets, caches e cenas não modificadas quando as dependências e a configuração coincidirem. Invalide cache quando áudio, cena, fps ou resolução mudar. Nunca misture prévia e final inadvertidamente.
4. Renderize cenas separadas se a arquitetura permitir e faça montagem com parâmetros compatíveis. Preserve áudio e timestamps. Salve logs e saídas com versão distinta; não exclua originais.
5. Verifique arquivo final com ffprobe e decodificação; execute iagora-qa. Reporte tempos reais, configurações, problemas e caminhos de saída. Não invente ganhos de desempenho nem afirme que renderizou sem arquivo verificado.
