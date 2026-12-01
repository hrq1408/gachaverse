# Piloto comercial do Adsterra

O código da unidade 32600541 foi fornecido pelo proprietário a partir de Get Code no painel autenticado. O snippet inclui bauval.org. A demonstração oficial mostra a categoria Banners para publishers em desktop e mobile. Ela serve como referência de formato. Os criativos que a conta receberá continuam sujeitos aos filtros do fornecedor e à observação de tráfego genuíno.

## Evidências do painel

Em 01/12/2026, o proprietário confirmou no painel autenticado que a unidade 32600541 está ativa, o formato é 300 × 250 e Adult Ads está desativado. O menu About não oferece filtros adicionais. Exclusões de apostas, downloads enganosos e falsos alertas não foram comprovadas. Esses criativos continuam sendo um risco residual, inclusive para a experiência de destino do Google Ads.

## Liberação

- Unidade 32600541 do site 6244605, 300 × 250, somente em /artigos/honkai-star-rail-reliquias/. O iframe tem origem opaca, CSP própria, sem pop-ups, navegação superior ou downloads. Aceite específico, Brasil, GPC e bloqueio de IndexedDB legado continuam aplicados. Os testes do portal usam mocks e abortam tentativas inesperadas de contato com a rede publicitária.
- A cláusula 4.9 dos termos para publishers exige divulgar coleta, compartilhamento e uso. A política pública identifica AD MARKET LIMITED (Chipre) e ADMEDIA LLC FZ (Emirados Árabes Unidos), descreve cookies e dados técnicos e admite processamento em outros países. O iframe recebe a solicitação do navegador diretamente e o portal não anexa dados de conta, do tracker ou do Analytics. Coleta direta por agente estrangeiro e transferência entre agentes são operações distintas nos arts. 5º e 6º da Resolução CD/ANPD nº 19/2024. No fluxo publicado, o GachaVerse entrega a página e controla a autorização. O navegador, depois do aceite, conecta-se ao fornecedor sem referenciador e sem parâmetros do leitor fornecidos pelo portal. Pela implementação inspecionada, é coleta direta (art. 6º); não foi identificada remessa de dados pessoais do portal a importador (art. 5º). A LGPD segue aplicável à coleta de dados no Brasil. O aceite específico e revogável e o aviso em três idiomas descrevem o tratamento potencial. Processamento posterior no fornecedor segue sujeito às obrigações aplicáveis e não foi verificado por mocks.
- O push na main publica o piloto. Execuções manuais deixam a publicidade desligada por padrão; marque adsterra_pilot para reativar o mesmo artigo. Para travar novas publicações comerciais, defina a variável de repositório ADSTERRA_EMERGENCY_OFF=true no GitHub. A liberação não exige carregar o código comercial em teste, nem usar um ambiente comercial separado.
- Acompanhe apenas visitas genuínas e relatórios da unidade. Em caso de banner vazio ou falha de renderização, mantenha as restrições. Não abra nem clique no anúncio para tentar gerar dados.

## Suspensão

1. No Adsterra, abra Websites → gachaverse.pages.dev → unidade 32600541. Use o controle de desativação da unidade e confirme seu estado no painel. Essa é a primeira medida para interromper novas entregas pela rede. O rollback interrompe o carregamento do código nas visitas seguintes.
2. Em paralelo, no Cloudflare, abra Workers & Pages → gachaverse → Deployments → All deployments. Na publicação de produção imediatamente anterior ao piloto, confirme que ela estava com publicidade desligada. Abra o menu de três pontos e selecione Rollback to this deployment. O alvo tem de ser um deploy de produção, disponível na lista.
3. Para restaurar a versão mais recente do portal com publicidade desligada, execute o workflow em main com adsterra_pilot desmarcado. Confirme a publicação sem usar aceite de publicidade na origem de produção.

- [Demonstração oficial dos formatos](https://adsterra.com/ad-formats/)
- [Guia oficial do painel e Boost CPM](https://adsterra.com/blog/set-up-publishers-dashboard/)
- [Política de privacidade do fornecedor](https://adsterra.com/privacy-policy/)
- [Termos para publishers](https://adsterra.com/publishers-terms-managed/)
- [Regulamento de transferência internacional da ANPD](https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-19-de-23-de-agosto-de-2024)
- [Guia de cookies da ANPD](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/materiais-educativos-e-publicacoes/guia-orientativo-cookies-e-protecao-de-dados-pessoais.pdf)
- [Rollback no Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/rollbacks/)
- [Outras redes no AdSense](https://support.google.com/adsense/answer/9728)
- [Política de destino do Google Ads](https://support.google.com/adspolicy/answer/16427615)
