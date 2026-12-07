---
name: iagora-qa
description: "Revisa tecnicamente e artisticamente os episódios do IAgora antes da publicação."
disable-model-invocation: true
---

# Controle de qualidade
Entrada: $ARGUMENTS (vídeo e roteiro/manifesto).
1. Compare lista de cenas e falas esperadas com o manifesto e o arquivo renderizado. Use ffprobe para conferir duração, resolução, fps, streams e codecs. Verifique decodificação e quadros vazios inesperados quando possível.
2. Inspecione quadros de cada cena e transição, inclusive início e fim. Confira fidelidade ao IAgo, expressões, consistência 2D/3D, objetos, continuidade, legibilidade e áreas seguras das legendas.
3. Confira sincronização usando áudio e timestamps, ortografia, picos de volume, ausência de cortes e presença de todas as falas. Não declare ter ouvido ou assistido ao vídeo integralmente se apenas amostras foram examinadas.
4. Verifique presença do bordão/encerramento conforme o roteiro, orientação correta e duração adequada. Sinalize afirmações não verificadas, problemas de licença e riscos de conteúdo repetitivo; não garanta monetização.
5. Classifique falhas como bloqueante, importante ou opcional. Gere relatório com timestamps, evidências e correções. Marque aprovado somente se os testes executados forem suficientes e sem bloqueantes; identifique verificações pendentes para revisão humana. Não publique.
