# Recuperação editorial para o AdSense

O responsável informou a recusa de gachaversehub.com em 18/12/2026 por conteúdo de baixo valor. O aviso não fornece uma lista pública das URLs avaliadas. O inventário abaixo deve orientar decisões editoriais por página.

## Decisões por URL neste lote

| Rotas | Decisão | Evidência |
|---|---|---|
| /sobre/, /en/about/, /es/sobre/ | Melhorar | O texto explicava autoria e correções, mas omitia a participação de IA na produção e não ligava diretamente à política comercial. O lote corrige essas duas lacunas. |

A [triagem do catálogo](auditoria-editorial-catalogo.md) e o [registro das capas](auditoria-documental-capas.md) ajudam a escolher o próximo lote. Nenhuma URL deve mudar de indexação com base apenas nesses sinais.

## Comparação editorial

- [Prydwen](https://www.prydwen.gg/star-rail/guides/) organiza composição, investimento e progressão em guias específicos. No Meta Center, o próximo lote deve relacionar cada recomendação às condições em que a sinergia funciona.
- [GameWith](https://gamewith.jp/genshin/) mantém atalhos para eventos, personagens, materiais e simuladores na mesma central. No GachaVerse, vale conectar o banner às instruções úteis e ao cálculo de garantia da categoria correta.
- [HoYoLAB](https://www.hoyolab.com/article/1680746) oferece calculadoras de progressão e ferramentas ligadas ao jogo. O diferencial do GachaVerse pode ser explicar, com exemplos reproduzíveis, como interpretar os resultados das ferramentas próprias e quais dados ficam no dispositivo.
- [Game8](https://game8.co/games/Genshin-Impact) ficou indisponível no ambiente de pesquisa. A comparação direta permanece pendente.

## Proposta para aprovação da redação

Antes de enfileirar, registrar a decisão concreta que o leitor conseguirá tomar, a contribuição que não está pronta no comunicado original, a fonte de cada afirmação relevante e a conferência factual de cada idioma. Quando houver matéria com a mesma intenção, justificar se o melhor resultado é atualizar ou consolidar. Marcar avisos de fontes conflitantes, ofertas expiradas e direitos de imagem incertos para revisão humana. Preservar os horários das 9h e 10h e permitir que a rodada termine sem publicar.

## Acompanhamento da avaliação manual

Henrique solicitou nova avaliação em 18/12/2026. O status informado pelo responsável era Preparando. A revisão editorial prossegue durante a avaliação.

| Páginas | Evidência já disponível | O que falta |
| --- | --- | --- |
| /sobre/, /en/about/, /es/sobre/ | Divulgação de IA e política de afiliados verificadas no deploy 50379647328 | Conferir páginas de contato e privacidade separadamente |
| Convite de vizinhos e erros de iniciantes de Petit Planet, três idiomas | Revisões factuais, capas com origem editorial declarada, HTTP 200 e canonical verificados no deploy 50386736633 | A declaração de origem não comprova direitos de terceiros |
| Calculadoras PT-BR, EN e ES | Separação das reservas de Honkai e Genshin e teste de persistência no navegador; deploy 50390036593 | Conferência dos demais banners e das regras que ainda não têm fonte suficiente |

## Checklist de qualidade durante a avaliação

- [ ] Inventariar URLs públicas indexáveis e noindex, incluindo as alcançadas apenas por links internos.
- [ ] Registrar por URL a decisão de manter, melhorar, avaliar consolidação ou excluir do índice, com evidência e revisão individual.
- [x] Cruzar as prioridades iniciais com Search Console e GA4 autorizado, mantendo dados privados fora do repositório público.
- [ ] Conferir fontes, direitos de cada imagem, validade de recompensas, traduções e contribuição editorial própria.
- [ ] Exercitar as ferramentas com exemplos reproduzíveis e verificar quais dados, regras e versões sustentam cada resultado.
- [ ] Validar contato, correções, autoria, privacidade, afiliados e divulgação de IA nos três idiomas.
- [ ] Testar navegação por teclado, dispositivos móveis e links entre artigos, centrais e ferramentas.
- [ ] Confirmar no CI e em produção o conteúdo servido, caminhos públicos e ausência de regressões no consentimento.
- [ ] Revisar as pendências e decidir separadamente quando solicitar nova avaliação.

Fontes: [AdSense](https://support.google.com/adsense/answer/81904), [conteúdo útil](https://developers.google.com/search/docs/fundamentals/creating-helpful-content), [políticas de spam](https://developers.google.com/search/docs/essentials/spam-policies) e [IA generativa](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content).

## Delta do catálogo vigente

Triagem dos 96 originais e 192 traduções publicadas. Ao remover marcação e normalizar espaços, nenhum corpo inteiro se repetiu no mesmo idioma. Os 96 originais têm 96 capas com hashes de arquivo distintos e legenda de crédito. Nenhuma tradução estava marcada como desatualizada pelo hash editorial. Esses controles detectam cópia literal, arquivos idênticos e divergência do original. A revisão semântica entre pautas semelhantes, a naturalidade das traduções e a comprovação de licença continuam como verificações individuais.

O [guia de criações de fãs de Petit Planet](https://planet.hoyoverse.com/en-us/news/168315) estabelece condições para obras derivadas do jogo. O crédito editorial dos guias de convite e de erros de iniciantes identifica sua origem declarada. O guia de fãs e a legenda não servem como autorização geral para republicar artes oficiais.

## Segunda recusa — 27/12/2026

- [x] Reexecutar a triagem automatizada dos 294 documentos editoriais. A triagem orienta a leitura individual e não equivale a revisão factual.
- [x] Aplicar o piso editorial existente e exigir evidências também no fluxo agendado. Pacotes com seções reiteradas literalmente ficam retidos, com o idioma registrado no relatório.
- [ ] Revisar cada versão publicada, confirmar direitos de ativos de terceiros e registrar decisões por URL.
- [ ] Cruzar a data da segunda recusa com dados consolidados das propriedades autorizadas.
- [ ] Validar novamente as jornadas de ferramentas, navegação e acessibilidade antes de considerar uma nova avaliação.

Referência: [preparação do site segundo o AdSense](https://support.google.com/adsense/answer/7299563).
