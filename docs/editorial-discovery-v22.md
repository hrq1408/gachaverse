
# GachaVerse 2.2 — descoberta editorial

## Notícias

Busca por título e descrição com tratamento de acentos. Os filtros combinam jogo, plataforma e editoria. A paginação mostra oito resultados por vez. A exportação continua entregando o feed público completo no HTML, inclusive quando o navegador está sem JavaScript. A interface interativa não cria páginas de filtro no sitemap nem muda os canonicals existentes.

O campo opcional platforms aceita somente identificadores declarados em src/lib/editorial-discovery.ts. A automação pode incluí-lo quando a plataforma está documentada nas fontes do pacote. Sem esse campo, a notícia continua acessível, mas não entra num filtro de plataforma específico.

## Favoritos, agenda, códigos e compartilhamento

Os favoritos ficam em localStorage no dispositivo. Os botões aparecem na home e no hub de cada jogo. A seção personalizada usa os mesmos artigos, códigos e datas públicos e fica vazia até haver seleção.

A agenda unifica datas verificadas dos catálogos existentes e distingue banner, lançamento, evento e transmissão. As fontes que informam só o dia aparecem sem hora. Os eventos sem data estruturada continuam nas páginas originais. A coleta editorial expõe a mesma agenda no relatório público.

A central conserva as preferências anteriores e oferece filtros de novidades, prazos de até 48 horas e códigos já resgatados. Ao compartilhar uma matéria, a interface usa o compartilhamento nativo ou copia a URL canônica. O Open Graph existente fornece título, descrição e imagem.

## Métricas e validação

Os eventos de filtro, paginação, favorito e compartilhamento usam o rastreamento consentido existente. Termos digitados na busca não entram no GA4. O teste Playwright usa ID sintético e bloqueia requisições externas.

- Lint, TypeScript, 100 testes, os dois builds e a verificação de Petit Planet.
- 48 telas antes e 48 depois na matriz de home e notícias. Navegação, filtros, paginação, favoritos, agenda, códigos, compartilhamento e Open Graph testados em PT-BR, EN e ES, em 390 e 1440 px.
- Os três sitemaps e os três RSS da exportação são idênticos aos do 2.1.

Execute node scripts/check-editorial-discovery.mjs após pnpm build com SITE_URL e um NEXT_PUBLIC_GA_MEASUREMENT_ID sintético, como G-TESTV22. Use EDITORIAL_SCREENSHOTS para salvar novas capturas.

Comparativos: [PT-BR](editorial-v22-capturas/comparativo-pt-BR.webp), [EN](editorial-v22-capturas/comparativo-en.webp) e [ES](editorial-v22-capturas/comparativo-es.webp). À esquerda, notícias desktop do 2.1 acima e 2.2 abaixo. À direita, filtros e agenda do 2.2 em mobile.
