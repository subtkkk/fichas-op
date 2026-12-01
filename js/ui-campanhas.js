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
  const fx = { id: null, papel: null, assinatura: '', carregou: false, foco: null }; // fichas da campanha na tela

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

  function textoContagem(n) {
    return n + (n === 1 ? ' campanha' : ' campanhas');
  }

  /** Um bloco da lista: banner (ou o estandarte), nome em link que cobre o bloco e o papel. */
  function criarBloco(c) {
    const mestre = c.papel === 'mestre';
    const item = criar('li', 'bloco-campanha');
    const banner = criar('div', 'bloco-campanha__banner');
    if (OP.campanhas.bannerValido(c.banner)) {
      const imagem = criar('img');
      imagem.setAttribute('alt', '');
      imagem.setAttribute('loading', 'lazy');
      imagem.setAttribute('src', c.banner);
      banner.appendChild(imagem);
    } else {
      banner.setAttribute('data-vazio', 'sim');
      banner.appendChild(icone('campanha', 'bloco-campanha__icone'));
    }
    item.appendChild(banner);
    const corpo = criar('div', 'bloco-campanha__corpo');
    const titulo = criar('h3', 'bloco-campanha__nome');
    const link = criar('a', 'bloco-campanha__link', c.nome);
    link.setAttribute('href', '#/campanha/' + c.id);
    link.setAttribute('aria-label', c.nome + (mestre ? ', você é o mestre' : ', mestre ' + (c.mestre || 'Jogador')));
    titulo.appendChild(link);
    corpo.appendChild(titulo);
    if (mestre) {
      const papel = criar('p', 'bloco-campanha__papel');
      papel.appendChild(criar('span', 'cartao-agente__selo', 'MESTRE'));
      corpo.appendChild(papel);
    } else {
      corpo.appendChild(criar('p', 'bloco-campanha__papel', 'Mestre: ' + (c.mestre || 'Jogador')));
    }
    item.appendChild(corpo);
    return item;
  }

  function desenharBlocos(lista) {
    refs.grade.textContent = '';
    refs.contagem.textContent = lista.length ? textoContagem(lista.length) : '';
    if (!lista.length) {
      refs.grade.hidden = true;
      mostrarEstado(refs.estadoLista, {
        titulo: 'Nenhuma campanha ainda.',
        texto: 'Crie uma para a sua mesa ou abra o link de convite que o mestre mandou.',
        acoes: [{ texto: 'Nova campanha', primario: true, icone: 'mais', aoClicar: function () { abrirJanela(null, refs.estadoLista.querySelector('button')); } }]
      });
      return;
    }
    esconderEstado(refs.estadoLista);
    lista.forEach(function (c) { refs.grade.appendChild(criarBloco(c)); });
    refs.grade.hidden = false;
  }

  async function desenharLista() {
    const geracao = ui.geracao;
    refs.nova.hidden = true;
    refs.grade.hidden = true;
    refs.grade.textContent = '';
    refs.contagem.textContent = '';
    if (mostrarSituacao(refs.estadoLista, situacao())) return;
    refs.nova.hidden = false;
    mostrarEstado(refs.estadoLista, { texto: 'Carregando campanhas…', ocupado: true });
    try {
      const lista = await OP.campanhas.listar();
      if (geracao !== ui.geracao) return;
      desenharBlocos(lista);
    } catch (erro) {
      if (geracao !== ui.geracao) return;
      mostrarEstado(refs.estadoLista, {
        texto: erro.message,
        acoes: [{ texto: 'Tentar de novo', aoClicar: function () { redesenhar(); } }]
      });
    }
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
    refs.convite.hidden = true;
    refs.fichas.hidden = true;
    OP.campanhas.pararDeAcompanhar();
    fx.id = null;
    ui.titulo = '';
  }

  function definirTitulo(nome) {
    ui.titulo = nome ? nome + ' · Campanha · Dossiê' : '';
    if (ui.titulo && OP.uiApp && OP.uiApp.vistaAtual() === 'campanha') document.title = ui.titulo;
  }

  /** Banner (se for um JPEG válido), nome, papel e descrição. */
  function preencherCapa(c, papel) {
    if (OP.campanhas.bannerValido(c.banner)) {
      refs.bannerImg.setAttribute('src', c.banner);
      refs.banner.hidden = false;
    } else {
      refs.banner.hidden = true;
      refs.bannerImg.removeAttribute('src');
    }
    refs.titulo.textContent = c.nome;
    refs.papel.textContent = papel === 'mestre' ? 'Você é o mestre desta campanha.' : 'Mestre: ' + (c.mestre || 'Jogador') + '. Você é jogador.';
    refs.descricao.textContent = c.descricao || '';
    refs.descricao.hidden = !c.descricao;
    definirTitulo(c.nome);
  }

  function desenharAcoesDaCapa(dados) {
    refs.acoes.textContent = '';
    if (dados.papel === 'mestre') {
      const editar = criar('button', 'botao', 'Editar campanha');
      editar.type = 'button';
      editar.addEventListener('click', function () { abrirJanela(dados, editar); });
      refs.acoes.appendChild(editar);
      if (ui.focarEditar) { // depois de salvar, o foco volta a quem abriu a janela (o botão foi redesenhado)
        ui.focarEditar = false;
        editar.focus();
      }
      return;
    }
    const adicionar = criar('button', 'botao botao--primario');
    adicionar.type = 'button';
    adicionar.appendChild(icone('mais'));
    adicionar.appendChild(document.createTextNode('Adicionar ficha'));
    adicionar.addEventListener('click', function () { abrirAdicionar(adicionar); });
    const sair = criar('button', 'botao botao--fantasma', 'Sair da campanha');
    sair.type = 'button';
    sair.addEventListener('click', function () { sairDaCampanha(dados.campanha); });
    refs.acoes.appendChild(adicionar);
    refs.acoes.appendChild(sair);
  }

  /** Convite: prévia sem login e, com login, a entrada automática (§4 do plano). */
  async function desenharConvite() {
    const geracao = ui.geracao;
    const token = ui.rota.convite;
    const situ = situacao();
    if (situ === 'carregando' || situ === 'indisponivel') {
      mostrarSituacao(refs.estadoCampanha, situ);
      return;
    }
    const logado = OP.conta.estado.conectado;
    if (logado && situ === 'sem-tabelas') {
      mostrarSituacao(refs.estadoCampanha, situ);
      return;
    }
    refs.sobretitulo.textContent = 'Convite para campanha';
    mostrarEstado(refs.estadoCampanha, { texto: logado ? 'Entrando na campanha…' : 'Carregando o convite…', ocupado: true });
    try {
      const previa = await OP.campanhas.verConvite(token);
      if (geracao !== ui.geracao) return;
      if (logado && previa.papel && previa.id) { // já é mestre ou jogador: vai direto para a campanha
        OP.uiApp.irPara('campanha', previa.id, { substituir: true });
        return;
      }
      if (!logado) {
        esconderEstado(refs.estadoCampanha);
        preencherCapa({ nome: previa.nome, banner: previa.banner, descricao: '' }, null);
        refs.sobretitulo.textContent = 'Convite para campanha';
        refs.papel.textContent = 'Mestre: ' + (previa.mestre || 'Jogador');
        refs.descricao.textContent = 'Entre com o Discord para participar. Depois, adicione a sua ficha para o mestre ver.';
        refs.descricao.hidden = false;
        definirTitulo(previa.nome);
        const entrar = criar('button', 'botao botao--primario', 'Entrar com o Discord');
        entrar.type = 'button';
        entrar.addEventListener('click', function () { OP.conta.entrar(); });
        refs.acoes.appendChild(entrar);
        return;
      }
      const entrou = await OP.campanhas.entrar(token);
      if (geracao !== ui.geracao) return;
      OP.uiApp.irPara('campanha', entrou.id, { substituir: true });
      aviso('ok', 'Você entrou na campanha "' + previa.nome + '".');
    } catch (erro) {
      if (geracao !== ui.geracao) return;
      if (erro.status === 404) {
        mostrarEstado(refs.estadoCampanha, {
          texto: 'Este convite não existe mais: a campanha foi excluída ou o mestre gerou um link novo.',
          acoes: [{ texto: 'Ver campanhas', primario: true, href: '#/campanhas' }]
        });
      } else if (erro.status === 503) {
        mostrarEstado(refs.estadoCampanha, { texto: TEXTO_SEM_TABELAS });
      } else {
        mostrarEstado(refs.estadoCampanha, { texto: erro.message, acoes: [{ texto: 'Tentar de novo', aoClicar: function () { redesenhar(); } }] });
      }
    }
  }

  async function desenharCampanha() {
    const geracao = ui.geracao;
    limparCapa();
    const rota = ui.rota;
    refs.raizCampanha.setAttribute('data-convite', rota.convite ? 'sim' : 'nao');
    if (rota.convite) {
      await desenharConvite();
      return;
    }
    if (mostrarSituacao(refs.estadoCampanha, situacao())) return;
    if (!rota.campanha) {
      esconderEstado(refs.estadoCampanha);
      return;
    }
    mostrarEstado(refs.estadoCampanha, { texto: 'Carregando a campanha…', ocupado: true });
    try {
      const dados = await OP.campanhas.ler(rota.campanha);
      if (geracao !== ui.geracao) return;
      esconderEstado(refs.estadoCampanha);
      preencherCapa(dados.campanha, dados.papel);
      desenharAcoesDaCapa(dados);
      desenharPainelConvite(dados);
      iniciarFichas(dados);
    } catch (erro) {
      if (geracao !== ui.geracao) return;
      if (erro.status === 404) {
        mostrarEstado(refs.estadoCampanha, { texto: erro.message, acoes: [{ texto: 'Ver campanhas', primario: true, href: '#/campanhas' }] });
      } else {
        mostrarEstado(refs.estadoCampanha, { texto: erro.message, acoes: [{ texto: 'Tentar de novo', aoClicar: function () { redesenhar(); } }] });
      }
    }
  }

  /* ------------------------------------------------------------------------
     Convite (só o mestre): copiar o link e gerar um novo
     ------------------------------------------------------------------------ */

  function avisoDoConvite(texto) {
    refs.conviteAviso.textContent = texto || '';
    refs.conviteAviso.hidden = !texto;
  }

  function desenharPainelConvite(dados) {
    const mestre = dados.papel === 'mestre' && Boolean(dados.convite);
    refs.convite.hidden = !mestre;
    avisoDoConvite('');
    if (mestre) refs.conviteLink.value = OP.campanhas.urlDoConvite(dados.convite);
  }

  async function copiarConvite() {
    const texto = refs.conviteLink.value;
    if (!texto) return;
    let copiou = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(texto);
        copiou = true;
      }
    } catch (erro) { /* tenta o jeito antigo */ }
    if (!copiou) {
      refs.conviteLink.select();
      try { copiou = document.execCommand('copy'); } catch (erro) { copiou = false; }
    }
    avisoDoConvite(copiou ? 'Link copiado.' : 'Não deu para copiar sozinho: selecione o link e copie.');
    if (!copiou) refs.conviteLink.select();
  }

  function gerarLinkNovo() {
    const id = ui.rota && ui.rota.campanha;
    if (!id) return;
    const abriu = OP.ui.confirmar({
      titulo: 'Gerar um link novo?',
      texto: 'O link atual para de funcionar. Quem já entrou continua na campanha.',
      textoConfirmar: 'Gerar link novo',
      perigo: true,
      aoConfirmar: async function () {
        avisoDoConvite('Gerando o link novo…');
        try {
          const d = await OP.campanhas.novoConvite(id);
          if (!ui.rota || ui.rota.campanha !== id) return;
          refs.conviteLink.value = OP.campanhas.urlDoConvite(d.convite);
          avisoDoConvite('Link novo criado. O anterior não funciona mais.');
        } catch (erro) {
          avisoDoConvite(erro.message);
        }
      }
    });
    if (!abriu) refs.conviteNovo.focus();
  }

  /* ------------------------------------------------------------------------
     Fichas da campanha: cartões, visibilidade, tirar, sair
     ------------------------------------------------------------------------ */

  function textoFichas(n) {
    return n + (n === 1 ? ' ficha' : ' fichas');
  }

  /** Para onde o cartão leva: a ficha própria que existe neste navegador abre editável; as outras, só para ler. */
  function destinoDoCartao(f) {
    if (f.minha && f.ficha_id && OP.fichas.existe(f.ficha_id)) return '#/ficha/' + encodeURIComponent(f.ficha_id);
    return '#/campanha/' + fx.id + '/ficha/' + f.ref;
  }

  function criarCartaoDeFicha(f) {
    const pecas = OP.uiFichas.pecas;
    const E = OP.campanhas.estado;
    const guardado = E.resumos[String(f.ref)];
    const resumo = guardado ? guardado.resumo : null;
    const nome = pecas.nomeExibido(f.nome);
    const dono = f.dono || 'Jogador';
    const item = criar('li', 'cartao-agente cartao-agente--campanha');
    item.setAttribute('data-ref', String(f.ref));
    item.setAttribute('data-atualizado', String(f.atualizado_em || ''));

    const topo = criar('div', 'cartao-agente__topo');
    topo.appendChild(criar('span', 'cartao-campanha__dono', 'Jogador: ' + dono));
    if (f.minha) topo.appendChild(criar('span', 'cartao-agente__selo', 'SUA FICHA'));
    item.appendChild(topo);

    const identidade = criar('div', 'cartao-agente__identidade');
    if (resumo && resumo.retrato) {
      const retrato = criar('img', 'retrato-mini');
      retrato.setAttribute('alt', '');
      retrato.setAttribute('src', resumo.retrato);
      identidade.appendChild(retrato);
    } else if (resumo) {
      identidade.appendChild(pecas.criarMonograma(resumo, 'cartao-campanha__monograma'));
    } else {
      const selo = criar('span', 'monograma cartao-campanha__monograma');
      selo.setAttribute('aria-hidden', 'true');
      selo.appendChild(criar('span', 'monograma__letras', OP.uiFichas.monograma(f.nome)));
      identidade.appendChild(selo);
    }
    const textos = criar('div', 'cartao-agente__textos');
    const titulo = criar('h3', 'cartao-agente__nome');
    const link = criar('a', 'cartao-agente__link', nome);
    const destino = destinoDoCartao(f);
    const editavel = destino.indexOf('#/ficha/') === 0;
    link.setAttribute('href', destino);
    const classe = resumo ? resumo.classeTexto : '';
    link.setAttribute('aria-label', nome + (classe ? ' · ' + classe : '') + ', ' +
      (f.minha ? 'sua ficha, abrir' + (editavel ? '' : ' só para ler') : 'de ' + dono + ', abrir só para ler'));
    titulo.appendChild(link);
    textos.appendChild(titulo);
    textos.appendChild(criar('p', 'cartao-agente__classe', classe));
    identidade.appendChild(textos);
    item.appendChild(identidade);

    if (resumo) item.appendChild(pecas.criarVitais(resumo));
    else item.appendChild(criar('p', 'cartao-campanha__vitais-msg', guardado && guardado.erro ? 'Não foi possível ler esta ficha.' : 'Carregando vitais…'));

    const pe = criar('div', 'cartao-campanha__pe');
    pe.appendChild(pecas.criarTempo({ atualizadoEm: new Date(Number(f.atualizado_em) * 1000) }));
    if (f.minha || fx.papel === 'mestre') {
      const tirar = criar('button', 'botao botao--pequeno botao--fantasma', 'Tirar da campanha');
      tirar.type = 'button';
      tirar.setAttribute('data-tirar', String(f.ref));
      tirar.setAttribute('aria-label', 'Tirar ' + nome + ' da campanha');
      pe.appendChild(tirar);
    }
    item.appendChild(pe);
    return item;
  }

  /** O que o jogador lê sobre a visibilidade; o mestre tem o interruptor. */
  function desenharVisibilidade(dados) {
    refs.visibilidade.textContent = '';
    if (dados.papel === 'mestre') {
      const rotulo = criar('label', 'alternar-regra');
      const marca = criar('input');
      marca.type = 'checkbox';
      marca.checked = dados.campanha.fichas_abertas === true;
      marca.addEventListener('change', function () { mudarVisibilidade(marca); });
      const texto = criar('span', 'alternar-regra__texto');
      texto.appendChild(criar('strong', '', 'Jogadores veem as fichas uns dos outros'));
      texto.appendChild(criar('small', '', 'Desligado: só você vê as fichas. Ligado: cada jogador também abre as dos outros, só para ler.'));
      rotulo.appendChild(marca);
      rotulo.appendChild(texto);
      refs.visibilidade.appendChild(rotulo);
    } else {
      refs.visibilidade.appendChild(criar('p', 'campanha__visibilidade-texto'));
    }
  }

  async function mudarVisibilidade(marca) {
    const id = fx.id;
    const ligado = marca.checked;
    marca.disabled = true;
    try {
      await OP.campanhas.editar(id, { fichas_abertas: ligado });
      aviso('ok', ligado ? 'Agora os jogadores veem as fichas uns dos outros.' : 'Agora só você vê as fichas.');
    } catch (erro) {
      marca.checked = !ligado;
      aviso('erro', erro.message);
    }
    marca.disabled = false;
  }

  function iniciarFichas(dados) {
    fx.id = dados.campanha.id;
    fx.papel = dados.papel;
    fx.assinatura = '';
    fx.carregou = false;
    fx.foco = null;
    refs.fichas.hidden = false;
    refs.grade2.hidden = true;
    refs.grade2.textContent = '';
    refs.fichasContagem.textContent = '';
    desenharVisibilidade(dados);
    mostrarEstado(refs.fichasVazio, { texto: 'Carregando fichas…', ocupado: true });
    OP.campanhas.acompanhar(fx.id, aoAtualizarFichas);
  }

  function focoDaGrade() {
    const ativo = document.activeElement;
    if (!ativo || !refs.grade2.contains(ativo)) return null;
    const item = ativo.closest('li[data-ref]');
    if (!item) return null;
    return { ref: item.getAttribute('data-ref'), tirar: ativo.hasAttribute('data-tirar') };
  }

  function atualizarTempos() {
    Array.prototype.forEach.call(refs.grade2.children, function (item) {
      const antigo = item.querySelector('time');
      const quando = Number(item.getAttribute('data-atualizado'));
      if (!antigo || !quando) return;
      antigo.replaceWith(OP.uiFichas.pecas.criarTempo({ atualizadoEm: new Date(quando * 1000) }));
    });
  }

  function desenharFichas() {
    const E = OP.campanhas.estado;
    const fichas = E.fichas;
    const assinatura = JSON.stringify([
      fx.papel, E.fichasAbertas, E.ocultas,
      fichas.map(function (f) {
        const g = E.resumos[String(f.ref)];
        return [f.ref, f.rev, f.nome, f.dono, f.minha, f.ficha_id ? OP.fichas.existe(f.ficha_id) : false, g ? (g.erro ? 'e' : 'r') : 'c'];
      })
    ]);
    if (assinatura === fx.assinatura && fx.foco === null) {
      atualizarTempos();
      return;
    }
    fx.assinatura = assinatura;
    const foco = focoDaGrade();
    refs.fichasContagem.textContent = textoFichas(fichas.length);
    if (fx.papel !== 'mestre') {
      const texto = refs.visibilidade.querySelector('.campanha__visibilidade-texto');
      if (texto) {
        texto.textContent = (E.fichasAbertas ? 'As fichas dos outros jogadores estão visíveis.' : 'O mestre deixou as fichas dos outros jogadores visíveis só para ele.') +
          (E.ocultas ? ' (' + textoFichas(E.ocultas) + ')' : '');
      }
    }
    refs.grade2.textContent = '';
    if (!fichas.length) {
      refs.grade2.hidden = true;
      if (fx.papel === 'mestre') {
        mostrarEstado(refs.fichasVazio, { texto: 'Nenhuma ficha na campanha ainda. Mande o link de convite: cada jogador entra e adiciona a própria ficha.' });
      } else {
        mostrarEstado(refs.fichasVazio, {
          texto: 'Você ainda não pôs uma ficha nesta campanha.',
          acoes: [{ texto: 'Adicionar ficha', primario: true, icone: 'mais', aoClicar: function () { abrirAdicionar(refs.fichasVazio.querySelector('button')); } }]
        });
      }
    } else {
      esconderEstado(refs.fichasVazio);
      fichas.forEach(function (f) { refs.grade2.appendChild(criarCartaoDeFicha(f)); });
      refs.grade2.hidden = false;
    }
    // O foco: depois de Tirar, no cartão seguinte; numa atualização, de volta onde estava
    let alvo = null;
    if (fx.foco !== null) {
      alvo = fx.foco === 'titulo' ? refs.fichasTitulo : refs.grade2.querySelector('[data-ref="' + fx.foco + '"] .cartao-agente__link');
      fx.foco = null;
      (alvo || refs.fichasTitulo).focus();
    } else if (foco) {
      const item = refs.grade2.querySelector('[data-ref="' + foco.ref + '"]');
      alvo = item && (foco.tirar ? item.querySelector('[data-tirar]') : item.querySelector('.cartao-agente__link'));
      if (alvo) alvo.focus();
    }
  }

  function aoAtualizarFichas(erro) {
    if (!fx.id || !ui.rota || ui.rota.campanha !== fx.id) return;
    if (erro) {
      if (erro.status === 404) {
        redesenhar();
      } else if (!fx.carregou) {
        mostrarEstado(refs.fichasVazio, { texto: erro.message, acoes: [{ texto: 'Tentar de novo', aoClicar: function () { OP.campanhas.acompanhar(fx.id, aoAtualizarFichas); } }] });
      }
      return;
    }
    fx.carregou = true;
    desenharFichas();
  }

  function tirarDoCartao(item) {
    const ref = item.getAttribute('data-ref');
    const ficha = OP.campanhas.estado.fichas.filter(function (f) { return String(f.ref) === ref; })[0];
    if (!ficha) return;
    const nome = OP.uiFichas.pecas.nomeExibido(ficha.nome);
    const id = fx.id;
    OP.ui.confirmar({
      titulo: 'Tirar "' + nome + '" da campanha?',
      texto: 'A ficha continua na conta e no arquivo de quem a tem; só deixa de aparecer aqui.',
      textoConfirmar: 'Tirar da campanha',
      aoConfirmar: async function () {
        const itens = Array.prototype.slice.call(refs.grade2.children);
        const posicao = itens.indexOf(item);
        const vizinho = itens[posicao + 1] || itens[posicao - 1];
        try {
          await OP.campanhas.tirarFicha(id, ref);
          if (fx.id !== id) return;
          fx.foco = vizinho ? vizinho.getAttribute('data-ref') : 'titulo';
          aviso('ok', 'Ficha "' + nome + '" tirada da campanha.');
          OP.campanhas.atualizar();
        } catch (erro) {
          aviso('erro', erro.message);
        }
      }
    });
  }

  function sairDaCampanha(campanha) {
    OP.ui.confirmar({
      titulo: 'Sair da campanha "' + campanha.nome + '"?',
      texto: 'Suas fichas saem da campanha. Para voltar, você vai precisar do link de convite.',
      textoConfirmar: 'Sair da campanha',
      aoConfirmar: async function () {
        try {
          await OP.campanhas.sair(campanha.id);
          OP.uiApp.irPara('campanhas');
          aviso('ok', 'Você saiu da campanha "' + campanha.nome + '".');
        } catch (erro) {
          aviso('erro', erro.message);
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     Janela Adicionar ficha (§7.5)
     ------------------------------------------------------------------------ */

  const add = { geracao: 0, ocupado: false, acao: '' };

  function erroDaJanelaFicha(texto) {
    refs.aErro.textContent = texto || '';
    refs.aErro.hidden = !texto;
  }

  /** Por que ainda não dá para adicionar (ou null se dá), no padrão do bloqueio do Compartilhar. */
  function bloqueioDoAdicionar() {
    const c = OP.conta.estado;
    if (!c.conectado) return { texto: 'Entre com o Discord para adicionar uma ficha.', acao: 'entrar', rotulo: 'Entrar com o Discord' };
    if (!c.nuvem) return { texto: 'As fichas na conta ainda não foram ativadas neste servidor. Quem administra o site precisa rodar o worker/schema.sql de novo no banco.', acao: '' };
    if (!OP.nuvem.estado.ativo) return { texto: 'A campanha abre a ficha a partir da sua conta, e "Salvar minhas fichas na conta" está desligado.', acao: 'ligar', rotulo: 'Ligar e continuar' };
    if (!OP.fichas.listar().length) return { texto: 'Você ainda não tem fichas neste navegador.', acao: 'nova', rotulo: 'Nova ficha' };
    return null;
  }

  function textoDaOpcao(resumo) {
    return resumo ? resumo.classeTexto : '';
  }

  function criarOpcaoDeFicha(linha, jaEsta) {
    const pecas = OP.uiFichas.pecas;
    const ficha = OP.fichas.ler(linha.id);
    const resumo = ficha ? OP.uiFichas.pecas.resumoDeFicha(ficha) : null;
    const nome = pecas.nomeExibido(linha.nome);
    const item = criar('li');
    const botao = criar('button', 'campanha-ficha__opcao');
    botao.type = 'button';
    botao.setAttribute('data-ficha-id', linha.id);
    if (resumo) botao.appendChild(pecas.criarMonograma(resumo, 'monograma--pequeno'));
    else {
      const selo = criar('span', 'monograma monograma--pequeno');
      selo.setAttribute('aria-hidden', 'true');
      selo.appendChild(criar('span', 'monograma__letras', OP.uiFichas.monograma(linha.nome)));
      botao.appendChild(selo);
    }
    const textos = criar('span', 'campanha-ficha__textos');
    textos.appendChild(criar('strong', 'campanha-ficha__nome', nome));
    const classe = textoDaOpcao(resumo);
    if (classe) textos.appendChild(criar('small', 'campanha-ficha__classe', classe));
    botao.appendChild(textos);
    const classeLida = classe.replace(/ · /g, ' ');
    if (jaEsta) {
      botao.setAttribute('aria-disabled', 'true');
      botao.appendChild(criar('span', 'campanha-ficha__ja', 'Já está na campanha'));
      botao.setAttribute('aria-label', nome + (classeLida ? ', ' + classeLida : '') + ', já está na campanha');
    } else {
      botao.setAttribute('aria-label', nome + (classeLida ? ', ' + classeLida : '') + ', adicionar');
    }
    botao.addEventListener('click', function () { escolherParaAdicionar(botao, linha, nome); });
    item.appendChild(botao);
    return item;
  }

  function desenharOpcoes() {
    const jaEstao = {};
    OP.campanhas.estado.fichas.forEach(function (f) { if (f.minha && f.ficha_id) jaEstao[f.ficha_id] = true; });
    refs.aLista.textContent = '';
    OP.fichas.listar().forEach(function (linha) { refs.aLista.appendChild(criarOpcaoDeFicha(linha, Boolean(jaEstao[linha.id]))); });
    refs.aStatus.hidden = true;
    refs.aLista.hidden = false;
  }

  async function prepararAdicionar(geracao) {
    refs.aLista.hidden = true;
    refs.aLista.textContent = '';
    refs.aStatus.hidden = true;
    const bloqueio = bloqueioDoAdicionar();
    refs.aBloqueio.hidden = !bloqueio;
    if (bloqueio) {
      refs.aBloqueioTexto.textContent = bloqueio.texto;
      refs.aBloqueioBotao.hidden = !bloqueio.acao;
      refs.aBloqueioBotao.textContent = bloqueio.rotulo || '';
      add.acao = bloqueio.acao;
      if (bloqueio.acao === 'nova') refs.aBloqueioBotao.setAttribute('data-acao-app', 'nova-ficha');
      else refs.aBloqueioBotao.removeAttribute('data-acao-app');
      return;
    }
    refs.aStatus.textContent = 'Conferindo suas fichas na conta…';
    refs.aStatus.hidden = false;
    try {
      await OP.nuvem.sincronizar();
    } catch (erro) { /* a lista sai mesmo assim; garantirNaNuvem confere ao escolher */ }
    if (geracao !== add.geracao) return;
    desenharOpcoes();
  }

  function abrirAdicionar(quemAbriu) {
    if (!refs.aDialogo) return;
    add.geracao++;
    erroDaJanelaFicha('');
    OP.ui.abrirDialogo(refs.aDialogo, quemAbriu);
    prepararAdicionar(add.geracao);
  }

  function aoBloqueioAdicionar() {
    if (add.acao === 'ligar') {
      OP.nuvem.definirAtivo(true);
      add.geracao++;
      prepararAdicionar(add.geracao);
    } else if (add.acao === 'entrar') {
      OP.conta.entrar();
    } else if (add.acao === 'nova') {
      refs.aDialogo.close(); // a ação "nova-ficha" do botão cria a ficha
    }
  }

  async function escolherParaAdicionar(botao, linha, nome) {
    if (botao.getAttribute('aria-disabled') === 'true' || add.ocupado || !fx.id) return;
    add.ocupado = true;
    erroDaJanelaFicha('');
    botao.setAttribute('aria-busy', 'true');
    refs.aStatus.textContent = 'Adicionando…';
    refs.aStatus.hidden = false;
    try {
      const naConta = await OP.nuvem.garantirNaNuvem(linha.id);
      if (!naConta) throw new Error('A ficha ainda não está na sua conta. Confira se "Salvar minhas fichas na conta" está ligado e tente de novo.');
      await OP.campanhas.adicionarFicha(fx.id, linha.id);
      refs.aDialogo.close();
      aviso('ok', 'Ficha "' + nome + '" adicionada à campanha.');
      OP.campanhas.atualizar();
    } catch (erro) {
      erroDaJanelaFicha(erro.message);
      refs.aStatus.hidden = true;
    }
    botao.removeAttribute('aria-busy');
    add.ocupado = false;
  }

  /* ------------------------------------------------------------------------
     Janela Nova campanha / Editar campanha
     ------------------------------------------------------------------------ */

  const jan = { dados: null, banner: '', bannerMudou: false, ocupado: false };
  const AJUDA_BANNER = 'Proporção fixa 3:1 (ex.: 1500 × 500 px). PNG, JPEG ou WEBP. Se a imagem tiver outra proporção, fica o centro dela, como na prévia.';
  const ARQUIVO_MAXIMO = 15 * 1024 * 1024; // bytes lidos do disco (o resultado reduzido cabe em 200 mil caracteres)
  const QUALIDADES = [0.8, 0.7, 0.6, 0.5];
  const FATORES = [1, 0.75, 0.5]; // 1200, 900 e 600 px de largura máxima

  function mensagemBanner(texto) {
    refs.dBannerMsg.textContent = texto;
  }

  /**
   * Recorta o centro da imagem em 3:1, reduz para no máximo 1200×400 e devolve um JPEG (data URL) que passa em bannerValido.
   * Tenta qualidades de 0,8 a 0,5 e, se ainda pesar, 900 e 600 px de largura; '' se nada couber.
   */
  function reduzirBanner(imagem) {
    const largura = imagem.naturalWidth || imagem.width;
    const altura = imagem.naturalHeight || imagem.height;
    if (!largura || !altura) return '';
    const base = OP.campanhas.dimensoesBanner(largura, altura);
    for (let f = 0; f < FATORES.length; f++) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(base.largura * FATORES[f]));
      canvas.height = Math.max(1, Math.round(base.altura * FATORES[f]));
      const contexto = canvas.getContext('2d');
      if (!contexto) return '';
      contexto.fillStyle = '#ffffff'; // PNG transparente vira fundo branco no JPEG
      contexto.fillRect(0, 0, canvas.width, canvas.height);
      contexto.drawImage(imagem, base.sx, base.sy, base.sl, base.sa, 0, 0, canvas.width, canvas.height);
      for (let q = 0; q < QUALIDADES.length; q++) {
        const texto = canvas.toDataURL('image/jpeg', QUALIDADES[q]);
        if (OP.campanhas.bannerValido(texto)) return texto;
      }
    }
    return '';
  }

  function desenharPrevia() {
    const tem = OP.campanhas.bannerValido(jan.banner);
    refs.dPrevia.setAttribute('data-vazia', tem ? 'nao' : 'sim');
    refs.dPreviaImg.hidden = !tem;
    refs.dSemBanner.hidden = tem;
    refs.dRemover.hidden = !tem;
    if (tem) refs.dPreviaImg.setAttribute('src', jan.banner);
    else refs.dPreviaImg.removeAttribute('src');
  }

  function aoEscolherImagem() {
    const arquivo = refs.dArquivo.files && refs.dArquivo.files[0];
    refs.dArquivo.value = ''; // permite escolher o mesmo arquivo de novo
    if (!arquivo) return;
    if (['image/png', 'image/jpeg', 'image/webp'].indexOf(arquivo.type) === -1) {
      mensagemBanner('Aviso: use uma imagem PNG, JPEG ou WEBP.');
      return;
    }
    if (arquivo.size > ARQUIVO_MAXIMO) {
      mensagemBanner('Aviso: a imagem passa de 15 MB. Escolha uma menor.');
      return;
    }
    mensagemBanner('Lendo a imagem…');
    const leitor = new FileReader();
    leitor.onerror = function () { mensagemBanner('Aviso: não foi possível ler a imagem.'); };
    leitor.onload = function () {
      const origem = String(leitor.result || '');
      if (!/^data:image\/(png|jpeg|webp);base64,/.test(origem)) {
        mensagemBanner('Aviso: o arquivo não é uma imagem PNG, JPEG ou WEBP.');
        return;
      }
      const imagem = new Image();
      imagem.onerror = function () { mensagemBanner('Aviso: a imagem está danificada ou não pôde ser aberta.'); };
      imagem.onload = function () {
        const texto = reduzirBanner(imagem);
        if (!texto) {
          mensagemBanner('Aviso: não foi possível reduzir a imagem o bastante. Tente outra.');
          return;
        }
        jan.banner = texto;
        jan.bannerMudou = true;
        desenharPrevia();
        mensagemBanner('Banner pronto. ' + AJUDA_BANNER);
      };
      imagem.src = origem;
    };
    leitor.readAsDataURL(arquivo);
  }

  function aoRemoverBanner() {
    jan.banner = '';
    jan.bannerMudou = true;
    desenharPrevia();
    mensagemBanner('Banner removido. ' + AJUDA_BANNER);
    refs.dArquivo.focus();
  }

  function mostrarErroDaJanela(texto) {
    refs.dErro.textContent = texto || '';
    refs.dErro.hidden = !texto;
  }

  function marcarNomeInvalido(texto) {
    refs.dNomeAviso.textContent = texto || '';
    refs.dNomeAviso.hidden = !texto;
    if (texto) refs.dNome.setAttribute('aria-invalid', 'true');
    else refs.dNome.removeAttribute('aria-invalid');
  }

  function definirOcupado(ocupado, texto) {
    jan.ocupado = ocupado;
    refs.dEnviar.disabled = ocupado;
    refs.dEnviar.setAttribute('aria-busy', ocupado ? 'true' : 'false');
    refs.dEnviar.textContent = texto;
    refs.dExcluir.disabled = ocupado;
  }

  /** Abre a janela: sem `dados`, cria; com os dados de uma campanha (do mestre), edita. */
  function abrirJanela(dados, quemAbriu) {
    if (!refs.dialogo) return;
    const editando = Boolean(dados);
    jan.dados = dados || null;
    jan.banner = editando && OP.campanhas.bannerValido(dados.campanha.banner) ? dados.campanha.banner : '';
    jan.bannerMudou = false;
    refs.dTitulo.textContent = editando ? 'Editar campanha' : 'Nova campanha';
    refs.dNome.value = editando ? dados.campanha.nome : '';
    refs.dDescricao.value = editando ? dados.campanha.descricao || '' : '';
    refs.dExcluir.hidden = !editando;
    mostrarErroDaJanela('');
    marcarNomeInvalido('');
    mensagemBanner(AJUDA_BANNER);
    definirOcupado(false, editando ? 'Salvar' : 'Criar campanha');
    desenharPrevia();
    if (OP.ui && OP.ui.abrirDialogo) OP.ui.abrirDialogo(refs.dialogo, quemAbriu);
    else refs.dialogo.showModal();
    refs.dNome.focus();
  }

  async function enviarJanela(evento) {
    evento.preventDefault();
    if (jan.ocupado) return;
    const nome = refs.dNome.value.replace(/\s+/g, ' ').trim();
    if (!nome) {
      marcarNomeInvalido('Aviso: dê um nome à campanha.');
      refs.dNome.focus();
      return;
    }
    marcarNomeInvalido('');
    mostrarErroDaJanela('');
    const editando = Boolean(jan.dados);
    const campos = { nome: nome, descricao: refs.dDescricao.value };
    if (!editando && jan.banner) campos.banner = jan.banner;
    if (editando && jan.bannerMudou) campos.banner = jan.banner; // '' remove
    definirOcupado(true, editando ? 'Salvando…' : 'Criando…');
    try {
      if (editando) {
        const dados = await OP.campanhas.editar(jan.dados.campanha.id, campos);
        refs.dialogo.close();
        aviso('ok', 'Campanha salva.');
        if (ui.rota && ui.rota.campanha === dados.campanha.id) {
          ui.focarEditar = true;
          redesenhar();
        }
      } else {
        const dados = await OP.campanhas.criar(campos);
        refs.dialogo.close();
        OP.uiApp.irPara('campanha', dados.campanha.id);
        aviso('ok', 'Campanha criada. Copie o link de convite e mande para os jogadores.');
      }
    } catch (erro) {
      mostrarErroDaJanela(erro.message);
      definirOcupado(false, editando ? 'Salvar' : 'Criar campanha');
    }
  }

  function excluirDaJanela() {
    if (!jan.dados || jan.ocupado) return;
    const c = jan.dados.campanha;
    OP.ui.confirmar({
      titulo: 'Excluir a campanha "' + c.nome + '"?',
      texto: 'As fichas continuam nas contas dos jogadores; só a campanha, o convite e a lista de jogadores somem. Não dá para desfazer.',
      textoConfirmar: 'Excluir campanha',
      perigo: true,
      aoConfirmar: async function () {
        definirOcupado(true, 'Salvando…');
        try {
          await OP.campanhas.excluir(c.id);
          refs.dialogo.close();
          OP.uiApp.irPara('campanhas');
          aviso('ok', 'Campanha "' + c.nome + '" excluída.');
        } catch (erro) {
          mostrarErroDaJanela(erro.message);
          definirOcupado(false, 'Salvar');
        }
      }
    });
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
    refs.convite = document.getElementById('campanha-convite');
    refs.conviteLink = document.getElementById('campanha-convite-link');
    refs.conviteNovo = document.getElementById('campanha-convite-novo');
    refs.conviteAviso = document.getElementById('campanha-convite-aviso');
    refs.fichas = document.getElementById('campanha-fichas');
    refs.fichasTitulo = document.getElementById('campanha-fichas-titulo');
    refs.fichasContagem = document.getElementById('campanha-fichas-contagem');
    refs.visibilidade = document.getElementById('campanha-visibilidade');
    refs.grade2 = document.getElementById('campanha-grade');
    refs.fichasVazio = document.getElementById('campanha-fichas-vazio');
    refs.aDialogo = document.getElementById('dialogo-campanha-ficha');
    refs.dialogo = document.getElementById('dialogo-campanha');
    if (refs.dialogo) {
      refs.dTitulo = document.getElementById('campanha-dlg-titulo');
      refs.dErro = document.getElementById('campanha-dlg-erro');
      refs.dNome = document.getElementById('campanha-dlg-nome');
      refs.dNomeAviso = document.getElementById('campanha-dlg-nome-aviso');
      refs.dPrevia = document.getElementById('campanha-dlg-previa');
      refs.dPreviaImg = document.getElementById('campanha-dlg-previa-img');
      refs.dSemBanner = document.getElementById('campanha-dlg-sem-banner');
      refs.dArquivo = document.getElementById('campanha-dlg-arquivo');
      refs.dRemover = document.getElementById('campanha-dlg-remover');
      refs.dBannerMsg = document.getElementById('campanha-dlg-banner-msg');
      refs.dDescricao = document.getElementById('campanha-dlg-descricao');
      refs.dExcluir = document.getElementById('campanha-dlg-excluir');
      refs.dEnviar = document.getElementById('campanha-dlg-enviar');
      refs.dArquivo.addEventListener('change', aoEscolherImagem);
      refs.dRemover.addEventListener('click', aoRemoverBanner);
      refs.dExcluir.addEventListener('click', excluirDaJanela);
      document.getElementById('campanha-dlg-form').addEventListener('submit', enviarJanela);
      refs.dialogo.addEventListener('click', function (evento) {
        if (evento.target.closest('[data-fechar-dialogo]')) refs.dialogo.close();
      });
      refs.dNome.addEventListener('input', function () { if (refs.dNome.value.trim()) marcarNomeInvalido(''); });
    }
    if (refs.convite) {
      document.getElementById('campanha-convite-copiar').addEventListener('click', copiarConvite);
      refs.conviteNovo.addEventListener('click', gerarLinkNovo);
      refs.conviteLink.addEventListener('focus', function () { refs.conviteLink.select(); });
    }
    if (refs.grade2) {
      refs.grade2.addEventListener('click', function (evento) {
        const botao = evento.target.closest('[data-tirar]');
        if (botao) tirarDoCartao(botao.closest('li'));
      });
    }
    if (refs.aDialogo) {
      refs.aErro = document.getElementById('campanha-ficha-erro');
      refs.aBloqueio = document.getElementById('campanha-ficha-bloqueio');
      refs.aBloqueioTexto = document.getElementById('campanha-ficha-bloqueio-texto');
      refs.aBloqueioBotao = document.getElementById('campanha-ficha-bloqueio-botao');
      refs.aStatus = document.getElementById('campanha-ficha-status');
      refs.aLista = document.getElementById('campanha-ficha-lista');
      refs.aBloqueioBotao.addEventListener('click', aoBloqueioAdicionar);
      refs.aDialogo.addEventListener('close', function () { add.geracao++; });
      refs.aDialogo.addEventListener('click', function (evento) {
        if (evento.target === refs.aDialogo || evento.target.closest('[data-fechar-dialogo]')) refs.aDialogo.close();
      });
    }
    if (refs.nova) refs.nova.addEventListener('click', function () { abrirJanela(null, refs.nova); });
    if (OP.uiApp) OP.uiApp.aoTrocarVista(function (vista) {
      if (vista === 'campanha' && ui.titulo) document.title = ui.titulo;
      if (vista !== 'campanha') OP.campanhas.pararDeAcompanhar(); // fora da tela da campanha não se consulta o servidor
    });
    atualizarAcesso();
    OP.conta.aoMudar(aoContaMudar);
  }

  OP.uiCampanhas = { montar: montar, mostrar: mostrar };
})(window.OP);
