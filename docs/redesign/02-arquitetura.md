# 02 · Arquitetura e sistema do redesign (Fase 1A)

Autor: diretor-de-design · 2026-11-29 · entradas: `01-auditoria.md` (aprovada no G0), `00-mapa-do-codigo.md`, `DESIGN.md`, `.impeccable/design.json`, `PRODUCT.md`, capturas de `evidencias/fase0/`, `referencia/dossie-novo-modelo.html` (capturado com Playwright em 1440 e 390). Decisões de uma linha em `DECISOES.md`; padrões de acessibilidade adotados em `referencias-ui.md`.

**Como ler.** Parte A diz *onde* cada coisa fica e *como se chama*. Parte B diz *como* cada coisa se parece e se comporta (tokens e componentes). Parte C diz *como* a tela se organiza por faixa de largura e altura, com os wireframes. A seção 4 dá destino a cada problema da auditoria; a seção 5 compara com o modelo de referência; a seção 6 lista riscos e regras para a Fase 2. "Celular" = ≤767 px; "tablet" = 768–1023; "desktop" = ≥1024. Medidas em px a 16 px de raiz.

---

## 0. Resumo

1. A identidade fica (tinta e papel, Ouro de Arquivo, três vozes, d20, carimbo, bússola, etiqueta numerada, faixa do inventário). Nenhuma cor nova: só se trocam dois anéis de foco por cores que já estão na paleta.
2. As **9 páginas da ficha continuam as mesmas** (ids, ordem e atalhos 1–9). Muda a apresentação: aba, coluna ou gaveta, conforme a faixa de largura.
3. **Celular:** navegação inferior com rótulo (Central · Arquivo · Ficha · Rolagens · Ir para) e, logo acima dela, a **faixa de avisos** de 44 px (status de salvamento, Último resultado e avisos, sempre no mesmo lugar e sem cobrir nada); na ficha, cabeçalho preso de duas camadas (vitais com −/+ direto sempre que o cabeçalho cheio cabe em 25% da altura visível, e faixa de abas rolável). Pager "n/9" e barra de ícones sem rótulo saem.
4. **Ir para** (busca de páginas, seções, ações e perícias) nasce do índice atual e torna toda função rara achável por nome. **Ações da ficha** agrupa as ferramentas que hoje entopem a página Agente e causam o estouro de P-01.
5. **Combate** abre com a barra **Cena** (Passar rodada, Fim da cena, Novo turno, Descansar); Novo turno aparece também ao lado de todo contador "PE no turno".
6. **Desktop:** multi-painel desde 1024 px (2 colunas), 3 colunas a partir de 1280, 4 a partir de 1600 (Rolagens vira coluna). Barra superior com Ir para (Ctrl K) e Aparência/Sobre sem peso de navegação.
7. Sistema: piso de 12 px garantido por `max()`, campos de 16 px, escala tipográfica de 16 papéis, espaço em base 4 com meios passos, z-index em 8 camadas, movimento de 120 a 280 ms, cortes 360/768/1024/1280/1600 e cortes de altura derivados do cabeçalho ≤25% da altura visível (retrato <592, paisagem ≤500 e <368).
8. Um componente por padrão: um diálogo com duas apresentações no celular, um Editar, um Remover, um botão-leitura para valores que abrem cálculo, uma faixa de avisos de altura fixa que nunca cobre controle.
9. Matriz de descoberta: 66 de 66 funções dentro da meta; as 21 raras estão no Ir para (tabela A.10).
10. "Jogar × montar": avaliado e recusado como modo; adotado como regra de ordem (jogo primeiro) sem função nova (A.4).

---

## Parte A · Arquitetura de navegação

### A.1 Modelo conceitual (o que existe e não muda)

| Nível | Itens | Regra |
|---|---|---|
| Telas (rotas) | Central `#/central` · Arquivo `#/arquivo` · Ficha `#/ficha/<id>` · Ficha compartilhada `#/compartilhada/<token>` | Rotas e deep links preservados (`js/ui-app.js:5-9`). |
| Páginas da ficha | 1 Resumo · 2 Perícias · 3 Combate · 4 Habilidades · 5 Rituais · 6 Inventário · 7 Biografia · 8 Agente · 9 Rolagens | Mesmos ids, ordem e números (`js/ui-paginas.js:21-31`). A página é a unidade; a faixa de largura decide se ela aparece como coluna, aba ou gaveta. |
| Seções | As 15 `section.secao` e os ids `#secao-*` | Ids preservados (âncoras e links "pular"). Ordem *dentro* de Combate e de Agente muda (A.5). |
| Ações globais | Nova ficha, Importar .json, Backup de todas, Aparência, Sobre, Conta, Fontes, Ajuda de teclado | Mudam de lugar e de nome, nenhuma some. |
| Ações da ficha | Regras opcionais, Tema da ficha, Fontes, Termos da ficha, Verificações, Compartilhar, Exportar, Baixar .md, Imprimir/PDF, Duplicar, Excluir | Agrupadas no menu **Ações da ficha** e no Ir para; mesmos handlers. |

Princípio de arquitetura (adotado da referência `adapt` do impeccable): **a mesma arquitetura de informação em todas as larguras**. Desktop e celular têm árvores diferentes de *apresentação*, mas os mesmos destinos, os mesmos nomes e o mesmo agrupamento.

### A.2 Árvore de navegação · desktop (≥1024)

```
Barra superior (presa, 56 px)
├─ Marca "Dossiê · Ordem Paranormal" → Central
├─ Central · Arquivo (contagem) · Ficha: <nome do agente>        (links, aria-current)
├─ [Ir para…  Ctrl K]                                             (abre Ir para)
└─ Conta* · Aparência · Sobre                                     (botões fantasma, sem borda)
Faixas de estado (abaixo da barra, no fluxo): falha ao salvar · outra aba · ficha compartilhada
Faixa de avisos (presa no pé da janela, 36 px; 44 com toque): status "Salvo às 12:00" (texto,
                 role=status) em repouso · um aviso por vez (B.9.11)

Central
├─ Herói compacto: sobretítulo, H1 "Central de Operações", texto, [Nova ficha] [Importar .json], bússola
├─ Continuar de onde parou (cartão da ficha atual) · Atualizadas recentemente (+ Ver arquivo completo)
└─ Rodapé "Situação do arquivo": agentes · armazenamento · fontes ativas · [Backup de todas] [Fontes]

Arquivo
├─ H1 "Arquivo de agentes" · [Nova ficha] [Importar .json] [Backup de todas]
├─ Busca (/) · filtros por classe · ordenar
└─ Cartões de agente: Abrir · Duplicar · Exportar · Excluir

Ficha (sem rolagem da página; cada coluna rola por dentro)
├─ Faixa do agente: monograma, nome, origem, classe, trilha, NEX (±), Jogador (rótulo visível)
│  └─ [Regras opcionais · n ligada(s)] [Verificações (n)] [Ações da ficha ▾]
├─ 1024–1279: Col A = Resumo │ Col B = Último resultado + abas: Perícias · Combate · Habilidades ·
│             Rituais · Inventário · Biografia · Agente · Rolagens
├─ 1280–1599: Col A = Resumo │ Col B = Perícias │ Col C = Último resultado + abas: Combate ·
│             Habilidades · Rituais · Inventário · Biografia · Agente · Rolagens
└─ ≥1600:     Col A = Resumo │ Col B = Perícias │ Col C = abas: Combate · Habilidades · Rituais ·
              Inventário · Biografia · Agente │ Col D = Rolagens (Último resultado no topo)
Página padrão: Combate (como hoje).
Teclado: Ctrl K · / · ? · 1–9 · [ ] · ←/→ Home End nas abas · Esc (tabela A.8)
```

### A.3 Árvore de navegação · celular (≤767) e tablet (768–1023)

```
Navegação inferior (fixa, rótulos sempre; vira trilho lateral em paisagem, altura ≤500)
├─ Central                        link
├─ Arquivo (contagem)             link
├─ Ficha                          link · some sem ficha (regra atual de #nav-ficha, js/ui-app.js:173)
├─ Rolagens (selo com o último total) botão → gaveta Rolagens · some sem ficha
└─ Ir para                        botão → Ir para (tela cheia), com o menu do Dossiê no estado vazio

Faixa de avisos (fixa, 44 px, logo acima da navegação; em paisagem, no pé do conteúdo, ao lado do trilho)
├─ Repouso: status "Salvo às 12:00"; na ficha, depois da 1ª rolagem, o Último resultado com [Histórico]
│           e o status compacto à direita
└─ Aviso: ocupa a faixa inteira pelo prazo, um por vez (B.9.11); nada aparece fora dela

Barra superior (rola com a página; não presa)
├─ Central e Arquivo: marca
└─ Ficha: linha de identidade = monograma · nome · "Combatente · NEX 40%" ·
          [Verificações n] [Ações da ficha]

Central: herói compacto → [Nova ficha] [Importar .json] → Continuar → Recentes → Situação + Backup de todas
Arquivo: título + [Nova ficha][Importar .json][Backup de todas] → busca → filtros (rolam, com borda esmaecida) →
         ordenar → cartões com Abrir · Duplicar · Exportar · Excluir rotulados

Ficha
├─ Cabeçalho preso, camada 1: vitais PV · PE · SAN (−/+ direto; tocar no valor abre a gaveta do vital;
│                             forma compacta, sem −/+, quando o cabeçalho cheio passa de 25% da altura visível, C.4)
├─ Cabeçalho preso, camada 2: abas roláveis Resumo · Perícias · Combate(n) · Habilidades · Rituais ·
│                             Inventário · Biografia · Agente
├─ Página escolhida (rola com o documento; nenhuma outra camada presa)
└─ Rolagens: gaveta (da navegação inferior, do Histórico da faixa de avisos e da tecla 9 com teclado)
Página padrão: Resumo (como hoje). Deslizar para os lados continua trocando de página (opcional).
```

Tablet (768–1023) usa a mesma árvore do celular. Diferenças só de layout (C.5): vitais em uma linha, conteúdo em duas colunas, diálogos como janela centrada.

### A.4 "Jogar" × "montar": avaliação

| Opção | O que seria | Veredito | Motivo |
|---|---|---|---|
| Alternador global Jogar/Montar | Um interruptor que esconde campos e botões de edição | **Recusada** | É função nova, cria modo (o jogador "perde" um botão sem saber por quê) e contraria "nenhuma função escondida". NEX, inventário e condições mudam no meio da sessão. |
| Duas árvores (Mesa × Montagem) | Destinos separados para consulta e edição | **Recusada** | Duplica a arquitetura: a mesma função ficaria em dois lugares com dois nomes. |
| **Ordem e agrupamento (adotada)** | Em cada página, os controles de jogo vêm primeiro e a edição fica atrás de um "Editar" uniforme; as ferramentas raras saem das páginas de jogo para Ações da ficha | **Adotada** | Usa o que já existe: os modos "resumo/edição" dos cartões (`js/ui.js:1035`), o `data-modo="mesa"` de Atributos e Perícias, os editores de lápis. Não cria função. |

Regras derivadas: (1) a ordem das abas já é jogo → montagem (Resumo a Rituais, depois Inventário, Biografia, Agente); (2) em cada página, a primeira tela mostra a ação de jogo daquela página sem rolagem em 390×844; (3) todo editor abre por um botão com o texto "Editar" (B.9.3); (4) a página Agente vira a página de *montagem* do agente (identificação, origem, classe, trilha, NEX, recursos), sem ferramentas de arquivo.

### A.5 Decisões pontuais

| Tema | Decisão | Desktop | Celular |
|---|---|---|---|
| Pager "Resumo 1/9" e setas do dock | **Saem.** A faixa de abas mostra os nomes; "ir à página vizinha" fica na aba ao lado, em `[`/`]` e no deslizar (opcional, agora com a aba ativa como indicador visual). O índice vira o Ir para. | — | — |
| Barra de ícones sem rótulo | **Sai.** Destinos globais vão para a navegação inferior, sempre com rótulo de 12 px sob o ícone. | Barra com rótulos (como hoje) | Navegação inferior |
| Regras opcionais | Botão rotulado "Regras opcionais" (e "· 1 ligada" em acento), nunca texto com opacidade. Também no Ir para e em Ações da ficha. | Faixa do agente, à direita | Topo da página Agente; Ações da ficha |
| Ajuda de teclado | Tecla `?`; entrada no Ir para (com a dica "?"); Sobre › Ajuda de teclado. O botão Ir para mostra a dica "Ctrl K", e cada aba tem `aria-keyshortcuts` e dica com o número. Texto da ajuda corrigido (A.8). | `?`, Ir para, Sobre | Ir para, Sobre |
| Descansar | Barra **Cena** no topo da página Combate, com Passar rodada, Fim da cena e Novo turno; também no Ir para. | Combate (aba padrão), topo | Combate, topo |
| Novo turno | Regra: **o botão "Novo turno" acompanha todo contador "PE no turno"**: Cena (Combate), trilho de vitais no desktop, rodapé da gaveta do PE, cabeçalho de Rituais (sai do fim da página, `index.html:971`). | Trilho + Cena + Rituais | Cena + gaveta PE + Rituais |
| Morrendo | Estado e contador no vital PV ("Morrendo 1/3" no lugar da barra). Os controles (Próximo turno morrendo, Voltar 1, Zerar, Bônus no limite) **ficam no bloco Morrendo de Condições e estados** (`#cond-morrendo`, `index.html:653`, visível só com PV 0) e não sobem para a Cena: DOM e impressão inalterados (`DECISOES.md`). | Estado no trilho; controles em Combate › Condições e estados | Estado na faixa de vitais; controles em Combate › Condições e estados |
| Rolagens | Página 9. No celular e tablet é uma **gaveta**; de 1024 a 1599 é aba; a partir de 1600, coluna. O último resultado fica sempre a 0 toque: no desktop, no Último resultado; no celular, na faixa de avisos e no selo de Rolagens (A.10). | Aba ou coluna D | Navegação inferior |
| Compartilhar, Exportar, Baixar .md, Imprimir/PDF | Saem da fileira da página Agente (causa de P-01) para **Ações da ficha** e Ir para. | Faixa › Ações da ficha | Linha de identidade › Ações da ficha |
| Duplicar, Excluir | Continuam no cartão do Arquivo e entram em Ações da ficha (mesmos `duplicarFicha`/`excluirFicha`; o excluir já trata a ficha aberta, `js/ui-fichas.js:713`). | idem | idem |
| Tema da ficha, Fontes, Termos da ficha | Ações da ficha e Ir para; Termos continua recolhido no fim de Agente. | idem | idem |
| Verificações | Botão com contagem sempre visível na faixa do agente (desktop) e na linha de identidade (celular); abre o painel em Agente. | Faixa | Linha de identidade |
| Backup de todas | Um nome. Lugares: barra de ações do Arquivo, rodapé da Central, Sobre, faixa de falha e Ir para. | idem | idem |
| Importar .json | Central (herói), Arquivo (barra de ações), Ir para. Arrastar e soltar continua só com mouse. | idem | idem |
| Conta | Botão na barra (desktop) quando há Worker; no celular, no Ir para (grupo Dossiê). Admin continua dentro de Conta. | Barra | Ir para |
| Aparência, Sobre | Desktop: botões fantasma na barra, sem borda (H3). Celular: Ir para (grupo Dossiê). | Barra | Ir para |
| Status de salvamento | Sempre texto ("Salvo às 12:00", "Salvando…", "Não salvo": os textos atuais de `js/ui-fichas.js:929-950`) com o ponto de cor como reforço (P-27); mora na faixa de avisos, em repouso (B.9.11), e sai da barra e da linha de identidade. | Faixa de avisos, no pé da janela | Faixa de avisos, acima da navegação |
| Faixas de estado | Desktop: abaixo da barra, no fluxo. Celular: falha ao salvar e outra aba vão para a faixa de avisos acima da navegação (altura fixa; `role="alert"` na falha), com o título e a ação (Backup de todas, Recarregar), até resolver; o texto completo da falha, com o detalhe, fica também no topo da página e rola; ficha compartilhada fica no topo da página e rola. Nenhuma vira terceira camada do cabeçalho. | Abaixo da barra | Faixa de avisos / topo |
| Ordem de Combate | Cena → Ataques → Condições e estados → Cálculo da defesa (recolhido). | idem | idem |
| Ordem de Agente | Capa (carimbo, registro, monograma, nome, Jogador, origem/classe/trilha, NEX) → [Regras opcionais] → Verificações → Origem, classe e trilha (+ Progressão) → Alterações de NEX → Recursos → Termos da ficha. | idem | idem |
| Abrir arquivo (herói da Central) | Sai do herói: o destino já está na navegação e em "Ver arquivo completo". | — | — |
| Aviso legal | "Ferramenta de fã, não oficial. Nenhum texto do livro de regras é reproduzido aqui." continua no rodapé da página (`footer.rodape`, `index.html:1663`), no fim do conteúdo, na Central e no Arquivo; o Sobre mantém o texto próprio ("Projeto de fã, não oficial…", `index.html:1757`); a ficha continua sem rodapé, como hoje (`css/style.css:2514, 12833`). | Rodapé da Central e do Arquivo, acima da faixa de avisos; Sobre | Rodapé da Central e do Arquivo, antes da folga da base; Sobre (tela cheia) |

### A.6 Ir para (busca de destinos e ações)

Componente único, construído a partir do diálogo de índice atual (`#dialogo-paginas`, `index.html:1649`; preenchido em `js/ui-paginas.js`). Padrão APG Combobox com listbox (`referencias-ui.md`).

| Grupo (estado vazio) | Entradas | Ao escolher |
|---|---|---|
| Páginas da ficha | As 9, com número, nome e a nota de uma linha que o índice já tem (`js/ui-paginas.js:22-30`) e a contagem de condições em Combate | Troca de página (ou abre a gaveta Rolagens) |
| Seções da ficha | Cena, Ataques, Condições e estados, Cálculo da defesa, Efeitos automáticos, Patente e crédito, Capacidade de carga, Aliados, Rivais, Diário, Origem classe e trilha, Progressão da classe, Alterações de NEX (se a regra estiver ligada), Recursos, Termos da ficha, Verificações, Poderes para o próximo teste, Histórico de rolagens | Troca de página, rola até a seção e põe o foco no título (`tabindex="-1"`), com realce de 600 ms (sem realce em movimento reduzido) |
| Perícias | As perícias da ficha, por nome | Abre Perícias, desce até a linha e foca o botão de rolar, sem rolar o dado |
| Ações da ficha | Descansar, Passar rodada, Fim da cena, Novo turno, Editar atributos, Editar perícias, Regras opcionais, Tema da ficha, Fontes, Termos da ficha, Compartilhar ficha, Exportar ficha (.json), Baixar .md, Imprimir / PDF, Duplicar ficha, Excluir ficha; na ficha compartilhada, Salvar uma cópia e Sair | Executa o handler existente (diálogo, confirmação quando destrutivo) |
| Dados | Nova ficha, Importar .json, Backup de todas | idem |
| Dossiê | Central, Arquivo, Aparência, Conta (se houver Worker), Sobre, Ajuda de teclado | idem |

