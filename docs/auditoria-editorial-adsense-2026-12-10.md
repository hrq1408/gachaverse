# Auditoria editorial e preparação para o AdSense — 10 de dezembro de 2026

A reprovação por conteúdo de baixo valor no domínio antigo e o estado Preparando no domínio principal foram informados pelo proprietário. A análise pública não determina quais páginas o Google avaliou nem confirma elegibilidade.

## Inventário e prioridades

- A [triagem individual dos 231 artigos](auditoria-editorial-catalogo.md) registra sinais de utilidade, profundidade, repetição, referências, atualidade e estrutura nos três idiomas. Priorize páginas com pouca orientação acionável, referências concentradas em uma origem e notícias datadas sem contexto histórico. Antes de editar, confirme se cada fonte sustenta a instrução e se uma matéria existente já resolve a mesma dúvida.
- O guia de resgate recebeu uma tabela de diagnóstico e um exemplo hipotético de conversão de horário nos três idiomas. Os endereços oficiais usados no guia permaneceram os mesmos. Os portais oficiais carregam conteúdo via JavaScript e a consulta de HTML textual não confirmou cada instrução antiga; o novo exemplo não requer execução dentro de um jogo.
- O Meta Center, a Central de Petit Planet e a Central geral de Códigos passaram a explicar no HTML como interpretar resultados, usar as ferramentas e reconhecer os limites. O guia público do Warp Tracker ganhou um exemplo explícito de histórico incompleto. A calculadora já exibia regras, exemplos numéricos e fontes no HTML e preservou esse conteúdo.
- A página Sobre agora explica a autoria coletiva, a verificação e o tratamento de correções. O contato continua pelo GitHub Issues e é público. Evite informar identificadores pessoais no relato; um canal privado de contato ainda requer configuração pelo responsável.
- A redação agendada agora pede uma contribuição verificável e acionável, prioriza atualizar conteúdo relacionado e permite encerrar sem matéria. A alteração não comprova uma execução real da tarefa Windows.

## Evidências técnicas

- As duas origens responderam HTTP 200 para home, artigo de Warframe Tau, páginas institucionais e os três sitemaps. O canonical amostrado aponta ao domínio principal. A versão antiga permanece acessível e serve conteúdo editorial paralelo; o canonical ajuda a sinalizar a preferência, mas nenhum resultado do AdSense pode ser atribuído a essa duplicação com a evidência disponível.
- O painel legado e a tier list sem conteúdo de Genshin Impact responderam HTTP 200 com robots noindex. Uma rota de navegação sem inventário editorial e uma categoria sem páginas indexáveis têm papéis diferentes. O teste de sitemap cobre explicitamente a exclusão de categorias vazias.
- Os dois arquivos ads.txt retornaram HTTP 200, text/plain com UTF-8 e registro exato do editor Google existente. A resposta pública não comprova autorização comercial nem permite inferir a decisão de análise.
- A rota de exportação solicita a URL sem barra final, conforme o guia de migração. Preserve o prazo para exportação antes de qualquer redirecionamento. A janela precisa contemplar a exportação do localStorage no navegador de origem e a importação voluntária no novo domínio. O diário legado em IndexedDB usa seu próprio fluxo; o Warp Tracker dedicado permanece na origem independente. Antes de fechar a janela, valide arquivos sintéticos, preservação de dados já existentes e as exceções de migração. Depois, valide 301 com caminho e consulta preservados. Consulte o [procedimento de migração](migracao-dominio.md).

## O que ainda requer validação

- Leitura humana e verificação factual por afirmação em todo o catálogo. A triagem não faz essa revisão.
- Medição de desempenho de campo e auditoria completa com tecnologia assistiva em todos os modelos. Validação de navegador e testes estáticos cobrem somente as rotas exercitadas.
- Conferência de cobertura e diagnóstico do novo domínio nos painéis autorizados; não solicite reconsideração ou nova revisão como parte desta auditoria.

## Políticas consultadas

- [AdSense — preparar as páginas para o programa](https://support.google.com/adsense/answer/81904)
- [Google — conteúdo de baixo valor e telas sem conteúdo do editor](https://support.google.com/adsense/answer/10502938?hl=en)
- [Google Search — políticas de spam](https://developers.google.com/search/docs/essentials/spam-policies)
- [Google Search — uso de IA generativa](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content/)
