# Revisão editorial — fase 2

Lote de 10 de dezembro de 2026. Foram revisados três temas e suas nove versões indexáveis. A [triagem do catálogo](auditoria-editorial-catalogo.md) cobre os 77 temas e 231 versões como inventário. A revisão de afirmações dos 74 temas restantes continua pendente.

| Tema | Conferência e mudança |
| --- | --- |
| Honkai: Star Rail — pity | A central de ajuda documenta sincronização de até uma hora, janela de seis meses no histórico comum e 24 meses nos Saltos de colaboração. As contagens antigas continuam no pity. Incluído um exemplo de histórico incompleto que não presume garantia. [HoYoverse](https://support.hoyoverse.com/hc/en-us/articles/50913754903577-How-can-I-check-my-Warp-history-and-why-aren-t-my-latest-pulls-showing-up) |
| Petit Planet — culinária | A produtora confirma a atividade. Os detalhes do Memo e da sopa foram conferidos em guias secundários, identificados como tais. A revisão distingue cumprir o Memo, experimentar e cozinhar em lote. [HoYoverse](https://planet.hoyoverse.com/en-us/news/detail/167317) · [GameWith](https://gamewith.ai/petitplanet/en/articles/cooking-guide) · [Gameta](https://gameta.gg/petit-planet/guides/how-to-cook/) |
| Petit Planet — agricultura | A produtora confirma a atividade. O guia de GameWith documenta o tutorial com Yunguo. O exemplo adiciona uma decisão de estoque para pedidos, cozinha e venda, sem assumir preços ou tempos de crescimento. [HoYoverse](https://planet.hoyoverse.com/en-us/news/detail/167317) · [GameWith](https://gamewith.ai/petitplanet/en/articles/farming-guide) |

## Capas e páginas vazias

A auditoria mecânica dos 77 originais encontrou 75 arquivos distintos, 72 WebP e três JPEG. Todos os originais têm ALT e nenhum arquivo de caminho distinto tem o mesmo SHA-256. Dois pares compartilham arte genérica: códigos de dezembro e instalação de Petit Planet, e os guias de Alvorada e Robin em Zenless Zone Zero. Esses pares são prioridade para arte editorial própria. O inventário de arquivos não determina a exatidão visual dos personagens nem os direitos sobre cada arte. As capas existentes foram mantidas.

Os 17 endereços que exibem “Em preparação” no HTML exportado continuam excluídos do sitemap e com noindex. O plano de migração preserva as telas de exportação na origem antiga e o Tracker em sua origem independente. Nenhuma revisão do AdSense é solicitada pelo fluxo.

## Rotina editorial

A tarefa Windows mantém o gatilho existente das 9h. Um pacote novo entregue pelo Windows precisa indicar claim, url e finding para pelo menos duas fontes distintas já declaradas no pacote. Esses campos permitem rastrear a conferência, sem transformar a validação estrutural em verificação factual automática. Pacotes históricos continuam compatíveis.

Quando o melhor resultado for revisar um artigo publicado, a rotina guarda a proposta com as evidências em %LOCALAPPDATA%/GachaVerse/Editorial e registra REVISAO_CATALOGO no log. Esse caso pede a revisão do Markdown e das traduções no fluxo editorial normal. A rotina mantém SEM_PAUTAS quando a coleta e a pesquisa complementar não sustentarem publicação nem revisão.