Busca: sem acento e sem caixa; casa nome e sinônimos fixos (ex.: "pdf, papel" → Imprimir; "vida, dano, cura" → PV; "sanidade" → SAN; "esforço" → PE; "tema, cor" → Tema da ficha e Aparência; "salvar, cópia, levar" → Backup de todas e Exportar; "atalho, tecla" → Ajuda de teclado; "dormir, descanso" → Descansar; "modo livre, livre" → Editar atributos e Editar perícias; "admin, administração" → Conta). Conteúdo digitado pelo jogador (nomes de ataques, itens, rituais) **não** é indexado nesta fase. Cada entrada mostra à direita a tecla de atalho quando houver (desktop) ou o grupo (com busca). Fora da ficha, os grupos da ficha não aparecem.

### A.7 Nomenclatura (um nome por conceito)

| Conceito | Nome único na interface | Sai | Onde aplicar |
|---|---|---|---|
| Criar uma ficha | **Nova ficha** | "Registrar novo agente", "Criar a primeira ficha" | Central, Arquivo, estado vazio, Ir para |
| Exportar todas as fichas | **Backup de todas** | "Exportar backup", "Backup agora" | Central, Arquivo, Sobre, faixa de falha, Ir para |
| Trazer um arquivo | **Importar .json** | "Importar" | Central, Arquivo, Ir para |
| Exportar uma ficha | **Exportar ficha (.json)**; no cartão do Arquivo, "Exportar" (o cartão já diz qual ficha) | — | Ações da ficha, Arquivo |
| Biblioteca de fichas | **Arquivo** (navegação); H1 "Arquivo de agentes" | "Abrir arquivo" | Navegação, H1, "Ver arquivo completo" |
| Tela inicial | **Central** (navegação); H1 "Central de Operações" | — | Regra: o H1 começa pelo nome da navegação |
| O documento do personagem | **Ficha** | — | Navegação, rotas, "Ações da ficha" |
| Página de montagem do personagem | **Agente** | — | Aba 8 |
| Bloco nome/jogador/origem/classe/trilha/NEX | **Identificação** (seção dentro de Agente e faixa do agente) | — | Título acessível da faixa |
| Valores e testes do Resumo | **Defesa e testes** | — | Resumo |
| Detalhe da defesa em Combate | **Cálculo da defesa** | "Defesa e derivados" | Combate |
| Lista de destinos | **Ir para** | "Índice da ficha", "Página n/9" | Navegação inferior, barra, diálogo |
| Menu de ferramentas da ficha | **Ações da ficha** | — | Faixa, linha de identidade |
| Grupo de ações da rodada | **Cena** | — | Topo de Combate |
| Rolagens | **Rolagens** (página, gaveta, navegação); **Histórico** (a lista); **Último resultado** (a última) | "Detalhes" como destino | — |
| Verbo dos dados | **Rolar** ("Rolar ataque", "Rolar dano", "Rolar"); botão só-ícone: nome acessível "Rolar <perícia>" | — | Todos os botões de dado |
| Usar poder / ritual | **Usar** (habilidade), **Conjurar** (ritual) | — | Cartões |
| Sair da edição de um cartão | **Concluir** | "Recolher" (ataque), "Concluir edição" (ritual) (`js/ui.js:1053`) | Ataques, rituais, itens |
| Apagar uma ficha | **Excluir** (com Desfazer) | — | Só para fichas |
| Tirar algo de dentro da ficha | **Remover** | — | Condição, ritual, aliado, rival, item, melhoria |
| Preferências do site | **Aparência** (tema do site, tamanho do texto, animações, som) | — | Barra, Ir para |
| Cores da ficha | **Tema da ficha** (Neutro, Sangue, Morte, Conhecimento, Energia, Medo) | — | Ações da ficha |
| Atalhos | **Ajuda de teclado** (diálogo); sinônimo de busca "atalhos" | — | `?`, Ir para, Sobre |
| Regras da mesa | **Regras opcionais** (sempre com maiúscula, nunca rótulo minúsculo) | "regras opcionais" | Faixa, Agente, Ações, Ir para |
| Quem joga | **Jogador** (rótulo sempre visível, também ≥1280) | placeholder como rótulo | Faixa, Agente |

Regra de nome acessível (P-12): o nome acessível **começa pelo texto visível**; o complemento vem depois (ex.: marca "Dossiê Ordem Paranormal, ir para a Central"; trilho "Marcos Valente · Combatente · NEX 40%, abrir Agente"). A interface não diz "página" ao jogador.

### A.8 Atalhos de teclado (texto final da Ajuda)

| Tecla | Efeito | Contexto |
|---|---|---|
| `Ctrl K` / `⌘ K` | Abre Ir para | Qualquer tela, inclusive em campos |
| `/` | Busca da tela: no Arquivo, foca a busca de fichas (`js/ui-app.js:377-384`); na ficha, abre Ir para | Fora de campos |
| `?` | Ajuda de teclado | Fora de campos |
| `1` … `9` | Página pelo número: 1 Resumo, 2 Perícias, 3 Combate, 4 Habilidades, 5 Rituais, 6 Inventário, 7 Biografia, 8 Agente, 9 Rolagens. Quando a página é coluna, leva o foco a ela; sem largura de desktop, 9 abre a gaveta Rolagens | Ficha, fora de campos |
| `[` / `]` | Aba anterior / próxima entre as abas visíveis | Ficha |
| `←` `→` `Home` `End` | Entre as abas, com o foco numa aba (ativação automática) | Abas |
| `↑` `↓` `Enter` | Move e escolhe no Ir para e nas listas de escolha | Listas |
| `Esc` | Fecha diálogo, gaveta, menu, painel ou balão e devolve o foco a quem abriu; esconde a dica visível sem mover o foco (B.9.14) | Sempre |

A linha `index.html:2058` ("as sete abas: 1 Combate … 7 Rolagens") é trocada pelo texto desta tabela (P-23). A numeração do código não muda.

### A.9 Rotas, foco e deep links

- Rotas e âncoras preservadas (A.1). A página aberta continua fora da URL (como hoje).
- Troca de página: o foco vai para o título da página (H2) só quando a troca veio do Ir para, do teclado numérico ou da folha; ao tocar numa aba, o foco fica na aba (APG Tabs).
- Abrir diálogo ou gaveta: foco no primeiro controle útil; ao fechar, volta ao gatilho (helper `abrirDialogo` para todos, D2).
- `scroll-padding-top` = altura do cabeçalho preso; `scroll-padding-bottom` = base (faixa de avisos + navegação inferior + área segura) (P-25); com o teclado aberto, os dois passam a 8 px (C.3).

### A.10 Matriz de descoberta resolvida (66 funções)

Mesmo critério da auditoria (`DECISOES.md`): toques até o controle ficar na tela, a partir da ficha na página padrão (desktop: Combate, 1440×900; celular: Resumo no topo, 390×844) ou da Central. "+r" = exige rolagem. Meta: jogo ≤1, preparação ≤2, rara ≤3 e no Ir para. Todas as entradas do Ir para custam 2 toques (abrir + escolher).

#### Jogo (24) · meta ≤1

| # | Função | Desktop: onde (toques) | Celular: onde (toques) | Hoje D/M | Meta |
|---|---|---|---|---|---|
| 1 | Ajustar PV/PE/SAN ±1 | Trilho, −/+ de 32 px (0) | Faixa presa, −/+ de 44 px (0); forma compacta (retrato com altura visível <592 ou largura <360; paisagem com altura visível <368): gaveta (1) | 0/1 | ok |
| 2 | Dano/Cura por quantia, ±5, Desfazer | Valor do vital → janela (1) | Valor do vital → gaveta (1) | 1/1 | ok |
| 3 | Rolar atributo | Col A, d20 (0) | Resumo (0) | 0/0 | ok |
| 4 | Rolar Iniciativa e resistências | Col A, Defesa e testes (0) | Resumo, grade 2×2 na primeira tela (0) | 0/0+r | ok |
| 5 | Rolar perícia | Col B (0); 1024–1279: aba Perícias (1) | Aba Perícias (1 +r) | 0/1+r | ok |
| 6 | Buscar perícia, Só treinadas, Legenda, agrupar | Topo da col B, preso na zona (0) | Topo de Perícias (1); Ir para pelo nome (2) | 0/1 | ok |
| 7 | Rolar ataque, dano, Crítico | Combate › Ataques (0) | Combate (1) | 0/2 | ok |
| 8 | Condições e estados | Combate (0 +r) | Combate (1 +r) | 0+r/2+r | ok |
| 9 | Descansar | Combate › Cena, topo (0) | Combate › Cena (1) | 0/2+r | ok |
| 10 | Passar rodada, Fim da cena | Combate › Cena (0) | Combate › Cena (1) | 0/2+r | ok |
| 11 | Novo turno | Trilho, ao lado de "PE no turno" (0) | Cena (1); gaveta do PE (1) | 1+r/2+r | ok |
| 12 | Morrendo (turnos) | Estado no PV do trilho (0); controles em Combate › Condições e estados (0 +r) | Estado no PV da faixa (0); controles em Combate › Condições e estados (1 +r) | 0+r/2+r | ok |
| 13 | Conjurar ritual | Aba Rituais (1) | Aba Rituais (1; +r na faixa de abas em ≤390) | 1/2 | ok |
| 14 | Usar habilidade | Aba Habilidades (1) | Aba Habilidades (1) | 1/2 | ok |
| 15 | Último resultado | Topo da col C (1024–1279: col B; ≥1600: col D) (0) | Faixa de avisos + selo com o total no item Rolagens (0) | 0/0 | ok |
| 16 | Histórico e detalhes | Aba Rolagens (1); ≥1600: col D (0) | Rolagens → gaveta (1); "Histórico" na faixa de avisos (1) | 1/1 | ok |
| 17 | Dado livre e fórmula | Aba Rolagens (1); ≥1600 (0) | Gaveta Rolagens (1) | 1/2 | ok |
| 18 | Modificadores e Poderes para o próximo teste | Aba Rolagens (1); ≥1600 (0); ativo aparece no Último resultado | Gaveta Rolagens (1); ativo aparece no Último resultado da gaveta | 1/2 | ok |
| 19 | Ver cálculo de Defesa/Esquiva/Bloqueio | Botões-leitura no trilho (0, com afordância) | Botões-leitura no Resumo (0) | 0/0 escondida | ok |
| 20 | RD por tipo | Idem (0) | Idem (0) | 0/0 escondida | ok |
| 21 | Quantidade de consumível (− +) | Aba Inventário, −/+ na linha do item fechado (1) | Inventário (1 +r) | 2/3 | ok |
| 22 | Abrir a ficha | Central, Arquivo, "Ficha" na barra (0) | Central, navegação "Ficha" (0) | 0/0 | ok |
| 23 | Status de salvamento | Faixa de avisos, texto (0) | Faixa de avisos, texto (0) | 0/0 só cor | ok |
| 24 | Troca de página | Abas (0); `1`–`9` | Faixa de abas presa (0); Ir para (2) | 0/1 | ok |

#### Preparação (21) · meta ≤2

| # | Função | Desktop: onde (toques) | Celular: onde (toques) | Hoje D/M | Meta |
|---|---|---|---|---|---|
| 1 | Nova ficha | Central herói, Arquivo (0) | Central herói compacto, inclusive em paisagem (0) | 0/0 | ok |
| 2 | Identificação (nome, Jogador) | Faixa do agente, Jogador com rótulo (0) | Agente (1; toque no nome da linha de identidade) | 0/1 | ok |
| 3 | Origem, classe e trilha | Faixa do agente (0); ficha nova: chamada "Escolha a classe" no trilho | Agente (1); ficha nova: chamada na faixa de vitais (0) | 0/1 | ok |
| 4 | Editar atributos, modo livre | "Editar" em Atributos (0) | Resumo, "Editar" (0) | 0/0 | ok |
| 5 | Editar perícias | "Editar" em Perícias (0) | Perícias (1) → editor em tela cheia com busca | 0/1 | ok |
| 6 | Adicionar e editar ataque | Combate (0) | Combate (1 +r) | 0+r/2 | ok |
| 7 | Adicionar, filtrar e buscar habilidade | Habilidades (1) | Habilidades (1) | 1/2 | ok |
| 8 | Escolher do livro | Aba (1) → Escolher (2) | Aba (1) → Escolher, tela cheia (2) | 1/2 | ok |
| 9 | Efeitos automáticos | Habilidades (1) | Habilidades (1 +r) | 1/2 | ok |
| 10 | Rituais: adicionar, filtrar, DT, afinidade | Rituais, DT e afinidade no cabeçalho (1) | Rituais (1) | 1/2+r | ok |
| 11 | Item: adicionar, editar, melhorias, Modificar categoria, Quando equipado | Inventário (1) → Editar (2) | Inventário (1) → Editar (2 +r) | 2/3 | ok |
| 12 | Equipar e desequipar | Botão Equipar na linha do item (1) | Idem (1 +r) | 2/3 | ok |
| 13 | Patente e crédito | Botão-leitura na faixa do Inventário (1) | Idem, no topo de Inventário (1) | 1/2 escondida | ok |
| 14 | Capacidade de carga | Idem (1) | Idem (1) | 1/2 escondida | ok |
| 15 | Biografia | Biografia (1) | Biografia (1) | 1/2 | ok |
| 16 | Recursos | Agente (1 +r); Ir para (2) | Agente (1 +r); gaveta do vital › "Ver recursos" (2); Ir para (2) | 1+r/1+r | ok |
| 17 | Progressão da classe e trilha | Agente (1) | Agente (1) | 1+r/1+r | ok |
| 18 | Alterações de NEX | Agente (1, com a regra) | Agente (1) | 1+r/1+r | ok |
| 19 | NEX −/+ | Faixa do agente (0) | Agente, capa (1) | 0/1 | ok |
| 20 | Verificações | Botão com contagem na faixa (0) | Botão com contagem na linha de identidade (0) | 1/1 escondida | ok |
| 21 | Buscar, filtrar e ordenar fichas | Arquivo (1; `/`) | Navegação "Arquivo" (1) | 1/1 | ok |

#### Raras (21) · meta ≤3 e no Ir para

| # | Função | Desktop: onde (toques) | Celular: onde (toques) | Ir para | Meta |
|---|---|---|---|---|---|
| 1 | Regras opcionais | Botão rotulado na faixa (0); Ações da ficha (2) | Topo de Agente (1); Ações da ficha (2) | sim | ok |
| 2 | Tema da ficha | Ações da ficha (2) | Ações da ficha (2) | sim | ok |
| 3 | Fontes | Ações da ficha (2); rodapé da Central (0 na Central) | Ações da ficha (2) | sim | ok |
| 4 | Termos da ficha | Ações da ficha (2); fim de Agente (1 +r) | Idem (2) | sim | ok |
| 5 | Exportar ficha (.json) | Ações da ficha (2); cartão do Arquivo (1) | Idem (2) | sim | ok |
| 6 | Baixar .md | Ações da ficha (2) | Ações da ficha (2) | sim | ok |
| 7 | Imprimir / PDF | Ações da ficha (2) | Ações da ficha (2) | sim | ok |
| 8 | Compartilhar ficha | Ações da ficha (2) | Ações da ficha (2), tela cheia | sim | ok |
| 9 | Duplicar ficha | Ações da ficha (2); cartão do Arquivo (1) | Idem (2) | sim | ok |
| 10 | Excluir ficha e Desfazer | Ações da ficha (2) + confirmar; Arquivo (1); Desfazer no aviso | Idem | sim | ok |
| 11 | Importar .json (botão e arrastar) | Central (0); da ficha: "Arquivo" na barra (1) | Navegação "Arquivo" (1) | sim | ok |
| 12 | Backup de todas | Rodapé da Central (0); Arquivo (1 da ficha) | Arquivo (1) | sim | ok |
| 13 | Aparência | Barra (1) | Ir para › Aparência (2) | sim | ok |
| 14 | Sobre | Barra (1) | Ir para › Sobre (2) | sim | ok |
| 15 | Ajuda de teclado | `?`; Ir para (2); Sobre (2) | Ir para (2) | sim | ok |
| 16 | Atalhos 1–9, `[` `]`, `/`, Ctrl K | Dicas de tecla em cada entrada do Ir para e nas abas (0–1); Ajuda (2) | Ajuda (2) | sim ("atalhos") | ok |
| 17 | Modo livre | Dentro de Editar atributos e Editar perícias (1) | Idem (1–2) | sim (sinônimo "modo livre" → Editar atributos e Editar perícias) | ok |
| 18 | Conta | Barra (1, com Worker) | Ir para › Conta (2) | sim (com Worker) | ok |
| 19 | Admin | Conta › Administração (2) | Ir para › Conta › Administração (3) | sim (sinônimo "admin" → Conta, com Worker) | ok |
| 20 | Ficha compartilhada: entrar, salvar cópia, sair | Faixa abaixo da barra (0) | Topo da página (0) | sim (no modo compartilhado) | ok |
| 21 | Falha ao salvar → Backup de todas; outra aba → Recarregar | Faixa (0) | Faixa de avisos fixa acima da navegação (0) | Backup de todas: sim | ok |

**Contagem:** 66/66 dentro da meta de toques; as 10 "escondidas" da auditoria ganham afordância visível (botão-leitura, texto de status, botões rotulados, contagem de verificações, dicas de tecla); 21/21 raras no Ir para (Modo livre e Admin pelos sinônimos de A.6, que levam ao diálogo que os contém).

---

## Parte B · Sistema visual (evolução de "O Dossiê Vivo")

Regra geral: **os nomes de token atuais ficam** (o CSS já os usa); a etapa 01 acrescenta os papéis que faltam e troca literais por tokens. Coluna "Muda?": *fica* = mesmo valor; *muda* = valor novo; *novo* = token que não existia (sempre derivado de token existente, nunca cor nova).

### B.1 Cor por papel e tema

