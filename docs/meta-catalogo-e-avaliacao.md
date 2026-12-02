# Catálogo e avaliação de equipes

Os índices em `content/characters/rosters/` guardam identidade, raridade, disponibilidade e os fatos básicos encontrados por jogo. O arquivo `content/characters/catalog.json` continua responsável pelas fichas editoriais. As regras em `src/features/build-lab/evaluation-rules/` têm fontes e justificativas próprias em PT-BR, EN e ES. Os IDs locais dos 14 perfis anteriores foram preservados.

## Cobertura em 2 de dezembro de 2026

| Jogo | Versão conferida | Jogáveis | Anunciados | Disponibilidade por confirmar |
| --- | --- | ---: | ---: | ---: |
| Honkai: Star Rail | 4.7 | 92 | 0 | 2 |
| Genshin Impact | 7.2 | 128 | 0 | 0 |
| Zenless Zone Zero | 3.4 | 64 | 1 | 0 |
| Wuthering Waves | 3.8 | 60 | 1 | 0 |

StarRailRes retornou 99 registros brutos. Cinco pares do Desbravador representam variações de gênero do mesmo kit. Um registro de cada par preserva cada kit. Robin • Summeretto e Aventurine • Waveflair ficaram fora da seleção por falta de confirmação de lançamento.

O índice de Genshin retornou 124 registros. Aether e Lumine foram substituídos por seis variantes elementais do Viajante. Manekin e Manekina pertencem ao Miliastra Wonderland e ficaram fora da composição de combate. Mitya e Valeriy vieram das notas da 7.2. O índice local não foi validado contra uma lista oficial exaustiva das variantes mais recentes.

O índice de ZZZ da Icy Veins lista 65 agentes com Kafka, anunciado para a segunda parte. Cecilia Lorei e Hugie Hermond constam no site oficial e aguardam confirmação de lançamento. O catálogo de Wuthering Waves usa o índice editorial de 58 nomes com as formas Aero, Havoc e Electro de Rover adicionadas ao registro Spectro. Lily fica fora da seleção até a confirmação do começo do canal. Os números descrevem os registros cadastrados. A conferência de todos os kits e variantes continua pendente.

Os 65 agentes de ZZZ e os 61 registros de Wuthering Waves têm atributo, especialidade ou arma e versão inicial cadastrados. A interface mostra iniciais e identifica o retrato indisponível onde não há ilustração com direitos documentados. Mecanismos de combate são registrados por regra com sua própria fonte.

## Como a nota funciona

O avaliador rejeita IDs de outros jogos, duplicatas, personagens indisponíveis e versões mutuamente exclusivas do mesmo personagem nos casos cadastrados. Equipes incompletas e equipes sem cobertura suficiente exibem as evidências encontradas. A primeira formação com cobertura nas seis dimensões é Acheron, Pela, Jiaoqiu e Aventurine.

A nota indica o percentual de critérios verificáveis atendidos. A interface mostra o numerador e o denominador. Condições que dependem da execução e critérios ausentes ficam fora do cálculo. Uma formação com cobertura parcial recebe classificação preliminar. A formação com evidências em todas as seis dimensões recebe confiança moderada. A nota expressa compatibilidade documentada e varia com o conjunto de critérios aplicáveis.

As sugestões tentam trocas unitárias dentro de um conjunto pequeno de personagens com evidências. Uma troca precisa acrescentar evidência positiva ou condicional sem perder as anteriores. O gerador considera até 20 candidatos, 450 nós e cinco resultados. A ordem prioriza a cobertura de critérios e desempata pela nota. A sugestão pode ser preliminar. Busca por objetivo e priorização F2P continuam pendentes.

A coleção versionada e as equipes usam armazenamento local por jogo. O arquivo de coleção contém IDs públicos, nível e investimento. A importação valida a versão, o jogo, os valores e a disponibilidade. As alterações permanecem no navegador e o recurso não envia eventos de Analytics.

## Conferência periódica

Rode `pnpm exec tsx scripts/check-meta-catalog.ts` para validar referências, disponibilidade e cobertura. Rode `node scripts/refresh-meta-catalog.mjs` para comparar os índices públicos dos quatro jogos. Em caso de divergência, o workflow semanal imprime IDs para revisão. A rotina só grava arquivos temporários. Alterações de disponibilidade precisam de conferência editorial.

## Fontes

- Honkai 4.7 e identidade dos personagens. [StarRailRes](https://github.com/Mar-7th/StarRailRes/tree/master/index_new), [Salto da 4.7](https://www.hoyolab.com/article/47618004).
- Genshin 7.2. [genshin-db](https://github.com/theBowja/genshin-db), [Notas da atualização](https://genshin.hoyoverse.com/en/news/detail/167187).
- Zenless 3.4. [Índice editorial de agentes](https://www.icy-veins.com/zenless-zone-zero/agents), [Índice Enka](https://github.com/EnkaNetwork/API-docs/tree/master/store/zzz), [Notas oficiais](https://zenless.hoyoverse.com/en-us/news/167559).
- Wuthering Waves 3.8. [Índice editorial de Ressonadores](https://senseos.gg/wiki/wuthering-waves/resonators/), [Índice WuwaMetric](https://github.com/WuwaMetric/WuwaMetric-Data), [Notas oficiais](https://wutheringwaves.kurogames.com/en/main/news/detail/5783), [Rover Electro](https://wutheringwaves.kurogames.com/en/main/news/detail/5091) e [Rover Aero](https://wutheringwaves.kurogames.com/en/main/news/detail/2381).
