# Fase 4 — revisão editorial e publicação de atualizações

## Catálogo

O inventário persistente parte dos 77 temas do commit 313fd2c. Doze estão revisados nos lotes das fases 2 a 4, dois aguardam evidência primária específica e 63 permanecem pendentes antes da validação agendada. A publicação posterior sobre Tennobaum está fora dos 77 temas de referência. Consulte o [inventário](editorial-engine/inventario-revisao.json) e execute **pnpm exec tsx scripts/editorial-engine/revise-existing.ts --progress** para incorporar os recibos de revisões automáticas.

| Revisão factual | Evidência e contribuição |
| --- | --- |
| Relíquias de Honkai: Star Rail | O anúncio confirma que a Fenda Planar terminou em 7 de dezembro às 03h59, no relógio do servidor, e que o contador da edição não reiniciava. As três versões tratam o evento como referência histórica e orientam conferir as regras do próximo antes de gastar recursos. [HoYoLAB](https://www.hoyolab.com/article/47526861?reply=1) · [Custos de síntese](https://support.hoyoverse.com/hc/en-us/articles/50913753850905-How-many-Self-Modeling-Resin-are-required-for-Customized-Synthesis) |
| Hollow Zero | O suporte esclarece que recompensas semanais expiradas não podem ser reemitidas. O novo exemplo separa recuperar resgates já disponíveis de procurar oportunidades de Policromos. [Suporte HoYoverse](https://support.hoyoverse.com/hc/en-us/articles/51005648197017-How-can-I-claim-the-weekly-rewards-from-Hollow-Zero-that-I-forgot-to-claim) |
| Ecos de Wuthering Waves | As notas da Kuro registram que mudar filtros limpa a seleção em lote e que a ordenação padrão passou a ser por raridade. O guia orienta selecionar novamente e conferir custo e atributo antes de descartar. [Kuro Games](https://wutheringwaves.kurogames.com/en/main/news/detail/5783) |

## Capas

O [inventário documental](auditoria-documental-capas.md) registra a evidência disponível para cada artigo publicado. Os três JPEGs têm briefings e crédito no [Editorial Engine](editorial-engine/README.md), com ilustrações conceituais próprias. Foram convertidos para WebP e seus arquivos históricos foram preservados. Nove capas antigas de Honkai: Star Rail com texto em português foram substituídas por ilustrações geométricas próprias, sem texto ou personagens. As três versões de cada artigo usam ALT no respectivo idioma. A declaração de autoria de uma capa anterior não substitui documentação de licença para arte externa.

## Revisão agendada

A tarefa existente continua às 9h. Ela calcula SHA-256 de todos os documentos das três versões, com normalização de fim de linha. O Codex propõe uma substituição de parágrafo exato ou acréscimo curto, com justificativa e pelo menos duas fontes oficiais distintas. Uma segunda execução independente confronta as três versões com o texto das fontes e emite parecer vinculado ao hash do pacote. Conflitos, fontes inacessíveis e dúvidas de direitos vão para a fila local de avaliação humana.

O aplicador valida o hash-base, números, duplicidade, traduções publicadas, links e metadados preservados. O escopo automático abrange um parágrafo por idioma. Edições coordenadas em mais seções, troca de imagem e traduções já desatualizadas exigem revisão editorial mais ampla. A tarefa verifica a main antes e depois dos testes, salva o recibo com justificativa e faz push sem força. O deploy oficial só recebe commits novos. A sintaxe, a evidência declarada e o segundo parecer são controles distintos; nenhum deles prova, isoladamente, que uma afirmação é verdadeira.

## Acessibilidade e limites da verificação

Em Chrome mobile, os dois temas restauraram o foco ao botão que abre as preferências após salvar. Os filtros da central de códigos funcionaram por teclado, tinham rótulos associados e expuseram o contador como status na árvore de acessibilidade. Artigo, Meta Center e Petit Planet Center passaram pelo atalho para o conteúdo sem overflow horizontal. O ensaio usou a árvore semântica do navegador. O comportamento por meio de leitor de tela e a cobertura dos estados de erro em todos os módulos continuam pendentes.