| Papel | Token | Escuro | Claro | Alto contraste | Muda? |
|---|---|---|---|---|---|
| Fundo da página | `--cor-fundo` = `--tinta-1` | `#0a0b0d` | `#f4efe4` | `#000000` | fica |
| Superfície (zona, painel, faixa presa no celular) | `--cor-superficie` = `--tinta-3` / `--tinta-superficie` | `#14171b` | `#fbf8f1` | `#0a0a0a` | fica |
| Superfície elevada (gaveta, janela, menu, cartão interno) | `--superficie-elevada` → `--tinta-4` | `#1b1e23` | `#ffffff` | `--tinta-4` do bloco | novo (alias) |
| Campo | `--campo-fundo` | `#0b0d10` | `#ffffff` | do bloco | fica |
| Texto | `--papel` | `#ece6da` | `#1c1a15` | `#ffffff` | fica |
| Texto secundário | `--papel-2` | `#bab3a6` | `#47433a` | `#f0f0f0` | fica |
| Rótulo e metadado | `--papel-3` | `#938d82` (5,46:1 sobre tinta-3) | `#5a564b` | `#dcdcdc` | fica |
| Mais apagado ainda legível; placeholder | `--papel-4` | `#88827a` (4,73:1) | `#625e53` | `#d0d0d0` | fica; placeholder passa a usar este token |
| Linhas | `--linha-1/2/3` | 7 / 12 / 22% do texto | idem | borda `#ffffff` 2 px | fica |
| Acento institucional (fora da ficha) | `--cor-destaque` (`--latao`) | `#c9a45c` | `#7a5a14` | `#ffd84d` | fica |
| Acento claro (gradiente do primário) | `--cor-destaque-claro` | `#e3c58a` | `#a07a22` | `#fff0a0` | fica |
| Texto sobre acento | `--cor-destaque-texto` | `#17120a` | `#ffffff` | `#000000` | fica |
| Acento da ficha | `--acento` (tema elemental; neutro = destaque) | — | — | — | fica |
| Seleção (aba ativa, filtro ligado, linha escolhida) | `--estado-selecionado` → `--acento-suave` | 14% do acento | idem | idem | novo (alias) |
| Hover | `--estado-hover` → texto 6% | — | — | — | novo (derivado) |
| Pressionado | `--estado-pressionado` → texto 10% | — | — | — | novo (derivado) |
| Desabilitado | `--opacidade-desabilitado: 0.45` (só controles) | — | — | — | novo |
| Foco | `--cor-foco` | `#e3c58a` | **`#7a5a14`** (era `#1d5bbf`; 5,5:1 sobre `#f4efe4`) | **`#ffd84d`** (era `#4dd8ff`) | muda (P-22, O-03) |
| Carimbo | `--cor-carimbo` | `#d9584d` | `#a8281f` | `#ff9a90` | fica |
| Ok / aviso / erro | `--cor-sucesso` / `--cor-aviso` / `--cor-perigo` | `#82b38c` / `#e2b354` / `#e86a5e` | `#2b6535` / `#7d5200` / `#a8281f` | `#86ffa9` / `#ffc247` / `#ff9a90` | fica |
| Fundo do botão de perigo | `--cor-perigo-forte` | `#b8362d` | `#a8281f` | `#ff9a90` | fica |
| PV / PE / SAN | `--cor-pv` / `--cor-pe` / `--cor-san` | `#e65a50` / `#eb9b48` / `#8d9ef2` | `#b3302a` / `#9a560f` / `#3f55c4` | `#ff8a80` / `#ffb454` / `#a5b4ff` | fica (Regra dos Sinais Fixos) |
| Elementos | `--cor-sangue` … `--cor-medo`, transmissão, intenção | (paleta atual) | | | fica |
| Aço (painel de defesa) | `--cor-aco` | `#a6b8cc` | `#4c5e75` | `#c9dcf2` | fica; substitui o literal `--cor-painel: #a6b8cc` (`css/style.css:5679`) |
| Sombra | `--cor-sombra`, `--cor-sombra-suave` | | | | `--cor-sombra-suave` passa a existir nos três blocos (hoje só no escuro, `:169`) |
| `theme-color` (meta) | — | `#0a0b0d` | `#f4efe4` | `#000000` | muda: acompanha o tema (hoje fixo, `index.html:7`) |

Regras: nenhum hex fora de `css/style.css:111-326` (o fallback `#e5476f` de `:14055` sai); texto que precisa ser lido esmaece por token (`papel-3/4`), nunca por opacidade; laranja solto e chips verde/azul em Habilidades (P-19) passam a acento ou à cor do recurso/elemento correspondente; estados sempre com texto ou ícone além da cor.

### B.2 Tipografia

Três vozes mantidas (Cormorant Garamond para o que tem nome; IBM Plex Sans para ler e agir; IBM Plex Mono para rotular e contar), fontes locais. **Piso:** todo token de texto usa `max(12px, …rem)`, então o piso vale também no tamanho "Pequeno" (raiz 14 px, `css/style.css:11042`); campos usam `max(16px, 1rem)` em todas as larguras (zoom do iOS).

| Token | Hoje | Novo | Papel | Voz e peso |
|---|---|---|---|---|
| `--t-rotulo` | 0,6875rem (11) | `max(12px, 0.75rem)` | Rótulo de bloco, sobretítulo, código, selo; caixa alta | Mono 600, tracking `--tr-rotulo` 0,08em (máx. 0,12em; era até 0,26em) |
| `--t-micro` | 0,75rem | `max(12px, 0.75rem)` | Metadado em sans (datas, notas de lista, contadores) | Sans 500 |
| `--t-pequeno` | 0,7812rem (12,5) | `max(12px, 0.8125rem)` (13) | Texto de apoio, descrições curtas, fórmulas | Sans 400 / Mono 500 |
| `--t-corpo` | 0,9062rem (14,5) | 0,9375rem (15) | Corpo, descrições, listas | Sans 400, `--lh-corpo` 1,5 |
| `--t-controle` | 13,5 px literal | 0,875rem (14) | Botões, abas, navegação | Sans 600, tracking 0,01em |
| `--t-rotulo-nav` | — | `max(12px, 0.75rem)` | Rótulo da navegação inferior | Sans 600 |
| `--t-campo` | 1rem em 2 pontos | `max(16px, 1rem)` | Todo `input`, `select`, `textarea` | Sans 400 (Mono 600 em numéricos) |
| `--t-medio` | 1rem | fica | Valor em linha, ênfase | Sans 600 |
| `--t-numeral` | 14 px | 1rem (16) | Totais de perícia e teste, valores editáveis | Mono 600, `tabular-nums` |
| `--t-vital` | 22–31 px | 1.25rem (20) na faixa do celular; 1.75rem (28) no trilho e na gaveta | Valor de PV/PE/SAN (máximo em `--t-pequeno`) | Mono 600 |
| `--t-grande` | 1,25rem | fica (20) | Título de cartão (ataque, ritual, item) | Display 600 |
| `--t-titulo-bloco` | 21 px nas zonas | 1.5rem (24) | H2 de zona no desktop e de página no celular | Display 600 |
| `--t-titulo` | 1,875rem | fica (30) | H2 de seção em página larga (tablet), título de diálogo em tela cheia | Display 600, `--lh-justo` 1,1 |
| `--t-nome` | clamp(38, 4,4vw, 62) | `clamp(1.75rem, 3vw, 2.5rem)` (28–40) | Nome do agente = H1 da ficha | Display 600 |
| `--t-tela` | clamp(40, 4,8vw, 66) | `clamp(2.25rem, 4vw, 3.5rem)` (36–56) | H1 do Arquivo | Display 500 |
| `--t-display` | clamp(52, 6,6vw, 98) | `clamp(2.5rem, 5vw, 4.5rem)` (40–72) | H1 da Central, com o itálico dourado de "Operações" | Display 500 |

Regras: (1) 45 tamanhos distintos viram estes 16 tokens; nenhum `font-size` literal no CSS da tela (o mostrador do pentagrama, `:5283-5294`, usa `--t-micro` e `--t-rotulo`; se não couber, o texto sai do mostrador e vira legenda abaixo). (2) **Títulos semânticos alinhados aos visuais (P-11):** H1 = título da tela (Central, Arquivo, nome do agente); H2 = página e seção; H3 = bloco. Tamanho visual monotônico: H1 > H2 ≥ H3 ≥ 12 px; a marca da barra deixa de ser heading. Rótulos mono que não abrem bloco viram `<p>`. (3) Prosa entre 45 e 75 caracteres por linha (diálogos de regras e descrições). (4) Numerais sempre `tabular-nums`. (5) Caixa alta só em mono e só até 4 palavras.

### B.3 Espaçamento

Os tokens base 4 já existem (`--e1`…`--e16`, `css/style.css:401-410`) e quase não são usados (45 usos contra 907 `px` literais). A etapa 01 acrescenta meios passos para os valores mais frequentes e um nível de papéis.

| Token | Valor | Origem / uso |
|---|---|---|
| `--e0-5` | 0,125rem (2) | novo; ajuste fino ícone-texto (2 px: 24 usos) |
| `--e1` | 0,25rem (4) | fica |
| `--e1-5` | 0,375rem (6) | novo; gap compacto (6 px: 69 usos) |
| `--e2` | 0,5rem (8) | fica; **espaço mínimo entre alvos de toque** |
| `--e2-5` | 0,625rem (10) | novo; padding vertical de controles (10 px: 68 usos) |
| `--e3` | 0,75rem (12) | fica; gutter do celular |
| `--e3-5` | 0,875rem (14) | novo; padding horizontal de controle (14 px: 34 usos) |
| `--e4` … `--e16` | 16, 20, 24, 32, 40, 48, 64 | ficam |

| Papel | Valor |
|---|---|
| `--gutter` | `--e2` (<360) · `--e3` (≤767) · `--e6` (768–1279) · `--e8` (≥1280) |
| `--pad-controle` | `0 var(--e3-5)` (pequeno: `0 var(--e2-5)`) |
| `--pad-cartao` | `var(--e4)` (celular) · `var(--e4) var(--e5)` (≥768) |
| `--gap-alvos` | `var(--e2)` |
| `--gap-grupo` | `var(--e3)` |
| `--gap-secao` | `var(--e8)`; ar acima do título `--e6`, abaixo `--e3` (Regra da Divisória) |

Migração dos 907 literais: arredondar para o token mais próximo (empate vai para o menor). `px` literal só para bordas e fios (1–2 px) e tamanhos de ícone.

### B.4 Raio

| Token | Valor | Uso | Muda? |
|---|---|---|---|
| `--raio-1` | 3 px | Campos, selos, chips, barras | fica; recebe os literais `1px`, `1.5px`, `2px`, `3px`, `4px` |
| `--raio-2` | 6 px | Botões, abas, itens de navegação | fica; recebe `6px`, `8px` |
| `--raio-3` | 10 px | Cartões, painéis, janelas | fica (teto para cartões) |
| `--raio-4` | 16 px | **Só** cantos de cima da gaveta inferior | fica, uso restrito |
| `--raio-pilula` | 999 px | Contadores, interruptores, medidores | fica; recebe os 4 `999px` literais |
| `--raio-circulo` | 50% | Monograma, selo redondo, ponto de status | novo (19 literais) |

A forma orgânica de `:8868` fica como literal decorativo documentado.

### B.5 Sombras, elevação e foco

| Token | Uso | Muda? |
|---|---|---|
| `--sombra-1` (assentada) | Painéis e recursos dentro da ficha | fica |
| `--sombra-2` (destacada) | Cartão de agente, cartão sob o cursor | fica |
| `--sombra-3` (flutuante) | Janelas, menus, avisos | fica |
| `--sombra-gaveta` | `0 -18px 44px -18px` da `--cor-sombra` a 80% | novo |
| `--filete` | `inset 2px 0 0 var(--acento)`: filete lateral de testes e ataques (assinatura) | novo (4 literais) |
| `--anel-selecao` | `0 0 0 1px var(--acento-linha)`: cartão ou linha escolhida | novo (substitui os `0 0 0 3px` que não são foco) |
| `--sombra-continua` | Degradê de `--tinta-superficie` (16 px) no topo/pé de zona que rola, indicando continuação (P-32) | novo; sem cor nova |
| Foco | `outline: var(--foco-largura) solid var(--cor-foco); outline-offset: 2px`; `--foco-largura` 3 px (4 px no alto contraste) | muda: de `box-shadow` para `outline` (respeita `forced-colors`) |

Os 93 `box-shadow` literais viram um destes tokens ou somem. Vidro (`--vidro*`, `blur(18px) saturate(140%)`) fica só na barra superior, no trilho e no fundo de diálogos no desktop; no celular a faixa presa, a faixa de avisos e a navegação inferior são sólidas (`DECISOES.md`).

### B.6 z-index

Diálogos abertos com `showModal()` vão para a camada superior do navegador e não usam z-index.

| Token | Valor | Hoje (valores absorvidos) | Uso |
|---|---|---|---|
| `--z-abaixo` | −1 | −1 | Atmosfera, fundos |
| `--z-elevado` | 1 | 1, 2 | Sobreposição local dentro de um componente |
| `--z-preso-local` | 10 | 6, 20, 25 | Sticky dentro de zona (busca de Perícias, faixa do Inventário no desktop) |
| `--z-cabecalho` | 30 | 30, 40 | Faixa de vitais + abas (celular), trilho |
| `--z-barra` | 40 | 60 | Barra superior, navegação inferior, trilho lateral |
| `--z-faixa` | 50 | — | Faixas de estado |
| `--z-aviso` | 70 | 120, 150 | Faixa de avisos (parte do quadro; nunca sobre o conteúdo, B.9.11) |
| `--z-painel` | 90 | 200, 390, 400 | Painel de lista (`OP.uiSeletor`), balões, menu Ações da ficha quando não é diálogo |

### B.7 Movimento

| Token | Valor | Uso | Muda? |
|---|---|---|---|
| `--dur-1` | 120 ms | Cor, borda, fundo, foco | fica |
| `--dur-2` | 200 ms | Entradas pequenas, troca de aba (opacidade), entrada de aviso | fica |
| `--dur-3` | **280 ms** (era 320) | Gaveta e janela entrando, barras de medida, resultado de rolagem | muda (teto de 300 ms) |
| `--dur-saida` | 160 ms | Saída de gaveta, janela e aviso | novo |
| `--dur-4` | 600 ms | Só troca de tema e da luz da atmosfera (cor, nunca posição) | fica, uso restrito |
| `--dur-atmosfera` | literais de 1,1 a 2,6 s | Fundos animados dos temas (Conhecimento, Morte) | novo nome para os literais existentes |
| `--curva` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | Transições de estado | fica |
| `--curva-saida` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entradas | fica |
| `--curva-recolher` | `cubic-bezier(0.4, 0, 1, 1)` | Saídas | novo |

Regras: só `transform` e `opacity`; os 47 literais em ms vão para os tokens (420/520 → `--dur-3`; 700/900 → `--dur-4` se forem de tema, senão `--dur-3`). **Movimento reduzido** (`prefers-reduced-motion` ou `data-movimento="nao"`): nada se desloca; troca de aba, gaveta, aviso e resultado de rolagem fazem só fade de `--dur-1`; atmosfera parada; `view-transition` desligada (substitui o corte global para 1 ms de `css/style.css:10365`, P-26).

### B.8 Cortes (breakpoints) e consultas

Variáveis CSS não entram em `@media`: os valores abaixo são constantes documentadas, repetidas em um só lugar no JS (`js/ui-paginas.js`, hoje `LARGURA_COMPUTADOR = 1280`, e `js/ui-seletor.js:24`, hoje `719px`).

**Altura nas consultas.** `height` numa consulta de mídia é avaliada contra a viewport pequena, a que o navegador deixa visível com as barras à mostra, e não muda ao rolar: ≈390×664 num iPhone de 390×844 no Safari, ≈375×548 num de 375×667, ≈844×340 em paisagem. Os cortes de altura saem da regra do PROMPT, cabeçalho preso ≤25% dessa altura: cabeçalho cheio de retrato, 148 px → 148 / 0,25 = **592**; cabeçalho cheio de paisagem, 92 px → 92 / 0,25 = **368**. Abaixo do corte, o cabeçalho usa a forma compacta (C.4). Em retrato a altura visível também pode ficar abaixo de 500 (320×460), por isso os cortes de paisagem exigem `orientation: landscape`. O teclado virtual não muda essas consultas: a viewport de layout não encolhe com ele (iOS; Chrome Android com `interactive-widget=resizes-visual`, C.3).

| Nome | Consulta | O que muda | Substitui |
|---|---|---|---|
| estreito | `(max-width: 359px)` | Gutter 8; vitais compactos | 380, 400 |
| celular | `(max-width: 767px)` | Navegação inferior, cabeçalho preso, diálogos como gaveta/tela cheia | 719, 599, 460 |
| compacto (altura, retrato) | `(max-width: 767px) and (orientation: portrait) and (max-height: 591px)` | Camada 1 em uma linha de 52 px (células-botão de 44 px com valor e barra de 3 px), sem −/+ (±1 pela gaveta); vale também para estreito | — |
| baixo (paisagem) | `(max-width: 1023px) and (orientation: landscape) and (max-height: 500px)` | Trilho lateral no lugar da navegação inferior; faixa de avisos no pé do conteúdo; cabeçalho de 92 px (camada 1 de 48 px com −/+ ao lado de cada valor e barra de 3 px sob o valor; abas de 44 px); diálogos como no celular; tem precedência sobre compacto e estreito | 520 |
| baixo compacto (paisagem com barras) | `(max-width: 1023px) and (orientation: landscape) and (max-height: 367px)` | Cabeçalho de uma camada de 52 px: vitais compactos (valor e barra de 3 px; ±1 pela gaveta) e abas roláveis na mesma linha; tem precedência sobre baixo | — |
| tablet | `(min-width: 768px) and (max-width: 1023px)` | Estrutura do celular, conteúdo em 2 colunas, janelas centradas | 720–1279 |
| desktop | `(min-width: 1024px)` | Multi-painel (2 colunas), barra com navegação | 1023 |
| desktop-largo | `(min-width: 1280px)` | 3 colunas | 1280/1279 (mantido) |
| amplo | `(min-width: 1600px)` | 4 colunas (Rolagens como coluna) | 1100, 1480 |
| toque | `(pointer: coarse)` | Alvos de 44 px em qualquer largura | fica |
| hover | `(hover: hover)` | Estados de hover (nada depende deles) | novo |
| desktop baixo | `(min-width: 1024px) and (max-height: 740px)` | Mostrador de atributos menor (regra atual de `:12867`) | fica |

### B.9 Padrões de componente

Cada padrão: **uso · anatomia · estados · a11y**. "Um componente por padrão": tudo o que tem o mesmo papel usa a mesma classe-base e os mesmos tokens.

#### B.9.1 Botão (base `.botao`)

> Revisto em DESIGN.md (Cartões em resumo): no cartão de ataque, "Rolar dano" é contorno.
- **Uso.** Primário: a ação principal de uma região (no máximo um por cartão ou barra): Nova ficha, Rolar ataque, Conjurar, Aplicar. Secundário (contorno `linha-2`): ações comuns: Editar, Importar .json, Usar, Equipar. Fantasma: ações terciárias e de barra (Aparência, Sobre, Limpar histórico). Perigo (fundo `--cor-perigo-forte`): só o confirmar de algo destrutivo. Dano (fundo `--cor-pv`): só "Rolar dano" (assinatura atual).
- **Anatomia.** Ícone opcional 16 px à esquerda + rótulo `--t-controle`; altura 36 px (mouse) / 44 px (toque); pequeno 32 / 44; `--pad-controle`; `--raio-2`; rótulo nunca quebra a largura do grupo: **grupos de botões sempre com `flex-wrap: wrap` e `gap: var(--gap-alvos)`** (P-01).
- **Estados.** Padrão · hover (só `hover: hover`: fundo `--estado-hover`, borda `linha-3`; primário clareia o gradiente) · foco visível (anel B.5) · pressionado (`--estado-pressionado` e `translateY(1px)`; botão de alternância com `aria-pressed="true"` ganha `--estado-selecionado` e borda de acento) · desabilitado (`--opacidade-desabilitado`; `disabled`, ou `aria-disabled="true"` quando precisa continuar focável para explicar o motivo por `aria-describedby`) · carregando (rótulo vira "Gerando link…", "Entrando…", "Lendo arquivo…"; largura travada; ícone de progresso do sprite girando, estático em movimento reduzido; `aria-busy="true"` + anúncio) · erro (após falha: borda `--erro-borda`, mensagem ao lado com ícone e "Aviso:" via `aria-describedby`; some na próxima tentativa).
- **A11y.** `<button type="button">` (link só para navegação); nome acessível começa pelo texto visível; custo de recurso como selo dentro do botão ("Usar · 2 PE", com a cor do recurso no selo, não no botão).

