/* ==========================================================================
   js/ui-app.js — navegação entre as telas e avisos rápidos (OP.uiApp)
   --------------------------------------------------------------------------
   Rotas (no #hash, funcionam em file:// e no botão Voltar do navegador):
   - #/central        Central de operações (tela inicial)
   - #/arquivo        Arquivo de agentes (biblioteca de fichas)
   - #/ficha/<id>     abre a ficha <id> (OP.fichas.abrir) e mostra a ficha
   - #/ficha          a ficha aberta
   - #/compartilhada/<token>  a ficha de um link de compartilhamento (js/nuvem.js; só na memória)
   - #/campanhas      lista de campanhas (js/ui-campanhas.js; só com o Worker e a conta)
   - #/campanha/<id>  uma campanha; #/campanha/<id>/ficha/<ref> uma ficha dela, só para ler
   - #/convite/<token>  o link de convite de uma campanha
   Âncoras comuns (ex.: #secao-pericias) não são rotas e são ignoradas.
   A tela ativa fica em <body data-vista="...">; o CSS mostra só ela.
   Avisos rápidos: OP.uiApp.aviso('ok'|'aviso'|'erro', texto) — sempre por
   textContent (nomes de fichas podem vir de arquivos importados).
   ========================================================================== */
window.OP = window.OP || {};

