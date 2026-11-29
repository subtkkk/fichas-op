# Ferramentas de captura e verificação (redesign)

Tudo aqui é independente do site. Só `axe-core` está instalado (`npm i` nesta pasta); o `playwright` vem do ambiente (global).

## Servidor local (obrigatório)
    cd /home/user/fichas-op && python3 -m http.server 8765 --bind 127.0.0.1 &
Ao terminar: `pkill -f "http.server 8765"`. Sem Worker: o botão Conta fica oculto e `/api/*` dá 404 (esperado).

## Fixtures
`docs/redesign/fixtures/ficha-{nova,combatente,especialista,ocultista}.json` (ids `fx-*`). Regerar (modelo mudou):
    node /home/user/fichas-op/docs/redesign/tools/gerar-fixtures.mjs
A semente do localStorage está em `capturar.mjs` (função `semente`, chaves `op_idx_v2`, `op_f_<id>`, `op_prefs`).

## Capturar
Conjunto essencial (360x740, 390x844, 768x1024, 1280x800, 1440x900), todas as telas, tema escuro:
    node /home/user/fichas-op/docs/redesign/tools/capturar.mjs --saida /home/user/fichas-op/docs/redesign/evidencias/<etapa>/<tentativa> --viewports essencial --telas todas
Matriz completa da Fase 0 (299 capturas, ~5 min):
    node .../capturar.mjs --preset fase0 --saida .../evidencias/<etapa>/<tentativa>
Opções: `--base URL` (padrão http://127.0.0.1:8765/), `--viewports essencial|completa|390x844,1440x900`,
`--telas todas|principais|modais|prefixo1,prefixo2` (ex.: `ficha-combatente,modal-vital`), `--temas escuro,claro,contraste`,
`--paralelo 4`, `--sem-axe`, `--sem-testes`, `--fixtures pasta`.

## Saídas (na pasta de --saida)
`<tela>__<viewport>__<tema>.png` (DPR 1, reducedMotion, relógio fixo 2026-11-30), `checks.json`, `relatorio.md` (<=60 linhas).
Telas principais saem em página inteira (a dock/barra fixa aparece no meio nas capturas altas do celular); modais, toasts e rolagem saem só na janela.
`checks.json` por captura: console, requisicoesFalhas, overflow, alvos (<44, <24), textosPequenos (<12px), axe.graves, foco (25 Tab), titulos, fixos (topoPct/rodapePct), lcpMs, cls, dialogoRect; e `testes` (OP.runTests, 1x por execução).
Regressão: compare `checks.json` da etapa com o de `evidencias/fase0`.