#### B.9.2 Botão de ícone (`.botao-icone`)

> Revisto em `docs/cartoes-enxutos/PLANO.md` (cartões de ficha enxutos: Arquivo, Central e campanha).
- **Uso.** Fechar, Remover, −/+, rolar numa linha de perícia ou teste. Fora disso, botão com texto.
- **Anatomia.** Quadrado 36 px (mouse) / 44 px (toque), glifo 18–20 px do sprite; dica (B.9.14) no hover e no foco com o mesmo texto do nome acessível.
- **Estados.** Como B.9.1; Remover tem o glifo em `--erro` também em repouso (P-21).
- **A11y.** `aria-label` contextual ("Remover Sangrando", "Rolar Acrobacia"); o X de fechar vem do sprite (`#ic-fechar`), não de SVG inline (D9).

#### B.9.3 Editar / Concluir / Remover (padrão de edição)
- **Uso.** Todo cartão editável (ataque, ritual, item, aliado, rival, condição personalizada) e todo editor de lápis (Atributos, Perícias).
- **Anatomia.** "Editar" = botão secundário pequeno com texto (o lápis de 16 px vira ícone *dentro* do botão "Editar", com a pílula de pendência de no mínimo 18×18 px e texto de 12 px); em edição vira "Concluir" com borda de acento; "Remover" = botão de ícone lixeira, só no modo de edição.
- **Estados.** B.9.1; "Concluir" com `aria-pressed` não, é troca de rótulo.
- **A11y.** `aria-expanded` no Editar quando abre o formulário no lugar; nome "Editar Fuzil de assalto" / "Concluir Fuzil de assalto".

#### B.9.4 Botão-leitura (valor que abre cálculo)
- **Uso.** Defesa, Esquiva, Bloqueio, RD, Patente, Carga (P-16, O-06).
- **Anatomia.** Rótulo mono 12 px em cima, valor `--t-numeral` embaixo, seta "›" de 12 px à direita, borda `linha-2`, `--raio-2`; célula inteira clicável; altura 44 px no toque.
- **Estados.** B.9.1 (hover com borda de acento).
- **A11y.** `<button>` com nome "Defesa 22, ver cálculo"; o falso positivo de `::after` some porque o próprio botão tem a área.

#### B.9.5 Cartões e painéis

> Revisto em `docs/cartoes-enxutos/PLANO.md` (cartões de ficha enxutos: Arquivo, Central e campanha).
- **Uso.** Painel de zona (desktop: col A/B/C/D) · seção (celular: plana sobre o fundo, sem moldura) · cartão de conteúdo (ataque, ritual, item, condição, teste, habilidade) · cartão de agente (Arquivo, com carimbo "Em uso" e código de registro) · cartão de resumo (Central).
- **Anatomia.** Painel: vidro + `linha-2` + `--raio-3` + `--pad-cartao` (desktop). Cartão de conteúdo: `--superficie-elevada` + `linha-1` + `--raio-3`; filete lateral `--filete` em testes e ataques; título em display, resumo em mono. **Nada de cartão com borda dentro de cartão com borda** (nested cards): dentro de painel, o cartão tem fundo sem borda ou borda sem fundo.
- **Estados.** Repouso · hover (só se o cartão inteiro for clicável: `--sombra-2`) · selecionado/aberto (`--anel-selecao`) · edição (contorno de acento) · desabilitado/bloqueado (texto `papel-4`, sem opacidade no texto).
- **A11y.** O cartão não é botão; a ação principal é o link ou botão de dentro; título do cartão como H3.

#### B.9.6 Navegação

Estados comuns a todos os itens (cada linha diz só o que muda): **repouso** texto `papel-3`; **hover** só com `(hover: hover)`, texto `papel` e fundo `--estado-hover`; **foco visível** anel de B.5 (`outline` de 3 px; na navegação inferior, no trilho e nas abas com `outline-offset: -3px`, para a borda da tela e a rolagem da faixa de abas não cortarem o anel); **pressionado** `--estado-pressionado` no item inteiro; **desabilitado**: a navegação não usa; destino que não se aplica **some** (regra atual de `#nav-ficha`, `js/ui-app.js:173`) e nunca fica cinza sem explicação.

| Componente | Uso | Anatomia | Estados próprios | A11y |
|---|---|---|---|---|
| Barra superior (desktop) | Destinos globais e Ir para em ≥1024, em todas as telas | 56 px, vidro; marca à esquerda; Central, Arquivo e "Ficha: <nome>" em `--t-controle`; contador em pílula (B.9.10); botão "Ir para…" com `<kbd>` "Ctrl K" (B.9.10); Conta, Aparência e Sobre fantasma sem borda; o status de salvamento fica na faixa de avisos (B.9.11) | Ativo: texto `papel`, fundo `--estado-hover` e sublinhado de 2 px em Ouro de Arquivo; "Ficha: <nome>" some sem ficha; Conta some sem Worker | `<nav aria-label="Navegação principal">` com `aria-current="page"` no ativo; a marca é link para a Central com nome que começa pelo texto visível (A.7); Ir para, Conta, Aparência e Sobre são `<button aria-haspopup="dialog">` |
| Navegação inferior (celular, tablet) | Destinos globais, Rolagens e Ir para em ≤1023 (menos em paisagem com altura ≤500), na zona do polegar | Fixa; 56 px + `env(safe-area-inset-bottom)`; superfície sólida `--tinta-2` com fio `linha-2` no topo; 3 a 5 itens de largura igual (≥64 px), ícone de 20 px sobre rótulo `--t-rotulo-nav`; Arquivo com contagem; Rolagens com o selo do último total (B.9.10); a faixa de avisos fica logo acima (B.9.11) | Ativo: ícone e rótulo em acento institucional e traço de 2 px em ouro no topo do item; Rolagens fica ativo enquanto a gaveta está aberta; com o teclado virtual aberto, sai junto com a faixa de avisos (C.3) | `<nav aria-label="Navegação principal">` (uma só navegação principal visível por faixa); telas são links com `aria-current="page"`; Rolagens e Ir para são botões com `aria-haspopup="dialog"` e `aria-expanded`; nomes "Rolagens, último resultado 18" e "Arquivo, 4 fichas" |
| Trilho lateral (paisagem, altura ≤500) | Mesmo papel da navegação inferior quando a altura não comporta base e cabeçalho | Os mesmos itens empilhados, 72 px de largura + `safe-area-inset-left`, itens de 56 px com rótulo | Como a navegação inferior; o traço do ativo fica à esquerda; com o teclado aberto, fica (não ocupa altura) | Como a navegação inferior |
| Abas da ficha | Trocar de página na ficha: camada 2 do celular e topo da coluna de abas no desktop | 44 px; rótulo `--t-controle`; rolagem horizontal com `--sombra-continua` de 16 px na borda; contagem de condições em Combate | Ativa: texto `papel` e sublinhado de 3 px em `--acento`; inativa `papel-3`; a ativa é trazida para a vista a cada troca; hover realça só o texto | APG Tabs com ativação automática: `role="tablist"` (`aria-label="Páginas da ficha"`), `aria-selected`, `aria-controls`, tabindex móvel, ←/→ circulares, Home/End; `aria-keyshortcuts` com o número da página; nome com contagem ("Combate, 2 condições") |
| Ir para | Achar e executar página, seção, ação, perícia ou ajuste pelo nome (A.6) | Campo de busca com ícone; lista agrupada; entrada de 48 px (toque) / 36 px (mouse) com nome, grupo e tecla (`<kbd>`) | Entrada ativa (setas ou hover): `--estado-selecionado` e fio de 2 px em acento à esquerda; sem resultado: estado vazio de B.9.12 com "Limpar busca"; entrada que não vale nesta ficha (ex.: Alterações de NEX sem a regra) não aparece | APG Combobox + listbox: `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`; grupos `role="group"` com rótulo; contagem de resultados anunciada (B.9.12); Esc limpa e depois fecha |
| Ações da ficha | Ferramentas raras da ficha aberta (A.5) | Desktop: menu sob o botão, itens de 36 px; celular e tablet: a mesma lista em gaveta (B.9.7), linhas de 52 px com ícone, nome e estado ("Tema da ficha · Neutro", "Regras opcionais · 1 ligada"); grupos Compartilhar e exportar · Esta ficha · Arquivo; Excluir com texto e ícone em `--erro` | Item ativo do menu (setas ou hover): `--estado-selecionado`; o botão "Ações da ficha" fica pressionado (`aria-expanded="true"`) enquanto o menu está aberto; na ficha compartilhada só aparecem Salvar uma cópia e Sair | Desktop: APG Menu Button (`aria-haspopup="menu"`, `role="menu"`/`menuitem`, setas, Home/End, Esc devolve o foco ao botão); celular e tablet: Dialog (B.9.7) com botões comuns |
| Filtros | Seleção única (classe no Arquivo, elemento em Rituais) e alternâncias (Só treinadas, Por atributo) | Chips de 32 px (mouse) / 44 px (toque), `--raio-pilula`, borda de 1 px `linha-2`; quando a fileira rola, `--sombra-continua` na borda | Ligado: fundo `--estado-selecionado` e borda de 2 px em acento (a espessura muda junto com a cor) | Seleção única = APG Radio Group (`role="radiogroup"`/`radio`, `aria-checked`, setas); alternância = botão com `aria-pressed`; a contagem resultante é anunciada (B.9.12) |
| Cena | As quatro ações da rodada no topo de Combate | Passar rodada, Fim da cena, Novo turno e Descansar como botões secundários (B.9.1), em linha no desktop e em grade 2×2 no celular | Os de B.9.1; Descansar abre o diálogo; nenhum fica desabilitado | `role="group" aria-label="Cena"`, sem setas, para não esconder o Tab (`referencias-ui.md`); Descansar com `aria-haspopup="dialog"` |

#### B.9.7 Diálogos e gavetas (base `.dialogo`)
- **Uso e apresentação.** Um só componente `<dialog>` aberto por `abrirDialogo` (D1, D2), com três apresentações escolhidas por classe modificadora e faixa:

| Diálogo | Celular ≤767 ou altura ≤500 | Tablet e desktop | Tamanho no desktop |
|---|---|---|---|
| Ajuste de vital | gaveta | janela | P (420) |
| Confirmar | gaveta | janela | P |
| Defesa/Esquiva/Bloqueio, RD | gaveta | janela | M (560) |
| Patente e crédito, Capacidade de carga | gaveta | janela | M |
| Descansar | gaveta (era tela cheia) | janela | M |
| Ações da ficha | gaveta | gaveta no tablet; menu (B.9.6) no desktop | — |
| Rolagens | gaveta alta (até 85dvh) | gaveta em tablet; aba/coluna no desktop | — |
| Ir para (ex-Índice) | tela cheia | janela no topo (12vh) | M |
| Editar atributos, Editar perícias | tela cheia | janela | G (min(880px, 92vw)) |
| Escolher (livro) e painel de lista (`OP.uiSeletor`) | tela cheia | janela | G |
| Regras opcionais, Fontes | tela cheia | janela | G |
| Aparência, Sobre, Conta, Compartilhar ficha, Ajuda de teclado | tela cheia | janela | M |
| Balão Legenda | vira texto curto nos filtros de Perícias (O-15); balão só no desktop | balão (B.9.14) | — |

- **Anatomia.** Cabeçalho preso: título H2 (display `--t-titulo-bloco`) e Fechar (botão de ícone 44 px) **sempre no canto superior direito**. Corpo: a única área que rola (`overscroll-behavior: contain`). Rodapé de ações preso (Cancelar à esquerda, ação principal à direita; no celular, ação principal em largura cheia acima de Cancelar). Gaveta: cantos de cima `--raio-4`, alça decorativa de 36×4 px (`aria-hidden`), altura até 85dvh, `padding-bottom: env(safe-area-inset-bottom)`, arrastar para baixo opcional (o Fechar sempre existe). Tela cheia: `100dvh` (fallback `100vh`), cabeçalho e rodapé presos.
- **Estados.** Abrindo (gaveta sobe com `translateY`, janela com opacidade e escala 0,98→1; `--dur-3`, `--curva-saida`) · aberto · fechando (`--dur-saida`, `--curva-recolher`) · com teclado virtual (rodapé acima do teclado, C.3) · erro (aviso em linha no topo do corpo, D3).
- **A11y.** APG Dialog (Modal): `aria-labelledby` no título, foco no primeiro controle útil (no toque, nunca abre o teclado sozinho; com teclado físico, a busca do Ir para recebe o foco), Tab preso (nativo do `showModal`), Esc fecha, clique no fundo fecha (um só helper), foco devolvido ao gatilho, fundo inerte.

#### B.9.8 Campos de formulário
- **Uso.** Texto, número, seleção (seletor próprio), área de texto, caixa de seleção, rádio, interruptor (Modo livre, regras).
- **Anatomia.** Rótulo **sempre visível** (mono `--t-rotulo` acima, ou sans à esquerda em linhas de tabela); campo 44 px (toque) / 36 px (mouse); texto `--t-campo`; fundo `--campo-fundo`, borda `linha-2`, `--raio-1`; ajuda em `--t-pequeno` `papel-3`; erro em `--erro` com ícone e "Aviso:". Passo numérico: [−] valor [+] com botões de 44 px no toque.
- **Estados.** Padrão · hover (borda `linha-3`) · foco (anel B.5 e borda de acento) · preenchido · inválido (`aria-invalid="true"`, borda e mensagem por `aria-describedby`) · desabilitado · somente leitura (sem borda, texto `papel-2`).
- **A11y e teclado virtual.** `inputmode`: inteiros sem sinal (rodadas, munição, quantidade, quantia de dano) `inputmode="numeric"`; inteiros com sinal (Outros, bônus) `type="number"` sem `inputmode` (o iOS mostra o sinal de menos) mais os botões −/+; fórmula de dados `inputmode="text"`, `autocapitalize="off"`, `autocorrect="off"`, `spellcheck="false"`; busca `type="search"` com `enterkeyhint="search"`; campos de uma linha que salvam sozinhos (Jogador, nome, NEX, quantias) com `enterkeyhint="done"`; nomes `autocomplete="off"`. Placeholder nunca substitui rótulo (P-14).

#### B.9.9 Ícones
- **Uso.** O ícone acompanha texto em botões, itens de navegação, selos de estado e títulos de grupo. Ícone sozinho só nos casos de B.9.2 (Fechar, Remover, −/+, rolar numa linha) e nas marcas de perícia, sempre com texto equivalente. Sem emoji e sem ícone decorativo solto.
- **Anatomia.** Família única: o sprite de `index.html:44-76` (traço de 1,5 px na grade de 20, `currentColor`); os glifos de elemento continuam preenchidos (exceção documentada). As setas inline do dock saem com o dock; o X inline vira `#ic-fechar`. Tamanhos: 16 (dentro de botão), 20 (navegação, botão de ícone), 24 (destaque). Sem emoji.
- **Estados.** O ícone não tem estado próprio: herda `currentColor` do controle (repouso `papel-3` ou `papel-2`; hover e foco `papel`; ativo e selecionado em acento; desabilitado pela opacidade do controle; Remover e Excluir em `--erro` também em repouso). Carregando: só o glifo de progresso gira, parado em movimento reduzido (B.9.1). Em alto contraste e `forced-colors`, `currentColor` segue a cor do sistema e os glifos preenchidos de elemento mantêm a forma.
- **A11y.** Ícone decorativo `aria-hidden="true" focusable="false"`; ícone sozinho como controle só com nome acessível (B.9.2). Ícones de estado das perícias (capelo, cadeado, maleta, fita, "T", "V") ganham texto equivalente oculto na linha e legenda visível nos filtros (P-17).

#### B.9.10 Indicadores

| Indicador | Uso | Anatomia | Estados | A11y |
|---|---|---|---|---|
| Selo (chip-seal) | Marcar estado ou condição de um valor ou cartão: `cond.`, `alt.`, `20 natural`, `CRÍTICO`, `EQUIPADA`, custo ("2 PE") | Mono 12 px em caixa alta, `--raio-1`, 20 px de altura, borda na cor do estado; texto sempre, nunca só cor | Neutro (`linha-2`), ok, aviso, erro, crítico (`--cor-carimbo`); não é interativo (sem hover nem foco) | Lido em linha com o valor; abreviação ("cond.", "alt.") com o termo inteiro em texto oculto (`.visualmente-oculto`) |
| Selo do último total (item Rolagens) | Último total a 0 toque na navegação, também enquanto a faixa de avisos mostra um aviso | Mono 12 px 600, altura mínima 18 px, no canto superior direito do ícone de Rolagens | Sem rolagem na sessão: some; total: pílula `--raio-pilula` com borda `linha-2`; crítico: cantos retos (`--raio-1`) e borda de 2 px em `--cor-carimbo`; falha: cantos retos e borda de 2 px tracejada em `--erro` (a forma muda em cada estado, não só a cor) | `aria-hidden`; o conteúdo entra no nome do botão: "Rolagens, último resultado 20, crítico" |
| Contador e pendência | Quantidade que pede atenção ou orienta: pendências do Editar, condições em Combate, fichas no Arquivo, Verificações | Pílula mínima 18×18 px, texto 12 px mono 600 (hoje 10 px, P-13), `--raio-pilula`; pendência em acento, contagem em `linha-2` | 0: some (nunca mostra "0"); 1 a 99; 100 ou mais: "99+"; sem estado próprio (o controle que o contém tem os de B.9.1) | `aria-hidden`; a contagem entra no nome depois do texto visível: "Editar atributos, 1 pendência", "Combate, 2 condições", "Arquivo, 4 fichas", "Verificações, 2 pendentes" |
| Barra de vital | Proporção atual/máximo de PV, PE e SAN onde o valor aparece | 3 px sob o valor, dentro da célula-botão, na faixa do celular (cheia e compacta) e nos dois cabeçalhos de paisagem (P-15); 4 px no trilho do desktop e na gaveta ou janela do vital; trilho `linha-1`, preenchimento na cor do vital; o valor sempre em texto junto | Normal; baixo e crítico com a palavra junto da sigla ("BAIXO", "CRÍTICO", como hoje); zerado: a palavra "zerado" no lugar da barra; Morrendo: "Morrendo n/3" em `--erro` com `ic-estado-3`; variação por `transform: scaleX` (`--dur-3`; sem animação em movimento reduzido) | Barra `aria-hidden`; a informação está no nome do botão do valor ("PV baixo 31/72, ajustar"); "Morrendo n/3" na faixa não é região viva, porque o alerta já existe em Condições (`index.html:654`) |
| Status de salvamento | Dizer se a ficha está guardada neste navegador | Ponto de 8 px (`--raio-circulo`) + texto mono `--t-rotulo`, na faixa de avisos (B.9.11) | Textos atuais (`js/ui-fichas.js:929-950`): "Salvo às 12:00", "Salvo em <data>" e "Salvo neste navegador" (ponto `--ok`); "Salvando…" (ponto `papel-3`; brilho curto ao terminar, nenhum em movimento reduzido); "Não salvo" (ponto `--erro`); ficha de link: o texto de `OP.nuvem.textoDoStatus()` | `role="status"` como hoje (`index.html:116`); o texto carrega o estado e o ponto só reforça (P-27) |
| Estado de condição | Saúde e Sanidade em Combate | Ícone `ic-estado-0..3` + texto ("Saúde: Machucado"), borda na cor do nível | Níveis 0 a 3: ícone e palavra mudam juntos | Item da lista `#cond-estados` ("Estados atuais") com texto completo; Morrendo e Enlouquecendo mantêm `role="alert"` (`index.html:654, 673`) |
| Carimbo e registro | Só na capa (Agente) e no cartão "Em uso" do Arquivo | Desenho atual do carimbo "Confidencial" e do código de registro | Fixo; "Em uso" só no cartão da ficha aberta | Carimbo decorativo (`aria-hidden`); "Em uso" e o código de registro são texto lido no cartão |
| Indicador de continuação | Zona do desktop e faixa de abas ou de filtros que rolam | `--sombra-continua` de 16 px no lado que tem mais conteúdo | Aparece só no lado com conteúdo escondido; some no começo e no fim | Decorativo (pseudo-elemento); zona que rola por dentro sem controle focável recebe `tabindex="0"` e o nome da zona, para rolar pelo teclado |
| Dica de tecla (`<kbd>`) | Atalho no botão Ir para, nas entradas do Ir para e na dica das abas | Mono 12 px, borda `linha-2`, `--raio-1`, 20 px de altura | Só com `(hover: hover) and (pointer: fine)`; não aparece no toque | `aria-hidden`; o atalho vai em `aria-keyshortcuts` do controle |

