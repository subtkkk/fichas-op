# Pausa (2026-11-29)

O usuário pediu pausa durante a etapa 02, tentativa 1.

- O site na branch está no estado aprovado da etapa 01 (tag local `redesign-etapa-01`; site igual a `a546fd0`).
- `etapa-02-t1-parcial.patch`: o que o implementador tinha feito quando foi interrompido (`index.html`, `js/ui.js`, `js/ui-fichas.js`; nenhum teste rodado, nenhuma revisão). **Não está aplicado.** Ao retomar, a etapa 02 recomeça da tentativa 1 com o brief `briefs/etapa-02.md`; o patch pode servir de ponto de partida (`git apply docs/redesign/pausa/etapa-02-t1-parcial.patch`), mas precisa passar por todo o protocolo.
- Ferramentas prontas para a 02: `tools/roteiro-a10.mjs` (+ `rotas-a10.json`), baseline em `evidencias/baseline/a10*.json`.
- Para retomar: "retome o redesign a partir da etapa 02" (o estado está em `STATUS.md`, `DECISOES.md`, `DIVIDAS.md` e `03-plano.md`).
