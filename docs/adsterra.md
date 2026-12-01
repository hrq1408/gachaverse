# Adsterra no GachaVerse

Website 6244605. A configuração de produção seleciona `none`, desliga a chave geral e mantém a chave de emergência ativa. O AdSense conserva a metatag e o ads.txt. A veiculação de um provedor exclui a do outro.

Quando autorizado, o Adsterra usa um único banner na home (728 × 90 ou 320 × 50, conforme o espaço útil) e um único 300 × 250 por artigo publicado. Larguras abaixo do tamanho da unidade omitem o bloco. A área do iframe tem dimensões fixas. O aceite durante a visita pode inserir o bloco e mover o conteúdo abaixo dele. A unidade nativa 32600539 está configurada, com ativação reservada a uma etapa futura. A calculadora, a migração, as prévias e o tracker dedicado ficam fora desses posicionamentos.

O aceite do Adsterra é separado do Google e do Analytics. A recusa, revogação, GPC, país desconhecido, origem diferente de gachaverse.pages.dev ou presença de IndexedDB legado bloqueiam o carregamento. O iframe de origem opaca permite apenas scripts, aplica CSP própria e usa referrer policy no-referrer. Cada iframe tem seu próprio atOptions. A política restringe scripts externos e frames ao host fornecido no painel. A CSP já aplicada pelo portal pode bloquear o snippet por herança; confirme isso sem alterar a CSP global. A revogação remove o iframe e interrompe a execução do documento; dados já entregues dependem do fornecedor.

## Antes da ativação

1. No Adsterra, abra Websites, selecione gachaverse.pages.dev e confira Get Code de cada unidade. Confirme com Partner Care que bauval.org é a origem autorizada para esses códigos, a lista completa de dependências, o funcionamento em iframe sandbox de origem opaca sem referenciador e o tratamento de dados. Use um criativo de teste autorizado ou ambiente de homologação do fornecedor.
2. Em Websites → unidade → opções de exclusão, use os controles disponíveis. Solicite ao suporte confirmação escrita do bloqueio de conteúdo adulto, apostas, downloads enganosos e falsas notificações. Solicite também confirmação de que os três banners excluem redirecionamentos e formatos intrusivos. A documentação pública indica exclusões em alguns fluxos, mas não comprova os filtros para estas unidades.
3. Confira o consentimento específico no Brasil e as informações do fornecedor, terceiros, transferências, retenção e direitos na política do portal. O aceite da medição ou do Google não autoriza Adsterra.
4. Só com esses itens confirmados, configure o build do portal com `NEXT_PUBLIC_AD_PROVIDER=adsterra`, `NEXT_PUBLIC_ADS_ENABLED=true`, `NEXT_PUBLIC_ADS_EMERGENCY_OFF=false` e `NEXT_PUBLIC_ADSTERRA_VERIFIED=true`. Não habilite o AdSense no mesmo build. As variáveis são incorporadas à exportação estática. Em emergência, suspenda as unidades no painel e publique um build com `NEXT_PUBLIC_ADS_EMERGENCY_OFF=true`.
5. Acrescente ao ads.txt somente registros oficiais fornecidos para o site, se houver.

- [Painel e snippets oficiais](https://adsterra.com/blog/set-up-publishers-dashboard/)
- [Privacidade do Adsterra](https://adsterra.com/privacy-policy-managed/)
- [Exclusões de anúncios no fluxo Native Banner](https://adsterra.com/blog/turn-a-profit-with-native-banners/)
