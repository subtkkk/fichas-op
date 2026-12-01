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
    if (dados.papel !== 'mestre') return;
    const editar = criar('button', 'botao', 'Editar campanha');
    editar.type = 'button';
    editar.addEventListener('click', function () { abrirJanela(dados, editar); });
    refs.acoes.appendChild(editar);
    if (ui.focarEditar) { // depois de salvar, o foco volta a quem abriu a janela (o botão foi redesenhado)
      ui.focarEditar = false;
      editar.focus();
    }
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
     Janela Nova campanha / Editar campanha
     ------------------------------------------------------------------------ */

  const jan = { dados: null, banner: '', bannerMudou: false, ocupado: false };
  const AJUDA_BANNER = 'PNG, JPEG ou WEBP. A imagem é reduzida e aparece cortada nas bordas, como na prévia.';
  const ARQUIVO_MAXIMO = 15 * 1024 * 1024; // bytes lidos do disco (o resultado reduzido cabe em 200 mil caracteres)
  const QUALIDADES = [0.8, 0.7, 0.6, 0.5];
  const FATORES = [1, 0.75, 0.5]; // 1200, 900 e 600 px de largura máxima

  function mensagemBanner(texto) {
    refs.dBannerMsg.textContent = texto;
  }

  /**
   * Reduz a imagem para no máximo 1200×600 e devolve um JPEG (data URL) que passa em bannerValido.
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
      contexto.drawImage(imagem, 0, 0, canvas.width, canvas.height);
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
    if (refs.nova) refs.nova.addEventListener('click', function () { abrirJanela(null, refs.nova); });
    if (OP.uiApp) OP.uiApp.aoTrocarVista(function (vista) { if (vista === 'campanha' && ui.titulo) document.title = ui.titulo; });
    atualizarAcesso();
    OP.conta.aoMudar(aoContaMudar);
  }

  OP.uiCampanhas = { montar: montar, mostrar: mostrar };
})(window.OP);
