# Dívidas do redesign

| Origem | Defeito | Severidade | Onde | Sugestão / etapa |
|---|---|---|---|---|
| G1A t2, menor 2 | Faixa de avisos do celular não fecha em 320 px com selo, total, Histórico e status | menor | 02-arquitetura.md B.9.11, C.6.3, C.6.5 | Faixa numa linha só; em 320 o nome do teste corta primeiro, depois o selo abrevia; medir em 320×568. Brief da 04b. |
| G1A t2, menor 3 | Wireframe do Arquivo no desktop mostra status ao lado do aviso; a regra diz que o aviso ocupa a faixa inteira | menor | 02-arquitetura.md:573, :798 | No desktop o status fica à esquerda durante o aviso (regra prevalece sobre o desenho só se o status não couber). Brief da 03. |
| Ambiente | Só Chromium; Firefox e WebKit indisponíveis nesta sessão | menor | etapa 08 | Rodar a matriz em Firefox/WebKit numa máquina com os navegadores. |
| Ambiente | Conta, Compartilhar e conteúdo do livro sem Worker local | menor | todas | Conferir em tela com o Worker (`wrangler dev`) antes do deploy. |
| P-30 | Mostrador do pentagrama só em telas altas | menor | 02-arquitetura.md §4 | Dívida aceita pelo diretor e pelo revisor do G1A. |
| Etapa 01 t3 | Cartão do Arquivo: o rodapé quebra em 2 linhas a partir de 1352 px (botões abaixo da data) e o rótulo "ORIGEM · TRILHA" quebra em toda largura (coluna do `dt` fixa em 112 px; texto a 12 px mede 118,8 px) | menor | `css/style.css:3577`, `:3597-3606` | Etapa 03 (redesenha os cartões, C.2/C.6.2): rodapé e rótulo voltam a caber numa linha; ex.: `dt` ≥ 120 px e rever a largura do cartão ou dos botões. |
| Etapa 02 | `@media (max-width: 719px)` de `.livro-abas` (perto de `.livro-acao`, `css/style.css`) está sem a chave de fechamento: tudo que vem depois (limite de PE por turno, `.secao__cabecalho--testes`, `.testes__desloc`) fica aninhado no media e o arquivo termina com uma chave aberta (já no 0520742) | menor | `css/style.css`, fim do arquivo | Fechar a chave e conferir o desktop (as regras de `.vital__turno` passariam a valer em todas as larguras). Etapa 03 (mexe nos vitais). O bloco novo da 02 foi posto antes dele. |
