# IAgora Studio — Skills v1
Extraia na raiz do projeto IAgora (a pasta que contém CLAUDE.md). Preserve a pasta .claude e mescle com a existente; não substitua outras skills. Abra uma sessão Claude Code no projeto. Digite / e procure os comandos abaixo.

- /iagora-short EP002
- /iagora-longo EP_LONGO_001
- /iagora-audio caminho/do/episodio
- /iagora-qa caminho/do/video.mp4
- /iagora-render EP002 previa

São instruções reutilizáveis, não um motor executável: o Claude precisa inspecionar seu código, implementar as integrações necessárias e ter acesso aos arquivos oficiais. As skills são de acionamento manual para evitar renderizações involuntárias. Quando uma skill citar outra, Claude deve ler o SKILL.md correspondente e aplicar as etapas relevantes. Não incluímos vozes, imagens, chaves de API ou dependências. Preserve seu CLAUDE.md atual. Teste com uma prévia curta antes da produção.

Documentação: https://code.claude.com/docs/en/skills
