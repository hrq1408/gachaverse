# Revisão editorial — fase 2

Lote de 10 de dezembro de 2026. Foram revisados quatro temas e suas doze versões indexáveis. A [triagem do catálogo](auditoria-editorial-catalogo.md) cobre os 77 temas e 231 versões como inventário. A revisão de afirmações dos 73 temas restantes continua pendente.

| Tema | Conferência e mudança |
| --- | --- |
| Honkai: Star Rail — pity | A central de ajuda documenta sincronização de até uma hora, janela de seis meses no histórico comum e 24 meses nos Saltos de colaboração. As contagens antigas continuam no pity. Incluído um exemplo de histórico incompleto que não presume garantia. [HoYoverse](https://support.hoyoverse.com/hc/en-us/articles/50913754903577-How-can-I-check-my-Warp-history-and-why-aren-t-my-latest-pulls-showing-up) |
| Petit Planet — culinária | A produtora confirma a atividade. Os detalhes do Memo e da sopa foram conferidos em guias secundários, identificados como tais. A revisão distingue cumprir o Memo, experimentar e cozinhar em lote. [HoYoverse](https://planet.hoyoverse.com/en-us/news/detail/167317) · [GameWith](https://gamewith.ai/petitplanet/en/articles/cooking-guide) · [Gameta](https://gameta.gg/petit-planet/guides/how-to-cook/) |
| Petit Planet — agricultura | A produtora confirma a atividade. O guia de GameWith documenta o tutorial com Yunguo. O exemplo adiciona uma decisão de estoque para pedidos, cozinha e venda, sem assumir preços ou tempos de crescimento. [HoYoverse](https://planet.hoyoverse.com/en-us/news/detail/167317) · [GameWith](https://gamewith.ai/petitplanet/en/articles/farming-guide) |
| Zenless Zone Zero — Alvorada | O ensaio real registrou duas evidências. Os anúncios oficiais confirmam o acesso à audição após o interlúdio do prólogo e o prazo no fuso do servidor. A versão em português adota os nomes oficiais Chama Primordial, Armeiro e Miragem Incendiária. [Aviso da audição](https://zenless.hoyoverse.com/en-us/news/167503) · [Notas em português](https://zenless.hoyoverse.com/pt-pt/news/167559) |

## Capas e páginas vazias

A auditoria mecânica dos 77 originais encontrou 75 arquivos distintos, 72 WebP e três JPEG. Todos os originais têm ALT e nenhum arquivo de caminho distinto tem o mesmo SHA-256. Dois pares compartilham arte genérica: códigos de dezembro e instalação de Petit Planet, e os guias de Alvorada e Robin em Zenless Zone Zero. Esses pares são prioridade para arte editorial própria. O inventário de arquivos não determina a exatidão visual dos personagens nem os direitos sobre cada arte. As capas existentes foram mantidas.

Os 17 endereços que exibem “Em preparação” no HTML exportado continuam excluídos do sitemap e com noindex. O plano de migração preserva as telas de exportação na origem antiga e o Tracker em sua origem independente. Nenhuma revisão do AdSense é solicitada pelo fluxo.

## Rotina editorial

A tarefa Windows mantém o gatilho existente das 9h. Um pacote novo entregue pelo Windows precisa indicar claim, url e finding para pelo menos duas fontes distintas já declaradas no pacote. Esses campos permitem rastrear a conferência, sem transformar a validação estrutural em verificação factual automática. Pacotes históricos continuam compatíveis.

Quando o melhor resultado for revisar um artigo publicado, a rotina guarda a proposta com as evidências em %LOCALAPPDATA%/GachaVerse/Editorial e registra REVISAO_CATALOGO no log. Esse caso pede a revisão do Markdown e das traduções no fluxo editorial normal. A rotina mantém SEM_PAUTAS quando a coleta e a pesquisa complementar não sustentarem publicação nem revisão.

## Ensaio da automação e desempenho

- A coleta manual publicada na execução 48543819153 gerou o artefato público do dia. O script corrigido consumiu o artefato com a sessão Codex do Windows e registrou REVISAO_CATALOGO para o guia de Alvorada com duas evidências. O ensaio usou SemPush. A revisão de Alvorada foi conferida no texto renderizado dos comunicados e integrada no lote seguinte.
- O ensaio de laboratório em Chrome usou viewport de 390 px, CPU 4× mais lenta, 150 ms de latência, download de 1,6 Mbit/s e bloqueio de terceiros. LCP observado em uma execução: home 4,27 s, artigo de pity 2,55 s e Petit Planet Center 2,08 s. CLS observado: 0 nas três rotas. O primeiro Tab focou o atalho de pular para o conteúdo nas três páginas.
- A consulta ao PageSpeed Insights respondeu HTTP 429. INP, dados de campo e verificação com leitor de tela continuam pendentes.