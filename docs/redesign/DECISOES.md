# Decisões do redesign

Uma linha por decisão: data · quem · decisão · motivo.

- 2026-11-29 · orquestrador · Baseline da Fase 0 feita num servidor local (`python3 -m http.server`) com o código da `main`, não em dossieop.com.br · a rede desta sessão bloqueia o domínio de produção (proxy 403); o site é estático e o código é o mesmo.
- 2026-11-29 · orquestrador · MCPs `shadcn`, `chrome-devtools` e `21st` e skills `web-design-guidelines` e `frontend-design` não existem nesta sessão (nuvem) · substituídos por: Playwright (métricas, emulação, overflow, alvos), axe-core injetado, auditorias próprias do site (`OP.ui.auditar*`), skill `impeccable` (critique/audit) e conhecimento de padrões WAI-ARIA APG. Registrar em `referencias-ui.md` o que foi consultado.
- 2026-11-29 · orquestrador · Fases 0 e 1 (só `docs/redesign/`) ficam na branch da sessão `claude/admiring-dijkstra-8k41r1` · a sessão só pode enviar para essa branch; a branch `redesign/ui-ux` nasce no início da Fase 2, depois do gate humano.
- 2026-11-29 · orquestrador · Screenshots (`evidencias/**/*.png`) não entram no git; relatórios e `checks.json` entram · centenas de PNGs pesariam dezenas de MB no repositório do site.
- 2026-11-29 · orquestrador · `docs` entrou no `.assetsignore` · sem isso o deploy publicaria o HTML de referência, as fixtures e as ferramentas como arquivos do site.
- 2026-11-29 · orquestrador · Fase 0.2 (criar as ferramentas de captura) delegada ao levantador com modelo sonnet, não haiku · escrever o capturar.mjs é escrita de código reutilizável (regra de modelos do CLAUDE.md); as verificações seguintes, que só rodam o script, voltam ao haiku.
- 2026-11-29 · orquestrador · A baseline da Fase 0 inclui a correção de bugs do commit `fde13f8` (itens equipados com bônus, RD automática, Bloqueio com efeitos, erro do `livro.js`) · a correção foi feita em paralelo, a pedido do usuário; a mudança visual se limita à seção "Quando equipado" no formulário do item.
