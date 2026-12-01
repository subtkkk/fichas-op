/* ==========================================================================
   js/ui-paginas.js — a ficha em páginas (OP.uiPaginas)
   --------------------------------------------------------------------------
   A ficha não é mais uma rolagem contínua.
   - Computador (a partir de 1024 px; C.2): 1024–1279 duas colunas (Resumo | abas com
     Perícias, Combate, Habilidades, Rituais, Inventário, Biografia, Agente e Rolagens);
     1280–1599 três (Resumo | Perícias | abas sem Perícias); a partir de 1600 quatro
     (Rolagens vira coluna e sai das abas).
   - Celular e tablet (≤ 1023 px; etapa 04): uma página por vez, trocada pela faixa de abas presa
     (Agente … Biografia), por [ e ], pelas teclas 1–8 e, opcionalmente, deslizando. Rolagens (9) é
     uma gaveta (o mesmo nó #pagina-rolagens, levado para #dialogo-rolagens enquanto está aberta).
     O Ir para fica na navegação inferior. Não há mais pager nem dock.
   - Ir para (etapa 02): diálogo #dialogo-paginas com busca. Reúne páginas, seções,
     perícias e ações da ficha, dados e destinos do site; abre por Ctrl K, "/" e
     pelos botões da barra e do rodapé. APG Combobox com listbox.
   Quais elementos aparecem em cada página vem do atributo data-pagina no HTML;
   data-fixa marca o que fica sempre visível no computador; o que não está na página atual recebe data-oculta. Textos fixos, sem
   dados da ficha (só o número de condições ativas, como número).
   ========================================================================== */
window.OP = window.OP || {};

