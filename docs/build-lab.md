# Atualização diária do Build Lab

O catálogo fica em content/characters/catalog.json. O domínio valida o schema com Zod no build. Cadastre apenas personagens com fontes oficiais, artigo publicado e referência ao calendário. A página de cada personagem enumera parâmetros estáticos no build.

A auditoria diária de códigos e calendário reutiliza seu snapshot público do YouTube, sem nova consulta de API. A etapa Registrar pendências do Build Lab lista anúncios posteriores à revisão e candidatos de versão. O resultado fica no Summary da execução. Os títulos das fontes são tratados como texto, e o relatório aponta para a fonte a partir de um identificador validado. O workflow não gera novos textos a partir desses títulos.

Na rotina existente do Codex, confira o relatório e abra os comunicados oficiais. Compare com os campos publicados, registre o que foi confirmado, atualize a data de revisão apenas quando houver revisão real e mantenha as lacunas sinalizadas. Atualize o original e as traduções EN e ES com o Editorial Engine. Antes do push, rode lint, testes e build e confira as URLs que mudaram. O workflow oficial envia ao IndexNow apenas mudanças detectadas.

Alvorada e Robin têm equipamentos anunciados e datas no calendário compartilhado. Discos, atributos, ordem de habilidades, recomendações F2P, equipes específicas e custos oficiais aguardam verificação no cliente do jogo. O comparador usa apenas os dados do plano do visitante. O compartilhamento copia a URL pública, e os dados locais não são incluídos no link.

## Meta Center

O Build Lab existente conserva o endereço em português. O Meta Center usa a mesma estrutura em /en/meta-center/ e /es/centro-meta/, com metadados e alternâncias recíprocas. Os perfis detalhados de Alvorada e Robin continuam em português. O Radar agrega o catálogo, artigos, calendário e comunicados sem criar rotas vazias.

O Team Builder usa personagens com fonte oficial e orientações condicionais. O schema de tier lists exige jogo, versão, modalidade, metodologia, data, pelo menos um registro e fontes de cada posição. O schema ainda não tem classificações publicadas. A exportação em PNG usa apenas o Canvas do navegador, sem requisição externa, identificador de conta ou conteúdo do Warp Tracker.
