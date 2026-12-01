# Campanhas: decisões tomadas na implementação

Lacunas do `PLANO.md` resolvidas com a opção mais simples e segura.

- Nome: caracteres de controle viram espaço antes de juntar espaços em sequência; descrição: CRLF e CR viram LF, os outros controles (menos tab e quebra de linha) saem, e o texto é aparado nas pontas.
- `PATCH` sem nenhum campo reconhecido dá 400 ("Nada para alterar."); campos fora da lista (`mestre_id`, `convite`, `id`…) são ignorados.
- `POST /api/campanhas` ignora `fichas_abertas`: a chave sempre começa desligada.
- Os limites de 10 campanhas, 20 jogadores, 50 participações e 30 fichas são conferidos dentro do próprio `INSERT … SELECT … WHERE (SELECT COUNT(*)) < N`, para dois pedidos simultâneos não passarem do limite.
- O corpo é lido em fluxo e o pedido para assim que passa do limite (300.000 bytes nas campanhas, 2.000 em `POST …/fichas`), mesmo sem `content-length`.
- Sem nome de usuário no banco, o nome exibido do mestre ou do dono é "Jogador", como no link de ficha.
- `GET /api/convites/<token>` com token fora do formato dá 404 sem consultar o banco; com as tabelas ausentes e token no formato, dá 503.
- `ref` presente em `…/convite/<x>` ou `…/sair/<x>` dá 400 (formato inválido), não 404.
- Gerar link novo não muda `atualizado_em` da campanha (o convite não é conteúdo).

## Cliente (passos 4 a 7)

- `#/campanha/<id>/ficha/<ref>` já é uma rota válida em `lerRota`, mas até o passo 9 ela só cai em `#/campanha/<id>` (a abertura da ficha só para ler entra no passo 9).
- A lupa do Ir para no topo são dois botões com o mesmo nome "Ir para" e a mesma ação (`data-ir-para-lupa`): um na barra superior (telas fora da ficha) e outro na linha de identidade (ficha), porque a barra some na ficha. Os dois têm 44 px; o Ctrl K, o `/` e o botão do computador não mudam.
- Na navegação inferior de 5 itens o `gap` é 0 e o respiro lateral é `--e1`: o rótulo "Campanhas" mede 65 px a 12 px e não cabia nos 64 px que sobravam em 390 px. Em 320 px ele ainda corta com reticências (o nome acessível segue inteiro).
- Editar campanha só manda `banner` se a pessoa escolheu ou removeu a imagem; o resto do corpo vai sempre (`nome`, `descricao`).
- Imagem de banner lida do disco: até 15 MB (como o retrato); o que sai da redução precisa passar em `bannerValido` ou a janela avisa.
- A caixa de erro da janela Nova/Editar campanha usa `role="status"` (o teste E10 reserva `role="alert"` a Morrendo, Enlouquecendo e erro de armazenamento).
- O link "Todas as campanhas" some na tela de convite (coluna de leitura de 720 px, como no wireframe do §7.4).

## Cliente (passos 8 a 10)

- `OP.campanhas.atualizar` passou a ser exportada (já existia por dentro): a tela a chama depois de adicionar ou tirar uma ficha. Se uma leitura já está em andamento, ela marca "repetir" e roda de novo ao terminar, para uma mudança recém-feita não esperar 15 s.
- O cartão só é redesenhado quando algo mudou (ref, rev, nome, dono, estado do resumo); a cada leitura só o "Atualizada há …" é refeito. Quem estava com o foco num cartão ou no Tirar da campanha continua nele.
- Antes de os vitais chegarem o cartão mostra só o nome e o monograma de letras (a classe e o NEX aparecem com o resumo).
- Excluir campanha fica só na janela Editar campanha (passo 6), com a confirmação do §8; a tela da campanha não ganhou um segundo botão.
- A janela Adicionar ficha sem ficha neste navegador reaproveita `data-acao-app="nova-ficha"`; o botão fecha a janela e o Arquivo cria a ficha.
- Dívida (revisão): `GET /api/campanhas` manda o banner inteiro de cada campanha; se a lista ficar pesada, criar um endpoint próprio do banner (`/api/campanhas/<id>/banner?v=`).
- Conta no topo do celular e do tablet (pedido do usuário): botão de ícone de 44 px ao lado da lupa na barra superior (Central, Arquivo, Campanhas), só com o Worker; abre o mesmo diálogo da Conta. Na ficha continua pelo Ir para (a linha de identidade já tem Verificações, Ações e a lupa).
- Banner com proporção fixa 3:1 (pedido do usuário): o cliente recorta o centro e salva até 1200 × 400; lista, capa (até 960 × 320 no desktop) e prévia em 3:1; a janela informa a proporção e um tamanho de exemplo. Banners já salvos com outra proporção aparecem recortados no centro em 3:1 (object-fit: cover).
