# Redesign editorial 2.0

A home e a central de notícias usam a mesma seleção editorial. A ordem usa a data de publicação, com a ordem do catálogo como desempate para manter a mesma vitrine nos três idiomas. Notícias são marcadas com noticia: true ou pertencem à editoria Notícias. Guias de preparação e builds permanecem no acervo de guias. A seção Em Alta usa a editoria Tendências como curadoria e não exibe métricas de popularidade. A agenda mostra eventos com data no catálogo oficial.

## Capas e proveniência

O trio visível no build de 8/12/2026 usa ilustrações geométricas locais criadas pelo workflow editorial. Marathon usa o motivo de acesso temporário, Xenoflora usa um estandarte e Tau usa o motivo de lançamento. Os créditos e textos alternativos continuam nos artigos. O catálogo verifica no build que cada imagem referenciada existe. Os cards mantêm 16:9 e a vitrine só prioriza a imagem principal.

O workflow atual gera uma capa WebP de 1200 × 675 por pauta, até 150 KB, reaproveitando cinco motivos geométricos. Isso garante disponibilidade, porém artigos sobre jogos diferentes podem compartilhar o mesmo motivo. A substituição deve registrar o arquivo original, o titular, os termos de uso editorial, o crédito e qualquer recorte. Mantenha as capas locais existentes se a autorização para o arquivo substituto não estiver documentada.

A Bungie disponibiliza o [kit oficial de Marathon Symbiosis](https://press.bungie.com/Marathon-Symbiosis-press-kit). A troca depende da conferência das condições aplicáveis ao arquivo selecionado. Nenhuma imagem desse kit nem de outro portal foi importada neste PR.

## Verificação visual

Rode pnpm build com SITE_URL apontando para a origem oficial e execute node scripts/check-editorial-redesign.mjs. Defina EDITORIAL_SCREENSHOTS para salvar as telas. Para capturar o antes, informe a exportação anterior em EDITORIAL_EXPORT_DIR e passe --baseline. O script bloqueia requisições a terceiros e usa contextos descartáveis com recusa pré-configurada para mostrar a página sem a sobreposição de consentimento.

A matriz cobre home e notícias em PT-BR, EN e ES, nos temas claro e escuro e em 390, 768, 1280 e 1440 px. O teste de Petit Planet distingue os 21 guias publicados do hub dos 11 vizinhos documentados na enciclopédia.
