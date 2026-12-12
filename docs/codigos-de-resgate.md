# Conferência de códigos de resgate

A coleta usa os feeds Atom dos canais oficiais dos seis jogos. Se um feed falhar, a YouTube Data API existente consulta o canal com o secret do repositório. Uma fonte acessível sem códigos identificados e uma falha de coleta têm indicadores distintos. Códigos em imagens, na fala de transmissões ou em redes sem fonte automatizada autorizada exigem conferência editorial.

O workflow de códigos roda no minuto 17 de cada hora, sujeito à fila do GitHub Actions. Às 12h17 UTC permanece a execução conjunta que pode propor alterações no PR editorial com calendário e Build Lab. As demais execuções coletam apenas códigos e disponibilizam o artifact público codigos-revisao-horaria quando encontram alterações candidatas. Cada execução faz no máximo 13 consultas da API YouTube em caso de indisponibilidade dos seis feeds. Falha, ausência ou repetição de dados preserva o catálogo existente.

O catálogo mostra os registros disponíveis, em verificação e expirados em todos os idiomas. Prazo oficial documentado prevalece até o vencimento, salvo pendência explícita. Candidatos editoriais sem confirmação de vigência ou com informações conflitantes permanecem em verificação. A conferência registra a data de leitura das fontes. A disponibilidade para uma conta específica depende do resgate oficial, do servidor e de eventuais restrições da campanha.

## Publicação automática

A coleta extrai códigos de descrições em português, inglês e espanhol e inspeciona até dois comunicados por jogo linkados nessas descrições, além das referências fixas verificadas. A lista permite somente domínios e caminhos oficiais específicos, limita o tamanho e o tempo da leitura e rejeita redirecionamentos. Comunicados em HTML ficam na fila de revisão. Informações em imagens, áudio ou páginas que dependem de autenticação continuam sujeitas a conferência editorial.

Só entram automaticamente códigos novos com recompensa única reconhecida, prazo explícito com fuso, pelo menos uma hora de vigência restante, publicação dos últimos sete dias e evidências concordantes. Conteúdo com restrições, múltiplas recompensas, datas ambíguas ou sem confirmação continua em revisão. Recordes anteriores nunca são alterados pelo coletor. A disponibilidade por conta só é determinada no canal de resgate.

A publicação valida o schema e roda lint, testes e build. O push usa o GitHub Actions na main sem force push e respeita as proteções de branch. O workflow dispara o deploy existente via acionamento manual da API do GitHub, porque pushes do GITHUB_TOKEN não disparam outros workflows. Se a main avançar durante a coleta, o próximo ciclo recalcula o relatório. Se o deploy falhar após o push, use a execução manual do workflow oficial com IndexNow em modo real.

Para reproduzir a coleta horária, execute gh workflow run codigos.yml --ref main -f verify_api=false -f codes_only=true. O modo verify_api=true apenas testa a API do YouTube.
