# Publicação editorial diária

O workflow **Publicação editorial diária** roda às 9h de Brasília, por acionamento manual ou ao adicionar uma pauta revisada à fila na main. O GitHub pode atrasar execuções agendadas. Em períodos sem novidades verificadas, a execução termina sem commit e sem deploy.

## Coleta e produção

1. O RSS oficial **Em alta** do Google Trends é consultado uma vez para Brasil, Estados Unidos, Espanha, México e Argentina. O coletor reconhece nomes do catálogo e termos recorrentes do setor por palavra completa. Ausência de correspondência e falha de rede são resultados distintos. A API do Google Trends continua em acesso alfa e a automação não depende dela. [Exportação RSS do Google Trends](https://support.google.com/trends/answer/3076011) · [API do Google Trends](https://developers.google.com/search/apis/trends)
2. A coleta reutiliza o snapshot dos canais oficiais produzido pela automação de códigos. Ela classifica as novidades como notícias, eventos, banners, códigos ou lançamentos gratuitos quando há termos explícitos. As classificações são sugestões e uma tendência não confirma nenhuma mecânica, data, recompensa ou condição de gratuidade. O catálogo é consultado para distinguir códigos recentes dos expirados e acompanhar banners e eventos.
3. A descoberta ajuda a montar um briefing no Editorial Engine. Para redação assistida, use o fluxo Codex já documentado em [automacao-codex.md](automacao-codex.md). A assinatura ChatGPT não fornece uma chave de API gratuita. A redação aberta e a revisão factual de notícias novas continuam dependendo de Codex em uma sessão autorizada ou de uma pessoa com acesso às fontes; o runner público não recebe sessão do ChatGPT nem métricas privadas do Search Console.

O GitHub encerrou o GitHub Models em julho de 2026. Para manter a rotina sem custo contratado e sem depender de uma sessão pessoal no runner, o pipeline gera Markdown e imagens a partir dos pacotes revisados. [Encerramento do GitHub Models](https://blog.github.com/changelog/2026-07-01-github-models-is-being-fully-retired-on-july-30-2026/) · [Cobrança de ChatGPT e API](https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform)

## Como enfileirar uma publicação

Em `fila-publicacao/`, use um pacote JSON por pauta. Copie um dos exemplos publicados. Registre o jogo, tipo, data da revisão, data limite de publicação, duas ou mais referências distintas e os títulos, descrições, textos alternativos, introduções e seções completas em PT-BR, EN e ES. A primeira referência deve identificar o anúncio principal. Valide cada versão contra as fontes antes de definir `reviewed: true`. Para alterações de matérias existentes, use o Editorial Engine de atualização com a mesma URL.

Uma pauta gamer geral omite `game` e define `category` com `noticias`, `tendencias`, `jogos-gratuitos`, `lancamentos` ou `eventos`. Os pacotes gacha existentes continuam válidos. O relatório consulta páginas públicas de Steam, Steamworks, Epic Games Store, Nintendo, PlayStation, Xbox e The Game Awards, sem autenticação ou tentativas de contornar HTTP 403. Os resultados são sinais de descoberta. Preços, fusos e mudanças de disponibilidade só entram no calendário após conferência editorial. Registre campanhas no catálogo compartilhado de datas indicando se o acesso é permanente, grátis para manter, uma demo ou um fim de semana gratuito.

O gerador aceita somente pacotes versionados e revisados. Ele bloqueia reutilização de slug e de fonte principal, verifica similaridade de título no mesmo jogo, gera uma capa WebP original sem ativos de terceiros e usa a data efetiva da publicação. O limite é de cinco matérias novas por dia de Brasília, contando todos os originais publicados na data. Na escolha, a fila prioriza jogos em alta, depois os jogos do catálogo (que têm calculadora, códigos e calendário) antes da pauta gamer geral, e códigos e banners antes de notícias. Os hashes editoriais preservam a correspondência entre original e traduções.

## Publicação e recuperação

Rode com **Actions → Publicação editorial diária → Run workflow**. Deixe **Apenas coletar e selecionar pautas** marcada para testar sem escrever conteúdo. Desmarque para publicar a fila. O resumo registra HTTP por mercado, propostas e pacotes preparados. O relatório `editorial-diario-publico` lista as tendências e os candidatos por sete dias, sem métricas privadas ou chaves.

Depois de lint, testes, TypeScript e dois builds, a automação envia um commit contendo somente os arquivos editoriais gerados. O token do GitHub precisa de `contents: write` para esse push e `actions: write` para disparar o workflow de deploy. A proteção da main deve permitir esse push, ou a automação falhará sem forçar a branch. O disparo explícito é necessário porque pushes feitos com `GITHUB_TOKEN` não acionam outros workflows. [Gatilhos do GitHub Actions](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow)

O deploy oficial gera sitemap e RSS e valida produção antes de acionar IndexNow. Se o push passar e o disparo do deploy falhar, execute **Deploy do GachaVerse no Pages → Run workflow** na main com a simulação de IndexNow desmarcada. A execução editorial não repetirá o commit de uma pauta já publicada. O HTTP 200 do Bing confirma recebimento, e o painel do Bing confirma a indexação.
