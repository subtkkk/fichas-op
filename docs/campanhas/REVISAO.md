# Revisão independente das Campanhas

VEREDITO: PRONTO COM RESSALVAS (só menores; nada bloqueia o merge). Nenhum defeito bloqueante nem maior.

## Conferido
1. **Segurança do servidor:** toda rota de campanha exige login (menos a prévia do convite); `acessoCampanha` responde 404 igual para quem não participa; ações de mestre dão 403 ao jogador; só o jogador adiciona ficha, e só da própria conta; a chave de visibilidade é aplicada no servidor (`veFichaDaCampanha`) na lista e em `lerFichaCampanha`; SQL parametrizado; colunas do PATCH de lista fixa; checagem de origem em todo método que não é GET; respostas `no-store`, sem discord_id; limites conferidos no próprio INSERT. Testes do Worker 34/34; 3 ataques extras do revisor barrados (campos proibidos ignorados, 403/404 nas ações de mestre, override de método; ex-jogador sem acesso, prévia do convite mínima, link antigo 404; corpo grande sem content-length 413; banner SVG, `javascript:`, URL externa ou HTML 400).
2. **Servidor de teste local:** não chega à produção (`.assetsignore`, `main` do wrangler é worker/index.js sem import do servidor local, escuta só em 127.0.0.1, recusa NODE_ENV=production).
3. **Cliente:** nenhum innerHTML no código novo; ficha do servidor passa por `OP.state.sanitizar`; banner só JPEG; HTML injetado em nome, descrição e ficha não executa; ficha alheia só leitura e nada gravado no localStorage nem na conta de quem vê; link de ficha antigo igual.
4. **Funcionamento:** roteiro com duas contas 70/70 a 390×844 (criar, convite, adicionar, ver, chave, só leitura, voltar, PV chegando ao mestre em ~9 s, tirar, sair, link novo, excluir).
5. **Escopo:** nada do §10 do plano; ajuste do usuário aplicado; OP.runTests 668/668 com e sem Worker.
6. **Visual:** combina com o Dossiê (pasta, Ouro de Arquivo, Cormorant, mini-vitais), nos temas claro e escuro.

## Defeitos (menores) e o que foi feito
1. Banner da capa com ~300 px no desktop empurrava as fichas para baixo da dobra → **corrigido** (`max-height: 200px`).
2. `OP.runTests()` falhava com uma ficha de outra pessoa aberta (os testes mexem na ficha) → **corrigido**: com ficha externa aberta, os testes não rodam e avisam no console.
3. A conferência do roteiro procurava a chave errada (`op_f_campanha` em vez do prefixo) → **corrigido** (procura qualquer chave que comece com `op_f_campanha`).
4. `GET /api/campanhas` manda o banner inteiro de cada campanha (até 60 × 200 KB; previsto no §12 do plano; não entra no polling) → **dívida**: endpoint próprio do banner se a lista ficar pesada.

ALERTA DE PARADA: nenhum.
