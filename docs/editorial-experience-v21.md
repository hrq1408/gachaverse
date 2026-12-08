# Experiência editorial 2.1

## Vitrine e feed

A vitrine atribui peso a importância editorial e recência. Cada dia reduz a relevância, notícias importantes ganham peso e a fila prioriza publicações dos últimos 14 dias quando há opções suficientes. A redação pode definir editorial.featuredUntil com uma data ISO. A prioridade manual expira no fim desse dia em Brasília. A vitrine prefere jogos e assuntos diferentes, inclusive com editorial.subject para notícias sem jogo cadastrado. O feed permanece ordenado pela publicação e exclui as manchetes já mostradas.

O quadro Em Alta mostra a curadoria da editoria Tendências. A seleção não usa números de buscas, cliques ou audiência.

## Capas

O inventário do 2.0 encontrou 19 notícias, com 13 ilustrações geométricas reutilizando motivos e seis capas compartilhadas dos jogos. A documentação anterior identificou o [kit de Marathon Symbiosis](https://press.bungie.com/Marathon-Symbiosis-press-kit). A [política de conteúdo de Warframe](https://www.warframe.com/en/contentpolicy) diferencia monetização passiva e uso de logotipos. A opção do 2.1 foi usar ilustrações conceituais originais sem imagens, personagens ou marcas oficiais. A política de cada produtora continua necessária para futuras importações de materiais oficiais.

A arte do 2.1 é creditada como ilustração conceitual original gerada por IA para o GachaVerse. O catálogo mantém caminhos antigos de arquivos disponíveis e aponta os artigos para os WebP novos. As traduções registram textos alternativos no idioma da página e a revisão da origem inclui a nova capa.

## Automação e métricas

O pacote da fila aceita subject e importance. A pauta de evento recebe importância notable por padrão. O destaque com prazo fica reservado ao front matter revisado. Para uma capa dedicada, coverArt pode referenciar um WebP local de 1200 × 675 px com até 150 KB e crédito. A opção licensed exige uma URL de termos de fonte permitida. Esse campo registra a comprovação editorial, sem substituir a revisão das condições aplicáveis à imagem. O fallback geométrico existente cobre pacotes que ainda não têm arte dedicada.

Os eventos editorial_headline_click e editorial_card_click usam slug público, variante e idioma. São disparados pelo listener existente somente com consentimento ativo. O teste scripts/check-editorial-analytics.mjs usa um build com ID sintético e bloqueia todas as requisições de terceiros.

## Capturas

O comparativo usa a mesma matriz do 2.0. Rode scripts/check-editorial-redesign.mjs com EDITORIAL_SCREENSHOTS. Para a imagem anterior, use EDITORIAL_EXPORT_DIR com o build 2.0 e passe --baseline.

## Inventário das artes

O briefing comum para a geração integrada pediu capa editorial original 16:9, com composição central legível em miniaturas, sem texto, logotipos, interfaces oficiais ou reprodução de personagens. O quadro registra a direção visual de cada arquivo em public/images/artigos, com sufixo -editorial.webp.

| Pauta | Direção visual |
| --- | --- |
| marathon-symbiosis-acesso-aberto | Posto industrial isolado numa planície alaranjada, com sinais de luz verde-azulada. |
| warframe-prime-time-505-xenoflora | Planta alienígena luminosa sob uma cúpula com ondas de transmissão. |
| warframe-tau-atualizacao | Nave e ruínas sob duas luas, cercadas por um mapa estelar luminoso. |
| xbox-game-pass-dezembro-2026 | Controle verde em forma de presente num cenário de inverno. |
| genshin-impact-7-3-banners-eventos | Dois estandartes sobre uma praça alpina iluminada por lanternas. |
| honkai-star-rail-4-8-transmissao | Mirante de estação ferroviária espacial diante de uma espiral luminosa. |
| honkai-star-rail-astra-yao-gratis | Microfone em um palco futurista iluminado em rosa e violeta. |
| petit-planet-correcoes-dezembro | Pequeno planeta com uma oficina de brinquedo e ferramentas. |
| petit-planet-missao-discord | Pacote laranja entre pequenos asteroides ligados por balões de conversa. |
| petit-planet-season-of-snowfall | Casa nevada em um pequeno planeta sob céu lavanda. |
| petit-planet-starmigo-market | Feira ao ar livre com lanternas e barracas em um planeta pequeno. |
| steam-lancamentos-promocoes-dezembro-2026 | Loja de jogos futurista iluminada em meio à neve. |
| petit-planet-recompensas-lancamento | Presente de boas-vindas com conchas e fitas acima de um planeta-jardim. |
| genshin-starlight-voyage-composicao | Quatro cristais dispostos como uma bússola sob constelações douradas. |
| hsr-4-7-banners-fase-2 | Estandartes turquesa e âmbar sobre uma plataforma no espaço. |
| zzz-kafka-colaboracao | Fios violetas e notas musicais ligam duas cidades abstratas à noite. |
| genshin-miliastra-moments-to-treasure | Álbum aberto com molduras e estrelas de papel sobre a água. |
| zenless-zone-zero-3-4-pre-download | Seta luminosa de download sobre uma cidade noturna. |
| wuthering-waves-3-8-eventos-dezembro | Aurora e ondas luminosas sobre uma costa rochosa. |

A validação local passou em lint, TypeScript, 98 testes, builds do portal e do tracker, teste de Petit Planet e teste de eventos GA4. O Playwright conferiu 74 destinos e gerou 96 imagens nas duas versões. Os três sitemaps do 2.1 são idênticos aos do 2.0.

Comparações com o 2.0 na linha superior e o 2.1 na linha inferior: [PT-BR](editorial-v21-capturas/comparativo-pt-BR.webp), [EN](editorial-v21-capturas/comparativo-en.webp) e [ES](editorial-v21-capturas/comparativo-es.webp). [Folha de inspeção das 19 capas](editorial-v21-capturas/capas-19.webp).
