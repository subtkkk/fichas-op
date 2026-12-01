/* ==========================================================================
   js/campanhas.js — dados das campanhas (OP.campanhas)
   --------------------------------------------------------------------------
   Camada de dados, sem DOM e sem localStorage: tudo o que vem do servidor
   (worker/) fica só em memória. As telas e janelas estão em js/ui-campanhas.js.
   Campanhas dependem do Worker e da conta do Discord; sem eles a aba some.
   A ficha numa campanha é uma referência à ficha da conta (nunca uma cópia):
   o servidor lê a versão mais recente na hora.
   ========================================================================== */
window.OP = window.OP || {};

(function (OP) {
  'use strict';

  const ID_VALIDO = /^[0-9a-f]{32}$/;
  const TOKEN_VALIDO = /^[0-9a-f]{48}$/;
  const REF_VALIDA = /^[1-9][0-9]{0,11}$/;
  const BANNER_VALIDO = /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/;
  const LIMITES = { nome: 80, descricao: 2000, banner: 200000 };
  // Banner com proporção fixa 3:1 (1200 × 400 px): o mesmo formato na lista, na capa e no celular
  const LARGURA_MAX_BANNER = 1200;
  const PROPORCAO_BANNER = 3; // largura ÷ altura
  const INTERVALO_ACOMPANHAR = 15000; // ms
  // Endereços para onde o login pode devolver a pessoa (op_voltar)
  const ROTAS_DE_VOLTA = [
    /^#\/compartilhada\/[0-9a-f]{48}$/,
    /^#\/campanhas$/,
    /^#\/campanha\/[0-9a-f]{32}(\/ficha\/[1-9][0-9]{0,11})?$/,
    /^#\/convite\/[0-9a-f]{48}$/
  ];

  const estado = { lista: null, atual: null, fichas: [], ocultas: 0, fichasAbertas: false, resumos: {} };
  const acompanhando = { id: null, aoMudar: null, temporizador: 0, ocupado: false, repetir: false };

  /* ------------------------------------------------------------------------
     Funções puras
     ------------------------------------------------------------------------ */

  /** Banner aceito: JPEG em data URL, base64, até 200.000 caracteres (o servidor confere o mesmo). */
  function bannerValido(texto) {
    return typeof texto === 'string' && texto.length > 0 && texto.length <= LIMITES.banner && BANNER_VALIDO.test(texto);
  }

  /** Tamanho final do banner: cabe em 1200×600 e mantém a proporção (nunca amplia). */
  /**
   * Recorte e tamanho do banner (proporção fixa 3:1): o centro da imagem com 3:1 (sx, sy, sl, sa)
   * e o tamanho final (largura, altura), no máximo 1200 × 400 e nunca maior que o recorte.
   */
  function dimensoesBanner(largura, altura) {
    const l = Number(largura) || 0;
    const a = Number(altura) || 0;
    if (l <= 0 || a <= 0) return { largura: 0, altura: 0, sx: 0, sy: 0, sl: 0, sa: 0 };
    let sl = l;
    let sa = l / PROPORCAO_BANNER;
    if (sa > a) { sa = a; sl = a * PROPORCAO_BANNER; }
    const final = Math.min(LARGURA_MAX_BANNER, sl);
    return {
      largura: Math.max(PROPORCAO_BANNER, Math.round(final)),
      altura: Math.max(1, Math.round(final / PROPORCAO_BANNER)),
      sx: Math.round((l - sl) / 2), sy: Math.round((a - sa) / 2), sl: Math.round(sl), sa: Math.round(sa)
    };
  }

  const CODIGO_CURTO = /^[0-9A-Za-z]{10}$/;

  /**
   * Endereço do convite: curto, <origem>/c/<código> (o Worker mostra o card de prévia e leva ao
   * longo), quando há código; senão o longo, com o token depois do # (não vai para o servidor).
   */
  function urlDoConvite(token, codigo) {
    if (typeof codigo === 'string' && CODIGO_CURTO.test(codigo)) return location.origin + '/c/' + codigo;
    return location.origin + location.pathname + '#/convite/' + token;
  }

  /** O #hash pode ser guardado em op_voltar (o login devolve a pessoa a ele)? */
  function rotaDeVolta(hash) {
    return typeof hash === 'string' && ROTAS_DE_VOLTA.some(function (regra) { return regra.test(hash); });
  }

  /* ------------------------------------------------------------------------
     Pedidos ao servidor
     ------------------------------------------------------------------------ */

  /** Chama a API; devolve os dados ou lança Error(mensagem) com .status. Um 401 relê a conta. */
  async function chamar(metodo, caminho, corpo) {
    const opcoes = { method: metodo, headers: { accept: 'application/json' } };
    if (corpo !== undefined) {
      opcoes.headers['content-type'] = 'application/json';
      opcoes.body = JSON.stringify(corpo);
    }
    let r;
    try {
      r = await OP.conta.pedir(caminho, opcoes);
    } catch (erro) {
      const falha = new Error('Sem conexão com o servidor. Tente de novo.');
      falha.status = 0;
      throw falha;
    }
    if (!r.ok) {
      if (r.status === 401) OP.conta.recarregar();
      const falha = new Error((r.dados && r.dados.erro) || 'Não foi possível concluir. Tente de novo.');
      falha.status = r.status;
      throw falha;
    }
    return r.dados;
  }

  function caminhoDe(id) {
    return '/api/campanhas/' + encodeURIComponent(id);
  }

  async function listar() {
    const d = await chamar('GET', '/api/campanhas');
    estado.lista = d.campanhas || [];
    return estado.lista;
  }

  async function criar(campos) {
    const d = await chamar('POST', '/api/campanhas', campos);
    estado.lista = null; // a lista muda: relê na próxima vez
    return d;
  }

  async function ler(id) {
    const d = await chamar('GET', caminhoDe(id));
    estado.atual = d;
    return d;
  }

  async function editar(id, campos) {
    const d = await chamar('PATCH', caminhoDe(id), campos);
    estado.atual = d;
    estado.lista = null;
    return d;
  }

  async function excluir(id) {
    await chamar('DELETE', caminhoDe(id));
    estado.lista = null;
    estado.atual = null;
  }

  async function novoConvite(id) {
    const d = await chamar('POST', caminhoDe(id) + '/convite');
    if (estado.atual && estado.atual.convite) {
      estado.atual.convite = d.convite;
      estado.atual.convite_codigo = d.convite_codigo || null;
    }
    return d;
  }

  /** Prévia do convite; não pede login. */
  function verConvite(token) {
    return chamar('GET', '/api/convites/' + encodeURIComponent(token));
  }

  async function entrar(token) {
    const d = await chamar('POST', '/api/convites/' + encodeURIComponent(token), {});
    estado.lista = null;
    return d;
  }

  async function sair(id) {
    await chamar('POST', caminhoDe(id) + '/sair', {});
    estado.lista = null;
    estado.atual = null;
  }

  async function listarFichas(id) {
    const d = await chamar('GET', caminhoDe(id) + '/fichas');
    estado.fichas = d.fichas || [];
    estado.ocultas = d.ocultas || 0;
    estado.fichasAbertas = d.fichas_abertas === true;
    return d;
  }

  /** Uma ficha da campanha. Com rev igual à do servidor, volta { igual: true, rev } sem os dados. */
  function lerFicha(id, ref, rev) {
    const consulta = rev !== undefined && rev !== null ? '?rev=' + encodeURIComponent(rev) : '';
    return chamar('GET', caminhoDe(id) + '/fichas/' + encodeURIComponent(ref) + consulta);
  }

  async function adicionarFicha(id, fichaId) {
    const d = await chamar('POST', caminhoDe(id) + '/fichas', { fichaId: fichaId });
    return d;
  }

  function tirarFicha(id, ref) {
    return chamar('DELETE', caminhoDe(id) + '/fichas/' + encodeURIComponent(ref));
  }

  /* ------------------------------------------------------------------------
     Acompanhar as fichas da campanha (a cada 15 s, com a aba visível)
     ------------------------------------------------------------------------ */

  /** Baixa só as fichas cujo rev mudou e guarda, por ref, o resumo do cartão (os dados completos são descartados). */
  async function atualizarResumos(id) {
    const vivos = {};
    for (const f of estado.fichas) {
      const ref = String(f.ref);
      vivos[ref] = true;
      const guardado = estado.resumos[ref];
      if (guardado && guardado.rev === f.rev) continue;
      try {
        const d = await lerFicha(id, ref, guardado ? guardado.rev : undefined);
        if (acompanhando.id !== id) return; // saiu da campanha no meio
        if (d.igual && guardado) { guardado.rev = f.rev; continue; }
        const ficha = OP.state.completarPadroes(OP.state.sanitizar(d.dados));
        estado.resumos[ref] = { rev: f.rev, resumo: OP.uiFichas.pecas.resumoDeFicha(ficha) };
      } catch (erro) {
        estado.resumos[ref] = { rev: f.rev, resumo: null, erro: true };
      }
    }
    Object.keys(estado.resumos).forEach(function (ref) {
      if (!vivos[ref]) delete estado.resumos[ref];
    });
  }

  async function atualizar() {
    const id = acompanhando.id;
    if (!id) return;
    if (acompanhando.ocupado) { // uma leitura está em andamento: repete logo depois, para não perder uma mudança que acabou de acontecer
      acompanhando.repetir = true;
      return;
    }
    acompanhando.ocupado = true;
    try {
      await listarFichas(id);
      if (acompanhando.id !== id) return;
      await atualizarResumos(id);
      if (acompanhando.id === id && acompanhando.aoMudar) acompanhando.aoMudar(null);
    } catch (erro) {
      if (acompanhando.id === id && acompanhando.aoMudar) acompanhando.aoMudar(erro);
    } finally {
      acompanhando.ocupado = false;
      if (acompanhando.repetir) {
        acompanhando.repetir = false;
        if (acompanhando.id === id) atualizar();
      }
    }
  }

  function aoVoltarParaAba() {
    if (acompanhando.id && document.visibilityState === 'visible') atualizar();
  }

  /** Liga o acompanhamento: lê já e repete a cada 15 s. aoMudar(erro) é chamado a cada leitura. */
  function acompanhar(id, aoMudar) {
    pararDeAcompanhar();
    acompanhando.id = id;
    acompanhando.aoMudar = aoMudar;
    estado.resumos = {};
    estado.fichas = [];
    estado.ocultas = 0;
    acompanhando.temporizador = window.setInterval(function () {
      if (document.visibilityState === 'visible') atualizar();
    }, INTERVALO_ACOMPANHAR);
    atualizar();
  }

  function pararDeAcompanhar() {
    window.clearInterval(acompanhando.temporizador);
    acompanhando.temporizador = 0;
    acompanhando.id = null;
    acompanhando.aoMudar = null;
    acompanhando.repetir = false;
  }

  /** Esquece o que veio do servidor quando a conta sai. */
  function limpar() {
    pararDeAcompanhar();
    estado.lista = null;
    estado.atual = null;
    estado.fichas = [];
    estado.ocultas = 0;
    estado.fichasAbertas = false;
    estado.resumos = {};
  }

  function montar() {
    document.addEventListener('visibilitychange', aoVoltarParaAba);
    if (OP.conta && OP.conta.aoMudar) {
      OP.conta.aoMudar(function () {
        if (!OP.conta.estado.conectado) limpar();
      });
    }
  }

  OP.campanhas = {
    montar: montar,
    estado: estado,
    ID_VALIDO: ID_VALIDO,
    TOKEN_VALIDO: TOKEN_VALIDO,
    REF_VALIDA: REF_VALIDA,
    LIMITES: LIMITES,
    bannerValido: bannerValido,
    dimensoesBanner: dimensoesBanner,
    urlDoConvite: urlDoConvite,
    rotaDeVolta: rotaDeVolta,
    listar: listar,
    criar: criar,
    ler: ler,
    editar: editar,
    excluir: excluir,
    novoConvite: novoConvite,
    verConvite: verConvite,
    entrar: entrar,
    sair: sair,
    listarFichas: listarFichas,
    lerFicha: lerFicha,
    adicionarFicha: adicionarFicha,
    tirarFicha: tirarFicha,
    acompanhar: acompanhar,
    atualizar: atualizar,
    pararDeAcompanhar: pararDeAcompanhar
  };
})(window.OP);
