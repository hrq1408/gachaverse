# Afiliados de recarga e apoio dos leitores

Tudo aqui fica desligado até você preencher as variáveis do repositório. Nenhum anúncio muda: o AdSense segue em análise, o Adsterra continua desligado e o `ads.txt` não foi alterado.

## Onde aparece

- **Recarga:** um painel "Recarregar {jogo}" na página de cada jogo (`/jogos/{jogo}/`) e na página de códigos daquele jogo. Cada botão abre o parceiro em nova aba com `rel="sponsored nofollow noopener"` e o aviso de que o GachaVerse pode receber comissão.
- **Apoio:** uma caixa "Apoie o GachaVerse" na calculadora de pity e nas páginas de códigos, e um link no rodapé de todas as páginas.

## Programas pesquisados (11/12/2026)

As comissões são as que cada página informava na pesquisa. Confirme no painel depois da aprovação.

| Programa | Como entra | Comissão informada | Observação |
| --- | --- | --- | --- |
| Nuuvem Co-op | Cadastro na Rakuten e candidatura em https://tally.so/r/w8ao0k (página: https://secure.nuuvem.com/lp/pt/nuuvem-coop) | 2% do valor pago | Loja brasileira, vende recarga de Genshin Impact e Zenless Zone Zero com ativação no jogo. Pede 18 anos ou CNPJ. Saque a partir de R$ 50, cerca de 60 dias entre a venda e o pagamento. Aprovação em até 3 semanas. |
| Eneba | Conta Eneba e formulário em https://www.eneba.com/hr/become-affiliate | 2% a 5% | Aceita sites. É um marketplace de vendedores terceiros; a política do site exige prova de autorização do publicador para recarga, então use só se achar essa prova. |
| Codashop | Programa Ambassador na Impact: https://marketing.codashop.com/marketing-and-partnership (também na Involve Asia) | até 10% | Foco na Ásia. Não confirmei loja ou pagamento para o Brasil. |
| SEAGM | Involve Asia: https://app.involve.asia/directory/seagm-affiliate-program | não informada | Foco no Sudeste Asiático; serve mais para as páginas em inglês. |
| Dundle | Daisycon: https://daisycon.com/campaigns/20745-dundle-int | 2% a 4% | Gift cards. Não confirmei o Brasil na campanha. |

Para o público brasileiro, a Nuuvem é o melhor começo: preço em real, Pix e recarga dos jogos que o site cobre.

### Apoio

