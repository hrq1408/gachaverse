# Fase 7 da operação editorial

O workflow coleta às 9h, 13h e 18h de Brasília em runners padrão do repositório público. O Agendador do Windows usa os mesmos horários e o checkout editorial dedicado. O runner não chama o Codex. O computador deve estar disponível para iniciar a tarefa na sessão Windows autorizada.

Cada coleta recebe um artefato com sufixo 09, 14 ou 20. A tarefa exige execução bem-sucedida na main, data de Brasília, janela correspondente e SHA-256 do artefato. Disparos de publicação da fila produzem o artefato avulsa. Eles não substituem o relatório de uma janela. Se o relatório atrasar, a tarefa tenta novamente por até 30 minutos. A trava impede duas execuções locais em paralelo.

A rotina usa a sessão ChatGPT da CLI e não define chaves de API. A redação local processa no máximo um pacote por janela. O publicador agendado usa o saldo diário de pacotes já revisados nas janelas de 9h, 13h e 18h. Há tetos independentes de cinco matérias novas e cinco revisões publicadas por dia, e o consumidor evita processar novamente uma janela que já iniciou redação. A falta de pauta encerra a janela. Uma falha da CLI interrompe a execução antes de qualquer publicação.

Para repor uma coleta que falhou, abra Publicação editorial diária no GitHub Actions, use Run workflow na main, escolha a janela e mantenha dry_run marcado. O disparo manual apenas coleta. Use a próxima janela se a geração da anterior já tiver começado. Preserve o agendamento e o bloqueio editorial ao investigar falhas.

A revisão de cross-save fica fora da seleção autônoma enquanto a exceção de Quick Resume não tiver confirmação oficial vigente. O parecer independente e os limites de caracteres continuam aplicados às revisões.
