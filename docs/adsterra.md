# Adsterra no GachaVerse

O Adsterra é o provedor comercial do portal. A home, os artigos publicados e os hubs dos jogos em PT-BR, EN e ES podem exibir um único anúncio por página. A veiculação exige aceite específico, acesso elegível no Brasil, ausência de GPC e ausência de IndexedDB legado. As ferramentas, prévias, migração e Warp Tracker ficam fora do escopo. Google Analytics conserva seu próprio consentimento. AdSense permanece mutuamente exclusivo e sua verificação é preservada.

## Unidades e elegibilidade

O proprietário forneceu os quatro snippets originais por Get Code no painel autenticado do website 6244605. Na unidade 32600541, confirmou o formato 300 × 250, status ativo e Adult Ads desligado. O menu About dessa unidade não mostrou filtros adicionais. Não há evidência registrada do estado de Adult Ads para as unidades 32600539, 32600540 e 32600542, nem de exclusões granulares de apostas, downloads enganosos ou falsos alertas.

- Com a configuração atual, as três superfícies usam a unidade 32600541 quando há pelo menos 300 px de largura útil.
- Com Adult Ads desativado e confirmado também nas outras três unidades, a variável de repositório ADSTERRA_ADDITIONAL_UNITS_VERIFIED=true habilita Desktop 728 × 90 ou Mobile 320 × 50 na home e Native Banner nos hubs com espaço para 728 px. Artigos e hubs menores continuam com 300 × 250. Larguras abaixo do mínimo não geram requisições.
- A região continua verificada pelo endpoint do Pages, sem consulta a provedores externos de geolocalização. Expansões internacionais dependem de cobertura da cadeia de consentimento e revogação e das obrigações aplicáveis aos mercados. GPC permanece bloqueante, inclusive no navegador.

Cada snippet roda em um iframe de origem opaca, com sandbox allow-scripts e referrer policy no-referrer. A CSP interna permite scripts e frames somente em bauval.org. Apenas o documento nativo permite imagens e conexões nesse mesmo host para a renderização nativa. O iframe não recebe histórico de jogo, informações de conta ou dados do Analytics. Dependências adicionais bloqueadas e criativos reais devem ser observados com tráfego genuíno. Falha de renderização não autoriza afrouxar a proteção.

O navegador consulta o fornecedor diretamente depois do aceite. Na implementação inspecionada, essa conexão caracteriza coleta direta, sem remessa de dados pessoais armazenados pelo portal a um importador. A LGPD permanece aplicável ao tratamento de dados coletados no Brasil. Uma futura remessa ou compartilhamento entre agentes exige reavaliar o fluxo conforme os arts. 5º e 6º.

## Suspensão

1. No Adsterra, abra Websites → gachaverse.pages.dev e desative a unidade afetada.
2. No GitHub, configure ADSTERRA_EMERGENCY_OFF=true em Settings → Secrets and variables → Actions → Variables. Execute Deploy do GachaVerse no Pages na branch main para publicar o build sem publicidade.
3. Se precisar interromper o carregamento antes do novo build, use Workers & Pages → gachaverse → Deployments → All deployments → menu do último deploy de produção sem anúncios → Rollback to this deployment. O deploy anterior à ativação inicial corresponde ao commit b6bdc90, enquanto estiver disponível.
4. Confirme o estado sem aceitar publicidade na origem de produção. Os testes do workflow abortam tentativas inesperadas de contato com a rede publicitária.

- [Guia do painel Adsterra](https://adsterra.com/blog/set-up-publishers-dashboard/)
- [Demonstração de formatos](https://adsterra.com/ad-formats/)
- [Política de privacidade do Adsterra](https://adsterra.com/privacy-policy/)
- [Termos do Adsterra para publishers](https://adsterra.com/publishers-terms-managed/)
- [Regulamento de transferência internacional da ANPD](https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-19-de-23-de-agosto-de-2024)
- [Consentimento na cadeia de publicidade no Reino Unido](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guidance-on-the-use-of-storage-and-access-technologies/how-do-the-rules-apply-to-online-advertising/)
- [Rollback do Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/rollbacks/)