(function (OP) {
  'use strict';

  const VISTAS = ['central', 'arquivo', 'campanhas', 'campanha', 'ficha'];
  const TITULOS = {
    central: 'Central de Operações · Dossiê',
    arquivo: 'Arquivo de agentes · Dossiê',
    campanhas: 'Campanhas · Dossiê',
    campanha: 'Campanha · Dossiê' // js/ui-campanhas.js põe o nome da campanha depois de carregar
  };
  const ID_CAMPANHA = /^[0-9a-f]{32}$/;
  const TOKEN_CONVITE = /^[0-9a-f]{48}$/;
  const REF_FICHA = /^[1-9][0-9]{0,11}$/;
  const DURACAO_AVISO = { ok: 4500, aviso: 6500, erro: 8000 };
  const LARGURA_COMPUTADOR = 1024; // px: a partir daqui o Último resultado fica na coluna da ficha; abaixo, na faixa de avisos (B.9.11)
  const REDUCAO_TECLADO = 150; // px: quanto a altura visível precisa encolher para valer como teclado virtual (C.3)

  const refs = {};
  const ouvintes = [];

  /**
   * Menos movimento? A escolha do usuário em "Aparência" (data-movimento: "nao" reduz,
   * "sim" mantém) vale mais que o pedido do sistema (prefers-reduced-motion).
   */
  function reduzMovimento() {
    const escolha = document.documentElement.getAttribute('data-movimento');
    if (escolha === 'nao') return true;
    if (escolha === 'sim') return false;
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ------------------------------------------------------------------------
     Rotas
     ------------------------------------------------------------------------ */

  /** Rota do #hash: { vista, id } ou null se o hash não é uma rota (âncora). */
  function lerRota(hash) {
    const texto = typeof hash === 'string' ? hash : window.location.hash;
    if (!texto || texto === '#' || texto === '#/') return { vista: 'central', id: null };
    if (texto.indexOf('#/') !== 0) return null;
    const partes = texto.slice(2).split('/');
    if (partes[0] === 'compartilhada') return { vista: 'ficha', id: null, token: partes[1] || '' };
    if (partes[0] === 'campanhas') return { vista: 'campanhas', id: null };
    if (partes[0] === 'campanha') {
      if (!ID_CAMPANHA.test(partes[1] || '')) return { vista: 'campanhas', id: null, invalida: true };
      if (partes.length === 2) return { vista: 'campanha', id: null, campanha: partes[1] };
      if (partes.length === 4 && partes[2] === 'ficha' && REF_FICHA.test(partes[3])) return { vista: 'ficha', id: null, campanha: partes[1], ref: partes[3] };
      return { vista: 'campanhas', id: null, invalida: true };
    }
    if (partes[0] === 'convite') {
      return TOKEN_CONVITE.test(partes[1] || '') && partes.length === 2
        ? { vista: 'campanha', id: null, convite: partes[1] }
        : { vista: 'campanhas', id: null, invalida: true };
    }
    const vista = VISTAS.indexOf(partes[0]) !== -1 ? partes[0] : 'central';
    let id = null;
    if (vista === 'ficha' && partes[1]) {
      try {
        id = decodeURIComponent(partes[1]);
      } catch (erro) {
        id = null;
      }
    }
    return { vista: vista, id: id };
  }

  function hashDe(vista, id) {
    if (vista === 'campanha' && id) return '#/campanha/' + id;
    return vista === 'ficha' && id ? '#/ficha/' + encodeURIComponent(id) : '#/' + vista;
  }

  /** Troca o hash sem criar uma entrada nova no histórico. */
  function substituirHash(hash) {
    if (window.location.hash === hash) return;
    try {
      window.history.replaceState(null, '', hash);
    } catch (erro) {
      window.location.replace(hash);
    }
  }

  /**
   * Vai para uma tela. opcoes.substituir: sem entrada nova no histórico;
   * opcoes.focar: id do elemento que recebe o foco quando a tela aparecer
   * (senão, o título da tela). Se o hash já é esse, aplica direto (o
   * evento hashchange não viria).
   */
  function irPara(vista, id, opcoes) {
    const o = opcoes || {};
    refs.focoPendente = o.focar || null;
    const hash = hashDe(vista, id);
    if (window.location.hash === hash) {
      aplicarRota();
      return;
    }
    if (o.substituir) {
      substituirHash(hash);
      aplicarRota();
    } else {
      window.location.hash = hash;
    }
  }

  /**
   * Abre na tela a ficha de outra pessoa (link de compartilhamento ou campanha; assíncrono: vem do servidor).
   * chave: identifica o que está sendo aberto; abrir(): devolve { ok, erro?, redirecionar? }; falhou: o que fazer se não abriu.
   */
  function abrirExterna(chave, abrir, falhou) {
    const atual = OP.nuvem.estado.externa;
    if (OP.fichas.ehExterna() && atual && atual.chave === chave) {
      mostrarVista('ficha');
      return;
    }
    refs.abrindoExterna = chave;
    if (!document.body.dataset.vista) mostrarVista('central'); // enquanto a ficha carrega
    abrir().then(function (r) {
      if (refs.abrindoExterna !== chave) return; // a pessoa já foi para outra tela
      refs.abrindoExterna = null;
      if (!r.ok) {
        aviso('erro', r.erro);
        falhou();
        return;
      }
      if (r.redirecionar) { // é uma ficha da própria pessoa que já está neste navegador
        substituirHash(hashDe('ficha', r.redirecionar));
        aplicarRota();
        return;
      }
      mostrarVista('ficha');
    });
  }

  /** Aplica a rota atual: abre a ficha pedida, se for o caso, e mostra a tela. */
  function aplicarRota() {
    const rota = lerRota();
    if (!rota) return; // âncora dentro da página: não muda de tela

    if (rota.token !== undefined) {
      abrirExterna(rota.token, function () { return OP.nuvem.abrirLink(rota.token); }, function () {
        substituirHash('#/central');
        mostrarVista('central');
      });
      return;
    }
    if (rota.campanha && rota.ref) {
      abrirExterna(rota.campanha + '/' + rota.ref, function () { return OP.nuvem.abrirFichaDeCampanha(rota.campanha, rota.ref); }, function () {
        substituirHash(hashDe('campanha', rota.campanha));
        aplicarRota();
      });
      return;
    }
    refs.abrindoExterna = null;
    if (OP.fichas.ehExterna()) OP.nuvem.sairDoLink(); // saiu da ficha de um link: volta a ficha daqui

    if (rota.invalida) {
      aviso('erro', 'Este endereço de campanha não é válido.');
      substituirHash('#/campanhas');
      mostrarVista('campanhas');
      return;
    }
    if (rota.vista === 'campanhas' || rota.vista === 'campanha') {
      if (OP.uiCampanhas) OP.uiCampanhas.mostrar(rota);
      mostrarVista(rota.vista);
      return;
    }

    if (rota.vista === 'ficha') {
      if (rota.id && rota.id !== OP.fichas.idAtual()) {
        const resultado = OP.fichas.abrir(rota.id);
        if (!resultado.ok) {
          aviso('erro', resultado.erro);
          substituirHash('#/arquivo');
          mostrarVista('arquivo');
          return;
        }
      }
      // Sem nenhuma ficha salva (só o rascunho em branco): volta para a Central.
      if (OP.fichas.ehRascunho()) {
        substituirHash('#/central');
        mostrarVista('central');
        return;
      }
      substituirHash(hashDe('ficha', OP.fichas.idAtual()));
    }
    mostrarVista(rota.vista);
  }

  /* ------------------------------------------------------------------------
     Telas
     ------------------------------------------------------------------------ */

  function atualizarNav() {
    const vista = document.body.dataset.vista === 'campanha' ? 'campanhas' : document.body.dataset.vista; // a campanha também acende o item Campanhas
    refs.itensNav.forEach(function (item) {
      if (item.dataset.rota === vista) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
    const semFicha = OP.fichas.ehRascunho();
    const externa = OP.fichas.ehExterna() ? OP.nuvem.estado.externa : null;
    const hrefFicha = externa ? externa.rota : semFicha ? '#/ficha' : hashDe('ficha', OP.fichas.idAtual());
    refs.navFicha.hidden = semFicha;
    refs.navFicha.setAttribute('href', hrefFicha);
    // Navegação inferior: Ficha e Rolagens somem sem ficha
    if (refs.baseFicha) {
      refs.baseFicha.hidden = semFicha;
      refs.baseFicha.setAttribute('href', hrefFicha);
    }
    if (refs.baseRolagens) refs.baseRolagens.hidden = semFicha;
  }

  function atualizarTitulo(vista) {
    if (vista === 'ficha') {
      const ficha = OP.state.ficha;
      const nome = ficha && ficha.identificacao ? String(ficha.identificacao.nome || '').trim() : '';
      document.title = (nome || 'Sem nome') + ' — Ficha Ordem Paranormal';
    } else {
      document.title = TITULOS[vista] || TITULOS.central;
    }
  }

  /** Põe o foco no começo da tela nova (leitores de tela anunciam a troca). */
  function focarTela(vista) {
    const pedido = refs.focoPendente ? document.getElementById(refs.focoPendente) : null;
    refs.focoPendente = null;
    const alvo = pedido || document.querySelector('[data-vista-id="' + vista + '"] [data-foco-tela]') ||
      document.getElementById('conteudo');
    if (!alvo) return;
    try {
      alvo.focus({ preventScroll: true });
    } catch (erro) {
      alvo.focus();
    }
  }

  /** Troca de fato (sem animação). Sempre aplica a tela pedida por último. */
  function trocarVista(vista) {
    const anterior = document.body.dataset.vista;
    document.body.dataset.vista = vista;
    document.documentElement.dataset.vista = vista; // o CSS do <html> (âncoras) depende da tela
    atualizarNav();
    atualizarTitulo(vista);
    if (anterior !== vista || refs.focoPendente) {
      window.scrollTo(0, 0);
      if (refs.principal) refs.principal.scrollTop = 0; // no computador Central e Arquivo rolam dentro de #app-rolagem
      // Na abertura da página o foco não é tirado do começo do documento: o primeiro Tab vai para "Ir para o conteúdo"
      if (refs.prontos || refs.focoPendente) focarTela(vista);
    }
    ouvintes.forEach(function (funcao) { funcao(vista, anterior); });
  }

  /**
   * Mostra uma tela, com uma passagem curta quando o navegador permite
   * (View Transitions). Nunca duas passagens ao mesmo tempo: durante uma,
   * a troca seguinte é direta. A troca acontece mesmo se o navegador
   * atrasar a passagem (reserva de 300 ms).
   */
  function mostrarVista(vista) {
    const anterior = document.body.dataset.vista;
    refs.vistaPedida = vista;
    const raiz = document.documentElement;
    const animar = anterior !== vista && refs.prontos && !refs.emTransicao && !raiz.dataset.transicao &&
      !reduzMovimento() && typeof document.startViewTransition === 'function' && document.visibilityState === 'visible';
    if (!animar) {
      trocarVista(vista);
      return;
    }

    const marca = anterior + '-' + vista;
    let feita = false;
    const aplicar = function () {
      if (feita) return;
      feita = true;
      trocarVista(refs.vistaPedida);
    };
    refs.emTransicao = true;
    raiz.dataset.transicao = marca;
    const reserva = setTimeout(aplicar, 300);
    const terminar = function () {
      clearTimeout(reserva);
      aplicar();
      refs.emTransicao = false;
      if (raiz.dataset.transicao === marca) delete raiz.dataset.transicao;
    };
    try {
      document.startViewTransition(aplicar).finished.then(terminar, terminar);
    } catch (erro) {
      terminar();
    }
  }

  function vistaAtual() {
    return document.body.dataset.vista;
  }

  /** fn(vista, anterior) a cada troca de tela. */
  function aoTrocarVista(funcao) {
    ouvintes.push(funcao);
  }

  /* ------------------------------------------------------------------------
     Avisos rápidos (toasts)
     ------------------------------------------------------------------------ */

  /** Em todas as larguras os avisos moram na faixa de avisos, um por vez (B.9.11). */
  function emFaixaDeAvisos() {
    return true;
  }

  /** O que está na faixa agora: o aviso visível (fora da fila e da saída). */
  function avisoVisivel() {
    return refs.avisos ? refs.avisos.querySelector('.aviso-app:not([data-saindo="sim"]):not([data-fila="sim"])') : null;
  }

  /**
   * Com um aviso na faixa o Último resultado sai com `hidden` (nenhum controle fica por baixo do aviso, B.9.11 aceite 3);
   * quando o aviso sai, volta. Um aviso com ação mostra "Desfazer (n)" quando há mais de um com ação (fila).
   */
  function sincronizarFaixa() {
    if (refs.resultado) refs.resultado.hidden = Boolean(avisoVisivel()) && refs.resultado.parentNode === refs.faixa;
    const comAcao = refs.avisos ? refs.avisos.querySelectorAll('.aviso-app:not([data-saindo="sim"]) .aviso-app__acao') : [];
    Array.prototype.forEach.call(comAcao, function (botao) {
      const base = botao.getAttribute('data-rotulo') || botao.textContent;
      botao.setAttribute('data-rotulo', base);
      const visivel = !botao.closest('[data-fila="sim"]');
      const texto = visivel && comAcao.length > 1 ? base + ' (' + comAcao.length + ')' : base;
      if (botao.textContent !== texto) botao.textContent = texto;
    });
  }

  function fecharAviso(item) {
    if (!item || item.dataset.saindo === 'sim') return;
    item.dataset.saindo = 'sim';
    clearTimeout(Number(item.dataset.temporizador));
    if (typeof item._aoFechar === 'function') item._aoFechar();
    sincronizarFaixa();
    const remover = function () {
      const pai = item.parentNode;
      if (pai) pai.removeChild(item);
      mostrarDaFila();
      sincronizarFaixa();
    };
    if (reduzMovimento()) remover();
    else setTimeout(remover, 220);
  }

  /** Faixa do computador: o aviso com ação que foi coberto por outro com ação volta quando o atual sai. */
  function mostrarDaFila() {
    if (!refs.avisos || !emFaixaDeAvisos()) return;
    if (refs.avisos.querySelector('.aviso-app:not([data-saindo="sim"]):not([data-fila="sim"])')) return;
    const proximo = refs.avisos.querySelector('.aviso-app[data-fila="sim"]:not([data-saindo="sim"])');
    if (!proximo) return;
    proximo.removeAttribute('data-fila');
    clearTimeout(Number(proximo.dataset.temporizador));
    proximo.dataset.temporizador = String(setTimeout(function () { fecharAviso(proximo); }, 6500));
  }

  /**
   * Mostra um aviso curto no canto da tela. tipo: 'ok' | 'aviso' | 'erro'.
   * opcoes.acao: { rotulo, fazer } — um botão (ex.: "Abrir").
   */
  function aviso(tipo, texto, opcoes) {
    if (!refs.avisos || !texto) return null;
    const o = opcoes || {};
    const t = DURACAO_AVISO[tipo] ? tipo : 'ok';
    const comAcao = Boolean(o.acao && typeof o.acao.fazer === 'function');
    // Faixa do computador (B.9.11): um aviso por vez. Um aviso com ação só é substituído por outro com ação;
    // o novo sem ação, nesse caso, é só anunciado.
    if (emFaixaDeAvisos() && !comAcao && refs.avisos.querySelector('.aviso-app:not([data-saindo="sim"]):not([data-fila="sim"]) .aviso-app__acao')) {
      anunciar(String(texto));
      return null;
    }
    const item = document.createElement('div');
    item.className = 'aviso-app aviso-app--' + t;
    item.setAttribute('role', 'status'); // role="alert" fica só para Morrendo, Enlouquecendo e erro de armazenamento

    const marca = document.createElement('span');
    marca.className = 'aviso-app__marca';
    marca.setAttribute('aria-hidden', 'true');
    item.appendChild(marca);

    const corpo = document.createElement('p');
    corpo.className = 'aviso-app__texto';
    // Avisos começam com "Aviso:" (nada só por cor)
    corpo.textContent = t === 'aviso' && !/^aviso:/i.test(String(texto)) ? 'Aviso: ' + String(texto) : String(texto);
    item.appendChild(corpo);

    if (o.acao && typeof o.acao.fazer === 'function') {
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'aviso-app__acao';
      botao.textContent = o.acao.rotulo || 'Abrir';
      botao.addEventListener('click', function () {
        o.acao.fazer();
        fecharAviso(item);
      });
      item.appendChild(botao);
    }

    const fechar = document.createElement('button');
    fechar.type = 'button';
    fechar.className = 'aviso-app__fechar';
    fechar.setAttribute('aria-label', 'Fechar aviso');
    const iconeFechar = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    iconeFechar.setAttribute('class', 'icone-ui');
    iconeFechar.setAttribute('aria-hidden', 'true');
    iconeFechar.setAttribute('focusable', 'false');
    const usoFechar = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    usoFechar.setAttribute('href', '#ic-fechar');
    iconeFechar.appendChild(usoFechar);
    fechar.appendChild(iconeFechar);
    fechar.addEventListener('click', function () { fecharAviso(item); });
    item.appendChild(fechar);

    if (emFaixaDeAvisos()) {
      // O que está na faixa sai (ou, se tem ação, espera a vez); o novo ocupa a faixa inteira
      Array.prototype.forEach.call(refs.avisos.querySelectorAll('.aviso-app:not([data-saindo="sim"]):not([data-fila="sim"])'), function (atual) {
        if (atual.querySelector('.aviso-app__acao') && comAcao) {
          atual.setAttribute('data-fila', 'sim');
          clearTimeout(Number(atual.dataset.temporizador));
        } else {
          fecharAviso(atual);
        }
      });
    }
    if (typeof o.aoFechar === 'function') item._aoFechar = o.aoFechar; // ex.: a remoção desfazível acaba junto com o aviso
    refs.avisos.appendChild(item);
    sincronizarFaixa();

    const duracao = Number(o.duracao) > 0 ? Number(o.duracao) : DURACAO_AVISO[t];
    item.dataset.temporizador = String(setTimeout(function () { fecharAviso(item); }, duracao));
    // Passar o mouse ou focar segura o aviso na tela
    item.addEventListener('mouseenter', function () { clearTimeout(Number(item.dataset.temporizador)); });
    item.addEventListener('focusin', function () { clearTimeout(Number(item.dataset.temporizador)); });
    item.addEventListener('mouseleave', function () {
      item.dataset.temporizador = String(setTimeout(function () { fecharAviso(item); }, 2500));
    });
    return item;
  }

  /**
   * Anuncia um texto para leitores de tela na região aria-live única e
   * invisível (#anunciador): rolagens, descanso, rodadas, condições, Desfazer.
   * O texto some e volta para o mesmo aviso ser lido de novo se repetir.
   */
  function anunciar(texto) {
    const regiao = refs.anunciador || document.getElementById('anunciador');
    if (!regiao || !texto) return;
    refs.anunciador = regiao;
    regiao.textContent = '';
    clearTimeout(refs.timerAnuncio);
    refs.timerAnuncio = setTimeout(function () { regiao.textContent = String(texto); }, 60);
  }

  /* ------------------------------------------------------------------------
     Montagem
     ------------------------------------------------------------------------ */

  /**
   * Status de salvamento em repouso: mora na faixa de avisos em todas as larguras (A.5, B.9.10). O mesmo nó vai da barra
   * para a faixa, então quem o preenche (js/ui-fichas.js) não muda.
   */
  function posicionarStatus() {
    const status = document.getElementById('status-salvamento');
    const faixa = document.getElementById('faixa-avisos');
    if (!status || !faixa) return;
    if (status.parentNode !== faixa) faixa.insertBefore(status, faixa.firstChild);
  }

  /**
   * Último resultado de rolagem (B.9.11): no computador fica na coluna da ficha; em ≤ 1023 px o mesmo nó vai para a faixa de
   * avisos (com o botão "Histórico", que abre a gaveta Rolagens) e volta quando a janela passa de 1024 px.
   */
  function posicionarResultado() {
    const caixa = refs.resultado;
    if (!caixa || !refs.faixa) return;
    const celular = !(refs.consultaComputador && refs.consultaComputador.matches);
    const botao = document.getElementById('rr-detalhes');
    if (celular && caixa.parentNode !== refs.faixa) {
      refs.marcaResultado = document.createComment('resultado-rapido');
      caixa.parentNode.insertBefore(refs.marcaResultado, caixa);
      refs.faixa.insertBefore(caixa, refs.faixa.querySelector('.status-salvamento'));
    } else if (!celular && caixa.parentNode === refs.faixa && refs.marcaResultado && refs.marcaResultado.parentNode) {
      refs.marcaResultado.parentNode.insertBefore(caixa, refs.marcaResultado);
      refs.marcaResultado.parentNode.removeChild(refs.marcaResultado);
      refs.marcaResultado = null;
      caixa.hidden = false;
    }
    if (botao) {
      const texto = celular ? 'Histórico' : 'Detalhes';
      if (botao.textContent !== texto) botao.textContent = texto;
    }
    sincronizarFaixa();
  }

  /** Navegação inferior: contagem do Arquivo e selo do último total em Rolagens (B.9.10), com o nome acessível completo. */
  function montarBase() {
    refs.baseFicha = document.getElementById('nav-base-ficha');
    refs.baseRolagens = document.getElementById('nav-base-rolagens');
    const arquivo = document.getElementById('nav-base-arquivo');
    const origem = document.getElementById('nav-contagem');
    const contagem = document.getElementById('nav-base-contagem');
    if (arquivo && origem && contagem) {
      const copiar = function () {
        const n = origem.textContent.trim();
        if (contagem.textContent !== n) contagem.textContent = n;
        arquivo.setAttribute('aria-label', n && n !== '0' ? 'Arquivo, ' + n + (n === '1' ? ' ficha' : ' fichas') : 'Arquivo');
      };
      copiar();
      if ('MutationObserver' in window) new MutationObserver(copiar).observe(origem, { childList: true, characterData: true, subtree: true });
    }
    const selo = document.getElementById('nav-base-selo');
    const caixa = refs.resultado;
    if (selo && caixa && refs.baseRolagens) {
      const total = document.getElementById('rr-total');
      const atualizar = function () {
        const vazio = caixa.getAttribute('data-vazio') !== 'nao';
        const texto = vazio ? '' : total.textContent.trim();
        const critico = caixa.getAttribute('data-critico') === 'sim';
        const falha = caixa.getAttribute('data-falha') === 'sim';
        selo.hidden = !texto;
        if (selo.textContent !== texto) selo.textContent = texto;
        selo.setAttribute('data-estado', critico ? 'critico' : falha ? 'falha' : 'total');
        refs.baseRolagens.setAttribute('aria-label', texto ? 'Rolagens ' + texto + ', último resultado' + (critico ? ', crítico' : falha ? ', falha' : '') : 'Rolagens');
        // Uma rolagem nova substitui um aviso sem ação (B.9.11); o com ação espera a vez e o total segue no selo
        if (!vazio) {
          const atual = avisoVisivel();
          if (atual && !atual.querySelector('.aviso-app__acao')) fecharAviso(atual);
        }
        sincronizarFaixa();
      };
      atualizar();
      if ('MutationObserver' in window) {
        new MutationObserver(atualizar).observe(caixa, { attributes: true, attributeFilter: ['data-vazio', 'data-critico', 'data-falha'] });
        new MutationObserver(atualizar).observe(total, { childList: true, characterData: true, subtree: true });
      }
    }
  }

  /**
   * Teclado virtual básico (C.3): html[data-teclado="aberto"] enquanto um campo de texto tem foco e a altura visível
   * (visualViewport) está ≥ 150 px abaixo da referência (a altura visível sem campo focado). Nesse estado o CSS tira a
   * base (faixa de avisos e navegação) e solta o cabeçalho preso. --vv-altura e --vv-topo seguem a área visível e só
   * as gavetas e telas cheias as usam.
   */
  function montarTeclado() {
    const vv = window.visualViewport;
    if (!vv) return;
    const raiz = document.documentElement;
    const referencia = { altura: vv.height, orientacao: window.innerWidth > window.innerHeight };
    let quadro = 0;
    function campoDeTexto(el) {
      if (!el) return false;
      if (el.tagName === 'TEXTAREA') return true;
      return el.tagName === 'INPUT' && /^(text|search|number|email|tel|url|password)$/.test(el.type || 'text');
    }
    function atualizar() {
      quadro = 0;
      const paisagem = window.innerWidth > window.innerHeight;
      const foco = campoDeTexto(document.activeElement);
      if (paisagem !== referencia.orientacao || (!foco && Math.abs(vv.height - referencia.altura) < REDUCAO_TECLADO)) {
        referencia.orientacao = paisagem;
        if (!foco) referencia.altura = vv.height;
      }
      raiz.style.setProperty('--vv-altura', Math.round(vv.height) + 'px');
      raiz.style.setProperty('--vv-topo', Math.round(vv.offsetTop) + 'px');
      const aberto = foco && referencia.altura - vv.height >= REDUCAO_TECLADO;
      if (aberto !== (raiz.getAttribute('data-teclado') === 'aberto')) {
        if (aberto) raiz.setAttribute('data-teclado', 'aberto');
        else raiz.removeAttribute('data-teclado');
      }
      if (aberto) trazerCampo();
    }
    // O campo focado vem para a vista (a gaveta, a tela cheia ou a página rolam o necessário); de novo logo depois, quando o layout assentou
    function trazerCampo() {
      const trazer = function () {
        const campo = document.activeElement;
        if (raiz.getAttribute('data-teclado') === 'aberto' && campo && campo.scrollIntoView) campo.scrollIntoView({ block: 'nearest' });
      };
      trazer();
      window.setTimeout(trazer, 120);
    }
    function agendar() {
      if (!quadro) quadro = window.requestAnimationFrame(atualizar);
    }
    vv.addEventListener('resize', agendar);
    vv.addEventListener('scroll', agendar);
    document.addEventListener('focusin', agendar);
    document.addEventListener('focusout', function () { window.setTimeout(agendar, 0); });
    atualizar();
  }

  /**
   * Foco não encoberto (WCAG 2.4.11): o navegador pode deixar o controle focado por teclado parcialmente sob o cabeçalho
   * preso ou sob a base (faixa de avisos + navegação). Se isso acontecer, a rolagem "nearest" (que usa o scroll-padding
   * igual a essas camadas) o traz para a vista. Só em ≤ 1023 px e fora do teclado virtual (que tem regra própria).
   */
  function liberarFoco(evento) {
    const campo = evento.target;
    if (!campo || campo.nodeType !== 1 || (refs.consultaComputador && refs.consultaComputador.matches)) return;
    if (document.documentElement.getAttribute('data-teclado') === 'aberto' || campo.closest('dialog, .trilho, .indice, .nav-base, .faixa-avisos')) return;
    window.requestAnimationFrame(function () {
      if (document.activeElement !== campo) return;
      const r = campo.getBoundingClientRect();
      if (!r.height) return;
      const faixa = refs.faixa.getBoundingClientRect();
      const base = document.getElementById('nav-base').getBoundingClientRect();
      const baseTopo = base.top > window.innerHeight / 2 ? Math.min(faixa.top, base.top) : faixa.top;
      const abas = document.querySelector('.indice');
      const caixa = abas ? abas.getBoundingClientRect() : null;
      const topo = caixa && caixa.top <= 1 && getComputedStyle(abas).position === 'sticky' ? caixa.bottom : 0;
      if (r.bottom > baseTopo + 1 || r.top < topo - 1) campo.scrollIntoView({ block: 'nearest' });
    });
  }

  /**
   * Dica de botão de ícone (B.9.14, WCAG 1.4.13): o CSS a mostra no hover e no foco; aqui o Esc a dispensa sem mover o foco
   * (data-dica-oculta) e ela volta quando o ponteiro ou o foco saem do botão e entram de novo.
   */
  function montarDicas() {
    document.addEventListener('keydown', function (evento) {
      if (evento.key !== 'Escape') return;
      Array.prototype.forEach.call(document.querySelectorAll('[data-dica]:hover, [data-dica]:focus-visible'), function (botao) {
        botao.setAttribute('data-dica-oculta', '');
      });
    });
    const devolver = function (evento) {
      const botao = evento.target.closest ? evento.target.closest('[data-dica-oculta]') : null;
      if (botao && !(evento.relatedTarget && botao.contains(evento.relatedTarget))) botao.removeAttribute('data-dica-oculta');
    };
    document.addEventListener('pointerout', devolver);
    document.addEventListener('focusout', devolver);
  }

  function montar() {
    refs.avisos = document.getElementById('avisos-app');
    refs.principal = document.getElementById('app-rolagem');
    refs.faixa = document.getElementById('faixa-avisos');
    refs.resultado = document.getElementById('resultado-rapido');
    refs.consultaComputador = window.matchMedia ? window.matchMedia('(min-width: ' + LARGURA_COMPUTADOR + 'px)') : null;
    posicionarStatus();
    posicionarResultado();
    if (refs.consultaComputador) {
      if (refs.consultaComputador.addEventListener) refs.consultaComputador.addEventListener('change', posicionarResultado);
      else if (refs.consultaComputador.addListener) refs.consultaComputador.addListener(posicionarResultado);
    }
    montarBase();
    montarTeclado();
    montarDicas();
    document.addEventListener('focusin', liberarFoco);
    refs.anunciador = document.getElementById('anunciador');
    refs.itensNav = Array.prototype.slice.call(document.querySelectorAll('.nav-global__item[data-rota], .nav-base__item[data-rota]'));
    refs.navFicha = document.getElementById('nav-ficha');

    window.addEventListener('hashchange', aplicarRota);
    // A ficha aberta pode mudar sem trocar de rota (excluir a aberta, importar): mantém a navegação certa.
    OP.state.aoMudar(function (ficha, caminho) {
      if (caminho === '*' || caminho === 'identificacao.nome') {
        atualizarNav();
        if (vistaAtual() === 'ficha') atualizarTitulo('ficha');
      }
    });

    // Atalhos de busca (A.8): Ctrl K / ⌘ K abre o Ir para em qualquer tela, inclusive dentro de campos;
    // "/" (fora de campos) vai à busca do Arquivo ou, na ficha, abre o Ir para.
    document.addEventListener('keydown', function (evento) {
      if (evento.defaultPrevented || evento.altKey) return;
      const alvo = evento.target;
      const digitando = alvo && (alvo.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName));
      if ((evento.ctrlKey || evento.metaKey) && !evento.shiftKey && String(evento.key).toLowerCase() === 'k') {
        evento.preventDefault(); // o navegador usaria Ctrl K para a própria busca
        if (OP.uiPaginas) OP.uiPaginas.abrirIrPara(null, { teclado: true });
        return;
      }
      if (evento.key !== '/' || evento.ctrlKey || evento.metaKey || digitando) return;
      if (vistaAtual() === 'arquivo') {
        const busca = document.getElementById('arquivo-busca');
        if (busca) {
          evento.preventDefault();
          busca.focus();
        }
      } else if (vistaAtual() === 'ficha' && !document.querySelector('dialog[open]') && OP.uiPaginas) {
        evento.preventDefault();
        OP.uiPaginas.abrirIrPara(null, { teclado: true });
      }
    });

    aplicarRota();
    refs.prontos = true;
    document.documentElement.classList.add('app-pronto');
  }

  OP.uiApp = {
    montar: montar,
    irPara: irPara,
    aplicarRota: aplicarRota,
    lerRota: lerRota,
    vistaAtual: vistaAtual,
    aoTrocarVista: aoTrocarVista,
    atualizarNav: atualizarNav,
    aviso: aviso,
    anunciar: anunciar,
    reduzMovimento: reduzMovimento
  };
})(window.OP);
