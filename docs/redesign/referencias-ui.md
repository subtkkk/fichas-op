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
