# Campanhas, passos 4 a 7: relatório

Servidor local (`worker/tests/servidor-local.mjs`, porta 8787) + Playwright/Chromium. Cada capa de cena foi vista em 390×844 (celular, toque) e 1440×900. Capturas nesta pasta (JPEG, tema escuro nas que têm fichas locais, claro nas outras).

## Testes

| Verificação | Resultado |
|---|---|
| `node --disable-warning=ExperimentalWarning --test worker/tests/worker.test.mjs` | 34 de 34 |
| `OP.runTests()` com Worker (390 e 1440) e sem Worker (`python3 -m http.server`) | 668 de 668 (eram 656; +12 de `js/tests-campanhas.js`) |
| `docs/redesign/tools/contar-literais.mjs css/style.css` | 0 fora dos blocos, em todas as categorias |
| Central e Arquivo (HTML da vista, 390 e 1440, 4 fichas semeadas) antes e depois dos passos | idênticos (só muda o `datetime` do carimbo) |
| Sem Worker | itens "Campanhas" da barra e da navegação inferior `hidden`; Ir para sem "Campanhas"; `#/campanhas` mostra "As campanhas precisam do servidor…"; resto igual |
| Rolagem horizontal em 320×568, 390×844, 768×1024, 844×390, 1024×768 e 1440×900 (lista, campanha, convite, janela) | 0 px |
| `OP.ui.auditarTitulos`, `auditarAcessibilidade`, `auditarAlvosToque` nas mesmas telas e tamanhos | 0 falhas no celular e tablet; no computador os alvos de 36 a 38 px são os mesmos do Arquivo (barra e botão primário), sem toque |
| axe (graves e críticas) nas mesmas telas | 0 |

## O que foi conferido no navegador

- **Navegação:** celular e tablet com Central · Arquivo · Campanhas · Ficha · Rolagens (68 px por item em 390; 54 px em 320, onde "Campanhas" corta com reticências) e a lupa "Ir para" de 44 px no topo (barra fora da ficha, linha de identidade na ficha); a lupa abre o Ir para, que lista Campanhas. Paisagem baixa: trilho com os mesmos 5 itens.
- **Rotas:** `#/campanhas`, `#/campanha/<id>`, `#/convite/<token>` abrem a vista certa, com título da aba, foco no H1 e `aria-current` no item; formatos inválidos voltam a `#/campanhas` com o aviso; Voltar do navegador funciona.
- **Criar campanha:** nome vazio mostra "Aviso: dê um nome à campanha." com o foco de volta no campo; banner PNG de 3200×1400 com ruído sai como JPEG de ~109 mil caracteres (limite 200 mil); sem banner também cria; depois de criar vai para a campanha e avisa "Campanha criada…". Editar (remover banner, nome com espaços) e Excluir (confirmação de perigo) funcionam; Esc devolve o foco ao botão que abriu.
- **Lista:** blocos com banner ou estandarte, selo MESTRE ou "Mestre: <nome>", grade de 1, 2 e 3 colunas, ordem alfabética, estados vazio e sem login.
- **Convite:** sem login mostra a prévia e o botão; o clique grava `op_voltar` com `#/convite/<token>`; a volta do login (`/dev/entrar/marina?volta`) leva ao convite, entra sozinha, troca o hash por `#/campanha/<id>` e avisa; o mestre abrindo o próprio link cai na campanha; quem já é jogador também; link novo invalida o antigo ("Este convite não existe mais…"); token inválido mostra a mensagem.

## Pendências para os passos 8 a 10

- Tela da campanha: painel Convite, interruptor, cartões de ficha, Adicionar ficha, Tirar, Sair, Excluir pelo jogador e atualização de 15 s (a camada `OP.campanhas.acompanhar` já existe, sem tela).
- Abrir a ficha pela campanha (`#/campanha/<id>/ficha/<ref>` hoje cai na campanha).
- README (contagem de testes: 668), `DESIGN.md`, `worker/LEIA-ME.md` e o roteiro `docs/campanhas/tools/roteiro.mjs`.
- Não foi possível testar o teclado virtual real; a janela usa as mesmas listas do bloco 33 da Conta.
