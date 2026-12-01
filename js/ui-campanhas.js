/* ==========================================================================
   js/ui-campanhas.js — telas das campanhas (OP.uiCampanhas)
   --------------------------------------------------------------------------
   Lista (#/campanhas), campanha (#/campanha/<id>) e convite (#/convite/<token>).
   Os dados vêm de js/campanhas.js; aqui só se desenha, tudo por textContent,
   .value e setAttribute (nomes e descrições vêm de outras pessoas).
   Sem o Worker (ou sem login) as telas mostram o motivo e o que fazer.
   ========================================================================== */
window.OP = window.OP || {};

(function (OP) {
  'use strict';

  const refs = {};
  const ui = { rota: null, geracao: 0 };

  const TEXTO_SEM_SERVIDOR = 'As campanhas precisam do servidor do site e não funcionam com o arquivo aberto direto no computador.';
  const TEXTO_SEM_LOGIN = 'Entre com o Discord para criar campanhas e ver as fichas da sua mesa.';
  const TEXTO_SEM_TABELAS = 'As campanhas ainda não foram ativadas neste servidor. Quem administra o site precisa rodar o worker/schema.sql de novo no banco (veja worker/LEIA-ME.md).';

  /* ------------------------------------------------------------------------
     Peças de DOM
     ------------------------------------------------------------------------ */

  function criar(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined && texto !== null && texto !== '') elemento.textContent = String(texto);
    return elemento;
  }

  function icone(nome, classe) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', classe || 'icone-ui');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const uso = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    uso.setAttribute('href', '#ic-' + nome);
    svg.appendChild(uso);
    return svg;
  }

  function aviso(tipo, texto) {
    if (OP.uiApp) OP.uiApp.aviso(tipo, texto);
  }

  /**
   * Estado vazio da tela (selo, título, texto e ações) dentro de `caixa`.
   * acoes: [{ texto, primario, aoClicar, href, icone }]. ocupado: aria-busy (carregando).
   */
  function mostrarEstado(caixa, conteudo) {
    caixa.textContent = '';
    caixa.hidden = false;
    caixa.setAttribute('aria-busy', conteudo.ocupado ? 'true' : 'false');
    const miolo = criar('div', 'estado-vazio__conteudo');
    const selo = criar('div', 'estado-vazio__selo');
    selo.setAttribute('aria-hidden', 'true');
    selo.appendChild(icone('campanha', 'estado-vazio__icone'));
    miolo.appendChild(selo);
    if (conteudo.titulo) miolo.appendChild(criar('p', 'estado-vazio__titulo', conteudo.titulo));
    const texto = criar('p', 'estado-vazio__texto', conteudo.texto);
    texto.setAttribute('role', 'status');
    miolo.appendChild(texto);
    if (conteudo.acoes && conteudo.acoes.length) {
      const acoes = criar('div', 'estado-vazio__acoes');
      conteudo.acoes.forEach(function (acao) {
        const botao = criar(acao.href ? 'a' : 'button', 'botao' + (acao.primario ? ' botao--primario' : ''));
        if (acao.href) botao.setAttribute('href', acao.href);
        else botao.type = 'button';
        if (acao.icone) botao.appendChild(icone(acao.icone));
        botao.appendChild(document.createTextNode(acao.texto));
        if (acao.aoClicar) botao.addEventListener('click', acao.aoClicar);
        acoes.appendChild(botao);
      });
      miolo.appendChild(acoes);
    }
    caixa.appendChild(miolo);
  }

  function esconderEstado(caixa) {
    caixa.hidden = true;
    caixa.textContent = '';
    caixa.removeAttribute('aria-busy');
  }

  function acaoEntrar() {
    return { texto: 'Entrar com o Discord', primario: true, aoClicar: function () { OP.conta.entrar(); } };
  }

  /* ------------------------------------------------------------------------
     Situação do servidor e da conta
     ------------------------------------------------------------------------ */

  /** 'carregando' | 'indisponivel' | 'sem-login' | 'sem-tabelas' | 'ok' (as linhas da tabela do §1 do plano). */
  function situacao() {
    const conta = OP.conta.estado;
    if (!conta.carregado) return 'carregando';
    if (!conta.disponivel) return 'indisponivel';
    if (!conta.conectado) return 'sem-login';
    if (!conta.campanhas) return 'sem-tabelas';
    return 'ok';
  }

  /** O item Campanhas da barra e da navegação inferior só existe com o Worker (como o botão Conta). */
  function atualizarAcesso() {
    const visivel = OP.conta.estado.carregado && OP.conta.estado.disponivel;
    ['nav-campanhas', 'nav-base-campanhas'].forEach(function (id) {
      const item = document.getElementById(id);
      if (item) item.hidden = !visivel;
    });
  }

  /** Estado de tela quando não dá para ir além (sem Worker, conta carregando, sem login, sem tabelas). Devolve true se mostrou. */
  function mostrarSituacao(caixa, situacaoAtual, opcoes) {
    const o = opcoes || {};
    if (situacaoAtual === 'ok') return false;
    if (situacaoAtual === 'carregando') mostrarEstado(caixa, { texto: 'Conferindo a conta…', ocupado: true });
    else if (situacaoAtual === 'indisponivel') mostrarEstado(caixa, { texto: TEXTO_SEM_SERVIDOR });
    else if (situacaoAtual === 'sem-login') mostrarEstado(caixa, { texto: o.textoSemLogin || TEXTO_SEM_LOGIN, acoes: [acaoEntrar()] });
    else mostrarEstado(caixa, { texto: TEXTO_SEM_TABELAS });
    return true;
  }

  /* ------------------------------------------------------------------------
     Lista de campanhas (#/campanhas)
     ------------------------------------------------------------------------ */

  function desenharLista() {
    refs.nova.hidden = true;
    refs.grade.hidden = true;
    refs.grade.textContent = '';
    refs.contagem.textContent = '';
    if (mostrarSituacao(refs.estadoLista, situacao())) return;
    esconderEstado(refs.estadoLista);
  }

  /* ------------------------------------------------------------------------
     Campanha (#/campanha/<id>) e convite (#/convite/<token>)
     ------------------------------------------------------------------------ */

  function limparCapa() {
    refs.banner.hidden = true;
    refs.bannerImg.removeAttribute('src');
    refs.sobretitulo.textContent = 'Campanha';
    refs.titulo.textContent = 'Campanha';
    refs.papel.textContent = '';
    refs.descricao.hidden = true;
    refs.descricao.textContent = '';
    refs.acoes.textContent = '';
  }

  function desenharCampanha() {
    limparCapa();
    if (mostrarSituacao(refs.estadoCampanha, situacao())) return;
    esconderEstado(refs.estadoCampanha);
  }

  /* ------------------------------------------------------------------------
     Entrada
     ------------------------------------------------------------------------ */

  function redesenhar() {
    ui.geracao++;
    if (!ui.rota) return;
    if (ui.rota.vista === 'campanhas') desenharLista();
    else desenharCampanha();
  }

  /** Chamado por js/ui-app.js a cada rota de campanhas, campanha ou convite. */
  function mostrar(rota) {
    ui.rota = rota;
    redesenhar();
  }

  function aoContaMudar() {
    atualizarAcesso();
    const vista = OP.uiApp ? OP.uiApp.vistaAtual() : '';
    if (vista === 'campanhas' || vista === 'campanha') redesenhar();
  }

  function montar() {
    refs.raizLista = document.getElementById('campanhas-raiz');
    refs.raizCampanha = document.getElementById('campanha-raiz');
    if (!refs.raizLista || !refs.raizCampanha) return;
    refs.nova = document.getElementById('campanhas-nova');
    refs.contagem = document.getElementById('campanhas-contagem');
    refs.grade = document.getElementById('campanhas-grade');
    refs.estadoLista = document.getElementById('campanhas-estado');
    refs.banner = document.getElementById('campanha-banner');
    refs.bannerImg = document.getElementById('campanha-banner-img');
    refs.sobretitulo = document.getElementById('campanha-sobretitulo');
    refs.titulo = document.getElementById('campanha-titulo');
    refs.papel = document.getElementById('campanha-papel');
    refs.descricao = document.getElementById('campanha-descricao');
    refs.acoes = document.getElementById('campanha-acoes');
    refs.estadoCampanha = document.getElementById('campanha-estado');
    atualizarAcesso();
    OP.conta.aoMudar(aoContaMudar);
  }

  OP.uiCampanhas = { montar: montar, mostrar: mostrar };
})(window.OP);