#### B.9.11 Avisos e faixa de avisos
- **Uso.** Um só lugar para a voz do sistema: status de salvamento (em repouso), confirmações (exportado, duplicado, removido ou excluído com Desfazer), avisos, erros, os persistentes no celular, no tablet e em paisagem (falha ao salvar, outra aba; no desktop eles ficam abaixo da barra, A.2) e, no celular, no tablet e em paisagem, o Último resultado de rolagem.
- **Lugar.** A **faixa de avisos** é parte do quadro, como a navegação: tem altura constante, existe em todas as telas e **nenhum aviso aparece fora dela**. Celular e tablet: logo acima da navegação inferior, largura cheia; a base (faixa 44 + navegação 56 + `env(safe-area-inset-bottom)`) é fixa e a página termina com folga igual à base (`padding-bottom` e `scroll-padding-bottom`, A.9). Paisagem (altura ≤500): 44 px no pé da área de conteúdo, do trilho até `safe-area-inset-right`. Desktop: no pé da janela, largura cheia, 36 px (44 com `pointer: coarse`); a ficha ocupa `100dvh` menos a barra e a faixa, e Central e Arquivo terminam com a mesma folga; o resultado de rolagem fica no Último resultado da coluna, no fluxo, e não vai para a faixa. Com diálogo modal aberto, a faixa fica sob o fundo inerte, como hoje. Nenhum aviso sobre o conteúdo, sobre o cabeçalho preso ou sobre a navegação, em nenhuma faixa de largura.
- **Anatomia.** Superfície sólida `--tinta-2`, fio `linha-2` do lado do conteúdo, `--z-aviso`, sem vidro e sem sombra sobre o conteúdo. **Repouso:** status de salvamento (B.9.10). Na ficha, no celular, no tablet e em paisagem, depois da primeira rolagem: Último resultado compacto (total em `--t-vital` mono, nome do teste em `--t-pequeno`, selo CRÍTICO, FALHA ou 20 NATURAL quando houver, botão "Histórico" de 44 px que abre a gaveta Rolagens na entrada mais recente) e, à direita, o status compacto em mono 12 em duas linhas ("Salvo" sobre "12:04"); dados e fórmula ficam na gaveta e no anúncio. **Aviso:** ocupa a faixa inteira; ícone de tipo + texto (prefixo "Aviso:" ou "Erro:") em até 2 linhas de `--t-pequeno` (o nome da ficha é o que corta, com reticência, nunca a ação; o texto inteiro vai ao anunciador) + ação opcional (Desfazer, Abrir) + Fechar de 44 px no toque (hoje 32 px, P-09) e 36 px com mouse. **Persistentes (celular, tablet e paisagem):** falha ao salvar mostra o título e [Backup de todas]; o detalhe fica no texto completo, no topo da página (A.5); outra aba mostra o texto e [Recarregar]; os dois ficam até resolver. No desktop a faixa mostra só o status ("Não salvo") e as faixas de estado ficam abaixo da barra.
- **Estados.** Repouso (status ou Último resultado) · entrando (`translateY(8px)`→0 + opacidade dentro da faixa, `--dur-2`) · visível (ok 4,5 s, aviso 6,5 s, erro 8 s; com ação 10 s, como hoje) · pausado (com foco, hover ou toque dentro da faixa) · saindo (`--dur-saida`, volta ao repouso) · persistente (falha, outra aba; volta ao fim de cada aviso) · teclado aberto (a faixa sai junto com a navegação, C.3). **Um aviso por vez** (`MAXIMO_AVISOS`, `js/ui-app.js:26`, passa de 3 a 1): o novo substitui o anterior, exceto um aviso com ação, que só é substituído por outro com ação (os demais são só anunciados). No celular, uma rolagem substitui um aviso sem ação; durante um aviso com ação, o resultado sai da faixa com `hidden` (nenhum controle fica por baixo) e o total segue no selo de Rolagens.
- **A11y.** Região de avisos `role="status" aria-live="polite"`; falha de gravação em `role="alert"`, como hoje (`index.html:130`); o anunciador único (`OP.uiApp.anunciar`) lê o resultado de rolagem; o foco nunca é roubado; na ordem do DOM a faixa vem depois do conteúdo e antes da navegação, então o Tab chega à ação do aviso sem atravessar a página; pausa com foco (WCAG 2.2.1); `scroll-padding-bottom` igual à base garante foco não encoberto (2.4.11).
- **Aceite (medido em 320×568, 390×844, 844×390, 1024×768 e 1440×900).** (1) O retângulo de cada aviso visível está contido no da faixa de avisos. (2) A faixa tem a mesma altura e a mesma posição com e sem aviso (diferença 0 px). (3) **Nenhum controle interativo sob um aviso visível:** o conjunto de controles cujo centro `document.elementFromPoint` devolve é o mesmo antes e durante o aviso, com a página no topo, no meio e no fim; e nenhum controle da própria faixa fica por baixo do aviso (o resultado sai com `hidden`). (4) Nenhum controle focado fica sob a base (2.4.11).

#### B.9.12 Listas longas (Perícias, Escolher, Ir para, Histórico)
- **Uso.** Listas que passam de uma tela e se consultam no jogo ou na preparação: Perícias e Editar perícias, Escolher do livro e painel de lista (`OP.uiSeletor`), Ir para, Histórico de rolagens e cartões do Arquivo.
- **Anatomia.** Busca no topo (campo B.9.8) · filtros (B.9.6) · contagem de resultados (mono 12, `papel-3`, ao lado dos filtros: "8 de 28 perícias") · agrupamento · linhas de 52 px (toque) / 36 px (mouse) · estado vazio com texto e ação ("Nenhuma perícia com esse nome. Limpar busca").
- **Perícias.** Filtros "Todas · Treinadas" e alternância "Por atributo" (agrupa em AGI, FOR, INT, PRE, VIG com cabeçalho mono; estado de tela, não salvo); legenda dos ícones como texto curto nos filtros. O editor de perícias usa a mesma lista com a mesma busca, e a caixa "Conc." vira interruptor com rótulo visível de 44 px (P-10).
- **Estados.** Completa · filtrada (contagem visível) · sem resultado (estado vazio; "Limpar busca" limpa o campo) · linha em hover (só `hover: hover`: `--estado-hover` e botão de rolar em acento) · linha com foco (anel no controle focado; a linha não é focável sozinha) · linha escolhida (Escolher e Ir para: `--estado-selecionado` + `--anel-selecao`) · carregando (Escolher do livro com Worker: "Carregando…" no lugar das linhas, `aria-busy="true"` na lista).
- **A11y.** Semântica: Perícias continua `<table>` com cabeçalhos de coluna (`index.html:572`), e "Por atributo" agrupa em `<tbody>`, cada um com uma linha de cabeçalho `<th scope="rowgroup">`; Histórico, Escolher e cartões do Arquivo são listas (`<ul>`/`<ol>` ou o `role="list"` que já existe); Ir para é listbox (B.9.6). Contagem: uma região `role="status"` por lista com busca, ao lado do campo, com o mesmo texto visível ("8 de 28 perícias", "Nenhuma perícia com esse nome"), atualizada 500 ms depois da última tecla e a cada filtro (WCAG 4.1.3). Foco: ao digitar ou filtrar, o foco fica no campo ou no filtro acionado e nunca pula para a lista; Tab segue para os filtros e depois para a primeira linha; "Limpar busca" devolve o foco ao campo; "Limpar histórico" leva o foco ao título do Histórico; ao remover uma linha, o foco vai para a linha seguinte (a anterior, se era a última; o título da lista, se ela ficou vazia).
- **Regra.** Nenhuma rolagem aninhada: no celular a lista rola com a página (ou com o corpo do diálogo); no desktop rola a zona, e a página não rola.

#### B.9.13 Animações e transições
| Momento | Animação | Token | Reduzido |
|---|---|---|---|
| Troca de aba/página | Opacidade 0→1 do painel (sem deslizar) | `--dur-2` | fade `--dur-1` |
| Gaveta entra / sai | `translateY(100%)`→0 / inverso | `--dur-3` / `--dur-saida` | fade `--dur-1` |
| Janela entra / sai | Opacidade + escala 0,98→1 | `--dur-3` / `--dur-saida` | fade `--dur-1` |
| Resultado de rolagem | Total entra com opacidade e escala 0,96→1; CRÍTICO com o carimbo atual | `--dur-3` | só opacidade |
| Variação de vital | Número muda de cor por um instante (`vital-variacao`) | `--dur-3` | sem animação, cor final |
| Barra de vital | `transform: scaleX` | `--dur-3` | sem animação |
| Aviso | `translateY(8px)`→0 + opacidade | `--dur-2` | fade |
| Realce do Ir para | Anel de acento que some | 600 ms | nenhum |
| Hover/foco | Cor, borda | `--dur-1` | igual |

#### B.9.14 Dica e balão (pop-ups não modais)
- **Uso.** **Dica** (tooltip): texto curto que repete o nome de um botão de ícone ou mostra a tecla de atalho, só com ponteiro fino e no foco por teclado; nunca carrega informação que só ela tenha (P-24). **Balão** (toggletip): conteúdo curto, aberto por clique ou toque, que explica algo da tela; hoje só a Legenda das perícias no desktop (no celular ela vira texto nos filtros, B.9.7). A dica substitui o `title` nos botões de ícone; onde ela entra, o `title` sai, para não haver duas.
- **Anatomia.** Dica: `--superficie-elevada`, borda `linha-2`, `--raio-1`, `--t-micro` sans, uma linha de até 32 caracteres, a 8 px do gatilho, acima por padrão e abaixo quando não cabe; nunca cobre o próprio gatilho; é filho do gatilho (elemento ou pseudo-elemento), para que passar o ponteiro sobre ela mantenha o hover. Balão: `--superficie-elevada`, `linha-2`, `--raio-3`, `--sombra-3`, padding `--e3`, até 40ch, ancorado ao gatilho e a 8 px da borda da tela; sem controles dentro.
- **Estados.** Dica: oculta → visível 400 ms depois de o ponteiro parar no gatilho, e na hora com foco de teclado (`:focus-visible`) → continua visível enquanto o ponteiro estiver no gatilho ou sobre a própria dica e enquanto o foco estiver no gatilho → some com Esc (sem mover foco nem ponteiro), ao sair o ponteiro (100 ms de tolerância) ou o foco; no toque não existe. Balão: fechado → aberto (gatilho com `aria-expanded="true"` e estado pressionado de B.9.1) → fecha com novo clique no gatilho, Esc (o foco volta ao gatilho) ou clique fora; não fecha por tempo nem ao mover o ponteiro.
- **A11y (WCAG 1.4.13).** Dispensável (Esc), sobrevoável (o ponteiro passa do gatilho para a dica sem que ela suma) e persistente (nada some por tempo). Dica: quando repete o nome acessível, fica `aria-hidden="true"` (sem leitura dupla); quando acrescenta algo, é `role="tooltip"` ligada por `aria-describedby`; a tecla vai em `aria-keyshortcuts`. Balão: `<details>/<summary>` nativo, como a Legenda hoje (`index.html:563`), ou botão com `aria-expanded` e `aria-controls`; Esc e clique fora pelo contrato D10 (`js/ui-paginas.js:441`).

### B.10 Duplicatas → um componente

| Duplicata (mapa / auditoria) | Componente único | Regra para a Fase 2 |
|---|---|---|
| D1 fechar no fundo (3 cópias) | `abrirDialogo` com fechar no fundo e Esc | As três chamadas passam a usar o helper; sem reescrever a lógica dos diálogos |
| D2 abrir com e sem helper (7 chamadas diretas) | `abrirDialogo` | Todas as aberturas pelo helper (foco devolvido) |
| D3 mensagem em diálogo (3) | Aviso em linha (`.aviso-neutro` com `--erro` / `--aviso` / `--ok`) | Mesma classe e anatomia; funções podem continuar separadas |
| D4 homônimos "avisar" | — | Fora do escopo visual; não renomear funções |
| D5 anúncio com guardas | `OP.uiApp.anunciar` | Guardas removidas só onde o arquivo já for tocado |
| D6 construtores de cartão | Padrão visual "cartão de conteúdo" (B.9.5) | Aceitável no código (conteúdos diferentes) |
| D7 duas listas de escolha | Anatomia única de lista (B.9.12) para `OP.uiSeletor` e `#dialogo-livro` | Lógica fica nos dois módulos |
| D8 confirmar | `OP.ui.confirmar` | Já único |
| D9 X inline (17) | `<use href="#ic-fechar">` | Uma linha por diálogo |
| D10 Escape (4 lugares) | Contrato: todo painel ou balão fecha com Esc e devolve o foco | Manter os ouvintes; não reescrever |
| D11 `data-pagina` repetido | Alvo explícito do painel | `js/ui-paginas.js:171, 251` passam a mirar `.pagina-painel[data-pagina]`; o atributo da zona não muda (testes) |
| D12 dock + índice | Abas da ficha + Ir para | Dock sai; índice vira Ir para |
| Composição da Defesa em 2 lugares | Lista de cálculo única | A seção "Cálculo da defesa" e `#dialogo-defesa` usam a mesma lista |
| 3 formas de Editar, 2 de Remover | B.9.3 | — |
| 3 apresentações de diálogo no celular | B.9.7 (gaveta ou tela cheia por tabela) | — |
| Backup em 4 pontos com 3 nomes | "Backup de todas" (A.7) | — |
| Botões de ação em 4 cores | B.9.1 (primário, secundário, dano) | — |

### B.11 O que o DESIGN.md e o design.json precisam receber (etapa 01)

Piso de rótulo 11 → 12 px e tracking máximo 0,12em; escala tipográfica de B.2; meios passos de espaço e papéis; `--raio-circulo`; sombras novas e foco por `outline`; z-index; `--dur-3` 280 e `--dur-saida`; cortes de B.8 (o design.json lista 1480/1199/1023/719/380, desatualizado); seção "Navigation" reescrita (navegação inferior, abas, Ir para, Ações da ficha); "Regras opcionais" como botão rotulado (sai a exceção de `DESIGN.md:301`); layout da ficha por faixa (C.2); diálogos (B.9.7); faixa de avisos (B.9.11); dica e balão (B.9.14). Os "Named Rules" ficam todos.

---

## Parte C · Estratégia responsiva (duas propostas independentes)

### C.1 Faixas

| Faixa | Viewports de teste | Estrutura |
|---|---|---|
| Celular retrato | 320×568, 360×740, 390×844, 430×932 | Navegação inferior · cabeçalho preso (vitais + abas) · uma página por vez · gavetas e telas cheias |
| Celular paisagem | 844×390 (e 932×430) | Trilho lateral · cabeçalho de 92 px · uma página por vez |
| Tablet | 768×1024 | Navegação inferior · cabeçalho preso com vitais em uma linha · páginas em 2 colunas · janelas centradas |
| Desktop | 1024×768 | Barra superior · faixa do agente · 2 colunas |
| Desktop largo | 1280×800, 1440×900 | 3 colunas |
| Amplo | 1920×1080, 2560×1440 | 4 colunas, largura máxima 1760 px |

Viewports com as barras do navegador (altura visível, B.8): 390×664, 375×548 e 320×460 em retrato e 844×340 em paisagem. Entram no orçamento C.4 e na verificação das consultas de altura.

### C.2 Desktop (≥1024)

> Revisto em `docs/cartoes-enxutos/PLANO.md` (cartões de ficha enxutos: Arquivo, Central e campanha).

- **Multi-painel.** A ficha ocupa `100dvh` menos a barra e a faixa de avisos; a página não rola; cada coluna rola por dentro com `--sombra-continua` no topo e no pé quando há mais conteúdo (P-32). Grade:
  - 1024–1279: `minmax(320px, 0.9fr) minmax(0, 1.6fr)`; faixa do agente cobre as duas colunas.
  - 1280–1599: `minmax(300px, .9fr) minmax(330px, 1fr) minmax(400px, 1.35fr)` (a de hoje); faixa do agente cobre A e B; C começa no topo com o Último resultado.
  - ≥1600: `minmax(320px, .9fr) minmax(340px, 1fr) minmax(440px, 1.4fr) minmax(320px, .8fr)`; D = Rolagens.
- **Faixa do agente.** Grade que quebra em duas linhas antes de cortar texto: nenhuma reticência em origem, classe, trilha (P-14); Jogador com rótulo visível; NEX com −/+ de 32 px; à direita, Regras opcionais, Verificações e Ações da ficha.
- **Coluna A (Resumo).** Atributos (fileira de d20; o mostrador do pentagrama segue a regra atual de telas altas), Vitais (trilho com −/+ de 32 px, "PE no turno 0/8" com Novo turno ao lado, sem desalinhar o cartão PE, P-15), derivados como botões-leitura, Defesa e testes. Ficha sem classe: chamada "Escolha a classe para calcular os vitais" no lugar dos vitais (P-29).
- **Coluna B (Perícias).** Busca, filtros e Editar presos no topo da zona (`--z-preso-local`); linhas de 36 px; total e botão de rolar alinhados sem sobrepor a fórmula (P-14).
- **Atalhos.** A.8; dicas visíveis no botão Ir para e nas abas.
- **Hover.** Linhas de perícia e de teste realçam no hover e mostram o botão de rolar em acento; cartões clicáveis ganham `--sombra-2`; dicas de botões de ícone no hover e no foco (B.9.14). Nada novo só por hover.
- **Densidade.** Controles de 32–36 px, linhas de 36 px, corpo 15 px; com `pointer: coarse` (notebook com toque), 44 px.
- **Largura máxima.** Central e Arquivo: 1440 px (`--largura-app`, fica). Ficha: 1760 px centralizada; acima disso, margens de `--tinta-1`. Tipografia não cresce além do máximo dos `clamp()`.
- **Central.** Herói em duas colunas (texto e ações à esquerda, bússola de 280 px à direita); H1 até 72 px; ações logo abaixo do texto; "Situação do arquivo" vira rodapé de uma linha com Backup de todas e Fontes (O-12), seguido do aviso legal (A.5).
- **Arquivo.** Barra de ações, busca, filtros e ordenar numa linha; cartões de agente em grade de 3 colunas (≥1280) ou 2 (1024–1279), com anatomia de pasta (aba, registro, carimbo "Em uso"); ações Abrir · Duplicar · Exportar · Excluir **sempre visíveis e rotuladas**, com mouse ou com toque (nada depende de hover; C.6.2); aviso legal no rodapé, depois do último cartão (A.5).

