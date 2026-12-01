VEREDITO: APROVADO
TENTATIVA: 3 de 3
DEFEITOS:
1. [menor] §2, linha `capturar.mjs: avisos` (03-plano.md:42) contra a etapa 03, aceite (c) (03-plano.md:71) | evidência: depois da correção do defeito 6 da t2, a 03 mede "B.9.11 aceite (1) e (2) em 1024×768 e 1440×900". A checagem que mede isso (`elementFromPoint` no topo, meio e fim) continua marcada no §2 com "Primeira etapa que usa: 04b" e "Pronta antes de: 04b". Por isso as "ferramentas da 03" do §5 não a incluem. | correção esperada: no §2, mudar essa linha para "03 | 03" (ou abrir uma linha só com o aceite (1) e (2) no desktop, pronta antes da 03).
2. [menor] Definição de bloco de tokens (03-plano.md:32) contra o §1, Identidade, "hoje são 2 fora" (03-plano.md:14) | evidência: a nova definição conta como bloco de tokens "regras que só declaram propriedades personalizadas (`--*`)". `.painel--defesa { --cor-painel: #a6b8cc; }` (css/style.css:5678-5680) é uma regra assim. Então o hex de :5679 fica dentro de um bloco, e hoje só sobra 1 fora (:14089). A cláusula também abre uma brecha: qualquer `.x { --y: #hex }` novo passaria na regra de identidade. | correção esperada: restringir essa cláusula a seletores de tema (`[data-elemento]`, `[data-tema]`) e manter :5679 como hex fora do bloco (são 2, como diz o §1); ou corrigir a contagem para 1 e dizer, na regra de identidade, que hex novo em regra de componente conta como fora.
3. [menor] Tabela de funções por etapa: Jogo 23 no celular sem etapa antes da 07 (03-plano.md:59-61) | evidência: o Jogo 23 entrou na 03 só para o desktop. A 04b cria a faixa de avisos do celular (03-plano.md:73), mas a linha da 04b na tabela (:61) não traz o Jogo 23. A meta no celular é "Faixa de avisos, texto (0)" (02-arquitetura.md:245). | correção esperada: pôr "Jogo 23 (celular)" na linha da 04b.

Conferência dos 6 defeitos da t2:
- Defeito 1: resolvido. Na 02, Jogo 9 e 10 cumprem a meta só em 1440×900 (03-plano.md:58 e aceite (a) :70). Na 04a entram 7, 8, 9, 10 e 14 (:60). Isso confere com A.10 (02-arquitetura.md:229-236: celular 2 → 1).
- Defeito 2: resolvido. A sombra conta todo comprimento literal que não seja um token inteiro, inclusive as declarações em várias linhas. O tamanho de fonte inclui o atalho `font:`. Rodei os greps da §3.1: 82 linhas de sombra mais as 4 em várias linhas (:1000, :1010, :2533, :3426), e 212 de `font-size` mais 182 de `font:`. As contagens conferem.
- Defeito 3: resolvido. O bloco de tokens agora se define por seletor (`@property`, `:root`, `:root[data-*]`, inclusive dentro de @media, e temas), com parser de blocos. O `:root[data-fonte]` (:11075-11078) entrou na lista fechada de exceções. Espaçamento tem grep e contagem: 984, que confere. Fica a ressalva do menor 2.
- Defeito 4: resolvido com alternativa equivalente. A exceção do E11 está no §1, Diff mínimo (:18). Ela nomeia a 02 e a 04a, diz que o teste é reescrito no mesmo commit e que o total de testes não cai. O texto confere com js/tests-etapa10.js:879-883.
- Defeito 5: resolvido. O §5 (:113) põe "ferramentas da etapa → etapa" para 03, 04a, 04b, 05, 06 (baseline de INP) e 08 (Lighthouse). Fica a ressalva do menor 1.
- Defeito 6: resolvido. A 03 cria a casca da faixa de avisos do desktop, com `js/ui-app.js` restrito ao lugar dos avisos e ao status em repouso. O Jogo 23 entrou na 03. A 04b ficou com o celular, o tablet, a paisagem, os avisos com ação e a fila de Desfazer. Fica a ressalva do menor 3.

REGRESSÕES:
- Dados: ok. Nada no plano toca o modelo nem `op_prefs`. A ida e volta continua na 01 e na 08.
- Funções: ok. O pager e o dock ficam até a 04a. A troca de página no celular não piora entre a 02 e a 04a, e o E11 é reescrito sem baixar o total de testes.
- Identidade: ok. A regra de hex e a de `backdrop-filter` continuam; a brecha da cláusula `--*` está no menor 2.
- Coerência entre §1, §2, §3, §3.1 e §5: ok, salvo os menores 1 e 3. A §3.1 bate com o aceite (b) da 01, e o §5 bate com o §2.
- Tabela de etapas: as 11 linhas (cabeçalho, separador e etapas 01 a 08) têm 6 colunas. Conferi contando as barras sem as escapadas (`\|`) e sem o código entre crases.
- Arquitetura: ok. O desvio P-04 continua justificado (DECISOES.md). A divisão da meta de A.10 segue o destino que cada etapa cria.
- Invioláveis: ok. O plano não prevê deploy nem push e não põe dependência nova no site.
- Integridade: `git status --porcelain -- . ':!docs/redesign'` está vazio. O diff df83b0d..HEAD só mexe em docs/redesign/03-plano.md; DECISOES.md não mudou.
- `/web-design-guidelines`: não se aplica, porque o objeto é um documento de plano.

DÍVIDAS (só na tentativa 3):
- Menor 1: alinhar no §2 a etapa e o prazo da checagem `capturar.mjs: avisos` com a 03.
- Menor 2: restringir a cláusula "regras que só declaram `--*`" aos seletores de tema, ou corrigir a contagem de hex fora para 1 e fechar a brecha na regra de identidade.
- Menor 3: pôr o Jogo 23 (celular) na linha da 04b da tabela de funções.
Os três podem ser corrigidos no brief da etapa correspondente (01, 03 e 04b) sem reabrir o plano.

ALERTA DE PARADA: nenhum.
