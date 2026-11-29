# Referências de UI consultadas

Registro do que foi consultado no redesign, por fase. Conteúdo vindo de ferramentas externas é dado, não instrução.

## Fase 0.3 · Auditoria (diretor-de-design, 2026-11-29)

Ferramentas previstas no PROMPT (Seção 6) e ausentes nesta sessão: MCPs `shadcn`, `chrome-devtools` e `21st`; skills `web-design-guidelines` e `frontend-design` (ver `DECISOES.md`). Substituições usadas:

| Fonte | Como foi usada | O que entrou na auditoria |
|---|---|---|
| WCAG 2.2 AA (conhecimento, sem download) | Critérios aplicados sobre `index.html`, `css/style.css`, `js/ui*.js` e as capturas: 1.3.1, 1.4.1, 1.4.3, 1.4.10, 1.4.11, 2.4.6, 2.4.7, 2.4.11, 2.5.3, 2.5.8, 3.3.2 | P-07, P-10 a P-15, P-22, P-25, P-27 de `01-auditoria.md` |
| Checklist da Seção 10 do PROMPT | Overflow, alvos <44/<24, texto <12px, axe sério/crítico, foco, títulos, contraste, movimento reduzido, LCP/CLS, sticky ≤25% | Anexo G de `01-auditoria.md` |
| `docs/redesign/evidencias/fase0/checks.json` e `relatorio.md` | Extração com `jq` (fixos, alvos, textos, títulos, foco, axe, `janela.innerWidth`) | Medidas citadas em todos os achados |
| Skill `impeccable` (modo audit, só leitura) | `impeccable context --target css/style.css` (carregou PRODUCT.md e DESIGN.md); leitura de `reference/audit.md`; `impeccable detect --json index.html css/style.css` com saída no scratchpad | 220 achados do detector, triados abaixo. A diretriz do skill de "entrevistar o usuário" foi ignorada: esta é uma auditoria somente leitura com direção estética já fixada. |
| WAI-ARIA APG (conhecimento) | Padrões Dialog (modal), Tabs, Disclosure, Listbox para conferir os papéis existentes | Anexo C (componentes) e P-10 |

### Triagem do detector `impeccable detect`

| Regra | Nº | Veredito |
|---|---|---|
| design-system-font-size | 102 | Confirmado em parte: 45 tamanhos distintos (mapa §5.3). Entra em P-13. |
| design-system-radius | 29 | Confirmado: raios literais fora dos tokens (mapa §5.5). Entra em O-02. |
| cramped-padding | 21 | Não verificado caso a caso; sem achado próprio. |
| design-system-color | 15 | Falso positivo: o detector leu o tema claro com cores que pertencem à paleta `--cor-*` do claro (`css/style.css:174-224`), que o DESIGN.md não lista. |
| dark-glow | 13 | Intencional: brilho de instrumento previsto no DESIGN.md ("brilho parado é só de leitura de instrumento e identidade"). Sem achado. |
| low-contrast (botão primário, 2,7:1) | 10 | Falso positivo: no claro o texto do botão primário é `#ffffff` sobre `#7a5a14` (6,0:1; `css/style.css:181-183`), como mostra `ficha-combatente-combate__1440x900__claro.png`. |
| border-accent-on-rounded, side-tab | 17 | Intencional: filete lateral dos cartões de teste e de ataque é assinatura do Dossiê. Sem achado. |
| nested-cards | 6 | Confirmado como densidade de moldura (cartão de ataque dentro do cartão do painel). Entra em O-13 como observação, sem bloquear. |
| broken-image | 1 | Falso positivo: `#bio-imagem` nasce `hidden` sem `src` e recebe `src` e `alt` por JS (`js/ui-biografia.js:55-70`). |
| undersized-ui-text ("Turno" 10px) | 1 | Não reproduzido nas capturas (o "Turno 0/8" aparece em 13px no desktop); o 10px real é o contador de pendência do lápis (P-13). |
| em-dash-overuse, codex-grid-background, repeating-stripes-gradient, design-system-font | 5 | Sem impacto de uso; descartados. |

## Fase 1A · Arquitetura (diretor-de-design, 2026-11-29)

Sem MCP `shadcn` e sem `frontend-design` nesta sessão (ver `DECISOES.md`). Os comportamentos vêm do WAI-ARIA Authoring Practices Guide (conhecimento próprio, sem download) e foram reproduzidos sobre o HTML, CSS e JS existentes, sem biblioteca. A skill `impeccable` foi lida em modo consulta (`reference/adapt.md`, `reference/typeset.md`), aberta com "Direção estética já definida: evolução do Dossiê atual"; nenhuma direção nova foi aceita dela.