### C.3 Celular (≤767): reconstrução, diretriz por diretriz (PROMPT §8 C)

| Diretriz | Solução | Medida |
|---|---|---|
| Navegação inferior 3–5 destinos com rótulo, na zona do polegar | Central · Arquivo · Ficha · Rolagens · Ir para (3 sem ficha) | 56 px + safe area; itens ≥64 px de largura; rótulo 12 px |
| Ficha: abas ou segmentado fixo, rolável, mais "Ir para"; sem pager | Faixa de abas presa (camada 2) + Ir para na navegação; pager e setas saem | Abas de 44 px; aba ativa sempre na vista |
| Vitais sempre visíveis, compactos, ±1 sem sair da tela | Camada 1: três células; linha de cima = botão do valor (abre a gaveta), linha de baixo = − e + de 44 px | Célula de 96 px (44 + 8 + 44). Forma compacta quando o cabeçalho cheio passa de 25% da altura visível (retrato <592, paisagem <368) ou com largura <360: uma linha de 52 px com células-botão de 44 px (valor e barra de 3 px) e ±1 pela gaveta. Em paisagem com altura ≥368, −/+ ao lado do valor numa linha de 48 px, barra de 3 px sob o valor |
| Cabeçalho ≤25% e ≤2 camadas | Só vitais e abas ficam presos no topo; o Último resultado sai do cabeçalho para a faixa de avisos, na base; a faixa do Inventário deixa de ser presa; barra superior rola | C.4, contra a altura visível |
| Rolagem em aviso/gaveta, histórico a 1 toque, nada cobrindo | Último resultado na faixa de avisos (B.9.11), de altura fixa, com "Histórico"; Rolagens na navegação com o último total; nenhum aviso fora da faixa | 1 toque para o histórico; aceite "nenhum controle interativo sob um aviso visível" (B.9.11) |
| Modais → gaveta ou tela cheia | Tabela B.9.7 (aplicada a ≤767 de largura e ≤500 de altura) | Fechar sempre no canto superior direito, 44 px |
| Listas longas com busca, filtro, agrupamento, sem rolagem aninhada | B.9.12; Perícias e Editar perícias com a mesma busca | — |
| Formulários: inputmode, confirmar acima do teclado, dvh/svh, visualViewport, safe area | B.9.8 para teclados; rodapé preso nos diálogos; `--vv-altura` e `--vv-topo` atualizados por `visualViewport` (iOS e Android); `interactive-widget=resizes-visual` na meta viewport (o padrão do Chrome Android, declarado: o teclado encolhe só a área visível, como no iOS, e as consultas de altura não mudam ao digitar); `100dvh` com fallback `100vh`; `viewport-fit=cover` já existe (`index.html:5`) | Nenhum campo coberto pelo teclado; com campo da página, regra "Teclado aberto" abaixo (aceite da 04b) |
| Alvos ≥44×44 com ≥8 px | Tokens de altura de toque e `--gap-alvos` em todo grupo; corrigidos os casos da auditoria: Fechar do aviso, Escolher do seletor, Patente/Carga, "Conc.", botões da barra em 320 | Check `alvos <44` = 0 reais |
| Nada depende de hover; gestos opcionais | Deslizar páginas e arrastar gaveta continuam opcionais; sempre há botão | — |
| Paisagem e tablet explícitos | C.5 | — |

**Primeira tela de cada página em 390×844** (cabeçalho preso 148 px + linha de identidade 56 px, que rola; base de 134 px com a área segura; conteúdo útil de y≈204 a y≈710): Resumo mostra atributos, derivados e os 4 testes; Perícias mostra busca e as 6 primeiras; Combate mostra a Cena e o primeiro ataque; Rituais mostra DT, PE no turno com Novo turno e o 1º círculo; Inventário mostra patente/carga e os primeiros itens com −/+ e Equipar. **Em 390×664** (Safari com barras; base de 100 px; conteúdo de y≈204 a y≈564) cada página mostra o primeiro controle de jogo sem rolar: Resumo, os d20, os derivados e a primeira linha de testes; Perícias, a busca e 4 linhas; Combate, a Cena; Rituais, DT e PE no turno com Novo turno; Inventário, patente/carga e o primeiro item.

**Teclado aberto num campo da página** (Biografia, Jogador e NEX em Agente, formulário de ataque ou item aberto no lugar, busca de Perícias e as demais buscas):
- **Quando.** `html[data-teclado="aberto"]` enquanto um campo de texto (input de texto, número ou busca; textarea) tem foco **e** a altura visível (`visualViewport.height`) está ≥150 px abaixo da referência, que é a altura visível guardada sem campo focado (no carregamento e a cada mudança de orientação). Sai ao perder o foco ou quando a diferença cai abaixo de 150 px. Teclado físico não muda a altura visível e não liga o estado.
- **O que sai.** A base inteira (faixa de avisos e navegação inferior; em paisagem o trilho fica, porque não ocupa altura) e as **duas** camadas presas do cabeçalho, que passam a rolar com a página. Avisos seguem no anunciador e voltam à faixa ao fechar o teclado, se ainda estiverem no prazo. Motivo: com o teclado, a viewport de layout não encolhe (iOS; Chrome Android com `interactive-widget=resizes-visual`), então o que fica preso nela cai atrás do teclado ou fora da área visível quando o navegador desloca a vista; soltar tudo dá a altura visível inteira ao campo.
- **Rolagem.** `scroll-padding-top` e `scroll-padding-bottom` passam a 8 px; depois de cada `visualViewport.resize`, o campo focado é trazido para a vista com `scrollIntoView({ block: 'nearest' })`.
- **Confirmar.** Os campos da página salvam sozinhos e não ganham botão: a confirmação é a tecla do teclado (`enterkeyhint="done"` nos de uma linha, `"search"` nas buscas; a textarea mantém Enter para nova linha e o teclado fecha pelo controle do sistema). Cartão em edição no lugar (ataque, ritual, item, aliado, rival, condição personalizada): a linha de título do cartão (nome e Concluir, B.9.3) fica presa dentro do próprio cartão com `position: sticky; top: var(--vv-topo)` enquanto ele está na vista, e os campos do cartão têm `scroll-margin-top` igual à altura dessa linha (52 px), então o foco nunca fica sob ela.
- **Quem usa `--vv-altura` e `--vv-topo`** (atualizados em `visualViewport` `resize` e `scroll`, uma vez por quadro): a gaveta, presa à base da área visível (`top: calc(var(--vv-topo) + var(--vv-altura))` com `translate: 0 -100%`, altura até `min(85dvh, var(--vv-altura) - 8px)`); a tela cheia (`top: var(--vv-topo)`, `height: var(--vv-altura)`, fallback `100dvh`); por isso o rodapé preso dos diálogos fica acima do teclado; e a linha de título do cartão em edição. Nada mais da página usa essas variáveis.
- **Aceite (medido em 320×568 e 390×844, com o teclado simulado pela redução da altura visível: teclados de referência de 253 e 336 px, áreas visíveis de 315 e 508 px, e `data-teclado="aberto"`).** (1) Nenhum elemento `fixed` ou `sticky` com altura visível fora de diálogo e da linha de título do cartão em edição. (2) O campo focado inteiro dentro da área visível. (3) A ação de confirmar inteira na área visível: Dano e Cura ao lado da Quantia na gaveta do vital, Concluir no rodapé de Editar perícias, Concluir na linha de título do ataque e do item em edição, a primeira entrada do Ir para, e `enterkeyhint` conferido em Jogador, NEX e na busca de Perícias. (4) Casos: Jogador e NEX (Agente), Histórico (Biografia), busca de Perícias, nome e dano do ataque em edição, quantidade do item em edição, Quantia do vital, busca do Ir para. Conta em 320×568: 315 px inteiros para o campo e o contexto (sem esta regra, 568 − 253 − 96 − 56 = 163 px).

### C.4 Orçamento do que fica preso (método único da auditoria, contra a altura visível)

Método único (`DECISOES.md`): soma das alturas dos elementos presos, sem os intervalos, dividida pela altura **visível** da viewport (B.8). Base = faixa de avisos 44 + navegação inferior 56 + `env(safe-area-inset-bottom)`. Área segura inferior: 34 px em iPhone com indicador de início, só com as barras recolhidas ou na tela inicial; com a barra do Safari à mostra ela é 0, porque a barra cobre o indicador; aparelhos com botão de início (375×667, 320×568, iPad de 768×1024) têm 0. Cabeçalho cheio de retrato = 104 + 44 = 148; compacto = 52 + 44 = 96; paisagem cheio = 48 + 44 = 92; paisagem compacto = uma camada de 52.

| Viewport | Forma | Cabeçalho preso | % da altura | Base | Total preso | Conteúdo livre | Hoje (pior caso, mesmo método) |
|---|---|---|---|---|---|---|---|
| 320×568 (captura) | compacta (estreito; 568 < 592) | 52 + 44 = 96 | 16,9% | 44 + 56 = 100 | 196 = 34,5% | 372 = 65,5% | 304 = 53,5% |
| 320×460 (320×568 no Safari com barras) | compacta | 96 | 20,9% | 100 | 196 = 42,6% | 264 = 57,4% | 304 = 66,1% |
| 375×548 (375×667 no Safari com barras) | compacta (548 < 592) | 96 | 17,5% | 100 | 196 = 35,8% | 352 = 64,2% | 304 = 55,5% |
| 360×740 | cheia | 104 + 44 = 148 | 20,0% | 100 | 248 = 33,5% | 492 = 66,5% | — |
| 390×664 (390×844 no Safari com barras) | cheia (664 ≥ 592) | 148 | 22,3% | 100 (área segura 0) | 248 = 37,3% | 416 = 62,7% | 304 = 45,8% |
| 390×844 (barras recolhidas ou tela inicial) | cheia | 148 | 17,5% | 100 + 34 = 134 | 282 = 33,4% | 562 = 66,6% | 304 = 36,0% (239 no topo = 28%) |
| 430×932 | cheia | 148 | 15,9% | 134 | 282 = 30,3% | 650 = 69,7% | — |
| 844×390 (captura, paisagem) | paisagem cheia (390 ≥ 368) | 48 + 44 = 92 | 23,6% | faixa 44 (trilho lateral, 0 de altura) | 136 = 34,9% | 254 = 65,1% | 208 = 53,3% |
| 844×340 (paisagem no Safari com barras) | paisagem compacta (340 < 368) | 52 | 15,3% | faixa 44 | 96 = 28,2% | 244 = 71,8% | 208 = 61,2% |
| 768×1024 | tablet | 56 + 44 = 100 | 9,8% | 44 + 56 = 100 | 200 = 19,5% | 824 = 80,5% | — |
| 1024×768, coluna B (a mais apertada) | desktop | barra 56 + faixa do agente (2 linhas) 104 + Último resultado 64 + abas 44 = 268 | não se aplica (regra 3) | faixa de avisos 36 | 304 = 39,6% | 464 = 60,4% | 376 = 49% (livre 392 = 51%) |
| 1024×768 com toque (`pointer: coarse`) | desktop | 56 + 120 + 72 + 44 = 292 | não se aplica | faixa de avisos 44 | 336 = 43,8% | 432 = 56,3% | — |

"Hoje" usa os px medidos na Fase 0 (vitais 114, Último resultado 52, faixa do Inventário 73, dock 65; em paisagem, 208; em 1024×768, 376) sobre a altura de cada linha.

Regras:
1. **Cabeçalho preso ≤25% da altura visível e ≤2 camadas em ≤1023 px** (celular, paisagem e tablet), onde a página rola sob um cabeçalho preso, que é o caso das diretrizes de Mobile do PROMPT. A forma cheia vale quando cabe nos 25% (retrato ≥592, paisagem ≥368; B.8); abaixo disso, a compacta.
2. **O teto de 30% para o total preso sai.** Ele não vem do PROMPT e, medido contra a altura visível, só se cumpriria tirando os −/+ do aparelho principal (390×664: 148 + 100 = 37,3%). No lugar fica um piso verificável: **conteúdo livre ≥55% da altura visível** em todo viewport desta tabela (no desktop, na coluna mais apertada). A proposta cumpre em todos (mínimo de 56,3% em 1024×768 com toque; no celular, 57,4% em 320×460); o desenho de hoje não cumpre no pior caso (320×568: 46,5%; 844×340: 38,8%).
3. **Desktop (≥1024):** a página não rola e cada coluna rola por dentro; o quadro (barra, faixa do agente, Último resultado, abas e faixa de avisos) é o layout de aplicativo, não um cabeçalho sobre a página. Ele é medido pelo método único na coluna mais apertada e responde ao piso da regra 2; a regra dos 25% fica restrita a ≤1023.
4. A faixa de avisos tem altura constante e entra no total; nenhum aviso aparece fora dela (B.9.11).
5. Faixas de estado (ficha compartilhada; texto completo da falha ao salvar) ficam no fluxo e nunca entram no cabeçalho.
6. Com o teclado virtual aberto num campo da página, nada fica preso (C.3).

### C.5 Paisagem e tablet

- **Celular em paisagem (altura ≤500).** Trilho lateral à esquerda (5 itens empilhados com rótulo, 72 px + `safe-area-inset-left`; 5 × 56 = 280 px cabem nos 340 px visíveis); faixa de avisos de 44 px no pé do conteúdo, do trilho até `safe-area-inset-right`. Largura útil: 844 − 72 do trilho − 47 − 47 das áreas seguras laterais = **678 px** (iPhone com entalhe; sem entalhe, 772). Cabeçalho preso pela altura visível (B.8): **≥368** (844×390), duas camadas de 92 px: vitais numa linha de 48 px com −/+ de 44 px ao lado de cada valor e barra de 3 px sob o valor (3 × 180 + 2 × 8 = 556 px, cabe em 678) e abas de 44 px; **<368** (844×340, Safari com barras), uma camada de 52 px com os vitais compactos à esquerda (3 × 104 + 2 × 8 = 328 px; valor e barra de 3 px; ±1 pela gaveta) e as abas roláveis no resto da linha (≈342 px, quatro abas visíveis). Diálogos seguem a tabela do celular (gaveta até 90% da altura, tela cheia para editores); Central com herói de uma linha (H1 40 px, ações ao lado), CTA acima da dobra (P-20).
- **Tablet retrato (768–1023).** Estrutura do celular (base = faixa de avisos de 44 px + navegação de 56 px + área segura) com: vitais numa linha (240 px por vital), abas quase todas visíveis, conteúdo em duas colunas onde há duas listas (Resumo: atributos + derivados à esquerda, testes à direita; Perícias em 2 colunas; Inventário e Habilidades em grade de 2), largura útil até 720 px; janelas centradas (M/G) em vez de gavetas, exceto Rolagens e Ações da ficha (gaveta).
- **Tablet paisagem e notebook pequeno (1024–1279).** Desktop de 2 colunas (C.2), com alvos de 44 px por `pointer: coarse`.

### C.6 Wireframes

Convenções: `[ ]` botão, `( )` selo ou contador, `====` barra, `>` abre cálculo, `|` divisória, `~` área que rola. Textos são da fixture (`fixtures/ficha-combatente.json`), sem texto do livro.

#### C.6.1 Central

> Revisto em `docs/cartoes-enxutos/PLANO.md` (cartões de ficha enxutos: Arquivo, Central e campanha).

```
CELULAR 390×844                          DESKTOP 1440×900
+--------------------------------------+ +----------------------------------------------------------------------------------+
| (selo) Dossiê                        | | (selo) Dossiê  Central  Arquivo (4)  Ficha: Marcos Valente  [Ir para... Ctrl K]   |
| ORDEM PARANORMAL                     | |                                                            Conta Aparência Sobre |
+--------------------------------------+ +----------------------------------------------------------------------------------+
| * ORDEM PARANORMAL RPG     (bússola) | | * ORDEM PARANORMAL RPG · 1ª EDIÇÃO                                 .-------.     |
| Central de                  (88 px)  | | Central de Operações  (até 72 px, "Operações" em itálico ouro)    ( bússola )   |
| Operações  (40 px, itálico ouro)     | | Registre seus agentes, acompanhe cada missão e role os dados...   ( 280 px )   |
| Registre seus agentes, acompanhe...  | | [+ Nova ficha]  [Importar .json]                                    '-------'     |
| [+ Nova ficha            (largura)]  | |                                                                                  |
| [Importar .json          (largura)]  | | CONTINUAR DE ONDE PAROU                  | ATUALIZADAS RECENTEMENTE  Ver arquivo > |
| CONTINUAR DE ONDE PAROU              | | +--------------------------------------+ | (RM) Rafael Moura   OCULTISTA · NEX 55% |
| +----------------------------------+ | | | REGISTRO FXCO-MBAT        NEUTRO     | | (HP) Helena Prado   ESPECIALISTA · 25%  |
| | (MV) Marcos Valente              | | | | (MV) Marcos Valente                  | | ( ?) Sem nome       SEM CLASSE · NEX 5% |
| | COMBATENTE · NEX 40%             | | | | PV 31/72  PE 9/24  SAN 22/33  DEF 22 | |                                         |
| | PV 31/72 PE 9/24 SAN 22/33       | | | |                 [Continuar na ficha >]| |                                         |
| | [Continuar na ficha >]           | | | +--------------------------------------+ |                                         |
| +----------------------------------+ | +----------------------------------------------------------------------------------+
| ATUALIZADAS RECENTEMENTE   Ver arq.>| | SITUAÇÃO: 4 agentes · 48 KB de ~5 MB neste navegador · fontes 10 de 10            |
| (RM) Rafael Moura ...             >  | |           [Backup de todas]  [Fontes]                                             |
| SITUAÇÃO: 4 agentes · 48 KB · 10/10  | | Ferramenta de fã, não oficial. Nenhum texto do livro de regras é reproduzido aqui.|
| [Backup de todas]  [Fontes]          | +----------------------------------------------------------------------------------+
| Ferramenta de fã, não oficial. ...   | | Salvo às 12:00                    faixa de avisos, presa no pé da janela (36 px) |
+--------------------------------------+ +----------------------------------------------------------------------------------+
| Salvo às 12:00                       |  faixa de avisos (44)
+--------------------------------------+
| [Central][Arquivo 4][Ficha][Rolagens 18][Ir para] |
+--------------------------------------+
```

#### C.6.2 Arquivo

> Revisto em `docs/cartoes-enxutos/PLANO.md` (cartões de ficha enxutos: Arquivo, Central e campanha).

