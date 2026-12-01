# Etapa 02 · o que mudou de lugar e de nome (antes → depois)

## Lugar

| Item | Antes | Depois |
|---|---|---|
| Compartilhar, Exportar, Baixar .md, Imprimir / PDF | Fileira `.dossie__acoes` na página Agente (faixa do agente) | Itens de **Ações da ficha** (mesmos ids e handlers); menu sob o botão em ≥1024 px, diálogo `#dialogo-acoes-ficha` abaixo disso |
| Fontes | Botão no cabeçalho de "Origem, classe e trilha" (Agente) | Item de Ações da ficha (mesmo id `#botao-fontes`); a Central mantém o atalho do rodapé |
| Tema da ficha | Só o indicador `#dossie-tema` na faixa do agente | O indicador fica; também é item de Ações da ficha |
| Termos da ficha | Só o `<details>` no fim de Agente | Fica no fim de Agente (`#secao-termos`); também é item de Ações da ficha e do Ir para |
| Regras opcionais | Texto mono apagado (opacidade 70%) no canto superior direito da faixa do agente | Botão `.botao--pequeno` no grupo de ferramentas da identificação (mesmo id e handler); no computador o grupo fica no canto superior direito |
| Verificações | Painel `<details>` no topo da página Agente, sem botão | Painel depois da capa (Capa → Verificações → Origem…); botão "Verificações (n)" na identificação, ao lado de Regras opcionais |
| Descansar, Passar rodada, Fim da cena | Cabeçalho de "Condições e estados" | Seção **Cena** (`#secao-cena`), primeira de Combate (mesmos ids e handlers); Morrendo continua em Condições e estados |
| Novo turno | Fim da página Rituais (`.botao--compacto`) | Cena (`#cena-novo-turno`), cabeçalho de Rituais e folha do vital PE (`#vital-novo-turno`); mesmo `data-acao="novo-turno"` |
| Ordem de Combate | Ataques → Condições e estados → Defesa e derivados | Cena → Ataques → Condições e estados → Cálculo da defesa |
| Ordem de Agente | Verificações · faixa (carimbo, tema, ações) · Origem… | Capa (com as ferramentas) · faixa (carimbo, tema) · Verificações · Origem… |
| "Abrir arquivo" | Segundo botão do herói da Central | Sai (o destino está na navegação e em "Ver arquivo completo") |
| Índice de páginas | Folha com um cartão por página (`#paginas-indice`) | **Ir para**: busca com grupos Páginas da ficha, Seções da ficha, Perícias, Ações da ficha, Dados, Dossiê |
| Botão Ir para | Só o botão-índice do rodapé do celular | Também na barra global (`#botao-ir-para`, com a dica Ctrl K) e `Ctrl K` / `/` |
| Rótulo "Jogador" | Escondido (só leitor de tela) em ≥1280 px | Visível em todas as larguras |

## Nome

| Antes | Depois |
|---|---|
| Registrar novo agente · Criar a primeira ficha | Nova ficha |
| Exportar backup · Exportar backup agora · Backup agora | Backup de todas (Sobre, faixa de falha, Central, Arquivo, Ir para) |
| Importar | Importar .json (Arquivo) |
| Exportar (ficha aberta) · Compartilhar | Exportar ficha (.json) · Compartilhar ficha (cartão do Arquivo segue "Exportar") |
| Índice da ficha · Página n/9 (nome acessível do dock) | Ir para (o dock mostra "Ir para", o nome da página e n/9) |
| Defesa e derivados | Cálculo da defesa |
| Recolher (ataque) · Concluir edição (ritual, habilidade) | Concluir |
| regras opcionais (minúsculo) | Regras opcionais (+ "· n ligada(s)" em acento) |
| Aba sem dica de tecla | `aria-keyshortcuts` e `title` "Nome · tecla n" |
| Texto da Ajuda de teclado ("as sete abas: 1 Combate … 7 Rolagens") | Tabela A.8 (Ctrl K, /, ?, 1–9 com a numeração real, [ ], setas, ↑ ↓ Enter, Esc) |

## Atalhos novos
`Ctrl K` / `⌘ K` abre o Ir para (inclusive em campos); `/` na ficha abre o Ir para (no Arquivo continua indo à busca de fichas).