| Opção | Custo informado | Observação |
| --- | --- | --- |
| Apoia.se (https://apoia.se) | 13% na campanha contínua | Plataforma brasileira de apoio mensal. |
| Ko-fi (https://ko-fi.com) | sem taxa da plataforma em doações no plano grátis | Recebe por PayPal ou Stripe. |
| Pix direto | sem taxa da plataforma | Use só a chave aleatória. O site recusa CPF, e-mail ou telefone para não expor seus dados. |

## Como ligar a recarga

1. Entre no programa e espere a aprovação.
2. Gere no painel do programa o link de afiliado da página de recarga de cada jogo.
3. Guarde o endereço público em que o publicador confirma aquela loja como revendedora autorizada. Sem essa prova, o build recusa a oferta de recarga (regra da política de afiliados).
4. Em **Settings → Secrets and variables → Actions → Variables**, crie:
   - `PARTNER_OFFERS` com a lista em JSON (modelo abaixo).
   - `PARTNER_OFFERS_ENABLED` com `true`.
5. Rode **Deploy do GachaVerse no Pages** na main.

```json
[
  {
    "id": "nuuvem-genshin",
    "title": "Cristais Gênesis",
    "partner": "Nuuvem",
    "description": "Ativação no jogo, pagamento em real.",
    "url": "https://LINK-DE-AFILIADO-GERADO-NO-PAINEL",
    "relationship": "afiliado",
    "category": "recarga",
    "game": "genshin-impact",
    "authorizationUrl": "https://PAGINA-DO-PUBLICADOR-QUE-AUTORIZA-A-LOJA",
    "approved": true
  }
]
```

Campos:

- `game`: `honkai-star-rail`, `genshin-impact`, `zenless-zone-zero`, `wuthering-waves`, `petit-planet` ou `arknights-endfield`.
- `locales` (opcional): idiomas em que a oferta aparece. Sem ele, só em português. Use `["pt-BR", "en", "es"]` para um parceiro que atende fora do Brasil.
- `approved: false` guarda a oferta sem mostrar.
- Uma oferta sem `game` e com `category: "produto"` aparece em "Ofertas de parceiros" na home.

JSON inválido, link sem HTTPS, jogo inexistente ou recarga sem `authorizationUrl` fazem o build falhar, para nada errado ir ao ar. Para desligar tudo, mude `PARTNER_OFFERS_ENABLED` para `false` e rode o deploy.

## Como ligar o apoio

1. Crie a página no Apoia.se ou no Ko-fi, ou gere uma chave aleatória do Pix no app do banco.
2. Crie as variáveis:
   - `SUPPORT_URL` com o endereço da sua página (por exemplo `https://apoia.se/gachaverse`). O botão reconhece Apoia.se, Ko-fi, LivePix e Buy Me a Coffee pelo endereço.
   - `SUPPORT_PIX_KEY` (opcional) com a chave aleatória.
   - `SUPPORT_ENABLED` com `true`.
3. Rode o deploy.

Com só a chave Pix, a caixa aparece sem o link do rodapé.

## Publicação automática

O Editorial 3.0 permite até três matérias novas por dia. As revisões de matérias existentes continuam com até cinco por dia. Na escolha da fila, os jogos do catálogo vêm antes da pauta gamer geral, e códigos e banners antes de notícias. A rotina local do Codex recebe a mesma orientação. O teto fica em `scripts/editorial-engine/daily-budget.ts`.

## Integrações opcionais

- Nuuvem Co-op usa Rakuten. Aguarde a aprovação do anunciante e use somente o link emitido para a conta aprovada. [Programa oficial](https://www.nuuvem.com/lp/pt/nuuvem-coop/)
- Fanatical tem uma ficha pública no Awin e também cita CJ em seu FAQ. Confirme o canal que aceitou a candidatura antes de cadastrar qualquer link. [Awin](https://ui.awin.com/merchant-profile/118821) · [FAQ da Fanatical](https://support.fanatical.com/hc/en-us/articles/360001415777-Affiliate-Partner-FAQ)
- Eneba aceita candidaturas de sites editoriais. Confira plataforma, região de ativação, vendedor e condições da oferta antes de recomendar um produto. [Programa oficial](https://www.eneba.com/us/become-affiliate)

Depois da aprovação, use o catálogo comercial existente e registre fonte, região, moeda, validade e link emitido no painel. Ative uma oferta somente após conferir a divulgação de comissão e o destino. Documente a origem e os direitos da capa se a publicação usar material de terceiros.

## Divulgação orgânica

Em canais próprios, compartilhe uma resposta útil antes do link. Em comunidades, use apenas o espaço que admite autopromoção e identifique a relação com o GachaVerse. Verifique as regras antes de postar e evite mensagens repetidas, menções em massa ou mensagens diretas não solicitadas.

- PT-BR — Vai resgatar um código? Confira o status, a fonte e o caminho oficial de resgate antes de trocar de servidor. [Central de Códigos](https://gachaversehub.com/conteudo/codigos/?utm_source=social&utm_medium=organic&utm_campaign=central_codigos)
- EN — Before redeeming a code, check its status, source and official redemption instructions. [Redemption codes](https://gachaversehub.com/en/codes/?utm_source=social&utm_medium=organic&utm_campaign=central_codigos)
- ES — Antes de canjear un código, comprueba su estado, su fuente y las instrucciones oficiales de canje. [Códigos de canje](https://gachaversehub.com/es/codigos/?utm_source=social&utm_medium=organic&utm_campaign=central_codigos)