```
CELULAR 390×844                          DESKTOP 1440×900
+--------------------------------------+ +----------------------------------------------------------------------------------+
| (selo) Dossiê                        | | barra superior (como C.6.1, "Arquivo" ativo)                                     |
+--------------------------------------+ +----------------------------------------------------------------------------------+
| * REGISTROS DESTE NAVEGADOR          | | * REGISTROS DESTE NAVEGADOR                                                      |
| Arquivo de agentes                   | | Arquivo de agentes                   [+ Nova ficha] [Importar .json] [Backup de todas] |
| 4 agentes registrados                | | 4 agentes registrados                                                            |
| [+ Nova ficha] [Importar .json]      | | [Buscar por nome, jogador, origem, trilha  /]  (Todas)(Combatente)(Especialista) |
| [Backup de todas]                    | |                                               (Ocultista)(Sobrevivente)  Ordenar [v] |
| [Buscar por nome, jogador, origem..] | | +-------------------------+ +-------------------------+ +-------------------------+ |
| (Todas)(Combatente)(Especialista)(O~ | | | REG. FXCO-MBAT  (EM USO)| | REG. FXOC-ULTI          | | REG. FXES-PECI          | |
| ORDENAR [Atualizadas recentemente v] | | | (MV) Marcos Valente     | | (RM) Rafael Moura       | | (HP) Helena Prado       | |
| +----------------------------------+ | | | COMBATENTE · NEX 40%    | | OCULTISTA · NEX 55%     | | ESPECIALISTA · NEX 25%  | |
| | REG. FXCO-MBAT          (EM USO) | | | | PV ==== PE == SAN ===   | | PV === PE ==== SAN =    | | PV ==== PE === SAN ==== | |
| | (MV) Marcos Valente              | | | | [Abrir] [Duplicar] [Exportar] [Excluir] (rótulos; Excluir em erro)  ...      | |
| | COMBATENTE · NEX 40%             | | | +-------------------------+ +-------------------------+ +-------------------------+ |
| | Origem · Trilha · Jogador        | | +----------------------------------------------------------------------------------+
| | PV 31/72  PE 9/24  SAN 22/33     | |
| | [Abrir ficha]   [Dupl][Expor][Excl] (ícone sobre rótulo, 64×48; Excluir em erro)
| +----------------------------------+ |
| ~ demais cartões                     |
| Ferramenta de fã, não oficial. ...   |  rodapé, no fim da lista (aviso legal)
+--------------------------------------+
| (ok) Ficha "Rafael Moura" excluída.  |  faixa de avisos (44): o aviso com
|                 [Desfazer]     [X]   |  ação ocupa a faixa pelo prazo
+--------------------------------------+
| [Central][Arquivo 4][Ficha][Rolagens][Ir para] |
+--------------------------------------+

DESKTOP 1440×900: fim da página e pé da janela
| ~ demais cartões                                                                      |
| Ferramenta de fã, não oficial. Nenhum texto do livro de regras é reproduzido aqui.   |  rodapé, no fluxo
+--------------------------------------------------------------------------------------+
| Salvo às 12:00         (ok) Ficha "Rafael Moura" excluída.  [Desfazer]  [X]          |  faixa de avisos (36): o aviso ocupa a faixa pelo prazo
+--------------------------------------------------------------------------------------+
```

#### C.6.3 Ficha no celular: casca e cada destino (390×844)

```
CASCA + RESUMO (página padrão)
+--------------------------------------+  rola
| (MV) Marcos Valente     [! 2] [Ações]|  linha de identidade, 56 px
| COMBATENTE · NEX 40%                 |
+======================================+  PRESO camada 1 (104 px)
| [PV 31/72  ] [PE 9/24   ] [SAN 22/33]|  botão do valor: abre a gaveta
| [=====-----] [===-------] [=======--]|
| [ - ]  [ + ] [ - ]  [ + ] [ - ]  [ + ]|  44 px cada, 8 px entre alvos
+======================================+  PRESO camada 2 (44 px)
| Resumo  Perícias  Combate(2)  Habilid~|  aba ativa sublinhada em acento
+--------------------------------------+
| 01 · ATRIBUTOS               [Editar (1)]
|  AGI    FOR    INT    PRE    VIG     |  d20 facetados, 56 px
|  <2>    <4>    <1>    <1>    <3>     |
| Toque num d20 para rolar o teste     |
| [DEFESA 22 >][ESQUIVA - >][BLOQ. -10 >][RD - >]
| Desloc. 9 m (6 q) · PE no turno 0/8  |
| DEFESA E TESTES                      |
| |Iniciativa  +5 [d20]| |Fortitude +10 [d20]|
| |1d20 maior  (COND.) | |2d20 maior (COND.)|
| |Reflexos    +0 [d20]| |Vontade   +0 [d20]|
+--------------------------------------+  PRESO na base (100 px + área segura)
| 18  Atletismo  (CRÍTICO)      Salvo  |  faixa de avisos, 44 px: Último resultado
|     [Histórico]               12:04  |  e status compacto (antes da 1ª rolagem: "Salvo às 12:00")
+--------------------------------------+
| [Central][Arquivo 4][Ficha*][Rolagens 18][Ir para] |  navegação, 56 px
+--------------------------------------+

CAMADA 1 COMPACTA (altura visível <592 ou largura <360; ex.: 375×548, 320×568): 52 px
+======================================+
| [PV 31/72  ] [PE 9/24   ] [SAN 22/33]|  células-botão de 44 px: tocar abre a gaveta (±1)
| [=====-----] [===-------] [=======--]|  barra de 3 px sob o valor, dentro da célula
+======================================+
| Resumo  Perícias  Combate(2)  Habilid~|  camada 2 igual (44 px): cabeçalho de 96 px
+--------------------------------------+

PERÍCIAS                                 COMBATE
| 02 · PERÍCIAS            [Editar (4)] | | 03 · COMBATE                         |
| [Buscar perícia...                 ] | | CENA                                 |
| (Todas)(Treinadas)  [Por atributo]   | | [Passar rodada]  [Fim da cena]       |
| Legenda: capelo = treino · cadeado...| | [Novo turno]     [Descansar]         |
| Acrobacia  AGI        +0   [d20]     | | ATAQUES                              |
| Adestramento  PRE     +0   [d20]     | | |Fuzil de assalto           [Editar] |
| Atletismo  T FOR      +5   [d20]     | | |TESTE 1d20 maior +5                 |
| ~ (52 px por linha, rola com a página)| | |Dano 2d10 · crít. 19/x2 · munição 24|
|                                      | | |[Rolar ataque]  [ ]Crítico [Rolar dano]
|                                      | | [+ Adicionar ataque]                 |
|                                      | | CONDIÇÕES E ESTADOS                  |
|                                      | | (Saúde: Machucado) (Sanidade: Sã)    |
|                                      | | Sangrando  rodadas [-] 3 [+]  [lixo] |
|                                      | | [ ] Aplicar efeitos  [Adicionar condição v]
|                                      | | > Cálculo da defesa        Defesa 22 |

HABILIDADES                              RITUAIS
| 04 · HABILIDADES                     | | 05 · RITUAIS                         |
| [Buscar habilidade...]  (filtros)    | | DT 19 · PE no turno 0/8 [Novo turno] |
| |Casca Grossa        [Usar · 2 PE]   | | Afinidade: -   Elemento (Todos v)    |
| |resumo em mono                      | | [Buscar ritual...]                   |
| |Cai Dentro          [Usar]          | | > 1º círculo                         |
| EFEITOS AUTOMÁTICOS (se houver)      | | |Nome do ritual        [Conjurar]    |
| [+ Adicionar] [Escolher do livro]    | | > 2º círculo ...                     |
|                                      | | [+ Adicionar ritual] [Escolher]      |

INVENTÁRIO                               BIOGRAFIA
| 06 · INVENTÁRIO                      | | 07 · BIOGRAFIA                       |
| [PATENTE Operador 0 PP >] [CARGA 7/20 >] (rola; não presa)  | [retrato] [Enviar imagem] [Remover]  |
| I [x][ ]  II [x]  III -  IV -        | | Histórico [textarea               ]  |
| |> Fuzil de assalto  Cat. II  [Editar]| | ALIADOS        [+ Adicionar aliado] |
| |> Colete balístico (EQUIPADA) [Desequipar][Editar]| RIVAIS     [+ Adicionar rival] |
| |> Kit de medicina  x1 [-][+][Editar]| | ANOTAÇÕES [textarea]                 |
| [+ Adicionar item]                   | | DIÁRIO   [+ Nova entrada]            |

AGENTE
| 08 · AGENTE                          |
| (CONFIDENCIAL) REGISTRO FXCO-MBAT    |   carimbo e registro: capa do dossiê
| (MV) Marcos Valente                  |
| JOGADOR [Fixture A                 ] |
| ORIGEM [Caçador de Recompensas v]    |
| CLASSE [Combatente v]  NEX [-] 40% [+]|
| TRILHA [Tropa de Choque v]           |
| [Regras opcionais · 0 ligadas]       |
| [Verificações (2)]                   |
| ORIGEM, CLASSE E TRILHA  > Progressão|
| ALTERAÇÕES DE NEX (com a regra)      |
| RECURSOS  PV / PE / SAN, bônus, perda|
| > TERMOS DA FICHA                    |
```

#### C.6.4 Ficha no celular: gavetas e telas cheias

```
GAVETA DO VITAL (PE)                     AÇÕES DA FICHA (gaveta)             EDITAR PERÍCIAS (tela cheia)
+--------------------------------------+ +---------------------------------+ +--------------------------------------+
|              ----                    | |            ----                 | | Editar perícias                 [X]  |  preso
| PE  PONTOS DE ESFORÇO           [X]  | | Ações da ficha             [X]  | | Treino 6/2 (Aviso: excedido) Graus 2/3|
| 9 / 24                               | | COMPARTILHAR E EXPORTAR         | | [Buscar perícia...                 ] |  preso
| ===========-------------             | | [link] Compartilhar ficha       | | (Todas)(Treinadas)  [Por atributo]   |
| [ -5 ] [ -1 ] [ +1 ] [ +5 ]          | | [exp]  Exportar ficha (.json)   | | [ ] Modo livre (interruptor, 44 px)  |
| QUANTIA [  0   ] [Gastar][Recuperar] | | [md]   Baixar .md               | | Acrobacia  grau [v] outros [-] 0 [+] |
| Último: -2 às 12:04       [Desfazer] | | [imp]  Imprimir / PDF           | |            Concedida [ interruptor ] |
| PE NO TURNO 0/8         [Novo turno] | | ESTA FICHA                      | | ~ lista rola só aqui (corpo)         |
| Ver recursos >                       | | Regras opcionais · 0 ligadas    | |                                      |
+--------------------------------------+ | Tema da ficha · Neutro          | +--------------------------------------+
                                         | Fontes · 10 de 10               | | Bônus de pontos [-] 0 [+]   [Concluir]|  rodapé preso,
IR PARA (tela cheia)                     | Termos da ficha                 | +--------------------------------------+  acima do teclado
+--------------------------------------+ | Verificações (2)                |
| Ir para                         [X]  | | ARQUIVO                         |
| [Buscar seção, ação ou ajuste...  ]  | | Duplicar ficha                  |
| PÁGINAS DA FICHA                     | | Excluir ficha          (erro)   |
| 01 Resumo · Atributos, vitais...     | +---------------------------------+
| 03 Combate (2) · Condições, ataques  |
| SEÇÕES · AÇÕES DA FICHA · DADOS      |
| DOSSIÊ: Aparência · Conta · Sobre ·  |
|         Ajuda de teclado             |
+--------------------------------------+
```

#### C.6.5 Rolagem de dado

```
CELULAR: Último resultado na faixa de avisos             DESKTOP 1280–1599: Último resultado no topo da coluna C
+--------------------------------------+                 +---------------------------------------------------------+
| ~ conteúdo da página; termina acima  |                 | ÚLTIMO RESULTADO                                        |
|   da base (padding e scroll-padding  |                 | 20  Teste de Agilidade  2d20 maior [15, 20]  (20 NATURAL)|
|   = 100 px + área segura)            |                 |     Modificador do próximo teste: +2 (usado)  [Histórico]|
+--------------------------------------+                 +---------------------------------------------------------+
| 18  Atletismo  (CRÍTICO)      Salvo  |                 | Combate(2) | Habilidades | Rituais | ... | Rolagens       |
|     [Histórico]               12:04  |                 +---------------------------------------------------------+
+--------------------------------------+                   avisos: na faixa do pé da janela, nunca na coluna
| [Central][Arquivo][Ficha][Rolagens 18][Ir para] |
+--------------------------------------+                 DESKTOP ≥1600: coluna D = Rolagens
  faixa de avisos (44 px) + navegação (56 px)            +-----------------------------+
                                                         | ÚLTIMO RESULTADO   20 ...   |
COM UM AVISO (ocupa a faixa pelo prazo;                  | DADO LIVRE [d4][d6][d8][d10]|
o resultado sai com hidden e o total                     |   [d12][d20][d100]          |
fica no selo de Rolagens)                                | [Fórmula 2d6+3    ] [Rolar] |
+--------------------------------------+                 | MODIFICADORES DO PRÓXIMO TESTE |
| (ok) Removido: Kit de medicina.      |                 | PODERES PARA O PRÓXIMO TESTE|
|                  [Desfazer]   [X]    |                 | HISTÓRICO     [Limpar histórico]
+--------------------------------------+                 | ~ entradas com Detalhes     |
| [Central][Arquivo][Ficha][Rolagens 18][Ir para] |      +-----------------------------+
+--------------------------------------+

GAVETA ROLAGENS (até 85dvh)
+--------------------------------------+
|              ----                    |
| Rolagens                        [X]  |
| ÚLTIMO  18  Atletismo  2d20 [13,18]+5|
| DADO LIVRE [d4][d6][d8][d10][d12]... |
| [Fórmula, ex.: 2d6+3      ] [Rolar]  |
| MODIFICADORES  [Nenhum v] [0] [DT ]  |
| PODERES PARA O PRÓXIMO TESTE         |
| HISTÓRICO           [Limpar histórico]|
| ~ entradas (rola só o corpo)         |
+--------------------------------------+
```

#### C.6.6 Ficha no desktop

```
DESKTOP LARGO 1440×900 (3 colunas; aba padrão Combate)
+--------------------------------------------------------------------------------------------------------------------+
| (selo) Dossiê   Central   Arquivo (4)   [FICHA Marcos Valente]   [Ir para...  Ctrl K]                     Aparência Sobre |
+-------------------------------------------------------------------------------+------------------------------------+
| (MV) Marcos Valente   ORIGEM Caçador de Recompensas  CLASSE Combatente         | ÚLTIMO RESULTADO                   |
|      TRILHA Tropa de Choque   NEX [-] 40% [+]   JOGADOR [Fixture A        ]   | Role uma perícia, um ataque ou dado|
|      [Regras opcionais · 0 ligadas]  [Verificações (2)]  [Ações da ficha v]    +------------------------------------+
+---------------------------+---------------------------------------------------+ Combate(2)|Habilidades|Rituais|Invent.|
| ATRIBUTOS      [Editar(1)]| PERÍCIAS                          [Editar (4)]    | Biografia|Agente|Rolagens          |
|  <2>  <4>  <1>  <1>  <3>  | [Buscar perícia /]  (Todas)(Treinadas) [Por atr.] +------------------------------------+
| VITAIS                    |  (preso na zona)                                  | CENA [Passar rodada][Fim da cena]  |
| PV 31/72 =====---- [-][+] | Acrobacia      AGI            +0   [d20]          |      [Novo turno][Descansar]       |
| PE  9/24 ===------ [-][+] | Adestramento   PRE            +0   [d20]          | ATAQUES                            |
|   PE no turno 0/8 [Novo turno]  ...                                           | |Fuzil de assalto        [Editar]  |
| SAN 22/33 =======- [-][+] | ~ (rola por dentro, com sombra de continuação)    | |TESTE 1d20 maior +5 [Rolar ataque]|
| [DEF 22>][ESQ ->][BLOQ -10>][RD ->]                                           | |Dano 2d10 ... [ ]Crítico [Rolar dano]
| DEFESA E TESTES  9 m (6 q)|                                                   | CONDIÇÕES E ESTADOS ~              |
| Iniciativa +5 [d20] ...   |                                                   |                                    |
+---------------------------+---------------------------------------------------+------------------------------------+
| Salvo às 12:00                                    faixa de avisos (36 px; 44 com toque): os avisos aparecem aqui   |
+--------------------------------------------------------------------------------------------------------------------+

DESKTOP 1024×768 (2 colunas)                         AMPLO 1920×1080 (4 colunas, máx. 1760 px)
+----------------------------------------------+     +------+--------+-------------------------+-----------+
| barra superior                               |     | faixa do agente (A+B+C)                | ÚLTIMO    |
+----------------------------------------------+     +------+--------+-------------------------+ RESULTADO |
| faixa do agente (2 linhas, sem reticências)  |     | A    | B      | C: Combate · Habilidades| DADO LIVRE|
+------------------+---------------------------+     | Res. | Perí-  | Rituais · Inventário ·  | MODIFIC.  |
| A: Resumo        | ÚLTIMO RESULTADO          |     | umo  | cias   | Biografia · Agente      | HISTÓRICO |
| atributos, vitais| Perícias|Combate(2)|Habil.~|     |      |        |                         |           |
| derivados, testes| ~ página escolhida        |     +------+--------+-------------------------+-----------+
+------------------+---------------------------+
| Salvo às 12:00          faixa de avisos (36) |
+----------------------------------------------+

DIÁLOGO NO DESKTOP: Editar perícias (janela G, 880 px)          AÇÕES DA FICHA (menu sob o botão)
+-----------------------------------------------------------+   +--------------------------------+
| Editar perícias                                      [X]  |   | Compartilhar ficha             |
| Treino 6/2 · Graus 2/3        [ ] Modo livre  Bônus [-]0[+]|   | Exportar ficha (.json)         |
| [Buscar perícia...]  (Todas)(Treinadas)  [Por atributo]   |   | Baixar .md                     |
| PERÍCIA        GRAU      OUTROS     CONCEDIDA     TOTAL    |   | Imprimir / PDF                 |
| Acrobacia      [v]       [-] 0 [+]  [interrupt.]  +0       |   | ------------------------------ |
| ~ corpo rola                                               |   | Regras opcionais · 0 ligadas   |
+-----------------------------------------------------------+   | Tema da ficha · Neutro         |
|                                              [Concluir]   |   | Fontes · Termos · Verificações |
+-----------------------------------------------------------+   | ------------------------------ |
                                                                | Duplicar ficha · Excluir ficha |
                                                                +--------------------------------+
```

#### C.6.7 Paisagem e tablet

