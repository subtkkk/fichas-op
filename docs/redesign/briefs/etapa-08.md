# Brief · Etapa 08 · Final (plano encurtado)

**Implementador:** sonnet, esforço do frontmatter. **Tentativa:** única; commits intermediários "etapa 08 (parcial N)" e o final `etapa 08`. Sem push. Depois: revisão final do diff completo (revisor) com a checagem de fidelidade ("é o Dossiê, só mais maduro?").

## OBJETIVO
Fechar o redesign: corrigir as **dívidas maiores** que ainda estão abertas em `docs/redesign/DIVIDAS.md`, rodar a matriz completa contra a baseline e escrever o relatório final curto.

## ESCOPO
1. **Dívidas maiores** (as que o `DIVIDAS.md` marca como "maior" e que não foram resolvidas nas etapas 04 e 05), no mínimo:
   - faixa do agente sem reticências em origem/trilha a 1440 (etapa 03, defeito 2);
   - nomes dos testes inteiros na coluna A em 1024, 1280 e 1600 (etapa 03, defeito 5);
   - conteúdo livre ≥ 55% com toque a 1024×768 (etapa 03, defeito 3);
   - as maiores que a revisão da etapa 04 e a da 05 deixarem;
   - menores de uma linha da revisão da 05: apagar a marca da fila de Desfazer quando o aviso expira (`js/ui.js`); nome acessível dos vitais "PV 31/72" sem espaço (`js/ui-dossie.js`); dica de "Editar perícias" sem cruzar o `.selo-cond` a 1280.
   Dívidas menores: só as de uma linha e sem risco (ex.: busca do Ir para no meio da palavra; status alinhado à ficha a 2560). O resto fica listado no relatório final como pendente.
2. **Matriz completa** (`capturar.mjs --preset fase0`, todos os viewports) e `comparar.mjs` contra `docs/redesign/evidencias/baseline`; `roteiro-a10.mjs` nos dois viewports; `ida-e-volta.mjs`; `impressao.mjs --comparar`; `contar-literais.mjs`; `OP.runTests()`. Lighthouse só se rodar sem instalar nada no site; se não, dívida de ambiente. Saída em `docs/redesign/evidencias/etapa-08/`.
3. **`docs/redesign/RELATORIO-FINAL.md`** (≤ 1 página): o que mudou por etapa; antes/depois das telas-chave (caminhos das capturas da baseline e da 08, celular e desktop); matriz de descoberta final (quantas das 66 dentro da meta); dívidas abertas (resumo do `DIVIDAS.md`); decisões que merecem atenção humana; como reverter (tags locais e hashes do `STATUS.md`); como fazer o deploy **quando o humano decidir** (não fazer). Atualize `STATUS.md`.

## ARQUIVOS PERMITIDOS
Os do site necessários às dívidas (nunca `js/state.js`, `js/fichas.js`, `js/storage.js`, `js/prefs.js`), `DESIGN.md`, `README.md` (só a seção Design e a contagem de testes), `docs/redesign/`.

## PROIBIDO
Funções novas; dados salvos; cor nova; texto do livro; dependência no site; push; deploy; `wrangler`.