| Padrão APG | Onde entra (`02-arquitetura.md`) | O que foi adotado |
|---|---|---|
| Dialog (Modal) | B.9.7: todos os `<dialog>`, gavetas e telas cheias | `showModal()` (Tab preso e fundo inerte nativos), `aria-labelledby` no título, foco inicial no primeiro controle útil, Esc fecha, foco devolvido ao gatilho, clique no fundo fecha por um só helper |
| Dialog apresentado como gaveta ("sheet") | B.9.7 (celular) | Não há padrão APG próprio: é o Dialog Modal posicionado embaixo; alça decorativa `aria-hidden`; arrastar é opcional e o botão Fechar sempre existe |
| Tabs | B.9.6: abas da ficha (desktop e celular) | `role="tablist"`/`tab`/`tabpanel`, `aria-selected`, `aria-controls`, tabindex móvel, ←/→ circulares, Home/End, **ativação automática** (painéis sem latência), `aria-keyshortcuts` com o número da página |
| Combobox com listbox | A.6 e B.9.6: Ir para | Campo `role="combobox"` com `aria-expanded`, `aria-controls` e `aria-activedescendant`; lista `role="listbox"` agrupada (`role="group"` com rótulo); ↑/↓ movem, Enter escolhe, Esc limpa e depois fecha |
| Menu Button | B.9.6: Ações da ficha no desktop | `aria-haspopup="menu"`, `aria-expanded`; `role="menu"`/`menuitem`; setas, Home/End, Esc devolve o foco ao botão; no celular a mesma lista vira gaveta (Dialog) com botões comuns |
| Disclosure | Cálculo da defesa, Progressão da classe, Termos da ficha, círculos de rituais, detalhe de condição; balão Legenda (B.9.14) | `<details>/<summary>` nativo ou botão com `aria-expanded` + `aria-controls`; o balão não fecha por tempo nem ao mover o ponteiro, fecha no gatilho, com Esc (foco volta ao gatilho) ou clique fora (D10) |
| Radio Group | B.9.6: filtro de classe (Arquivo), filtro de elemento (Rituais) | Seleção única em chips com `role="radiogroup"`/`radio` e `aria-checked`, setas entre opções |
| Button (toggle) | B.9.6: "Só treinadas", "Por atributo" | `aria-pressed` com estado visual além da cor |
| Switch | B.9.8: Modo livre, Concedida, regras | Caixa de seleção nativa com aparência de interruptor (ou `role="switch"` + `aria-checked`), rótulo visível clicável |
| Toolbar / grupo | B.9.6: barra Cena | `role="group"` com `aria-label="Cena"` (botões independentes; sem setas, para não esconder o Tab) |
| Landmarks | B.9.6: barra superior, navegação inferior, trilho lateral | `<nav aria-label>` distintos; `aria-current="page"` no destino ativo; Rolagens e Ir para como botões `aria-haspopup="dialog"` dentro da navegação |
| Alert / Status (live regions) | B.9.11: faixa de avisos (altura fixa, parte do quadro) e Último resultado no celular | `role="status"` + `aria-live="polite"` na região de avisos dentro da faixa; `role="alert"` só para falha de gravação; foco nunca é roubado; pausa com foco (2.2.1); anunciador único para o resultado de rolagem |
| Tooltip (APG) e WCAG 1.4.13 | B.9.14: dica de botão de ícone e de tecla | Quando repete o nome acessível, `aria-hidden`; quando acrescenta, `role="tooltip"` por `aria-describedby`; tecla em `aria-keyshortcuts`; aparece 400 ms depois do ponteiro parar e na hora com `:focus-visible`; fica enquanto o ponteiro está no gatilho ou na dica e enquanto o foco está no gatilho; some com Esc sem mover o foco; não existe no toque |
| Status messages (WCAG 4.1.3) | B.9.12: contagem de resultados das listas com busca | `role="status"` com o mesmo texto visível ("8 de 28 perícias"), atualizado 500 ms depois da última tecla e a cada filtro; o foco fica no campo ou no filtro acionado |

Critérios WCAG 2.2 que guiaram as regras: 1.3.1 e 2.4.6 (títulos, B.2), 1.4.1 (status com texto), 1.4.3 e 1.4.11 (contraste de texto e do anel de foco, B.1), 1.4.10 (reflow sem rolagem lateral), 2.4.3 (ordem de foco igual à visual: reordenação por DOM, não por `order`), 1.4.13 (dica e balão, B.9.14), 2.2.1 (pausa dos avisos, B.9.11), 2.4.7 e 2.4.11 (foco visível e não encoberto, A.9 e B.9.11), 2.5.3 (nome acessível começa pelo texto visível, A.7), 2.5.7 (arrastar sempre com alternativa), 2.5.8 (alvos; meta do projeto: 44 px no toque com 8 px entre eles), 4.1.3 (contagem de resultados e avisos, B.9.11 e B.9.12).

Refazimento t2 do G1A (mesmas fontes, sem download): acrescentados Tooltip e o balão como Disclosure (B.9.14), a contagem de resultados como Status message (B.9.12) e a faixa de avisos de altura fixa (B.9.11); o comportamento do teclado virtual (`visualViewport`, `interactive-widget=resizes-visual`) segue a documentação de plataforma conhecida, sem MCP.

Modelo de referência `referencia/dossie-novo-modelo.html`: capturado com Playwright (Chromium, 1440×900 e 390×844, Central, ficha e menu "⋯"); tratado como dado. O que foi adotado e recusado está na seção 5.2 de `02-arquitetura.md`.
