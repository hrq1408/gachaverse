# Auditoria editorial de 8 de dezembro de 2026

## Coleta e redação

- O workflow das 9h coleta sinais e publica apenas pacotes com fatos revisados. Para a redação, a tarefa Windows existente usa uma sessão interativa. A verificação encontrou o erro `0x80070002`: a ação aponta para um executável PowerShell de uma versão removida do aplicativo, embora o script ainda exista. Não há PowerShell 7 instalado em caminho estável nesta máquina. Vincular a tarefa à pasta versionada atual repetiria o problema na próxima atualização.
- A automação de desktop exige a máquina ativa e o aplicativo aberto para acessar arquivos locais. O fluxo publicado não possui um runner remoto autorizado com sessão Codex e acesso de escrita à fila. A API hospedada tem autenticação e cobrança próprias. [Documentação de tarefas agendadas](https://learn.chatgpt.com/docs/automations?surface=app)
- O feed Atom do canal oficial The Game Awards respondeu HTTP 200 e foi adicionado ao monitor. A página de transmissão, a central de jogos grátis da Epic e as páginas de notícias da Epic retornaram HTTP 403 ao coletor. A central da Epic permanece como fonte para revisão editorial. O monitor não tenta superar o bloqueio.
- O comunicado Terra Innominata foi incluído na matéria existente de Star Rail. Os detalhes de prazo da carta de Petit Planet foram incluídos no guia de recompensas. O Newswire de GTA VI traz sobretudo mercadoria e trilha sonora entre os avisos recentes, sem novidade de jogo justificada para este lote. A página de Steal An Egg do criador consultado não apresentou uma lista oficial de códigos. A pauta fica pendente até existir evidência publicada pelo criador.

## Audiência e testes

- O GA4 tem registros do domínio atual e da origem anterior, que continua pública. A consulta por hostname não encontrou localhost ou host de preview para os eventos consultados. A origem anterior inclui tráfego legítimo da migração e não deve ser tratada como ambiente de teste.
- Separe primeiro os relatórios pelo hostname atual e mantenha a origem legada visível numa exploração separada. Para QA, bloqueie a tag no navegador automatizado ou use um fluxo GA4 exclusivo de teste. No fluxo de produção, um filtro de tráfego interno deve permanecer em **Testing** até comprovar que as correspondências identificam apenas acessos internos, por exemplo, uma faixa IP corporativa dedicada. Evite filtros para toda a origem legada, para uma operadora residencial ou para todos os acessos diretos. [Filtros de tráfego do GA4](https://support.google.com/analytics/answer/10104470)
- Os eventos de leitura, clique em artigo, clique em ferramenta e abertura da calculadora reconhecem caminhos localizados. O ID, a leitura do consentimento e a exclusão do painel privado dos cliques de ferramenta foram preservados.
