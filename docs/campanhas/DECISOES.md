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
