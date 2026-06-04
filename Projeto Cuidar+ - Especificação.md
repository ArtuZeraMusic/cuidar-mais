# <a name="x5d522f9b01fa132786026f477e798ae5713d3fc"></a>Projeto Cuidar+ - Especificação Funcional Completa
## <a name="objetivo-do-produto"></a>1. Objetivo do Produto
O sistema Cuidar+ é um aplicativo de assistência à rotina diária voltado para pessoas idosas e pacientes em tratamento médico contínuo.

Seu principal objetivo é garantir que medicamentos, refeições e atividades essenciais sejam executados nos horários corretos, utilizando lembretes visuais, sonoros e confirmação explícita de execução.

O sistema deve ser simples, acessível, intuitivo e exigir o menor número possível de interações para o usuário final.

-----
# <a name="público-alvo"></a>2. Público-Alvo
## <a name="usuário-principal"></a>Usuário Principal
Pessoa idosa.

Características:

- Baixa familiaridade com tecnologia
- Possível dificuldade visual
- Possível dificuldade motora
- Necessidade de acompanhamento de rotina médica
## <a name="usuário-secundário"></a>Usuário Secundário
Cuidador ou familiar responsável.

Características:

- Configura horários
- Configura medicamentos
- Acompanha histórico
-----
# <a name="objetivos-de-negócio"></a>3. Objetivos de Negócio
O sistema deve:

- Reduzir esquecimentos de medicamentos
- Aumentar adesão ao tratamento médico
- Organizar rotina diária
- Fornecer segurança ao cuidador
- Minimizar erros de uso
-----
# <a name="plataforma"></a>4. Plataforma
Inicialmente:

- Web Responsivo
- Mobile First

Compatibilidade mínima:

- Android Chrome
- Samsung Internet
- Edge Mobile
- Chrome Desktop
-----
# <a name="diretrizes-de-acessibilidade"></a>5. Diretrizes de Acessibilidade
Obrigatório:

- Fonte mínima 18px
- Botões com altura mínima de 56px
- Alto contraste
- Textos sempre visíveis
- Nenhum texto apenas por cor
- Ícones acompanhados por texto

Exemplos:

💊 Remédio

🍲 Almoço

🍎 Lanche

🛏️ Dormir

-----
# <a name="estrutura-principal-do-sistema"></a>6. Estrutura Principal do Sistema
## <a name="dashboard"></a>Dashboard
Tela inicial.

Deve apresentar:

- Saudação
- Data atual
- Próxima atividade
- Lista das atividades do dia
- Status visual de cada atividade
-----
## <a name="medicamentos"></a>Medicamentos
Cada medicamento possui:

- Nome
- Dosagem
- Horário
- Observação opcional

Exemplo:

Nome: Tamoxifeno

Dosagem: 20mg

Horário: 08:00

Observação: Tomar após café da manhã

-----
## <a name="rotina-diária"></a>Rotina Diária
Categorias padrão:

- Acordar
- Café da manhã
- Almoço
- Lanche da tarde
- Jantar
- Dormir

Cada atividade possui:

- Nome
- Horário
- Ícone
- Status
-----
# <a name="regras-de-negócio"></a>7. Regras de Negócio
## <a name="rn001"></a>RN001
Quando o horário de uma atividade chegar:

O sistema deve exibir uma notificação visual.

-----
## <a name="rn002"></a>RN002
Quando o horário de um medicamento chegar:

O sistema deve exibir:

- Modal em tela
- Alerta sonoro
-----
## <a name="rn003"></a>RN003
O alarme do medicamento não deve parar automaticamente.

Somente o botão:

“Tomei o Remédio”

pode encerrar o alerta.

-----
## <a name="rn004"></a>RN004
Após confirmação:

O sistema registra:

- Data
- Hora
- Medicamento
-----
## <a name="rn005"></a>RN005
O sistema deve manter histórico dos últimos 90 dias.

-----
## <a name="rn006"></a>RN006
Atividades concluídas devem mudar visualmente para status concluído.

-----
## <a name="rn007"></a>RN007
Ao iniciar um novo dia:

Todas as atividades devem ser recriadas automaticamente.

-----
# <a name="estados-das-atividades"></a>8. Estados das Atividades
## <a name="pendente"></a>Pendente
Cor: Amarelo

Descrição:

Ainda não executada.

-----
## <a name="concluída"></a>Concluída
Cor: Verde

Descrição:

Usuário confirmou execução.

-----
## <a name="atrasada"></a>Atrasada
Cor: Vermelho

Descrição:

Horário ultrapassado sem confirmação.

-----
# <a name="histórico"></a>9. Histórico
O sistema deve registrar:

- Atividade
- Data
- Horário planejado
- Horário executado

Exemplo:

Medicamento Planejado: 08:00 Executado: 08:03

-----
# <a name="configuração"></a>10. Configuração
Área restrita.

Permite:

- Criar medicamento
- Editar medicamento
- Excluir medicamento
- Criar atividade
- Editar atividade
- Excluir atividade
-----
# <a name="requisitos-não-funcionais"></a>11. Requisitos Não Funcionais
## <a name="performance"></a>Performance
Carregamento inicial inferior a 2 segundos.

-----
## <a name="responsividade"></a>Responsividade
Funcionar entre:

320px e 1920px.

-----
## <a name="usabilidade"></a>Usabilidade
Nenhuma funcionalidade crítica deve exigir mais que 2 cliques.

-----
## <a name="segurança"></a>Segurança
Dados armazenados localmente inicialmente.

Sem autenticação na primeira versão.

-----
# <a name="critérios-de-aceite"></a>12. Critérios de Aceite
CA001

Usuário recebe alerta no horário configurado.

CA002

Usuário consegue confirmar atividade.

CA003

Sistema registra confirmação.

CA004

Histórico exibe registros corretamente.

CA005

Interface permanece utilizável em dispositivos móveis.

CA006

Alarme de medicamento não encerra sem confirmação explícita.

-----
# <a name="escopo-da-v1"></a>13. Escopo da V1
Incluído:

- Dashboard
- Medicamentos
- Rotina diária
- Histórico
- Configuração
- Notificações
- Alarme persistente

Não incluído:

- Login
- Integração com WhatsApp
- Integração com smartwatch
- Sincronização em nuvem
- Inteligência artificial
-----
# <a name="arquitetura-recomendada"></a>14. Arquitetura Recomendada
Frontend:

- React
- TypeScript
- TailwindCSS
- Shadcn/UI

Persistência:

- LocalStorage

Gerenciamento de Estado:

- Zustand

Datas:

- date-fns

Notificações:

- Browser Notification API

Áudio:

- HTML Audio API
