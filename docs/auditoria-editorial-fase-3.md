# Auditoria editorial e desempenho — fase 3

Lote de 10 de dezembro de 2026. A [triagem individual](auditoria-editorial-catalogo.md) mantém 77 temas e 231 versões. Foram revisados cinco temas em português, inglês e espanhol. O guia de códigos de Petit Planet recebeu uma capa distinta e conserva a classificação de evidências da revisão anterior. Restam 68 temas da fila inicial desta fase para revisão factual.

| Tema | Afirmações conferidas | Mudança |
| --- | --- | --- |
| Genshin Impact — iniciantes | O suporte oficial exige Rank 5 e a missão do Arconte indicada para Loja e Orações. A EXP de Aventura acumulada durante um limite é aplicada após a ascensão. [Loja e Orações](https://support.hoyoverse.com/hc/en-us/articles/50333828133273-Unlocking-Shop-and-Wishing-Features) · [Rank de Aventura](https://support.hoyoverse.com/hc/en-us/articles/50333963592729-Why-is-my-Adventure-Rank-not-increasing) | Diagnóstico para Rank 5, limites posteriores e preparação antes de elevar o Nível do Mundo. |
| Honkai: Star Rail — equipes | A referência comunitária documenta pontos de perícia compartilhados, Ataques Básicos e ordem de ações. [KQM](https://hsr.keqingmains.com/misc/beginner-guide/) | Comparação hipotética de duas rotações com saldo explícito e ressalva para exceções de habilidade. |
| Honkai: Star Rail — planejamento F2P | A central de ajuda documenta os tetos de cinco estrelas e a independência entre as famílias, incluindo as da colaboração. [Pity por família](https://support.hoyoverse.com/hc/en-us/articles/50913710696217-How-does-the-pity-system-work-for-different-banners-and-reruns) · [Contadores e cones](https://support.hoyoverse.com/hc/en-us/articles/50913708153625-How-does-the-guarantee-system-work-for-the-Light-Cone-Event-Warp-and-does-my-pity-carry-over) | Orçamento hipotético compara reservar 60 passes e gastar 20 em outra família. |
| Wuthering Waves — iniciantes | As notas oficiais mostram um efeito de conjunto destinado ao próximo Resonador com Habilidade Intro, com duração limitada e término ao sair do campo. [Kuro Games](https://wutheringwaves.kurogames.com/en/main/news/detail/3920) | Duas sequências de troca para diagnosticar a transferência incorreta de um bônus. O exemplo evita generalizar o efeito do conjunto. |
| Zenless Zone Zero — Robin | O aviso de colaboração confirma a cópia pelo login nas versões 3.4 e 3.5, os materiais até o nível 40 e os Discos. O aviso da 3.4 indica requisitos da audição e a janela específica dos canais. [Colaboração](https://zenless.hoyoverse.com/en-us/news/167509) · [Canais e audição](https://zenless.hoyoverse.com/en-us/news/167503) | Separação entre primeira cópia por login e janela dos canais e da audição. Capa geométrica original, sem retrato ou elementos de gameplay. |
| Petit Planet — códigos | A página oficial de resgate está disponível após autenticação. Isso não comprova a atividade de cada código. [Portal oficial](https://planet.hoyoverse.com/en-us/redeem) | Bilhete geométrico original com ALT nos três idiomas. As recompensas, os estados e as datas do conteúdo anterior permanecem. |

## Capas

A revisão visual percorreu uma folha de contato com 75 capas distintas. Dois pares compartilhavam o mesmo arquivo. Códigos de Petit Planet e Robin agora têm WebP próprios de 1.200 × 675 e texto alternativo localizado. Instalação de Petit Planet e Alvorada conservaram suas artes. As novas capas são ilustrações abstratas próprias, sem imagens de jogos ou marcas copiadas. As capas anteriores continuam sujeitas à conferência individual de proveniência, com prioridade para os três JPEGs e as ilustrações com figuras semelhantes a personagens. Algumas capas antigas de Honkai: Star Rail incluem texto em português nas três línguas.

## Desempenho de laboratório

Três carregamentos frios por versão. Chrome, 390 × 844, DPR 2, CPU 4×, latência 150 ms, 1,6 Mbit/s de download, terceiros bloqueados e exportação servida localmente sem compressão HTTP. LCP do mesmo card de Marathon em ambas as versões.

| Medida | Antes | Depois |
| --- | --- | --- |
| LCP em milissegundos | 2.748, 2.884, 2.888 | 2.112, 2.132, 2.204 |
| Mediana | 2.884 | 2.132 |
| Capa principal transferida | 90.152 bytes | 29.480 bytes |
| CLS nas três rodadas | 0 | 0 |

As variantes WebP são geradas no build e descobertas no HTML com dimensões reservadas e prioridade na manchete. A medição local ficou abaixo de 2,5 s nas três rodadas. O resultado não representa percentis de campo. CSS e volume inicial de JavaScript permaneceram próximos do baseline. As fontes são do sistema. Não houve alteração das regras de cache.

## Acessibilidade e automação

O teste de teclado percorreu o atalho para o conteúdo em home, artigo, Meta Center, Petit Planet Center e Central de Códigos, em tema claro e escuro. Nessas telas iniciais, a árvore de acessibilidade do Chrome não apresentou controles sem nome nos papéis amostrados. O contraste do texto-base medido foi 16,11:1 no claro e 17,26:1 no escuro. A verificação com leitor de tela e a medição de contrastes específicos em todos os estados continuam pendentes.

A revisão agendada já produz uma proposta local com afirmação, link e achado. Para editar de forma autônoma um artigo existente, o próximo passo é amarrar cada proposta ao hash-base do original, preservar os três slugs e conferir revisão factual e técnica antes de versionar. O caminho de criação continua exigindo fontes verificáveis e utilidade própria. Uma execução sem pauta suficiente deve encerrar sem publicação.
