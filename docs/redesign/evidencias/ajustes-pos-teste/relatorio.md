# Ajustes pós-teste no celular

- Cartões recolhíveis: Origem, Classe e Trilha (Agente) e cada ritual; fechados por padrão, `button` com `aria-expanded` e `aria-controls`, alvo de 44 px, estado só da tela; papel sai aberto.
- Ordem das páginas e dos atalhos 1–9: Agente, Resumo, Perícias, Habilidades, Rituais, Inventário, Combate, Biografia, Rolagens (abas, Ir para, teclas, Ajuda, DESIGN.md, README).
- Sem Sanidade: PV e PD em duas colunas iguais no cabeçalho preso (celular e tablet).
- Testes: `OP.runTests()` 656/656 em 390x844 e em 1440x900; `ida-e-volta.mjs` 0 diferenças; `contar-literais.mjs` 0 fora; `impressao.mjs` 0 diferenças contra o commit anterior à mudança.
- Capturas: `agente-fechados-*`, `agente-aberto-*`, `rituais-fechados-*`, `rituais-aberto-*`, `vitais-3-*`, `vitais-2-sem-sanidade-*`, `vitais-*-tablet-820`, `abas-*` (390 e 1440).
