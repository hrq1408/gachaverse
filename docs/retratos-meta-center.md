# Retratos do Meta Center

Auditoria de 2 de dezembro de 2026. O [TSV por personagem](relatorio-retratos.tsv) registra os 348 IDs do catálogo, os IDs externos encontrados, os endereços de imagens declarados pelos índices, os arquivos publicados e a origem e condições das artes revisadas. Os endereços das bases são referências de auditoria. O navegador usa somente os WebPs exportados com o portal.

## Fontes e condições

| Fonte | Uso na auditoria | Condições para imagens |
| --- | --- | --- |
| [StarRailRes](https://github.com/Mar-7th/StarRailRes) e [StarRailStaticAPI](https://vizualabstract.github.io/StarRailStaticAPI/) | IDs numéricos e endereços de retrato, prévia e ícone de Honkai: Star Rail. A API estática republica a mesma base. | O índice e a hospedagem pública não concedem direitos sobre as artes da HoYoverse. |
| [EnkaNetwork API-docs](https://github.com/EnkaNetwork/API-docs) | IDs de agentes de Zenless Zone Zero, chaves de localização, ícones e aliases explícitos. | Os arquivos do jogo continuam sujeitos aos direitos do titular. |
| [genshin-db](https://github.com/theBowja/genshin-db) | IDs de personagens e referências a retratos, capas e ícones de Genshin Impact. | A base inclui referências a diferentes CDNs e wikis. A licença do pacote não autoriza copiar essas imagens. |
| [WuwaMetric-Data](https://github.com/WuwaMetric/WuwaMetric-Data) | IDs de Ressonadores e referências aos ícones. O Rover tem dois IDs de avatar por elemento. | O README atribui explicitamente as artes à Kuro Games. Os ícones permanecem fora da importação. |
| [Honkai: Star Rail](https://hsr.hoyoverse.com/en-us/news/111203?type=news), [Genshin Impact](https://genshin.hoyoverse.com/en-us/company/terms) e [Zenless Zone Zero](https://www.hoyolab.com/article/30075725?lang=en-us) | Guias oficiais, termos e material de imprensa para distinguir integridade dos personagens e condições de uso. | Guias de criação de fãs, [regras de concursos de criadores](https://act.hoyoverse.com/puzzle/hkrpg/pz_RzeiPHfklO/index.html) e galerias públicas não estabelecem autorização coletiva para este catálogo monetizado. Os kits de Honkai examinados, como [2.2](https://hoyoverse.box.com/s/mcfhra7sm3tpp5fnnn07l6fulgk6ocjv) e [2.3](https://hoyoverse.box.com/s/yvayhupxc61gugn2lw28j6y1hm24vh1q), tinham imagens de campanha e capturas sem um conjunto inequívoco de retratos individuais. |
| [Wuthering Waves](https://wutheringwaves.kurogames.com/p/en/produce.html) e [kit de imprensa Kuro Games / UberStrategist](https://uberstrategist.link/Wuthering-Waves-PressKit) | As pastas do kit identificam artes distribuídas para cobertura editorial. Foram verificadas as artes de Galbrena e Qiuyuan (2.7), Lynae e Mornye (3.0) e Sigrika (3.2). | As regras gerais de obras derivadas excluem usos comerciais. A seleção usa materiais distribuídos especificamente para imprensa, com composição, marcas e crédito preservados. A [política de ativos](https://www.gamespress.com/en-US/FAQ---Use-of-Assets) e os [termos do distribuidor](https://www.gamespress.com/en-US/Site/TermsAndConditions) explicam o escopo editorial e as restrições quanto a derivados. |

A seleção de imprensa ilustra os personagens no conteúdo editorial do Meta Center. O registro não concede direito para usar as artes em anúncios, mercadorias ou peças promocionais do GachaVerse. Capas com vários personagens não são extraídas para criar retratos. O pipeline não consulta automaticamente o Games Press, que restringe acesso automatizado. Os originais revisados vêm das pastas públicas do press kit distribuído pela agência.

As três artes de imprensa anteriores são de Aemeath ([comunicado e kit 3.1](https://www.gamespress.com/en-US/Wuthering-Waves-Version-31-Launches-With-Major-Quality-of-Li-Kuro-Game)), Jingran e Qingxiao ([kit 3.6](https://drive.google.com/drive/folders/1EFHUM3yYHvlLB3whOEb6IvcnImfi2avq)).

## Operação

Atualize os índices públicos e gere um relatório sem alterar as imagens:

```powershell
pnpm exec tsx scripts/import-meta-portraits.ts --indexes out/portrait-indexes --refresh --report out/relatorio-retratos.tsv
```

Use os mesmos índices sem `--refresh` para reproduzir uma auditoria. Uma referência no TSV significa que o índice declara um endereço para a imagem. Isso não confirma que o endereço ainda responde ou que o arquivo pode ser redistribuído.

1. Confirme a identidade e a variante, a disponibilidade oficial e o escopo de uso editorial. Opte por um retrato individual ou um ícone correspondente ao mesmo ID.
2. Registre base de uso, crédito, data, origem e SHA-256 em `content/characters/portrait-permissions.json`. Guarde a autorização particular fora do Git público quando necessário. Use apenas referências públicas no arquivo versionado. Um recorte explícito só deve ser registrado quando as condições permitirem.
3. Coloque cada arquivo original revisado numa pasta local, usando o SHA-256 como nome, sem extensão. O importador rejeita arquivos cujo conteúdo difere do original revisado.
4. Rode o comando de importação. Ele valida o lote, padroniza os arquivos em WebP de 320 × 320, preserva a proporção e grava o manifesto existente. A meta é um arquivo inferior a 40 KB. Para os kits utilizados aqui, mantém a composição inteira com margens. As imagens ficam locais e preservam o carregamento preguiçoso existente.

```powershell
pnpm exec tsx scripts/import-meta-portraits.ts --indexes out/portrait-indexes --originals out/portrait-originals --apply --report docs/relatorio-retratos.tsv
```

## Caminho para ampliar a cobertura

- **HoYoverse.** As permissões públicas têm escopos específicos. O guia de Honkai: Star Rail trata de conteúdo de fãs, merchandising e conteúdo audiovisual e exige autorização escrita para separar ativos para exploração comercial. Os guias de Genshin e Zenless tratam de contextos como criação de fãs e programas específicos. As regras públicas do [Genshin Impact Creator Program](https://fastcdn.hoyoverse.com/static-resource-v2/2024/08/15/5bc08b4577912081db74e40bc11406e1_736610763212276534.pdf#page=1) e do concurso [Multiverse Vistas](https://act.hoyoverse.com/puzzle/hkrpg/pz_RzeiPHfklO/index.html) tratam das respectivas participações. Nenhuma dessas fontes estende a permissão a uma biblioteca de ícones de um site editorial com publicidade. [Portal de suporte da HoYoverse](https://support.hoyoverse.com/hc/en-us/articles/51005649400729-What-are-the-guidelines-for-creating-and-selling-fan-made-content) · [Guia oficial de Honkai: Star Rail](https://hsr.hoyoverse.com/en-us/news/111203?type=news)
- **Kuro Games.** O Project W.A.V.E. descreve criação e postagem nas plataformas indicadas pelo programa. A política geral de obras derivadas exclui software e obras comerciais da definição coberta. A distribuição de determinadas artes à imprensa dá suporte ao uso editorial dessas peças; o escopo de um banco de ícones do jogo continua sujeito à autorização do titular. [Project W.A.V.E.](https://wutheringwaves.kurogames.com/p/creators-recruiting/en.html) · [Diretrizes de obras derivadas](https://wutheringwaves.kurogames.com/p/en/produce.html)

Os kits históricos ajudam a completar personagens pontuais. Para cobrir o catálogo em escala, a solicitação prioriza um índice oficial de ícones por ID e variante e uma licença coletiva para hospedagem e otimização. Convém pedir que a resposta informe o alcance para lançamentos futuros e imagens renderizadas pelo visitante na exportação de equipes.

O [kit oficial de Genshin 5.0](https://hoyoverse.box.com/s/12v6x8axpv6djzwnn982ur4vfa2t6nsj) abriu com pastas de artes de campanha, logotipos, capturas e vídeos. O índice principal não oferece um banco de ícones individuais. Os links antigos de [Genshin 2.0](https://mihoyo.box.com/s/y1b6eoo6wzy31mtt7jd3a34acjrfqjyu) e [2.1](https://mihoyo.box.com/s/k7e2fpbf75mc0qynco2kvp3yge9lsitp) retornaram HTTP 400 nesta verificação. O [press kit de Zenless no IGDB](https://www.igdb.com/games/zenless-zone-zero/presskit) é uma seleção de mídia. A página orienta consultar a desenvolvedora sobre pedidos específicos e não apresenta licença abrangente para ícones.

### Portais especializados

| Portal | Evidência pública e implicação |
| --- | --- |
| Prydwen | Exibe artes em guias de personagens. Declara uso sob *fair use* para comentário e educação, reconhece os titulares e proíbe redistribuição comercial do conteúdo do site e extração em lote. Essa declaração é a posição do próprio portal. [Guia da Robin](https://www.prydwen.gg/star-rail/characters/robin) · [Termos](https://www.prydwen.gg/terms) |
| Game8 | O guia de Ayaka respondeu HTTP 200. Seu HTML aponta imagens de habilidades para `img.game8.co` e credita HoYoverse / COGNOSPHERE no rodapé. O crédito não documenta uma sublicença pública. [Guia de Ayaka](https://game8.co/games/Genshin-Impact/archives/315215) |
| Honey Hunter | O catálogo público agrupa personagens com variantes e registros de teste e exibe um aviso de encerramento. Nenhuma autorização de redistribuição foi confirmada. [Honey Impact](https://gensh.honeyhunterworld.com/?lang=EN) |
| Hakush.in | O site original não ficou acessível nesta verificação. O subdomínio ZZZ consultado não resolveu no DNS do ambiente. Projetos clientes documentam endpoints próprios para IDs e imagens, sem estabelecer uma licença do titular. [Site original](https://hakush.in/) · [Cliente comunitário](https://github.com/kravetsone/enkaNetwork/blob/main/README.md) |
| KQM e GameWith | Exibem imagens para identificação em guias editoriais. As páginas revisadas não concedem autorização de redistribuição para terceiros. [Guia KQM](https://keqingmains.com/q/ayaka-quickguide/) · [Guia GameWith](https://gamewith.net/genshin-impact/article/show/22837) |

## Minutas de autorização coletiva

As duas minutas abaixo estão prontas para encaminhamento. Para a HoYoverse, os [contatos oficiais dos jogos](https://support.hoyoverse.com/hc/en-us/articles/49686220541721-How-to-contact-support-for-in-game-problems) podem encaminhar o pedido à equipe de imprensa ou licenciamento. Para a Kuro Games, o [comunicado oficial de Wuthering Waves 2.7](https://www.uberstrategist.com/press-releases/wuthering-waves-dawn-breaks-on-dark-tides-version-2-7-phase-ii-now-live) informa o contato da agência de imprensa em inglês. As minutas não foram enviadas.

### HoYoverse / COGNOSPHERE

**Subject — Permission to use official character icons for three HoYoverse games on GachaVerse**

Hello HoYoverse / COGNOSPHERE Licensing and Media Relations,

GachaVerse is an independent editorial website offering free guides and community tools in Brazilian Portuguese, English, and Spanish. We plan to support the site through third-party display advertising. May we obtain one written permission covering released characters from Honkai: Star Rail, Genshin Impact, and Zenless Zone Zero, so we can show official character icons in our [character catalog and team-building tools](https://gachaverse.pages.dev/ferramentas/build-lab/)?

Official head icons are our first choice, with individual portraits as a fallback. If available, please point us to an approved bundle or endpoint with stable character and variant IDs. May we self-host the files, convert them to WebP, and resize or pad them to a 320 × 320 square? Please specify whether cropping or including the icons in optional, locally generated team images is allowed.

Could the permission cover the entire released roster and future characters after public release? Please let us know the required attribution, geographic or language limits, duration, collaboration exclusions, and any repository or hosting restrictions. The icons would identify characters in editorial content, with attribution to the respective rights holders. They would never appear inside advertising creatives or be sold separately. We can provide our inventory and update or remove assets on request.

Thank you,
The GachaVerse editorial team

### Kuro Games

**Subject — Permission to use official Wuthering Waves Resonator icons on GachaVerse**

Hello Kuro Games Licensing and Media Relations,

GachaVerse is an independent editorial website providing free Wuthering Waves guides and community tools in Brazilian Portuguese, English, and Spanish. We plan to support the site through third-party display advertising. May we obtain one written permission to show official head icons of released Resonators in our [catalog and team-building tools](https://gachaverse.pages.dev/ferramentas/build-lab/#characters/wuthering-waves)?

If possible, please share an approved archive or endpoint with Resonator and Rover variant IDs. May we self-host, convert to WebP, and resize or pad the icons to 320 × 320, preserving the original artwork and required marks? Please let us know whether cropping or inclusion in optional, locally generated team images is allowed. Individual press portraits would be welcome for any entries with no approved icon.

Could the permission cover future Resonators once publicly released? Please specify attribution, geographic or language limits, duration, repository and hosting conditions, and any collaboration exclusions. Icons would be used to identify Resonators in editorial content. They would never appear inside advertising creatives or be sold separately. We can provide our inventory and update or remove assets on request.

Thank you,
The GachaVerse editorial team
