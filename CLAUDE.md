# Fichas de Ordem Paranormal

Site estático para criar e usar fichas de Ordem Paranormal RPG. Leia o `README.md` antes de mexer no código.

## Projeto
- HTML, CSS e JavaScript puros, sem build e sem dependências externas. Não adicione bibliotecas, bundlers ou frameworks sem pedido explícito.
- Os dados ficam no navegador (`localStorage`). Não crie backend ou banco sem pedido.
- O código, os comentários e a interface são em português.
- Não reproduza texto do livro de regras. O projeto é uma ferramenta de fã, não oficial.

## Leitura de arquivos
- Antes de ler um arquivo inteiro, procure o trecho com busca (Grep) e leia só as linhas necessárias.
- `index.html` (cerca de 124 KB) e `DESIGN.md` (cerca de 20 KB) são grandes: leia por partes, com `offset` e `limit`, ou pesquise a seção que precisa.

## Escolha de modelo nos subagentes (ferramenta Agent)
O modelo principal da sessão é escolhido pelo usuário com `/model`. Não tente trocá-lo. Ao abrir um subagente, escolha o parâmetro `model` pela tarefa:

- **haiku**: buscar texto ou arquivos, listar, ler trechos, tarefas mecânicas e repetitivas.
- **sonnet**: edições localizadas, correção de bug com causa clara, escrita de testes, documentação.
- **opus**: mudanças que tocam vários arquivos, depuração de problemas difíceis, decisões de arquitetura, revisão de segurança.

Na dúvida, use sonnet.

## Esforço (`effort`)
- Não defina `effort` em subagentes a menos que o usuário peça explicitamente.
- Exceção: os agentes do redesign em `.claude/agents/` (`diretor-de-design`, `levantador`, `implementador`, `revisor`) já trazem `effort` no frontmatter por escolha do usuário. Mantenha esses valores e não passe outro `effort` ao chamá-los.

## Comunicação
- Ao delegar a um subagente, diga na resposta qual modelo usei e por quê, quando isso afetar custo ou qualidade.