```
CELULAR PAISAGEM 844×390 (altura visível ≥368: cabeçalho cheio, duas camadas, 92 px)
+-------+----------------------------------------------------------------+
|Central| [-] PV 31/72 [+]    [-] PE 9/24 [+]    [-] SAN 22/33 [+]       |  camada 1, 48 px: −/+ de 44 px
|Arquivo|     =======---          ===-------         ========--          |  barra de 3 px sob cada valor
|Ficha* +----------------------------------------------------------------+
|Rolag. | Resumo  Perícias  Combate(2)  Habilidades  Rituais  Invent~    |  camada 2, abas de 44 px
|Ir para+----------------------------------------------------------------+
|(72 px)| ~ página (rola)                                                |
|       +----------------------------------------------------------------+
|       | Salvo às 12:00                                                 |  faixa de avisos, 44 px
+-------+----------------------------------------------------------------+
 preso: 92 + 44 = 136 px = 34,9% (cabeçalho 23,6%); largura útil 678 px

CELULAR PAISAGEM 844×340 (Safari com barras; altura visível <368: uma camada, 52 px)
+-------+----------------------------------------------------------------+
|Central| [PV 31/72][PE 9/24][SAN 22/33] | Resumo  Perícias  Combat~     |  uma camada: vitais compactos
|Arquivo| [=====---][===-----][=======-] |                               |  (barra de 3 px; ±1 pela gaveta)
|Ficha* +----------------------------------------------------------------+  e abas roláveis na mesma linha
|Rolag. | ~ página (rola)                                                |
|Ir para+----------------------------------------------------------------+
|       | 18  Atletismo  (CRÍTICO)  [Histórico]        Salvo 12:04       |  faixa de avisos, 44 px
+-------+----------------------------------------------------------------+
 preso: 52 + 44 = 96 px = 28,2% (cabeçalho 15,3%)

TABLET RETRATO 768×1024
+------------------------------------------------------------+
| (MV) Marcos Valente · Combatente · NEX 40%      [Ações]    |  identidade (rola)
+============================================================+
| [-] PV 31/72 [+]    [-] PE 9/24 [+]    [-] SAN 22/33 [+]   |  camada 1, 56 px (240 px por vital)
|     =======---          ===-------         ========--      |
+============================================================+
| Resumo Perícias Combate(2) Habilidades Rituais Inventário~ |  camada 2, 44 px
+------------------------------------------------------------+
| ATRIBUTOS  [Editar]          | DEFESA E TESTES             |
| d20 x5                       | Iniciativa  +5 [d20]        |
| [DEF>][ESQ>][BLQ>][RD>]      | Fortitude +10 [d20] ...     |
+------------------------------------------------------------+
| Salvo às 12:00                                             |  faixa de avisos, 44 px
+------------------------------------------------------------+
| [Central]  [Arquivo]  [Ficha]  [Rolagens]  [Ir para]       |  navegação, 56 px + área segura
+------------------------------------------------------------+
```

#### C.6.8 Complementos: Ir para e janela do vital no desktop, Central vazia, ficha compartilhada

```
IR PARA NO DESKTOP (janela M de 560 px, a 12vh do topo, fundo inerte; Ctrl K, / ou o botão da barra)
+----------------------------------------------------------+
| Ir para                                             [X]  |
| [Buscar página, seção, ação ou perícia...            ]   |  foco no campo (teclado físico)
| PÁGINAS DA FICHA                                         |
| > 03 Combate (2) · Condições, ataques              [3]   |  ativa: seleção + fio de acento
|   01 Resumo · Atributos, vitais...                 [1]   |  tecla à direita (kbd)
| SEÇÕES DA FICHA                                          |
|   Cena · Combate                                         |
|   Cálculo da defesa · Combate                            |
| AÇÕES DA FICHA                                           |
|   Descansar · Combate › Cena                             |
| ~ a lista rola só aqui                                   |
+----------------------------------------------------------+
  ↑ ↓ movem · Enter escolhe · Esc limpa e depois fecha · foco volta ao gatilho

JANELA DO VITAL NO DESKTOP (janela P de 420 px, centrada; abre pelo valor do PV no trilho da coluna A)
+----------------------------------------------+
| PV  PONTOS DE VIDA                       [X] |
| 31 / 72                                      |
| =========================-----------         |  barra de 4 px
| [ -5 ]  [ -1 ]  [ +1 ]  [ +5 ]               |  36 px (44 com toque), 8 px entre alvos
| QUANTIA [    0   ]  [Dano]  [Cura]           |
| Último: -2 às 12:04               [Desfazer] |
| Defesa 22 · Desloc. 9 m · PE/turno 0/8       |
| Ver recursos >                               |
+----------------------------------------------+
  Esc ou clique fora fecham; o foco volta ao valor no trilho

CENTRAL VAZIA · CELULAR 390×844              CENTRAL VAZIA · DESKTOP 1440×900
+--------------------------------------+     +--------------------------------------------------------------------------+
| (selo) Dossiê                        |     | (selo) Dossiê  Central  Arquivo  [Ir para... Ctrl K]  Aparência Sobre    |
+--------------------------------------+     +--------------------------------------------------------------------------+
| * ORDEM PARANORMAL RPG     (bússola) |     | * ORDEM PARANORMAL RPG · 1ª EDIÇÃO                       .-------.       |
| Central de                  (88 px)  |     | Central de Operações  (até 72 px)                       ( bússola )      |
| Operações  (40 px, itálico ouro)     |     | Registre seus agentes, acompanhe cada missão...         ( 280 px )       |
| Registre seus agentes, acompanhe...  |     | [+ Nova ficha]  [Importar .json]                         '-------'       |
| [+ Nova ficha            (largura)]  |     | NENHUM AGENTE NO ARQUIVO AINDA                                           |
| [Importar .json          (largura)]  |     | Registre o primeiro agente para começar, ou importe um .json...          |
| Nenhum agente no arquivo ainda.      |     | SITUAÇÃO: 0 agentes · 1 KB de ~5 MB · fontes 10 de 10                    |
| Registre o primeiro agente para      |     |           [Backup de todas]  [Fontes]                                    |
| começar, ou importe um .json...      |     | Ferramenta de fã, não oficial. Nenhum texto do livro de regras...        |
| SITUAÇÃO: 0 agentes · 1 KB · 10/10   |     +--------------------------------------------------------------------------+
| [Backup de todas]  [Fontes]          |     | Salvo neste navegador                          faixa de avisos (36)      |
| Ferramenta de fã, não oficial. ...   |     +--------------------------------------------------------------------------+
+--------------------------------------+
| Salvo neste navegador                |
+--------------------------------------+
| [Central*]    [Arquivo]    [Ir para] |
+--------------------------------------+
  celular: estado vazio só em texto (as ações já estão no herói); faixa de avisos (44)
  e navegação com 3 destinos (Ficha e Rolagens somem sem ficha); aviso legal no rodapé

FICHA COMPARTILHADA · CELULAR 390×844                                     · DESKTOP 1440×900
+--------------------------------------+                                 +--------------------------------------------------------------+
| Ficha de <dono>. Somente             |  faixa da ficha compartilhada:  | barra superior (Ficha ativa)                                 |
| visualização: o dono não liberou     |  topo da página, rola;          +--------------------------------------------------------------+
| a edição.                            |  [Entrar para editar] quando    | Ficha de <dono>. Somente visualização: o dono não liberou    |
| [Salvar uma cópia]  [Sair]           |  o dono liberou                 | a edição.             [Salvar uma cópia]  [Sair]             |
+--------------------------------------+                                 +--------------------------------------------------------------+
| (MV) Marcos Valente         [Ações]  |  linha de identidade            | faixa do agente · colunas A | B | C como em C.6.6            |
| COMBATENTE · NEX 40%                 |                                 | (no "só visualizar", campos desabilitados, como hoje)        |
+======================================+                                 +--------------------------------------------------------------+
| vitais e abas como na ficha; no      |                                 | (status da ficha de link)             faixa de avisos (36)   |
| "só visualizar", campos e −/+        |                                 +--------------------------------------------------------------+
| desabilitados (B.9.1), como hoje     |
+======================================+
| ~ página                             |
+--------------------------------------+
| (status da ficha de link)            |  faixa de avisos (44)
+--------------------------------------+
| [Central][Arquivo][Ficha*][Rolagens][Ir para] |
+--------------------------------------+
  desktop: a faixa da ficha compartilhada fica abaixo da barra, no fluxo (A.2); Ações da ficha
  mostra só Salvar uma cópia e Sair (A.6)
```

---

## 4. Destino de cada problema da auditoria

Etapa = sugestão para o plano 1B (`03-plano.md`).

| P | Sev. | Resolvido por | Etapa provável |
|---|---|---|---|
| P-01 | bloqueante | B.9.1 (grupos com `flex-wrap`) já na etapa 01; A.5 tira a fileira de ferramentas da página Agente; B.9.7 (diálogos ≤767 como gaveta/tela cheia) | 01 (rede de segurança), 02, 04b |
| P-02 | maior | C.3/C.4: só vitais e abas presos no topo, com forma compacta derivada de 25% da altura visível; Último resultado sai do cabeçalho para a faixa de avisos; faixa do Inventário deixa de ser presa; desktop desde 1024 | 04a, 03 |
| P-03 | maior | A.5 (Cena, Novo turno junto do PE no turno, Morrendo na faixa), A.3 (Rolagens na navegação), A.10 | 02, 04b |
| P-04 | maior | A.5: pager sai; abas presas + Ir para | 02, 04a |
| P-05 | maior | A.3 e B.9.6: navegação inferior com rótulo, fixa em todas as telas | 04a |
| P-06 | maior | C.2 (2 colunas em 1024–1279), C.5 (tablet com layout próprio) | 03, 04b |
| P-07 | maior | A.5 (botão rotulado, Ações, Ir para), B.1 (sem opacidade em texto) | 02, 05 |
| P-08 | maior | A.6 (Ir para), A.5 (Ações da ficha; Agente como montagem) | 02 |
| P-09 | maior | B.9.11 (faixa de avisos de altura fixa, parte do quadro em todas as faixas, com o aceite "nenhum controle interativo sob um aviso visível"; resultado no fluxo no desktop; Fechar 44 px) | 04b, 05 |
| P-10 | maior | B.9.7 (uma apresentação por tipo), B.9.12 (busca no editor, "Conc." com rótulo), alvos do seletor | 04b, 05 |
| P-11 | maior | B.2 regra 2 (H1 = título da tela, tamanhos monotônicos) | 01 (tamanhos), 07 (semântica) |
| P-12 | maior | A.7 (nome acessível começa pelo texto visível) | 07 |
| P-13 | maior | B.2 (piso por `max(12px, …)`, pendência 12 px) | 01 |
| P-14 | maior | C.2 (faixa do agente que quebra linha, Jogador com rótulo, Perícias sem sobreposição), B.9.8 | 03 |
| P-15 | maior | C.3 e B.9.10 (vitais compactos em 320 e em altura visível baixa; barra de 3 px sob o valor no compacto e em paisagem), C.2 (PE no turno sem desalinhar) | 04a, 03 |
| P-16 | menor | B.9.4 botão-leitura | 05 |
| P-17 | menor | B.9.9 e B.9.12 (texto equivalente e legenda nos filtros) | 04b, 05 |
| P-18 | menor | A.7 nomenclatura | 02 |
| P-19 | menor | B.9.1, B.9.3, B.10 | 05 |
| P-20 | menor | C.2 Central, C.5 paisagem, A.5 ("Abrir arquivo" sai, Aparência/Sobre fantasma) | 03, 04b |
| P-21 | menor | B.9.2 (Remover/Excluir em erro em repouso), C.6.2 (ações rotuladas) | 04b, 05 |
| P-22 | menor | B.1 (`--cor-foco`) e B.5 | 01 |
| P-23 | menor | A.8 | 02 |
| P-24 | menor | Regra: `title` nunca é o único meio; explicação em texto visível, Termos da ficha (no Ir para), disclosure ou balão; dica própria no lugar do `title` (B.9.14) | 05, 07 |
| P-25 | menor | A.9 (`scroll-padding-bottom`) | 04a |
| P-26 | menor | B.7 (fade em vez de corte para 1 ms) | 06 |
| P-27 | menor | B.9.10 (status sempre com texto) | 04a |
| P-28 | menor | B.9.1 (fantasma pequeno com 44 px no toque; "Limpar histórico" como botão), `--gap-alvos` | 05 |
| P-29 | menor | C.2 (chamada "Escolha a classe" no desktop) | 03 |
| P-30 | menor | **Dívida aceita:** o mostrador do pentagrama continua só em telas altas; a coluna A prioriza vitais e testes sem rolagem (O-11 não adotada) | — |
| P-31 | menor | Texto da mensagem sem servidor corrigido para "o servidor de compartilhamento não respondeu" (não é texto de regra) | 05 |
| P-32 | menor | B.5 `--sombra-continua`, C.2 | 03 |

Oportunidades: O-01 → B.2; O-02 → B.3/B.4; O-03 → B.1/B.5; O-04 → B.9.7; O-05 → B.9.3; O-06 → B.9.4; O-07 → C.3; O-08 → B.9.11; O-09 → C.6.2; O-10 → A.7; O-11 → não adotada (P-30); O-12 → C.2/C.6.1; O-13 → identidade (seção 5); O-14 → C.2; O-15 → B.9.12; O-16 → B.2/A.7.

---

## 5. Identidade e modelo de referência

### 5.1 Teste "ainda é o Dossiê, só mais maduro?"

| Assinatura | Onde fica no novo desenho |
|---|---|
| Tinta e papel, Ouro de Arquivo como acento único fora da ficha | Todos os tokens de cor ficam (B.1); ativo da navegação e sublinhado das abas em ouro/acento |
| Três vozes (Cormorant, Plex Sans, Plex Mono) | B.2; rótulo mono sobe para 12 px com tracking menor, sem perder a voz datilografada |
| Selos d20 | Resumo (celular) e coluna A (desktop), sem mudança de desenho |
| Mostrador do pentagrama | Telas altas (regra atual) |
| Bússola | Herói da Central em todas as larguras (inclusive na Central vazia, P-20) e estados vazios |
| Carimbo "Confidencial" e código de registro | Capa na página Agente; cartão "Em uso" no Arquivo |
| Etiqueta numerada da seção | H2 de cada página no celular ("03 · Combate") e entradas do Ir para |
| Faixa do inventário | Topo de Inventário (presa na zona no desktop; rola no celular) |
| Filete lateral de testes e ataques | `--filete` |
| Itálico dourado | "Operações" no H1 da Central |
| Temas elementais só dentro da ficha | Mantido; navegação inferior, barra, Central e Arquivo nunca mudam com o tema |

### 5.2 `docs/redesign/referencia/dossie-novo-modelo.html` (não vinculante)

Capturado em 1440×900 e 390×844 (Central, ficha e menu "⋯").

| O modelo propõe | Decisão | Justificativa |
|---|---|---|
| Navegação inferior com rótulo (Central, Arquivo, Ficha) no celular | **Adota** e amplia para 5 (Rolagens, Ir para) | Zona do polegar, rótulos; Rolagens e Ir para são o que se usa na mesa |
| Faixa compacta de vitais presa no topo | **Adota** com −/+ direto | No modelo a faixa só mostra barras (não ajusta), o que falha "ajustáveis sem sair da tela" |
| Abas da ficha roláveis com sublinhado de ouro | **Adota** e prende como 2ª camada | No modelo as abas rolam com o conteúdo e somem |
| Menu "⋯" com Conta, Backup, Importar, Fontes, Sobre | **Adota a ideia** como Ir para (estado vazio agrupado) e Ações da ficha | No celular vira gaveta/tela cheia, não dropdown pequeno; no desktop Aparência e Sobre continuam visíveis |
| Status "Salvo neste navegador às 15:29" em texto | **Adota** | P-27 |
| Coluna direita com Último resultado e Histórico | **Adota** a partir de 1600 px (coluna D); entre 1280 e 1599 o Último resultado fica no topo da coluna C | Em 1280–1440 não cabem 4 colunas sem cortar Perícias |
| Defesa, Esquiva, Bloqueio e RD em linha sob os vitais | **Adota** como botões-leitura | P-16 |
| Rodapé com armazenamento e aviso legal | **Adota** na Central | O-12 |
| Estado vazio com glifo e duas ações | **Adota** com a bússola | — |
| Botão de tema rápido (◐) na barra | **Contraria** | Seria um controle novo; Aparência já existe |
| Pergaminho claro como padrão | **Contraria** | O padrão continua o atual (escuro / Automático); o claro já existe como tema |
| PE em violeta e SAN em azul escuro | **Contraria** | Regra dos Sinais Fixos: PE é laranja (`--cor-pe`) |
| Atributos em caixas simples | **Contraria** | Os selos d20 são assinatura |
| Sem carimbo, registro, etiqueta numerada e bússola na ficha | **Contraria** | Assinaturas (5.1) |
| Central e Arquivo fundidos em "Seus agentes" com grade de cartões genéricos | **Contraria** | Tira a Central como tela própria e cai na grade genérica proibida; os cartões atuais têm anatomia de pasta |
| Fontes do Google por `<link>` | **Contraria** | Fontes locais; sem dependência externa |
| Aviso centralizado no rodapé | **Contraria** | Cobre conteúdo; B.9.11 |
| Abas "Poderes" e "Rituais" e sem Agente/Rolagens | **Contraria** | As 9 páginas e os nomes do jogo ficam ("Habilidades e poderes" é o termo do jogo) |

---

## 6. Riscos e regras para a Fase 2

| Risco | Regra |
|---|---|
| Testes que leem o DOM (`js/tests-etapa10.js`, 79 consultas) | Ids, classes funcionais e `data-*` ficam; mudanças de apresentação por classes modificadoras novas; `OP.runTests()` a cada etapa |
| `data-pagina` repetido (D11) | Mirar `.pagina-painel[data-pagina]` em `js/ui-paginas.js`; não renomear o atributo da zona |
| Atalhos e rotas | Numeração 1–9 e rotas inalteradas; só o texto da ajuda muda |
| `LARGURA_COMPUTADOR` 1280 → 1024 | Abas passam a depender da faixa (Perícias é aba em 1024–1279; Rolagens é coluna em ≥1600, gaveta em ≤1023); uma constante só, consultada por `matchMedia` |
| Rolagens como gaveta em ≤1023 | Mesmo nó `#pagina-rolagens` / `aside#rolagens`, apresentado como gaveta por classe e estado; não duplicar o DOM |
| Ir para a partir de `#dialogo-paginas` | Reaproveitar o diálogo e o preenchimento atuais; a busca é camada nova sobre a mesma lista |
| Ações da ficha | Chamam os handlers existentes (`duplicarFicha`, `excluirFicha`, `exportarFicha`, compartilhar, imprimir, `.md`); nenhum handler novo |
| Impressão (`print-base.css`, `print.css`) | Navegação inferior, faixa de avisos, cabeçalho preso, gavetas e Ir para com `display: none` no papel; ordem das seções no papel inalterada: em Combate só os botões da Cena sobem no DOM (Ataques, Condições e Cálculo da defesa mantêm a ordem atual) e em Agente só sai a fileira de ferramentas, que já não vai ao papel; a etapa 08 confere a impressão |
| Vidro e desempenho | Sem `backdrop-filter` nas camadas presas do celular |
| Altura visível e teclado | Medir as consultas de altura também em 390×664, 375×548, 320×460 e 844×340, e o estado `data-teclado` com teclado real no iOS e no Android (etapa 08); a emulação do Playwright não tem barras nem teclado |
| Dados | Nenhuma chave nova em `op_prefs` (Por atributo é estado de tela); `VERSAO_MODELO` não muda |
| Texto do livro | Nenhum texto novo de regra; a reordenação de Combate não toca o conteúdo das condições (R-09) |
