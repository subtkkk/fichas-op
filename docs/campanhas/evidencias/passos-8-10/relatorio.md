# Campanhas, passos 8 a 10: relatório

Servidor local (`worker/tests/servidor-local.mjs`) e `docs/campanhas/tools/roteiro.mjs` (Playwright/Chromium, um contexto por pessoa: `rafa` mestre, `marina` e `dante` jogadores), em 390×844 (toque) e 1440×900. Capturas nesta pasta (`*-celular-390x844.jpg`, `*-desktop-1440x900.jpg`, `16-navegacao-320x568.jpg`).

## Testes

| Verificação | Resultado |
|---|---|
| Roteiro §9.3, 390×844 e 1440×900 (com `--estatico` para o passo sem Worker) | 72 de 72 conferências em cada |
| `node --disable-warning=ExperimentalWarning --test worker/tests/worker.test.mjs` | 34 de 34 |
| `OP.runTests()` (com Worker, 390 e 1440, e sem Worker) | 668 de 668 |
| `docs/redesign/tools/contar-literais.mjs css/style.css` | 0 fora dos blocos, em todas as categorias |

## O que o roteiro confere

- Mestre cria a campanha com banner e descrição; painel Convite com o link, Copiar ("Link copiado.") e interruptor desligado.
- Marina entra pelo link e cai em `#/campanha/<id>`; sem "Salvar na conta" a janela mostra o bloqueio e **Ligar e continuar**; a ficha entra com retrato, vitais PV/PE/SAN, "SUA FICHA" e "Atualizada há …"; ficha já adicionada fica desativada ("Já está na campanha").
- Mestre vê o cartão, abre a ficha só para ler (faixa "Somente visualização", campos desativados, sem "Salvar uma cópia", sem Duplicar/Excluir) e volta pela faixa; Ações da ficha e Ir para trazem "Voltar à campanha".
- Dante: com a chave desligada lê "(1 ficha)" e não vê cartões (o endereço da ficha de Marina volta à campanha); com a chave ligada vê as duas, abre a de Marina só para ler, o Voltar do navegador funciona, a própria abre editável. O mestre vê as duas em ordem alfabética (Marcos Valente, Rafael Moura).
- Rede: sem mudança, a cada 15 s só a lista é lida (nenhuma ficha baixada); fora da campanha o acompanhamento para; o PV novo de Marina chega ao cartão do mestre em ~9 s.
- Tirar da campanha (foco no cartão seguinte ou no título Fichas), Sair, Gerar link novo (o antigo mostra "Este convite não existe mais"), convite sem login (prévia e `op_voltar` gravado), Excluir campanha (quem abre depois lê "Campanha não encontrada").
- Link de ficha antigo (`#/compartilhada/…`): faixa "Ficha de Marina." com Salvar uma cópia e Sair; Sair leva à Central.
- Medições em 320×568, 390×844, 768×1024, 844×390, 1024×768 e 1440×900 (lista e campanha): 0 px de rolagem horizontal; `auditarTitulos`, `auditarAcessibilidade` e `auditarAlvosToque` sem falhas.
- Navegação inferior com 5 itens em 320 (e 390, 768 e 844×390): todos os rótulos, inclusive "Campanhas", cabem inteiros a 12 px, com itens de 55 px de altura e no mínimo 47 px de largura. A correção é `flex: 1 1 auto` nos itens só abaixo de 360 px.

## Pendências e observações

- Não rodei o axe nesta etapa (a Fase 4–7 já tinha 0 graves); as auditorias do próprio site (acima) passaram.
- Teclado virtual real e Safari/iOS não foram testados.
- O roteiro depende do Playwright global; o banco do servidor local é em memória, então repita com o servidor reiniciado entre os dois tamanhos.