(function (OP) {
  'use strict';

  // Ordem do índice no celular. aba: aparece nas abas do computador.
  const PAGINAS = [
    { id: 'agente', nome: 'Agente', nota: 'Identificação, origem, classe e recursos', aba: true },
    { id: 'resumo', nome: 'Resumo', nota: 'Atributos, vitais, defesa e testes', aba: false },
    { id: 'pericias', nome: 'Perícias', nota: 'Grau, bônus e rolagem de cada perícia', aba: false },
    { id: 'habilidades', nome: 'Habilidades', nota: 'Habilidades e poderes', aba: true },
    { id: 'rituais', nome: 'Rituais', nota: 'Rituais, formas e custos', aba: true },
    { id: 'inventario', nome: 'Inventário', nota: 'Itens, carga e patente', aba: true },
    { id: 'combate', nome: 'Combate', nota: 'Condições, defesa e ataques', aba: true },
    { id: 'biografia', nome: 'Biografia', nota: 'Retrato, notas e diário', aba: true },
    { id: 'rolagens', nome: 'Rolagens', nota: 'Dados, fórmulas e histórico', aba: true }
  ];

  const LARGURA_COMPUTADOR = 1024; // px
  const LARGURA_TRES_COLUNAS = 1280; // px: a partir daqui Perícias é coluna (e não aba)
  const LARGURA_QUATRO_COLUNAS = 1600; // px: a partir daqui Rolagens é coluna (e não aba)
  const refs = {};
  const estado = { desktop: 'combate', mobile: 'resumo', condicoes: 0, anterior: null };
  const posicoes = { ficha: null, rolagem: {} }; // rolagem de cada página (celular), por ficha
  let consulta = null;
  let consultaTres = null;
  let consultaQuatro = null;

  function emComputador() {
    return consulta ? consulta.matches : window.innerWidth >= LARGURA_COMPUTADOR;
  }

  /** Celular e tablet: as páginas da faixa de abas (Rolagens é gaveta); no computador, as que têm aba. */
  function paginasDaFaixa() {
    return emComputador() ? PAGINAS.filter(temAba) : PAGINAS.filter(function (p) { return p.id !== 'rolagens'; });
  }

  function larguraDe(consultaLargura, minimo) {
    return consultaLargura ? consultaLargura.matches : window.innerWidth >= minimo;
  }

  /** No computador, a página tem aba? Perícias vira coluna a partir de 1280 e Rolagens a partir de 1600; Resumo nunca tem aba. */
  function temAba(pagina) {
    if (!pagina) return false;
    // Perícias só é aba em 1024–1279 (duas colunas); nas outras larguras é coluna (computador) ou página (celular)
    if (pagina.id === 'pericias') return !larguraDe(consultaTres, LARGURA_TRES_COLUNAS);
    if (!pagina.aba) return false;
    if (pagina.id === 'rolagens') return !larguraDe(consultaQuatro, LARGURA_QUATRO_COLUNAS);
    return true;
  }

  /** O elemento fica sempre à vista no computador (data-fixa; Rolagens também, a partir de 1600). */
  function ehFixa(elemento) {
    const id = elemento.getAttribute('data-pagina');
    if (id === 'rolagens') return !temAba(paginaPorId('rolagens'));
    if (id === 'pericias') return !temAba(paginaPorId('pericias')) && elemento.hasAttribute('data-fixa');
    return elemento.hasAttribute('data-fixa');
  }

  function paginaPorId(id) {
    return PAGINAS.find(function (p) { return p.id === id; }) || null;
  }

  function atual() {
    if (!emComputador()) return estado.mobile;
    const pagina = paginaPorId(estado.desktop);
    return pagina && temAba(pagina) ? estado.desktop : 'combate';
  }

  function reduzMovimento() {
    return OP.uiApp ? OP.uiApp.reduzMovimento() : Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function criar(tag, classe, texto) {
    return OP.ui.criarElemento(tag, classe, texto);
  }

  /* ------------------------------------------------------------------------
     Montagem: abas (computador) e folha do índice (celular)
     ------------------------------------------------------------------------ */

  function textoSelo(pagina) {
    return pagina.id === 'combate' && estado.condicoes > 0 ? String(estado.condicoes) : '';
  }

  function montarAbas() {
    PAGINAS.forEach(function (pagina) {
      const numero = PAGINAS.indexOf(pagina) + 1;
      const aba = criar('button', 'aba-pagina');
      aba.setAttribute('aria-keyshortcuts', String(numero));
      aba.title = pagina.nome + ' · tecla ' + numero;
      aba.type = 'button';
      aba.id = 'aba-' + pagina.id;
      aba.setAttribute('role', 'tab');
      aba.setAttribute('aria-controls', 'pagina-' + pagina.id);
      aba.setAttribute('data-ir-pagina', pagina.id);
      aba.appendChild(criar('span', 'aba-pagina__nome', pagina.nome));
      const selo = criar('span', 'aba-pagina__selo');
      selo.hidden = true;
      aba.appendChild(selo);
      refs.abas.appendChild(aba);
    });
  }

  /* ------------------------------------------------------------------------
     Aplicar a página atual (o que aparece e o que fica marcado)
     ------------------------------------------------------------------------ */

  function aplicar() {
    const computador = emComputador();
    const id = atual();
    refs.ficha.setAttribute('data-pagina', id);
    refs.ficha.setAttribute('data-modo-paginas', computador ? 'computador' : 'celular');

    // "Voltar" na página Rolagens: de onde a pessoa veio (por "Detalhes", por exemplo)
    if (refs.voltar) {
      const origem = estado.anterior && estado.anterior !== 'rolagens' ? paginaPorId(estado.anterior) : null;
      refs.voltar.hidden = !(computador && id === 'rolagens' && origem);
      if (origem) refs.voltar.textContent = '‹ Voltar a ' + origem.nome;
    }

    Array.prototype.forEach.call(refs.ficha.querySelectorAll('[data-pagina]'), function (elemento) {
      const fixa = ehFixa(elemento);
      const dono = elemento.getAttribute('data-pagina');
      // No celular Rolagens é gaveta: só aparece enquanto ela está aberta (o nó mora no diálogo)
      const visivel = (computador && fixa) || (dono === 'rolagens' && !computador ? Boolean(refs.gaveta && refs.gaveta.open) : dono === id);
      // data-oculta (e não hidden): o CSS de impressão mostra tudo, sem depender de JavaScript
      elemento.toggleAttribute('data-oculta', !visivel);
    });

    // Abas (computador)
    Array.prototype.forEach.call(refs.abas.querySelectorAll('[role="tab"]'), function (aba) {
      const paginaDaAba = paginaPorId(aba.getAttribute('data-ir-pagina'));
      aba.hidden = computador ? !temAba(paginaDaAba) : paginaDaAba.id === 'rolagens';
      const marcada = aba.getAttribute('data-ir-pagina') === id;
      aba.setAttribute('aria-selected', String(marcada));
      aba.tabIndex = marcada ? 0 : -1;
      const selo = aba.querySelector('.aba-pagina__selo');
      const texto = textoSelo(paginaPorId(aba.getAttribute('data-ir-pagina')));
      if (selo.textContent !== texto) selo.textContent = texto;
      selo.hidden = !texto;
      if (texto) selo.setAttribute('aria-label', texto + ' condições ativas');
    });
    // Se as abas não couberem, a marcada é trazida para a vista
    refs.abas.toggleAttribute('data-rola', refs.abas.scrollWidth > refs.abas.clientWidth + 2); // sombra de continuação na borda (P-32)
    const marcada = refs.abas.querySelector('[aria-selected="true"]');
    if (marcada && refs.abas.scrollWidth > refs.abas.clientWidth + 2) trazerAbaParaAVista(marcada);
    marcarBordasDasAbas();
  }

  /** Continuação (B.9.10): marca se a faixa está no começo ou no fim, para a sombra aparecer só no lado com conteúdo escondido. */
  function marcarBordasDasAbas() {
    const faixa = refs.abas;
    const maximo = faixa.scrollWidth - faixa.clientWidth;
    faixa.toggleAttribute('data-inicio', faixa.scrollLeft <= 2);
    faixa.toggleAttribute('data-fim', faixa.scrollLeft >= maximo - 2);
  }

  /** A aba marcada fica sempre dentro da faixa (rolagem horizontal da própria faixa, sem rolar a página). */
  function trazerAbaParaAVista(aba) {
    const faixa = refs.abas.getBoundingClientRect();
    const caixa = aba.getBoundingClientRect();
    if (!faixa.width || !caixa.width) return;
    if (caixa.left < faixa.left + 8) refs.abas.scrollLeft += caixa.left - faixa.left - 8;
    else if (caixa.right > faixa.right - 8) refs.abas.scrollLeft += caixa.right - faixa.right + 8;
  }

  function focarPagina(id) {
    const alvo = refs.ficha.querySelector('[data-pagina="' + id + '"]:not([data-oculta])');
    if (!alvo) return;
    const titulo = alvo.querySelector('.secao__titulo, .rolagens__titulo');
    const foco = titulo || alvo;
    if (!foco.hasAttribute('tabindex')) foco.setAttribute('tabindex', '-1');
    try {
      foco.focus({ preventScroll: true });
    } catch (erro) {
      foco.focus();
    }
  }

  /** Guarda onde a página estava rolada (celular): voltar a ela devolve o lugar. Outra ficha começa do alto. */
  function guardarRolagem(id) {
    const fichaId = OP.state && OP.state.ficha ? OP.state.ficha.id : null;
    if (posicoes.ficha !== fichaId) { posicoes.ficha = fichaId; posicoes.rolagem = {}; }
    posicoes.rolagem[id] = window.scrollY;
  }

  function rolagemGuardada(id) {
    const fichaId = OP.state && OP.state.ficha ? OP.state.ficha.id : null;
    return posicoes.ficha === fichaId && posicoes.rolagem[id] ? posicoes.rolagem[id] : 0;
  }

  /**
   * Abre uma página. No computador só as páginas com aba mudam (Perícias e Resumo
   * já estão sempre à vista); no celular qualquer uma. opcoes: { foco, rolar, anunciar }.
   */
  function ir(id, opcoes) {
    const o = opcoes || {};
    const pagina = paginaPorId(id);
    if (!pagina) return;
    const computador = emComputador();
    // Celular e tablet: Rolagens é a gaveta (a página atual não muda)
    if (id === 'rolagens' && !computador) {
      abrirGavetaRolagens(o.origem);
      return;
    }
    // As páginas com aba valem nos dois tamanhos (quem redimensiona a janela leva a página junto);
    // Resumo e Perícias só existem como página no celular
    const antes = atual();
    if (antes !== id) {
      estado.anterior = antes;
      if (!computador) guardarRolagem(antes);
    }
    if (temAba(pagina)) estado.desktop = id;
    estado.mobile = id;
    aplicar();
    if (o.rolar !== false && !computador) window.scrollTo({ top: antes !== id ? rolagemGuardada(id) : 0, behavior: 'auto' });
    if (o.foco && !(computador && !temAba(pagina))) focarPagina(id);
    if (o.anunciar !== false && OP.uiApp && OP.uiApp.anunciar) OP.uiApp.anunciar('Página ' + pagina.nome + '.');
  }

  /** Mostra a página onde o elemento mora (sem rolar nem mover o foco) e devolve o elemento. */
  function mostrarPaginaDe(alvo) {
    const elemento = typeof alvo === 'string' ? document.getElementById(alvo) : alvo;
    if (!elemento) return null;
    const dono = elemento.closest('[data-pagina]');
    if (dono && refs.ficha.contains(dono) && dono.closest('[data-oculta]')) {
      ir(dono.getAttribute('data-pagina'), { rolar: false, anunciar: false });
    }
    return elemento;
  }

  /** Realce de 600 ms no bloco de destino (nenhum em movimento reduzido). */
  function realcar(bloco) {
    if (!bloco || reduzMovimento()) return;
    bloco.classList.remove('destino-realce');
    void bloco.offsetWidth; // reinicia a animação se já estava realçado
    bloco.classList.add('destino-realce');
    window.setTimeout(function () { bloco.classList.remove('destino-realce'); }, 600);
  }

  /** Quem recebe o foco numa seção: o resumo de um <details>, o título (h2/h3) ou o próprio controle. */
  function focoDeSecao(elemento) {
    if (elemento.tagName === 'DETAILS') return elemento.querySelector('summary');
    if (/^(H[1-6]|BUTTON|SUMMARY|A)$/.test(elemento.tagName)) return elemento;
    return elemento.querySelector('.secao__titulo, .rolagens__subtitulo, .subtitulo, summary') || elemento;
  }

  /**
   * Vai até uma seção (ou elemento): troca de página se precisar, rola e põe o foco no título.
   * opcoes: { realce: realça por 600 ms, abrir: abre o <details>, verificacoes: avisa se não há nenhuma }.
   */
  function irParaSecao(alvo, opcoes) {
    const o = opcoes || {};
    const elemento = typeof alvo === 'string' ? document.getElementById(alvo) : alvo;
    if (!elemento) return;
    if (o.verificacoes && elemento.hidden) {
      if (OP.uiApp) OP.uiApp.aviso('ok', 'Nenhuma verificação: a ficha não tem avisos agora.');
      return;
    }
    mostrarPaginaDe(elemento);
    if (o.abrir && elemento.tagName === 'DETAILS') elemento.open = true;
    elemento.scrollIntoView({ behavior: reduzMovimento() ? 'auto' : 'smooth', block: 'start' });
    const foco = focoDeSecao(elemento);
    if (foco) {
      if (!foco.hasAttribute('tabindex') && !/^(BUTTON|SUMMARY|A|INPUT|SELECT|TEXTAREA)$/.test(foco.tagName)) foco.setAttribute('tabindex', '-1');
      try {
        foco.focus({ preventScroll: true });
      } catch (erro) {
        foco.focus();
      }
    }
    if (o.realce) realcar(elemento.closest('.secao, details, .bio__lista, .bio__diario, .livro-preparados, .rolagens__historico, .inv-patente, .inv-carga') || elemento);
  }

  function visivel(id) {
    const elemento = refs.ficha.querySelector('[data-pagina="' + id + '"]');
    return Boolean(elemento) && !elemento.hasAttribute('data-oculta') && elemento.getClientRects().length > 0;
  }

  function mudarPor(delta) {
    const lista = paginasDaFaixa();
    const posicao = lista.findIndex(function (p) { return p.id === atual(); });
    const destino = lista[posicao + delta];
    if (destino) ir(destino.id, { foco: true });
  }

  /* ------------------------------------------------------------------------
     Gaveta Rolagens (≤ 1023 px): o nó #pagina-rolagens é levado para o diálogo enquanto ele está aberto
     e volta ao seu lugar em #paginas ao fechar (um só DOM, sem cópia)
     ------------------------------------------------------------------------ */

  function abrirGavetaRolagens(origem) {
    const no = document.getElementById('pagina-rolagens');
    const lugar = document.getElementById('rolagens-gaveta-lugar');
    if (!refs.gaveta || !no || !lugar || refs.gaveta.open) return;
    if (document.querySelector('dialog[open]')) return;
    refs.gavetaMarca = document.createComment('pagina-rolagens');
    no.parentNode.insertBefore(refs.gavetaMarca, no);
    lugar.appendChild(no);
    no.removeAttribute('data-oculta');
    const quem = origem || document.activeElement;
    if (!OP.ui.abrirDialogo || !OP.ui.abrirDialogo(refs.gaveta, quem)) {
      devolverRolagens();
      return;
    }
    refs.gaveta.setAttribute('data-aberta', 'sim');
    if (refs.navRolagens) refs.navRolagens.setAttribute('aria-expanded', 'true');
    if (OP.uiApp && OP.uiApp.anunciar) OP.uiApp.anunciar('Rolagens.');
  }

  function devolverRolagens() {
    const no = document.getElementById('pagina-rolagens');
    if (no && refs.gavetaMarca && refs.gavetaMarca.parentNode) {
      refs.gavetaMarca.parentNode.insertBefore(no, refs.gavetaMarca);
      refs.gavetaMarca.parentNode.removeChild(refs.gavetaMarca);
    }
    refs.gavetaMarca = null;
    if (refs.gaveta) refs.gaveta.removeAttribute('data-aberta');
    if (refs.navRolagens) refs.navRolagens.setAttribute('aria-expanded', 'false');
    aplicar();
  }

  /* ------------------------------------------------------------------------
     Eventos
     ------------------------------------------------------------------------ */

  function aoTeclarNasAbas(evento) {
    const teclas = { ArrowRight: 1, ArrowLeft: -1, Home: 'inicio', End: 'fim' };
    if (!(evento.key in teclas)) return;
    const abas = Array.prototype.slice.call(refs.abas.querySelectorAll('[role="tab"]')).filter(function (aba) { return !aba.hidden; });
    const indice = abas.indexOf(document.activeElement);
    if (indice === -1) return;
    evento.preventDefault();
    let destino = indice;
    if (evento.key === 'Home') destino = 0;
    else if (evento.key === 'End') destino = abas.length - 1;
    else destino = (indice + teclas[evento.key] + abas.length) % abas.length;
    abas[destino].focus();
    ir(abas[destino].getAttribute('data-ir-pagina'), { anunciar: false });
  }

  // Deslizar para os lados troca de página (só no celular, e só se o gesto for claramente horizontal)
  function ligarGesto() {
    let inicio = null;
    function rolaParaOsLados(elemento) {
      let no = elemento;
      while (no && no !== refs.ficha) {
        if (no.scrollWidth > no.clientWidth + 4) {
          const o = getComputedStyle(no).overflowX;
          if (o === 'auto' || o === 'scroll') return true;
        }
        no = no.parentElement;
      }
      return false;
    }
    refs.ficha.addEventListener('touchstart', function (evento) {
      inicio = null;
      if (emComputador() || evento.touches.length !== 1) return;
      const alvo = evento.target;
      if (alvo.closest('input, textarea, select, dialog, [contenteditable], .seletor-atributo, .seletor-painel') || rolaParaOsLados(alvo)) return;
      inicio = { x: evento.touches[0].clientX, y: evento.touches[0].clientY };
    }, { passive: true });
    refs.ficha.addEventListener('touchend', function (evento) {
      if (!inicio || emComputador()) return;
      const fim = evento.changedTouches[0];
      const dx = fim.clientX - inicio.x;
      const dy = fim.clientY - inicio.y;
      inicio = null;
      if (Math.abs(dx) < 90 || Math.abs(dy) > Math.abs(dx) * 0.5) return;
      mudarPor(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     Teclado: links de pulo (vitais, perícias, páginas) e atalhos 1…9, [ e ]
     ------------------------------------------------------------------------ */

  function digitando(alvo) {
    return Boolean(alvo) && (alvo.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName));
  }

  function focar(elemento) {
    if (!elemento) return;
    if (!elemento.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(elemento.tagName)) elemento.setAttribute('tabindex', '-1');
    try {
      elemento.focus({ preventScroll: false });
    } catch (erro) {
      elemento.focus();
    }
  }

  function pular(destino) {
    const computador = emComputador();
    if (destino === 'vitais') {
      const botao = refs.ficha.querySelector('[data-abrir-vital="pv"]');
      focar(botao);
    } else if (destino === 'pericias') {
      if (!computador || temAba(paginaPorId('pericias'))) ir('pericias', { anunciar: false, rolar: false });
      focar(document.getElementById('busca-pericias'));
    } else if (destino === 'rolagens') {
      if (temAba(paginaPorId('rolagens')) || !computador) ir('rolagens', { anunciar: false, rolar: false });
      focarPagina('rolagens');
    } else if (destino === 'abas') {
      focar(refs.abas.querySelector('[aria-selected="true"]'));
    } else if (destino === 'pagina') {
      focarPagina(atual());
    }
  }

  function aoTeclarNaFicha(evento) {
    if (document.body.dataset.vista !== 'ficha') return;
    if (evento.ctrlKey || evento.metaKey || evento.altKey || digitando(evento.target)) return;
    if (document.querySelector('dialog[open]')) return;
    let id = null;
    if (/^[1-9]$/.test(evento.key)) {
      // A numeração é a do índice (1 Agente … 9 Rolagens), igual no computador e no celular
      const pagina = PAGINAS[Number(evento.key) - 1];
      if (pagina && emComputador() && !temAba(pagina)) {
        // Página que é coluna (Resumo; Perícias a partir de 1280; Rolagens a partir de 1600): o foco vai para a coluna
        evento.preventDefault();
        pular(pagina.id === 'resumo' ? 'vitais' : pagina.id);
        return;
      }
      if (pagina) id = pagina.id;
    } else if (evento.key === '[' || evento.key === ']') {
      evento.preventDefault();
      const lista = paginasDaFaixa();
      const posicao = lista.findIndex(function (p) { return p.id === atual(); });
      const destino = lista[posicao + (evento.key === ']' ? 1 : -1)];
      if (destino) ir(destino.id, { foco: true });
      return;
    }
    if (!id) return;
    evento.preventDefault();
    ir(id, { foco: true });
  }

  /* ------------------------------------------------------------------------
     Ir para (A.6): busca de destinos e ações. Padrão APG Combobox com listbox:
     o foco fica no campo, ↑ ↓ movem a opção ativa (aria-activedescendant),
     Enter escolhe, Esc limpa e depois fecha. A busca ignora acento e caixa e
     também casa os sinônimos fixos de cada entrada. O que a pessoa digitou na
     ficha (nomes de ataques, itens, rituais) não entra no índice.
     ------------------------------------------------------------------------ */

  const GRUPOS_IR_PARA = ['Páginas da ficha', 'Seções da ficha', 'Perícias', 'Ações da ficha', 'Dados', 'Dossiê'];
  const busca = { itens: [], visiveis: [], ativo: -1, origem: null, temporizador: null };

  // Seções da ficha (A.6): id do elemento onde rolar e pôr o foco. O que está escondido na ficha atual não entra.
  const SECOES = [
    { nome: 'Cena', id: 'secao-cena' },
    { nome: 'Ataques', id: 'secao-ataques' },
    { nome: 'Condições e estados', id: 'secao-condicoes', sin: 'condicao estado morrendo' },
    { nome: 'Cálculo da defesa', id: 'secao-defesa', sin: 'esquiva bloqueio resistencia rd' },
    { nome: 'Efeitos automáticos', id: 'secao-livro' },
    { nome: 'Patente e crédito', id: 'inv-patente-abrir', sin: 'patente pp prestigio' },
    { nome: 'Capacidade de carga', id: 'inv-carga-abrir', sin: 'peso espaco' },
    { nome: 'Aliados', id: 'bio-aliados-titulo' },
    { nome: 'Rivais', id: 'bio-rivais-titulo' },
    { nome: 'Diário', id: 'bio-diario-titulo' },
    { nome: 'Origem, classe e trilha', id: 'secao-identidade' },
    { nome: 'Progressão da classe', id: 'progressao', abrir: true },
    { nome: 'Alterações de NEX', id: 'secao-alteracoes' },
    { nome: 'Recursos', id: 'secao-recursos', sin: 'vida dano cura pv sanidade san esforco pe' },
    { nome: 'Termos da ficha', id: 'secao-termos', abrir: true },
    { nome: 'Verificações', id: 'verificacoes', abrir: true, sempre: true },
    { nome: 'Poderes para o próximo teste', id: 'livro-preparados' },
    { nome: 'Histórico de rolagens', id: 'rolagens-historico-titulo', sin: 'historico' }
  ];

  function normalizar(texto) {
    return String(texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  }

  function oculto(elemento) {
    return !elemento || Boolean(elemento.closest('[hidden]'));
  }

  /** Aparelho de toque puro (sem mouse): o teclado virtual não deve abrir sozinho. */
  function toqueGrosso() {
    return Boolean(window.matchMedia && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
  }

  /** Escolha de uma página: no computador, Resumo e Perícias já estão à vista e só recebem o foco. */
  function irPaginaEscolhida(id) {
    const pagina = paginaPorId(id);
    if (!pagina) return;
    if (emComputador() && !temAba(pagina)) {
      pular(id === 'resumo' ? 'vitais' : id);
      return;
    }
    ir(id, { foco: false });
    window.setTimeout(function () { focarPagina(id); }, 0);
  }

  /** Aciona um controle que já existe: o handler é o de sempre. */
  function acionar(id) {
    const botao = document.getElementById(id);
    if (botao) botao.click();
  }

  function acionarNoCombate(id) {
    ir('combate', { rolar: false, anunciar: false });
    acionar(id);
  }

  function nomeDaPaginaDe(elemento) {
    const dono = elemento && elemento.closest('[data-pagina]');
    const pagina = dono ? paginaPorId(dono.getAttribute('data-pagina')) : null;
    return pagina ? pagina.nome : '';
  }

  /** Perícia: abre Perícias e leva o foco ao botão de rolar, sem rolar o dado. */
  function irParaPericia(id) {
    const linha = refs.ficha.querySelector('[data-pericia="' + id + '"]');
    const botao = linha ? linha.querySelector('[data-rolar-pericia]') : null;
    if (!botao) return;
    mostrarPaginaDe(botao);
    botao.scrollIntoView({ behavior: reduzMovimento() ? 'auto' : 'smooth', block: 'center' });
    try {
      botao.focus({ preventScroll: true });
    } catch (erro) {
      botao.focus();
    }
    realcar(linha);
  }

  function criarItem(grupo, nome, extra) {
    return Object.assign({ grupo: grupo, nome: nome, nota: '', sin: '', tecla: '', acao: null }, extra);
  }

  /** O índice desta abertura: depende da tela (a ficha só existe na ficha) e da ficha (regras ligadas, Worker, link). */
  function montarItens() {
    const itens = [];
    const naFicha = document.body.dataset.vista === 'ficha';
    const externa = naFicha && OP.fichas && OP.fichas.ehExterna && OP.fichas.ehExterna() ? (OP.nuvem.estado.externa || { origem: 'link' }) : null;
    if (naFicha) {
      PAGINAS.forEach(function (pagina, indice) {
        const selo = textoSelo(pagina);
        itens.push(criarItem('Páginas da ficha', pagina.nome, {
          nota: pagina.nota + (selo ? ' · ' + selo + (selo === '1' ? ' condição' : ' condições') : ''),
          tecla: String(indice + 1),
          paginaId: pagina.id,
          sin: pagina.id === 'resumo' ? 'vida dano cura pv sanidade san esforco pe vitais defesa testes'
            : pagina.id === 'rolagens' ? 'dados dado historico formula' : '',
          acao: function () { irPaginaEscolhida(pagina.id); }
        }));
      });
      SECOES.forEach(function (secao) {
        const elemento = document.getElementById(secao.id);
        if (!elemento || (!secao.sempre && oculto(elemento))) return;
        itens.push(criarItem('Seções da ficha', secao.nome, {
          nota: nomeDaPaginaDe(elemento),
          sin: secao.sin || '',
          acao: function () { irParaSecao(elemento, { realce: true, abrir: secao.abrir, verificacoes: secao.id === 'verificacoes' }); }
        }));
      });
      (OP.data && OP.data.pericias ? OP.data.pericias : []).forEach(function (pericia) {
        itens.push(criarItem('Perícias', pericia.nome, { acao: function () { irParaPericia(pericia.id); } }));
      });

      const acoes = [
        ['Descansar', { sin: 'dormir descanso', acao: function () { acionarNoCombate('botao-descansar'); } }],
        ['Passar rodada', { acao: function () { acionarNoCombate('cond-passar-rodada'); } }],
        ['Fim da cena', { acao: function () { acionarNoCombate('cond-fim-cena'); } }],
        ['Novo turno', { sin: 'pe no turno limite', acao: function () { acionarNoCombate('cena-novo-turno'); } }],
        ['Editar atributos', { sin: 'modo livre livre', acao: function () { if (!emComputador()) ir('resumo', { rolar: false, anunciar: false }); acionar('botao-editar-atributos'); } }],
        ['Editar perícias', { sin: 'modo livre livre', acao: function () { if (!emComputador()) ir('pericias', { rolar: false, anunciar: false }); acionar('botao-editar-pericias'); } }],
        ['Regras opcionais', { acao: function () { acionar('botao-regras-opcionais'); } }],
        ['Tema da ficha', { sin: 'tema cor', acao: function () { acionar('dossie-tema'); } }],
        ['Fontes', { sin: 'livros fonte', acao: function () { acionar('botao-fontes'); } }],
        ['Termos da ficha', { sin: 'glossario', acao: function () { irParaSecao(document.getElementById('secao-termos'), { realce: true, abrir: true }); } }],
        ['Compartilhar ficha', { sin: 'link', acao: function () { acionar('botao-compartilhar'); } }],
        ['Exportar ficha (.json)', { sin: 'salvar copia levar', acao: function () { acionar('botao-exportar-ficha'); } }],
        ['Baixar .md', { sin: 'markdown', acao: function () { acionar('botao-exportar-md'); } }],
        ['Imprimir / PDF', { sin: 'pdf papel', acao: function () { acionar('botao-imprimir'); } }]
      ];
      if (externa) {
        if (externa.origem === 'campanha') {
          acoes.push(['Voltar à campanha', { sin: 'sair fechar campanha mesa', acao: function () { acionar('faixa-compartilhada-sair'); } }]);
        } else {
          acoes.push(['Salvar uma cópia', { sin: 'copia', acao: function () { acionar('faixa-compartilhada-copia'); } }]);
          acoes.push(['Sair', { sin: 'fechar compartilhada', acao: function () { acionar('faixa-compartilhada-sair'); } }]);
        }
      } else {
        acoes.push(['Duplicar ficha', { sin: 'copia', acao: function () { OP.uiFichas.duplicarFicha(OP.fichas.idAtual()); } }]);
        acoes.push(['Excluir ficha', { sin: 'apagar', acao: function () { OP.uiFichas.excluirFicha(OP.fichas.idAtual()); } }]);
      }
      acoes.forEach(function (a) { itens.push(criarItem('Ações da ficha', a[0], a[1])); });
    }

    itens.push(criarItem('Dados', 'Nova ficha', { acao: function () { OP.uiFichas.novaFicha(); } }));
    itens.push(criarItem('Dados', 'Importar .json', { sin: 'arquivo', acao: function () { OP.uiFichas.escolherArquivo(); } }));
    itens.push(criarItem('Dados', 'Backup de todas', { sin: 'salvar copia levar exportar', acao: function () { OP.uiFichas.baixarBackup(); } }));

    itens.push(criarItem('Dossiê', 'Central', { acao: function () { OP.uiApp.irPara('central'); } }));
    itens.push(criarItem('Dossiê', 'Arquivo', { sin: 'fichas agentes', acao: function () { OP.uiApp.irPara('arquivo'); } }));
    if (OP.conta && OP.conta.estado.disponivel) itens.push(criarItem('Dossiê', 'Campanhas', { sin: 'mesa mestre convite jogadores campanha', acao: function () { OP.uiApp.irPara('campanhas'); } }));
    itens.push(criarItem('Dossiê', 'Aparência', { sin: 'tema cor fonte tamanho', acao: function () { OP.uiAparencia.abrirAparencia(busca.origem); } }));
    const conta = document.getElementById('botao-conta');
    if (conta && !conta.hidden) itens.push(criarItem('Dossiê', 'Conta', { sin: 'admin administracao entrar', acao: function () { conta.click(); } }));
    itens.push(criarItem('Dossiê', 'Sobre', { sin: 'versao', acao: function () { acionar('botao-sobre'); } }));
    itens.push(criarItem('Dossiê', 'Ajuda de teclado', { tecla: '?', sin: 'atalho atalhos tecla', acao: function () { OP.uiAparencia.abrirAjuda(busca.origem); } }));

    itens.forEach(function (item, i) {
      item.indice = i;
      item.chave = normalizar(item.nome);
      item.chaveSin = normalizar(item.sin);
    });
    return itens;
  }

  /** Nota de relevância (menor é melhor): nome igual à busca, nome no começo, começo de palavra do nome ou do sinônimo, meio do nome ou do sinônimo; -1 se não casa. */
  function pontuar(item, termos) {
    const nome = ' ' + item.chave;
    const sin = ' ' + item.chaveSin;
    if (item.chave === termos.join(' ')) return 0;
    let total = 0;
    for (let i = 0; i < termos.length; i++) {
      const termo = termos[i];
      let pontos;
      if (item.chave.indexOf(termo) === 0) pontos = 1;
      else if (nome.indexOf(' ' + termo) !== -1) pontos = 2;
      else if (sin.indexOf(' ' + termo) !== -1) pontos = 3;
      else return -1; // só começo de palavra: "vida" não acha Furtividade
      total += pontos;
    }
    return total;
  }

  function filtrar(consulta) {
    const termos = normalizar(consulta).split(' ').filter(Boolean);
    if (!termos.length) {
      return GRUPOS_IR_PARA.reduce(function (acc, grupo) {
        return acc.concat(busca.itens.filter(function (item) { return item.grupo === grupo; }));
      }, []);
    }
    // Frase inteira ("modo livre") também conta como um termo: casa o nome ou o sinônimo na ordem escrita
    const frase = termos.join(' ');
    return busca.itens
      .map(function (item) {
        let nota = pontuar(item, termos);
        if (termos.length > 1 && (item.chave.indexOf(frase) !== -1 || item.chaveSin.indexOf(frase) !== -1)) nota = Math.min(nota < 0 ? 99 : nota, 4);
        return { item: item, nota: nota };
      })
      .filter(function (r) { return r.nota >= 0; })
      .sort(function (a, b) { return a.nota - b.nota || a.item.indice - b.item.indice; })
      .map(function (r) { return r.item; });
  }

  function desenharLista(consulta) {
    const comBusca = Boolean(normalizar(consulta));
    busca.visiveis = filtrar(consulta);
    const lista = refs.irLista;
    lista.textContent = '';
    refs.irVazio.hidden = busca.visiveis.length > 0;
    lista.hidden = busca.visiveis.length === 0;
    const mostrarTecla = !toqueGrosso();
    let grupoAtual = null;
    let caixa = null;
    busca.visiveis.forEach(function (item, posicao) {
      // Sem busca: um grupo por cabeçalho (A.6). Com busca: uma lista só, por relevância, e o grupo vai à direita
      if (!caixa || (!comBusca && item.grupo !== grupoAtual)) {
        grupoAtual = item.grupo;
        caixa = criar('div', 'ir-para__grupo');
        caixa.setAttribute('role', 'group');
        if (comBusca) {
          caixa.setAttribute('aria-label', 'Resultados');
        } else {
          const titulo = criar('p', 'ir-para__grupo-titulo', item.grupo);
          titulo.id = 'ir-para-grupo-' + GRUPOS_IR_PARA.indexOf(item.grupo);
          caixa.setAttribute('aria-labelledby', titulo.id);
          caixa.appendChild(titulo);
        }
        lista.appendChild(caixa);
      }
      const opcao = criar('div', 'ir-para__opcao');
      opcao.id = 'ir-para-op-' + posicao;
      opcao.setAttribute('role', 'option');
      opcao.setAttribute('aria-selected', 'false');
      opcao.setAttribute('data-posicao', String(posicao));
      if (item.paginaId) opcao.setAttribute('data-ir-pagina', item.paginaId);
      const texto = criar('span', 'ir-para__texto');
      texto.appendChild(criar('span', 'ir-para__nome', item.nome));
      if (item.nota) texto.appendChild(criar('small', 'ir-para__nota', item.nota));
      opcao.appendChild(texto);
      const lado = criar('span', 'ir-para__lado');
      if (comBusca) lado.appendChild(criar('span', 'ir-para__grupo-tag', item.grupo));
      if (item.tecla && mostrarTecla) lado.appendChild(criar('kbd', 'ir-para__tecla', item.tecla));
      if (item.tecla) opcao.setAttribute('aria-keyshortcuts', item.tecla);
      opcao.appendChild(lado);
      caixa.appendChild(opcao);
    });
    definirAtivo(busca.visiveis.length ? 0 : -1, false);
  }

  function definirAtivo(posicao, rolar) {
    busca.ativo = posicao;
    Array.prototype.forEach.call(refs.irLista.querySelectorAll('[role="option"]'), function (opcao) {
      const eleita = Number(opcao.getAttribute('data-posicao')) === posicao;
      opcao.setAttribute('aria-selected', eleita ? 'true' : 'false');
      if (eleita) {
        refs.irCampo.setAttribute('aria-activedescendant', opcao.id);
        if (rolar) opcao.scrollIntoView({ block: 'nearest' });
      }
    });
    if (posicao < 0) refs.irCampo.removeAttribute('aria-activedescendant');
  }

  /** O texto da contagem (B.9.12): na hora ao abrir; 500 ms depois da última tecla ao digitar. */
  function escreverContagem(adiar) {
    window.clearTimeout(busca.temporizador);
    const escrever = function () {
      const n = busca.visiveis.length;
      const total = busca.itens.length;
      const texto = !n ? 'Nenhum destino com esse nome' : n === total ? total + ' destinos' : n + ' de ' + total + ' destinos';
      if (refs.irContagem.textContent !== texto) refs.irContagem.textContent = texto;
    };
    if (adiar) busca.temporizador = window.setTimeout(escrever, 500);
    else escrever();
  }

  function aoDigitarIrPara() {
    desenharLista(refs.irCampo.value);
    escreverContagem(true);
  }

  /** Fecha o Ir para e, depois que o foco voltou a quem abriu, executa a entrada (o handler é o de sempre). */
  function escolherIrPara(posicao) {
    const item = busca.visiveis[posicao];
    if (!item || !item.acao) return;
    refs.dialogo.addEventListener('close', function () { item.acao(); }, { once: true });
    refs.dialogo.close();
  }

  function aoTeclarIrPara(evento) {
    const n = busca.visiveis.length;
    if (evento.key === 'ArrowDown' || evento.key === 'ArrowUp') {
      evento.preventDefault();
      if (n) definirAtivo((busca.ativo + (evento.key === 'ArrowDown' ? 1 : -1) + n) % n, true);
    } else if (evento.key === 'Enter') {
      evento.preventDefault();
      if (busca.ativo >= 0) escolherIrPara(busca.ativo);
    } else if (evento.key === 'Escape' && refs.irCampo.value) {
      // Esc limpa a busca; só o segundo fecha o diálogo
      evento.preventDefault();
      limparBuscaIrPara();
    }
  }

  function limparBuscaIrPara() {
    refs.irCampo.value = '';
    desenharLista('');
    escreverContagem(false);
    refs.irCampo.focus();
  }

  /**
   * Abre o Ir para. quemAbriu: quem recebe o foco ao fechar (padrão: o foco atual).
   * opcoes.teclado: aberto por tecla (Ctrl K, "/"): a busca recebe o foco mesmo num aparelho de toque.
   */
  function abrirIrPara(quemAbriu, opcoes) {
    if (!refs.dialogo || !refs.irCampo) return false;
    if (refs.dialogo.open) {
      refs.irCampo.focus();
      return true;
    }
    if (document.querySelector('dialog[open]')) return false;
    busca.origem = quemAbriu || document.activeElement;
    busca.itens = montarItens();
    refs.irCampo.value = '';
    desenharLista('');
    escreverContagem(false);
    if (!OP.ui.abrirDialogo || !OP.ui.abrirDialogo(refs.dialogo, busca.origem)) return false;
    refs.irLista.scrollTop = 0;
    // No toque o teclado virtual não abre sozinho; com mouse e teclado físico a busca já recebe o foco
    if ((opcoes && opcoes.teclado) || !toqueGrosso()) refs.irCampo.focus();
    return true;
  }

  function montarIrPara() {
    refs.irCampo = document.getElementById('ir-para-campo');
    refs.irLista = document.getElementById('ir-para-lista');
    refs.irVazio = document.getElementById('ir-para-vazio');
    refs.irContagem = document.getElementById('ir-para-contagem');
    if (!refs.dialogo || !refs.irCampo || !refs.irLista) return;
    refs.irCampo.addEventListener('input', aoDigitarIrPara);
    refs.irCampo.addEventListener('keydown', aoTeclarIrPara);
    refs.irLista.addEventListener('click', function (evento) {
      const opcao = evento.target.closest('[role="option"]');
      if (opcao) escolherIrPara(Number(opcao.getAttribute('data-posicao')));
    });
    refs.irLista.addEventListener('mousemove', function (evento) {
      const opcao = evento.target.closest('[role="option"]');
      const posicao = opcao ? Number(opcao.getAttribute('data-posicao')) : -1;
      if (posicao >= 0 && posicao !== busca.ativo) definirAtivo(posicao, false);
    });
    document.getElementById('ir-para-limpar').addEventListener('click', limparBuscaIrPara);
    // Esc com texto na busca (o navegador pode pedir o cancelamento antes da tecla): só limpa
    refs.dialogo.addEventListener('cancel', function (evento) {
      if (refs.irCampo.value) {
        evento.preventDefault();
        limparBuscaIrPara();
      }
    });
    refs.dialogo.addEventListener('close', function () { window.clearTimeout(busca.temporizador); });
    // O botão da barra (computador) e a lupa do topo (celular e tablet)
    const barra = document.getElementById('botao-ir-para');
    if (barra) barra.addEventListener('click', function () { abrirIrPara(barra); });
    Array.prototype.forEach.call(document.querySelectorAll('[data-ir-para-lupa]'), function (lupa) {
      lupa.addEventListener('click', function () { abrirIrPara(lupa); });
    });
  }

  function montar() {
    refs.ficha = document.getElementById('ficha');
    refs.abas = document.getElementById('abas-paginas');
    refs.paginas = document.getElementById('paginas');
    refs.dialogo = document.getElementById('dialogo-paginas');
    refs.gaveta = document.getElementById('dialogo-rolagens');
    refs.navRolagens = document.getElementById('nav-base-rolagens');
    if (!refs.ficha || !refs.abas) return;

    montarAbas();

    refs.abas.addEventListener('click', function (evento) {
      const aba = evento.target.closest('[data-ir-pagina]');
      if (aba) ir(aba.getAttribute('data-ir-pagina'), { anunciar: false });
    });
    refs.abas.addEventListener('keydown', aoTeclarNasAbas);
    refs.abas.addEventListener('scroll', marcarBordasDasAbas, { passive: true });
    window.addEventListener('resize', marcarBordasDasAbas);
    refs.voltar = document.getElementById('rolagens-voltar');
    if (refs.voltar) refs.voltar.addEventListener('click', function () { if (estado.anterior) ir(estado.anterior, { foco: false }); });
    const avisoClasse = document.getElementById('aviso-classe');
    if (avisoClasse) avisoClasse.addEventListener('click', function () {
      const campo = mostrarPaginaDe('campo-classe');
      if (!campo) return;
      campo.scrollIntoView({ behavior: 'auto', block: 'center' });
      campo.focus();
    });
    const trilhoAgente = document.getElementById('trilho-agente');
    if (trilhoAgente) trilhoAgente.addEventListener('click', function () { ir('agente', { foco: true }); });
    if (refs.navRolagens) refs.navRolagens.addEventListener('click', function () { ir('rolagens', { origem: refs.navRolagens }); });
    if (refs.gaveta) {
      // O evento "close" é assíncrono: fechar por código devolve o nó na hora (o Esc e o fundo passam pelo evento)
      const fecharGaveta = refs.gaveta.close.bind(refs.gaveta);
      refs.gaveta.close = function (retorno) {
        fecharGaveta(retorno);
        devolverRolagens();
      };
      refs.gaveta.addEventListener('close', devolverRolagens);
      refs.gaveta.addEventListener('click', function (evento) {
        if (evento.target === refs.gaveta || evento.target.closest('[data-fechar-dialogo]')) refs.gaveta.close();
      });
    }
    refs.dialogo.addEventListener('click', function (evento) {
      if (evento.target.closest('[data-fechar-dialogo]') || evento.target === refs.dialogo) refs.dialogo.close();
    });

    consulta = window.matchMedia ? window.matchMedia('(min-width: ' + LARGURA_COMPUTADOR + 'px)') : null;
    if (consulta) {
      const aoMudar = function () {
        if (consulta.matches && refs.gaveta && refs.gaveta.open) refs.gaveta.close(); // virou computador: a gaveta dá lugar à aba/coluna
        aplicar();
      };
      if (consulta.addEventListener) consulta.addEventListener('change', aoMudar);
      else if (consulta.addListener) consulta.addListener(aoMudar);
      consultaTres = window.matchMedia('(min-width: ' + LARGURA_TRES_COLUNAS + 'px)');
      consultaQuatro = window.matchMedia('(min-width: ' + LARGURA_QUATRO_COLUNAS + 'px)');
      [consultaTres, consultaQuatro].forEach(function (c) {
        if (c.addEventListener) c.addEventListener('change', aoMudar);
        else if (c.addListener) c.addListener(aoMudar);
      });
    }

    montarIrPara();
    ligarGesto();

    Array.prototype.forEach.call(document.querySelectorAll('[data-pular]'), function (link) {
      link.addEventListener('click', function (evento) {
        evento.preventDefault(); // não mexe no #hash (ele guarda a rota)
        pular(link.getAttribute('data-pular'));
      });
    });
    document.addEventListener('keydown', aoTeclarNaFicha);

    // A legenda dos ícones é um balão: fecha ao clicar fora ou com Esc
    document.addEventListener('click', function (evento) {
      Array.prototype.forEach.call(document.querySelectorAll('.legenda-ic[open]'), function (d) {
        if (!d.contains(evento.target)) d.open = false;
      });
    });
    document.addEventListener('keydown', function (evento) {
      if (evento.key !== 'Escape') return;
      Array.prototype.forEach.call(document.querySelectorAll('.legenda-ic[open]'), function (d) {
        d.open = false;
        const resumo = d.querySelector('summary');
        if (resumo) resumo.focus();
      });
    });

    // Indício de "tem mais embaixo": as zonas que rolam por dentro ganham um esmaecido no pé
    // (a partir de 1600 px as páginas rolam cada uma por dentro, porque Rolagens vira coluna; as demais ficam como estavam)
    const rolantes = [refs.ficha.querySelector('.zona--esq'), refs.ficha.querySelector('.zona--per'), refs.paginas]
      .concat(Array.prototype.slice.call(refs.ficha.querySelectorAll('.pagina-painel'))).filter(Boolean);
    function marcarRolagem(elemento) {
      const mais = elemento.scrollTop + elemento.clientHeight < elemento.scrollHeight - 6;
      if (elemento.getAttribute('data-mais') !== String(mais)) elemento.setAttribute('data-mais', String(mais));
      // Mais conteúdo acima (sombra de continuação no topo, P-32)
      const acima = elemento.scrollTop > 6;
      if (elemento.hasAttribute('data-acima') !== acima) elemento.toggleAttribute('data-acima', acima);
    }
    rolantes.forEach(function (elemento) {
      elemento.addEventListener('scroll', function () { marcarRolagem(elemento); }, { passive: true });
      if ('ResizeObserver' in window) {
        const obs = new ResizeObserver(function () { marcarRolagem(elemento); });
        obs.observe(elemento);
        Array.prototype.forEach.call(elemento.children, function (filho) { obs.observe(filho); });
      }
    });

    // Imprimir: as seções recolhidas (Defesa) abrem para sair no papel; depois voltam como estavam
    let abertasAntes = [];
    window.addEventListener('beforeprint', function () {
      abertasAntes = Array.prototype.filter.call(document.querySelectorAll('details.defesa-detalhes'), function (d) { return d.open; });
      Array.prototype.forEach.call(document.querySelectorAll('details.defesa-detalhes'), function (d) { d.open = true; });
    });
    window.addEventListener('afterprint', function () {
      Array.prototype.forEach.call(document.querySelectorAll('details.defesa-detalhes'), function (d) { d.open = abertasAntes.indexOf(d) !== -1; });
    });

    // O número de condições ativas aparece na aba/índice de Combate
    OP.ui.registrarExtensao({
      desenhar: function (ficha) {
        const total = ficha && ficha.condicoes && Array.isArray(ficha.condicoes.ativas) ? ficha.condicoes.ativas.length : 0;
        if (total !== estado.condicoes) {
          estado.condicoes = total;
          aplicar();
        }
      }
    });

    aplicar();
  }

  OP.uiPaginas = {
    montar: montar,
    ir: ir,
    irParaSecao: irParaSecao,
    abrirIrPara: abrirIrPara,
    mostrarPaginaDe: mostrarPaginaDe,
    visivel: visivel,
    atual: atual,
    paginas: PAGINAS
  };
})(window.OP);
