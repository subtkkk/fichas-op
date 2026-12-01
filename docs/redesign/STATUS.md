# Status do redesign

| Fase/etapa | Situação | Tentativas | Tag | Observação |
|---|---|---|---|---|
| 0.1 Mapa do código | concluída | 1 | — | levantador (haiku); 703 linhas |
| 0.2 Capturas e baseline | concluída | 1 | — | levantador (sonnet); 299 capturas, só Chromium; Conta/Livro/Compartilhar não verificáveis sem Worker |
| 0.3 Auditoria | concluída | 1 | — | diretor-de-design (opus); 1 bloqueante, 14 maiores, 17 menores |
| 0.4 Revisão da auditoria (G0) | APROVADO na t2 | 2 | — | revisor |
| 1A Arquitetura (G1A) | APROVADO na t2 (3 menores → DIVIDAS/DECISOES) | 2 | — | diretor-de-design + revisor |
| 1B Plano (G1B) | APROVADO na t3 (t1 e t2 REFAZER; 3 menores da t3 corrigidos no plano) | 3 | — | orquestrador + revisor |
| Gate humano | APROVADO | — | — | parada obrigatória |
| Prep. ferramentas da 01 | concluída | 1 | — | levantador (sonnet); baseline do 0520742; literais fora: espaço 984, fonte 393, raio 65, sombra 71, camada 30, duração 48, cor 2 |
| 01 Sistema de design global | APROVADO na t3 (dívida do cartão do Arquivo → 03) | 3 | redesign-etapa-01 (site em a546fd0) | literais 0; textos <12 e campos <16 zerados; 652/652 |
| 02 Navegação | APROVADA com dívidas (alerta de parada corrigido em 400872c: Ir para invisível fora da ficha) | 1 | redesign-etapa-02 | 653/653; A.10 sem piora; 9 dívidas |
| 03 Desktop | APROVADA com dívidas (defeito 1 corrigido em 495f4b2) | 1 | redesign-etapa-03 | 653/653; 2/3/4 colunas; overflow e sobreposição 0 |
| 04 Celular (04a + 04b, plano encurtado) | APROVADA com dívidas | 1 | redesign-etapa-04 (a24c759) | 653/653; cabeçalho ≤24,7%; 0 controles sob aviso; pager e dock fora |
| 05 Acabamento (essencial de 05, 06 e 07) | APROVADA com 3 dívidas menores | 1 | redesign-etapa-05 (5266148) | axe sério 0; 1 H1 por tela; alvos <24 = 0; movimento reduzido; Desfazer em fila; 654/654 | — | — | |
| 08 Final | CONCLUÍDA; revisão final: alerta corrigido em d9bd8a4 → pronto com ressalvas | 1 | — | dívidas maiores corrigidas; matriz fase0 306 capturas; 654/654; A.10 61/66 dentro da meta; Lighthouse rodou; relatório em RELATORIO-FINAL.md |
