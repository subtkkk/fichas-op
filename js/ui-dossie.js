/* ==========================================================================
   js/ui-dossie.js — capa do dossiê, vitais, índice das seções e tema
   (OP.uiDossie)
   --------------------------------------------------------------------------
   Entra no ciclo de desenho do js/ui.js (OP.ui.registrarExtensao):
   - capa: monograma (iniciais do nome), código do registro (do id da ficha);
   - vitais (PV, PE, SAN): os números e as barras vêm de data-saida e
     data-largura (ui.js); aqui só o estado visual (nível da barra), os
     botões −/+ desligados enquanto não há classe (o máximo é desconhecido)
     e a janela de ajuste (−5…+5, dano/cura de N e desfazer o último);
   - índice: rola até a seção e marca a seção visível (aria-current);
   - Ações da ficha (etapa 02): o menu do computador e o diálogo do celular com as
     ferramentas da ficha, mais o botão "Verificações (n)" (handlers que já existiam);
   - tema: data-elemento na ficha e no painel de rolagens. SÓ APARÊNCIA: não
     muda afinidade, regras nem nenhum valor da ficha. A escolha fica nas
     preferências do navegador (OP.prefs), por ficha. O seletor está no
     diálogo Aparência (js/ui-aparencia.js); na ficha, o botão "Tema" do
     dossiê mostra o tema atual e abre esse diálogo.
   ========================================================================== */
window.OP = window.OP || {};

(function (OP) {
  'use strict';

  const refs = {};
  let temaAplicado = null;
  let idDesenhado = null;

  function reduzMovimento() {
    return OP.uiApp ? OP.uiApp.reduzMovimento() : Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function definirTexto(elemento, texto) {
    if (elemento && elemento.textContent !== texto) elemento.textContent = texto;
  }

  function dadosTema(id) {
    return OP.data.temasFicha.find(function (tema) { return tema.id === id; }) || OP.data.temasFicha[0];
  }

  /* ------------------------------------------------------------------------
     Tema visual
     ------------------------------------------------------------------------ */

  function montarSeletorTema() {
    const caixa = refs.opcoesTema;
    caixa.textContent = '';
    OP.data.temasFicha.forEach(function (tema) {
      const rotulo = document.createElement('label');
      rotulo.className = 'seletor-tema__opcao';
      rotulo.setAttribute('data-tema-opcao', tema.id);
      rotulo.title = tema.nome + ' — ' + tema.descricao;
      rotulo.style.setProperty('--cor-amostra', tema.cor);

      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'tema-ficha';
      radio.value = tema.id;
      radio.className = 'seletor-tema__radio';
      rotulo.appendChild(radio);

      const amostra = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      amostra.setAttribute('class', 'seletor-tema__icone');
      amostra.setAttribute('aria-hidden', 'true');
      amostra.setAttribute('focusable', 'false');
      const uso = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      uso.setAttribute('href', '#ic-' + tema.id);
      amostra.appendChild(uso);
      rotulo.appendChild(amostra);

      const nome = document.createElement('span');
      nome.className = 'seletor-tema__nome';
      nome.textContent = tema.nome;
      rotulo.appendChild(nome);
      caixa.appendChild(rotulo);
    });

    refs.seletorTema.addEventListener('change', function (evento) {
      const radio = evento.target.closest('input[name="tema-ficha"]');
      if (!radio || !radio.checked) return;
      const id = OP.fichas.idAtual();
      if (id) OP.prefs.definirTema(id, radio.value);
      aplicarTema(radio.value, true);
    });
  }

  /**
   * Aplica um tema na ficha e no painel de rolagens (e no fundo, enquanto a
   * ficha está na tela). Com transição: a página se dissolve no tema novo
   * (View Transitions) ou, sem esse recurso, as cores deslizam (@property).
   */
  function aplicarTema(idTema, comTransicao) {
    const tema = dadosTema(idTema);
    if (temaAplicado === tema.id) return;
    const raiz = document.documentElement;
    const animar = comTransicao && !reduzMovimento() && document.body.dataset.vista === 'ficha';
    if (animar && typeof document.startViewTransition === 'function' && !raiz.dataset.transicao) {
      raiz.dataset.transicao = 'tema';
      let feita = false;
      const aplicar = function () {
        if (feita) return;
        feita = true;
        trocarTema(tema);
      };
      const reserva = setTimeout(aplicar, 300); // se o navegador atrasar a passagem, troca mesmo assim
      const terminar = function () {
        clearTimeout(reserva);
        aplicar();
        if (raiz.dataset.transicao === 'tema') delete raiz.dataset.transicao;
      };
      try {
        document.startViewTransition(aplicar).finished.then(terminar, terminar);
      } catch (erro) {
        terminar();
      }
      return;
    }
    if (animar) {
      raiz.classList.add('trocando-tema');
      clearTimeout(refs.timerTema);
      refs.timerTema = setTimeout(function () { raiz.classList.remove('trocando-tema'); }, 700);
    }
    trocarTema(tema);
  }

  function trocarTema(tema) {
    temaAplicado = tema.id;
    refs.vista.setAttribute('data-elemento', tema.id);
    refs.rolagens.setAttribute('data-elemento', tema.id);
    refs.atmosfera.setAttribute('data-elemento', tema.id);
    document.body.setAttribute('data-tema-ficha', tema.id);
    refs.seloIcone.setAttribute('href', '#ic-' + tema.id);
    refs.temaIcone.setAttribute('href', '#ic-' + tema.id);
    definirTexto(refs.temaNome, tema.nome);
    refs.botaoTema.setAttribute('aria-label', 'Tema ' + tema.nome + '. Abrir a aparência da ficha para trocar');
    refs.opcoesTema.querySelectorAll('input[name="tema-ficha"]').forEach(function (radio) {
      radio.checked = radio.value === tema.id;
    });
    sincronizarSeletor();
  }

  /**
   * O seletor mora no diálogo Aparência, que também abre fora da ficha: sem
   * ficha na tela ele fica desligado (o tema é guardado por ficha).
   */
  function sincronizarSeletor() {
    const disponivel = document.body.dataset.vista === 'ficha' && Boolean(OP.fichas.idAtual());
    refs.seletorTema.disabled = !disponivel;
    const tema = dadosTema(temaAplicado);
    definirTexto(refs.temaAtual, disponivel ? tema.nome + ' — ' + tema.descricao : 'Abra uma ficha para escolher o tema dela.');
  }

  /* ------------------------------------------------------------------------
     Capa e vitais (a cada desenho)
     ------------------------------------------------------------------------ */

  /** Nível visual da barra (só cor; não é regra do jogo). */
  function nivelBarra(percentual) {
    if (percentual <= 0) return 'zero';
    if (percentual <= 25) return 'critico';
    if (percentual <= 50) return 'baixo';
    return 'ok';
  }

  /** Um "−5"/"+3" sobe do valor por um instante quando PV, PE ou SAN mudam (feedback do ajuste). */
  const ultimoValor = {};
  function mostrarVariacao(elemento, id, atual) {
    const anterior = ultimoValor[id];
    ultimoValor[id] = atual;
    if (anterior === undefined || anterior === null || atual === null || anterior === atual) return;
    const delta = atual - anterior;
    const valor = elemento.querySelector('.vital__valor');
    if (!valor) return;
    const marca = document.createElement('span');
    marca.className = 'vital__variacao vital__variacao--' + (delta < 0 ? 'menos' : 'mais');
    marca.setAttribute('aria-hidden', 'true');
    marca.textContent = (delta < 0 ? '−' : '+') + Math.abs(delta);
    valor.appendChild(marca);
    window.setTimeout(function () { if (marca.parentNode) marca.parentNode.removeChild(marca); }, 1300);
  }

  function desenharVitais(derivados) {
    let semClasse = false;
    OP.data.recursos.forEach(function (recurso) {
      const estado = derivados.recursos[recurso.id];
      const elemento = refs.vitais[recurso.id];
      if (!elemento || !estado) return;
      const definido = Boolean(estado.classeDefinida);
      if (!definido) semClasse = true;
      const nivel = definido ? nivelBarra(OP.calc.numero(estado.percentual)) : 'indefinido';
      if (elemento.dataset.nivel !== nivel) elemento.dataset.nivel = nivel;
      mostrarVariacao(elemento, recurso.id, definido ? OP.calc.numero(estado.atual) : null);
      elemento.querySelectorAll('[data-passo]').forEach(function (botao) {
        if (botao.disabled === definido) botao.disabled = !definido;
      });
      const abrir = elemento.querySelector('[data-abrir-vital]');
      if (abrir) {
        if (abrir.disabled === definido) abrir.disabled = !definido;
        const textoNivel = { zero: ' (zerado)', critico: ' (crítico)', baixo: ' (baixo)' }[nivel] || '';
        const rotulo = definido
          ? recurso.sigla + ' ' + textoNumero(estado.atual) + '/' + textoNumero(estado.max) + ', ajustar' + textoNivel
          : recurso.sigla + ': escolha uma classe para calcular';
        if (abrir.getAttribute('aria-label') !== rotulo) abrir.setAttribute('aria-label', rotulo);
      }
    });
    refs.hudSemClasse.hidden = !semClasse;
    // Morrendo: estado e contador no PV do trilho, no lugar da barra (A.5; só no computador, pelo CSS)
    const morrendo = derivados.condicoes && derivados.condicoes.morrendo;
    const pvVital = refs.vitais.pv;
    const hudMorrendo = document.getElementById('hud-morrendo');
    if (pvVital && hudMorrendo) {
      const ativo = Boolean(morrendo && morrendo.morrendo);
      if (hudMorrendo.hidden === ativo) hudMorrendo.hidden = !ativo;
      if (pvVital.getAttribute('data-morrendo') !== (ativo ? 'sim' : 'nao')) pvVital.setAttribute('data-morrendo', ativo ? 'sim' : 'nao');
      if (ativo) definirTexto(document.getElementById('hud-morrendo-n'), morrendo.turnos + '/' + morrendo.limite);
    }
    refs.hudTurno.classList.toggle('vital__turno--alerta', Boolean(derivados.conjuracao && derivados.conjuracao.passouLimite));
    desenharReacoes(derivados.defesa);
  }

  /** Esquiva e Bloqueio ao lado da Defesa: o número da reação e uma dica com a conta (ou "—" sem o treino). */
  function desenharReacoes(defesa) {
    if (!defesa) return;
    const esquiva = defesa.esquiva;
    const bloqueio = defesa.bloqueio;
    document.querySelectorAll('[data-esquiva]').forEach(function (saida) {
      definirTexto(saida, esquiva.disponivel ? String(esquiva.defesaComEsquiva) : '—');
      const celula = saida.closest('div');
      const dica = esquiva.disponivel
        ? 'Esquiva (reação): a Defesa vira ' + esquiva.defesaComEsquiva + ' contra um ataque (Defesa ' + defesa.total + ' ' + (esquiva.bonus < 0 ? '−' : '+') + ' ' + Math.abs(esquiva.bonus) + ' de Reflexos)'
        : 'Esquiva: exige treinamento em Reflexos';
      if (celula && celula.title !== dica) celula.title = dica;
    });
    document.querySelectorAll('[data-bloqueio]').forEach(function (saida) {
      definirTexto(saida, bloqueio.disponivel ? '−' + bloqueio.reducao : '—');
      const celula = saida.closest('div');
      const dica = bloqueio.disponivel
        ? 'Bloqueio (reação): reduz ' + bloqueio.reducao + ' de dano de um ataque (bônus de Fortitude)'
        : 'Bloqueio: exige treinamento em Fortitude';
      if (celula && celula.title !== dica) celula.title = dica;
    });
  }

  function desenhar(ficha, derivados) {
    const nome = String(ficha.identificacao.nome || '').trim();
    definirTexto(refs.monograma, OP.uiFichas.monograma(nome));
    definirTexto(refs.codigo, OP.uiFichas.codigoRegistro(ficha.id));
    definirTexto(refs.tituloTela, nome || 'Agente sem nome'); // H1 da ficha: o nome do agente (B.2 regra 2)
    refs.campoNome.classList.toggle('campo__destaque--vazio', !nome);
    // Celular/tablet: "Marina Duarte · Combatente · NEX 35%" no topo (a faixa do agente só existe no computador)
    const classe = OP.data.classes[ficha.identificacao.classe];
    const nivel = classe && classe.unidadeProgressao === 'estagio'
      ? 'Estágio ' + OP.calc.numero(ficha.identificacao.estagio)
      : (OP.calc.regraNexNivel(ficha)
        ? 'Nível ' + OP.calc.nivelDaFicha(ficha) + ' · NEX ' + OP.calc.numero(ficha.identificacao.nex) + '%'
        : 'NEX ' + OP.calc.numero(ficha.identificacao.nex) + '%');
    if (refs.avisoClasse) refs.avisoClasse.hidden = Boolean(classe);
    // Linha de identidade: monograma · nome · "Classe · NEX n%"
    refs.trilhoMono.setAttribute('data-mono', OP.uiFichas.monograma(nome)); // desenhado por CSS: fora do texto visível que o nome acessível precisa conter (P-12)
    definirTexto(refs.trilhoNome, nome || 'Sem nome');
    definirTexto(refs.trilhoSub, [classe ? classe.nome : 'escolha a classe', nivel].join(' · '));
    // O nome acessível começa pelo texto visível (A.7, P-12)
    refs.trilhoAgente.setAttribute('aria-label', (nome || 'Sem nome') + ' · ' + refs.trilhoSub.textContent + ', abrir Agente');
    // Outra ficha: o primeiro valor dela não é uma variação
    if (ficha.id !== idDesenhado) Object.keys(ultimoValor).forEach(function (id) { delete ultimoValor[id]; });
    desenharVitais(derivados);

    refs.derivados = derivados;
    desenharFolhaVital();

    // Outra ficha aberta: aplica o tema dela (sem animação)
    if (ficha.id !== idDesenhado) {
      idDesenhado = ficha.id;
      Object.keys(ultimoValor).forEach(function (id) { delete ultimoValor[id]; });
      folhaVital.ultimo = {};
      if (refs.dialogoVital && refs.dialogoVital.open) refs.dialogoVital.close();
      aplicarTema(OP.prefs.tema(ficha.id), false);
    }
  }

  /* ------------------------------------------------------------------------
     Ajuste de vitais: janela no desktop, gaveta no celular. Usa o mesmo
     campo dos Recursos (rec-<id>-atual), então os limites (0 e o máximo)
     e o salvamento são os de sempre; aqui só se soma e se guarda o último
     ajuste para poder desfazer.
     ------------------------------------------------------------------------ */

  // Palavras de cada vital para tirar e somar (só o rótulo dos botões)
  const ACOES_VITAL = {
    pv: { menos: 'Dano', mais: 'Cura' },
    pe: { menos: 'Gastar', mais: 'Recuperar' },
    san: { menos: 'Perder', mais: 'Recuperar' }
  };

  const folhaVital = { id: null, ultimo: {} }; // ultimo[id] = { anterior, novo }

  function textoNumero(valor) {
    return valor === null || valor === undefined || valor === '' ? '—' : String(valor);
  }

  /** "PV zerados", "PE zerados", "Sanidade zerada" (só o fato; a regra fica com a mesa). */
  function textoZerado(recurso) {
    return recurso.id === 'san' ? 'Sanidade zerada.' : recurso.sigla + ' zerados.';
  }

  function dadosRecurso(id) {
    return OP.data.recursos.find(function (recurso) { return recurso.id === id; });
  }

  function sinal(delta) {
    return (delta < 0 ? '−' : '+') + Math.abs(delta);
  }

  function abrirFolhaVital(id) {
    const recurso = dadosRecurso(id);
    if (!recurso || !refs.dialogoVital) return;
    folhaVital.id = id;
    refs.dialogoVital.setAttribute('data-vital', id);
    definirTexto(refs.vitalSigla, recurso.sigla);
    definirTexto(refs.vitalNome, recurso.nome);
    const acoes = ACOES_VITAL[id] || { menos: 'Tirar', mais: 'Somar' };
    definirTexto(refs.vitalMenos, acoes.menos);
    definirTexto(refs.vitalMais, acoes.mais);
    refs.vitalMenos.setAttribute('aria-label', acoes.menos + ': tirar a quantia de ' + recurso.sigla);
    refs.vitalMais.setAttribute('aria-label', acoes.mais + ': somar a quantia a ' + recurso.sigla);
    refs.vitalPassos.forEach(function (botao) {
      const delta = Number(botao.getAttribute('data-vital-delta'));
      botao.setAttribute('aria-label', (delta < 0 ? 'Menos ' : 'Mais ') + Math.abs(delta) + ' ' + recurso.sigla);
    });
    refs.vitalQuantia.value = '';
    definirTexto(refs.vitalMensagem, '');
    // Novo turno acompanha todo contador "PE no turno" (A.5): na folha do PE
    if (refs.vitalNovoTurno) refs.vitalNovoTurno.hidden = id !== 'pe';
    // Abre primeiro: desenharFolhaVital só desenha com a folha aberta (senão ela abriria com "— / —")
    if (!refs.dialogoVital.open) refs.dialogoVital.showModal();
    desenharFolhaVital();
    // Foco no −1 (não no campo: no celular, focar o campo abriria o teclado)
    const menosUm = refs.dialogoVital.querySelector('[data-vital-delta="-1"]');
    if (menosUm && !menosUm.disabled) menosUm.focus();
  }

  function desenharFolhaVital() {
    const id = folhaVital.id;
    if (!id || !refs.dialogoVital || !refs.dialogoVital.open || !refs.derivados) return;
    const estado = refs.derivados.recursos && refs.derivados.recursos[id];
    if (!estado) return;
    const definido = Boolean(estado.classeDefinida);
    definirTexto(refs.vitalAtual, textoNumero(estado.atual));
    definirTexto(refs.vitalMax, textoNumero(estado.max));
    const percentual = Math.max(0, Math.min(100, OP.calc.numero(estado.percentual)));
    const largura = (definido ? percentual : 0) + '%';
    if (refs.vitalBarra.style.width !== largura) refs.vitalBarra.style.width = largura;
    const nivel = definido ? nivelBarra(percentual) : 'indefinido';
    if (refs.dialogoVital.dataset.nivel !== nivel) refs.dialogoVital.dataset.nivel = nivel;
    const recurso = dadosRecurso(id);
    definirTexto(refs.vitalEstado, nivel === 'zero' && recurso ? textoZerado(recurso) : '');
    refs.vitalEstado.hidden = nivel !== 'zero';
    refs.dialogoVital.querySelectorAll('[data-vital-delta], [data-vital-aplicar]').forEach(function (botao) {
      if (botao.disabled === definido) botao.disabled = !definido;
    });
    // O valor mudou por outro caminho (campo dos Recursos, outra aba): o desfazer perde o sentido
    const ultimo = folhaVital.ultimo[id];
    if (ultimo && OP.calc.numero(estado.atual) !== ultimo.novo) delete folhaVital.ultimo[id];
    const temUltimo = Boolean(folhaVital.ultimo[id]);
    refs.vitalDesfazer.hidden = !temUltimo;
    refs.vitalUltimoLinha.hidden = !temUltimo && !refs.vitalMensagem.textContent;
  }

  /**
   * PV: usa OP.calc.aplicarDano / aplicarCura (PV nunca abaixo de 0 nem acima do
   * máximo pela cura) e avisa um possível dano massivo, sem automatizar nada.
   * Devolve { anterior, novo, massivo } ou null. Os outros vitais usam o campo.
   */
  function somarVital(id, delta) {
    if (id !== 'pv' || !refs.derivados || !refs.derivados.recursos) {
      const feito = OP.ui.somarAoCampo('rec-' + id + '-atual', delta);
      return feito ? { anterior: feito.anterior, novo: feito.novo, massivo: false } : null;
    }
    const estado = refs.derivados.recursos.pv;
    if (!estado.classeDefinida) return null;
    const anterior = OP.calc.numero(estado.atual);
    let novo = anterior;
    let massivo = false;
    if (delta < 0) {
      const dano = OP.calc.aplicarDano(anterior, estado.max, -delta);
      novo = dano.pv;
      massivo = dano.massivo;
    } else {
      novo = OP.calc.aplicarCura(anterior, estado.max, delta);
    }
    if (novo !== anterior) OP.state.atualizar('recursos.pv.atual', novo);
    return { anterior: anterior, novo: novo, massivo: massivo };
  }

  function ajustarVital(delta) {
    const id = folhaVital.id;
    const recurso = dadosRecurso(id);
    if (!recurso || !delta) return;
    const resultado = somarVital(id, delta);
    definirTexto(refs.vitalMassivo, resultado && resultado.massivo && resultado.novo !== resultado.anterior
      ? 'Aviso: possível dano massivo (CONFERIR NO LIVRO).' : '');
    if (!resultado) return;
    if (resultado.novo === resultado.anterior) {
      definirTexto(refs.vitalMensagem, recurso.sigla + (delta < 0 ? ' já está no mínimo.' : ' já está no máximo.'));
      desenharFolhaVital();
      return;
    }
    folhaVital.ultimo[id] = resultado;
    definirTexto(refs.vitalMensagem, sinal(resultado.novo - resultado.anterior) + ' ' + recurso.sigla +
      ' · ' + resultado.anterior + ' → ' + resultado.novo);
    desenharFolhaVital();
  }

  function aplicarQuantia(direcao) {
    const quantia = OP.calc.lerNumero(refs.vitalQuantia.value, { inteiro: true, min: 0, padrao: 0 });
    if (!(quantia > 0)) {
      definirTexto(refs.vitalMensagem, 'Digite a quantia (um número maior que zero).');
      refs.vitalUltimoLinha.hidden = false;
      refs.vitalQuantia.focus();
      return;
    }
    refs.vitalQuantia.value = '';
    ajustarVital(direcao * quantia);
  }

  function desfazerVital() {
    const id = folhaVital.id;
    const ultimo = folhaVital.ultimo[id];
    const recurso = dadosRecurso(id);
    if (!ultimo || !recurso) return;
    delete folhaVital.ultimo[id];
    definirTexto(refs.vitalMensagem, 'Desfeito: ' + recurso.sigla + ' volta a ' + ultimo.anterior + '.');
    OP.state.atualizar('recursos.' + id + '.atual', ultimo.anterior);
    desenharFolhaVital();
  }

  function montarFolhaVital() {
    refs.dialogoVital = document.getElementById('dialogo-vital');
    if (!refs.dialogoVital) return;
    // Tocar fora da folha de ajuste fecha (o valor já foi gravado a cada toque)
    refs.dialogoVital.addEventListener('click', function (evento) {
      const caixa = refs.dialogoVital.getBoundingClientRect();
      const fora = evento.clientX < caixa.left || evento.clientX > caixa.right || evento.clientY < caixa.top || evento.clientY > caixa.bottom;
      if (fora) refs.dialogoVital.close();
    });
    refs.vitalSigla = document.getElementById('vital-sigla');
    refs.vitalNome = document.getElementById('vital-nome');
    refs.vitalAtual = document.getElementById('vital-atual');
    refs.vitalMax = document.getElementById('vital-max');
    refs.vitalBarra = document.getElementById('vital-barra');
    refs.vitalQuantia = document.getElementById('vital-quantia');
    refs.vitalMenos = document.getElementById('vital-menos');
    refs.vitalMais = document.getElementById('vital-mais');
    refs.vitalMensagem = document.getElementById('vital-ultimo');
    refs.vitalUltimoLinha = document.getElementById('vital-ultimo-linha');
    refs.vitalDesfazer = document.getElementById('vital-desfazer');
    refs.vitalPassos = Array.prototype.slice.call(refs.dialogoVital.querySelectorAll('[data-vital-delta]'));
    refs.vitalEstado = document.getElementById('vital-estado');
    refs.vitalMassivo = document.getElementById('vital-massivo');
    refs.vitalNovoTurno = document.getElementById('vital-novo-turno');

    document.querySelectorAll('[data-abrir-vital]').forEach(function (botao) {
      botao.addEventListener('click', function () { abrirFolhaVital(botao.getAttribute('data-abrir-vital')); });
    });

    refs.dialogoVital.addEventListener('click', function (evento) {
      // Toque fora da janela (no fundo escurecido) fecha
      if (evento.target === refs.dialogoVital) {
        refs.dialogoVital.close();
        return;
      }
      const passo = evento.target.closest('[data-vital-delta]');
      if (passo) {
        ajustarVital(Number(passo.getAttribute('data-vital-delta')));
        return;
      }
      const aplicar = evento.target.closest('[data-vital-aplicar]');
      if (aplicar) {
        aplicarQuantia(Number(aplicar.getAttribute('data-vital-aplicar')));
        return;
      }
      if (evento.target.closest('#vital-desfazer')) {
        desfazerVital();
        return;
      }
      if (evento.target.closest('[data-fechar-vital]')) refs.dialogoVital.close();
    });

    refs.dialogoVital.addEventListener('close', function () {
      folhaVital.id = null;
      definirTexto(refs.vitalMensagem, '');
      definirTexto(refs.vitalMassivo, '');
    });
  }

  /* ------------------------------------------------------------------------
     Ir até uma seção: a troca de página é do OP.uiPaginas
     ------------------------------------------------------------------------ */

  function irParaSecao(id) {
    if (OP.uiPaginas) OP.uiPaginas.irParaSecao(id);
  }

  /**
   * Altura do trilho quando ele vira a faixa presa no topo (tablet e
   * celular): vai para --altura-trilho, usado pelos cabeçalhos presos
   * (ex.: o da tabela de perícias) e pelo deslocamento das âncoras.
   */
  function medirTrilho() {
    const trilho = document.querySelector('.trilho');
    if (!trilho || !('ResizeObserver' in window)) return;
    const observador = new ResizeObserver(function () {
      const altura = Math.round(trilho.getBoundingClientRect().height);
      if (altura > 0) document.documentElement.style.setProperty('--altura-trilho', altura + 'px');
    });
    observador.observe(trilho);
  }

  /* ------------------------------------------------------------------------
     Ações da ficha (A.5, B.9.6): as ferramentas raras da ficha numa lista só.
     Computador (≥1024 px): menu sob o botão (APG Menu Button). Abaixo disso:
     a mesma lista num <dialog> (a 04b a transforma em gaveta). Os itens são os
     botões que já existiam (mesmos ids e handlers) ou chamam os handlers atuais.
     ------------------------------------------------------------------------ */

  const MENU = { aberto: false, consulta: null };

  function menuEmUso() {
    return MENU.consulta ? MENU.consulta.matches : window.innerWidth >= 1024;
  }

  function itensDoMenu() {
    return Array.prototype.filter.call(refs.listaAcoes.querySelectorAll('.acoes-ficha__item'), function (item) {
      return !item.hidden && !item.closest('[hidden]');
    });
  }

  function textoRegras() {
    const ligadas = (document.body.getAttribute('data-sem-sanidade') === 'sim' ? 1 : 0) + (document.body.getAttribute('data-nex-nivel') === 'sim' ? 1 : 0);
    return ligadas ? ligadas + (ligadas === 1 ? ' ligada' : ' ligadas') : 'nenhuma ligada';
  }

  /** Itens que mudam com a ficha: o que só vale para fichas próprias ou do link, e o estado de cada ferramenta. */
  function atualizarAcoes() {
    const externa = Boolean(OP.fichas.ehExterna && OP.fichas.ehExterna());
    refs.listaAcoes.querySelectorAll('[data-so-propria]').forEach(function (item) { item.hidden = externa; });
    refs.listaAcoes.querySelectorAll('[data-so-externa]').forEach(function (item) { item.hidden = !externa; });
    // Ficha aberta pela campanha: sem "Salvar uma cópia" e o "Sair" vira "Voltar à campanha"
    const dados = externa && OP.nuvem ? OP.nuvem.estado.externa : null;
    const daCampanha = Boolean(dados && dados.origem === 'campanha');
    const copia = refs.listaAcoes.querySelector('[data-acao-ficha="copia"]');
    const sair = refs.listaAcoes.querySelector('[data-acao-ficha="sair"] .acoes-ficha__nome');
    if (copia) copia.hidden = !externa || daCampanha;
    definirTexto(sair, daCampanha ? 'Voltar à campanha' : 'Sair');
    definirTexto(document.getElementById('acoes-estado-regras'), textoRegras());
    definirTexto(document.getElementById('acoes-estado-tema'), refs.temaNome ? refs.temaNome.textContent : '');
    const n = refs.verificacoesN ? refs.verificacoesN.textContent : '0';
    definirTexto(document.getElementById('acoes-estado-verificacoes'), n === '0' ? 'nenhuma' : n);
  }

  function fecharMenu(devolverFoco) {
    if (!MENU.aberto) return;
    MENU.aberto = false;
    refs.menuAcoes.hidden = true;
    refs.botaoAcoes.setAttribute('aria-expanded', 'false');
    refs.menuAcoes.removeAttribute('aria-activedescendant');
    // A lista volta ao diálogo e perde os papéis do menu
    refs.corpoAcoes.appendChild(refs.listaAcoes);
    refs.listaAcoes.querySelectorAll('.acoes-ficha__item').forEach(function (item) {
      item.removeAttribute('role');
      item.removeAttribute('tabindex');
    });
    if (devolverFoco) refs.botaoAcoes.focus();
  }

  /** O menu fica solto na tela (position: fixed), logo abaixo do botão e dentro da janela. */
  function posicionarMenu() {
    const caixa = refs.botaoAcoes.getBoundingClientRect();
    const menu = refs.menuAcoes;
    const largura = menu.offsetWidth;
    const esquerda = Math.max(8, Math.min(caixa.left, window.innerWidth - largura - 8));
    menu.style.left = esquerda + 'px';
    menu.style.top = Math.round(caixa.bottom + 4) + 'px';
    menu.style.maxHeight = Math.max(160, window.innerHeight - caixa.bottom - 16) + 'px';
  }

  function abrirMenu(foco) {
    atualizarAcoes();
    MENU.aberto = true;
    refs.menuAcoes.appendChild(refs.listaAcoes);
    refs.menuAcoes.hidden = false;
    posicionarMenu();
    refs.botaoAcoes.setAttribute('aria-expanded', 'true');
    const itens = itensDoMenu();
    itens.forEach(function (item) {
      item.setAttribute('role', 'menuitem');
      item.tabIndex = -1;
    });
    const alvo = foco === 'ultimo' ? itens[itens.length - 1] : itens[0];
    if (alvo) alvo.focus();
  }

  function abrirAcoes() {
    if (MENU.aberto) {
      fecharMenu(true);
      return;
    }
    if (menuEmUso()) {
      abrirMenu('primeiro');
      return;
    }
    atualizarAcoes();
    if (OP.ui.abrirDialogo) OP.ui.abrirDialogo(refs.dialogoAcoes, refs.botaoAcoes);
  }

  /** Fecha o menu ou o diálogo; fn roda depois, com o foco já de volta ao botão. */
  function fecharAcoesE(fn) {
    if (MENU.aberto) {
      fecharMenu(true);
      if (fn) fn();
    } else if (refs.dialogoAcoes.open) {
      if (fn) refs.dialogoAcoes.addEventListener('close', fn, { once: true });
      refs.dialogoAcoes.close();
    } else if (fn) {
      fn();
    }
  }

  function aoClicarAcoes(evento) {
    const item = evento.target.closest('.acoes-ficha__item');
    if (!item) return;
    const acao = item.getAttribute('data-acao-ficha');
    if (!acao) {
      // Botão que já existia (Fontes, Compartilhar, Exportar, Baixar .md, Imprimir): o handler é o de sempre
      fecharAcoesE(null);
      return;
    }
    const tabela = {
      regras: function () { refs.botaoRegras.click(); },
      tema: function () { if (OP.uiAparencia) OP.uiAparencia.abrirAparencia(refs.botaoAcoes, 'seletor-tema'); },
      termos: function () { if (OP.uiPaginas) OP.uiPaginas.irParaSecao('secao-termos', { abrir: true, realce: true }); },
      verificacoes: function () { if (OP.uiPaginas) OP.uiPaginas.irParaSecao('verificacoes', { abrir: true, realce: true, verificacoes: true }); },
      duplicar: function () { OP.uiFichas.duplicarFicha(OP.fichas.idAtual()); },
      excluir: function () { OP.uiFichas.excluirFicha(OP.fichas.idAtual()); },
      copia: function () { document.getElementById('faixa-compartilhada-copia').click(); },
      sair: function () { document.getElementById('faixa-compartilhada-sair').click(); }
    };
    if (tabela[acao]) fecharAcoesE(tabela[acao]);
  }

  function aoTeclarMenu(evento) {
    const itens = itensDoMenu();
    const indice = itens.indexOf(document.activeElement);
    let destino = null;
    if (evento.key === 'ArrowDown') destino = itens[(indice + 1) % itens.length];
    else if (evento.key === 'ArrowUp') destino = itens[(indice - 1 + itens.length) % itens.length];
    else if (evento.key === 'Home') destino = itens[0];
    else if (evento.key === 'End') destino = itens[itens.length - 1];
    else if (evento.key === 'Escape') {
      evento.preventDefault();
      fecharMenu(true);
      return;
    } else if (evento.key === 'Tab') {
      fecharMenu(true); // o foco volta ao botão e o Tab (sem preventDefault) segue dali para o próximo controle
      return;
    } else if (evento.key.length === 1 && /\S/.test(evento.key)) {
      // Digitar a inicial vai ao próximo item que começa com ela
      const letra = evento.key.toLowerCase();
      const depois = itens.slice(indice + 1).concat(itens.slice(0, indice + 1));
      destino = depois.filter(function (item) { return item.textContent.trim().toLowerCase().indexOf(letra) === 0; })[0] || null;
    } else {
      return;
    }
    evento.preventDefault();
    if (destino) destino.focus();
  }

  /** Leva os botões Verificações e Ações da ficha (os mesmos nós) para a linha de identidade em ≤ 1023 px e de volta no computador. */
  function posicionarFerramentas() {
    const linha = document.getElementById('linha-identidade-acoes');
    const grupo = document.querySelector('.identificacao__ferramentas');
    const ancora = refs.botaoAcoes ? refs.botaoAcoes.closest('.acoes-ficha__ancora') : null;
    if (!linha || !grupo || !ancora || !refs.botaoVerificacoes) return;
    const computador = menuEmUso();
    const destino = computador ? grupo : linha;
    if (refs.botaoVerificacoes.parentNode !== destino) destino.appendChild(refs.botaoVerificacoes);
    if (ancora.parentNode !== destino) destino.appendChild(ancora);
    refs.botaoAcoes.setAttribute('aria-haspopup', computador ? 'menu' : 'dialog');
    refs.botaoAcoes.setAttribute('aria-controls', computador ? 'menu-acoes-ficha' : 'dialogo-acoes-ficha');
  }

  function montarAcoes() {
    refs.botaoAcoes = document.getElementById('botao-acoes-ficha');
    refs.menuAcoes = document.getElementById('menu-acoes-ficha');
    refs.dialogoAcoes = document.getElementById('dialogo-acoes-ficha');
    refs.listaAcoes = document.getElementById('acoes-ficha-lista');
    refs.botaoRegras = document.getElementById('botao-regras-opcionais');
    refs.botaoVerificacoes = document.getElementById('botao-verificacoes');
    refs.verificacoesN = document.getElementById('botao-verificacoes-n');
    if (!refs.botaoAcoes || !refs.menuAcoes || !refs.dialogoAcoes || !refs.listaAcoes) return;
    refs.corpoAcoes = refs.listaAcoes.parentNode;
    // O menu sai da faixa do agente (que corta o que passa da borda) e fica no fim da ficha
    if (refs.vista) refs.vista.appendChild(refs.menuAcoes);
    window.addEventListener('resize', function () { if (MENU.aberto) posicionarMenu(); });
    window.addEventListener('scroll', function () { if (MENU.aberto) posicionarMenu(); }, { passive: true, capture: true });
    MENU.consulta = window.matchMedia ? window.matchMedia('(min-width: 1024px)') : null;

    refs.botaoAcoes.addEventListener('click', abrirAcoes);
    refs.botaoAcoes.addEventListener('keydown', function (evento) {
      if (evento.key !== 'ArrowDown' && evento.key !== 'ArrowUp') return;
      if (!menuEmUso()) return;
      evento.preventDefault();
      if (!MENU.aberto) abrirMenu(evento.key === 'ArrowUp' ? 'ultimo' : 'primeiro');
    });
    // Fase de captura: o menu fecha (e o foco volta ao botão) antes do handler de cada botão abrir o que for
    refs.listaAcoes.addEventListener('click', aoClicarAcoes, true);
    refs.menuAcoes.addEventListener('keydown', aoTeclarMenu);
    refs.dialogoAcoes.addEventListener('click', function (evento) {
      if (evento.target.closest('[data-fechar-dialogo]') || evento.target === refs.dialogoAcoes) refs.dialogoAcoes.close();
    });
    // Tocar ou clicar fora do menu fecha; o foco do Tab que sai do menu também
    document.addEventListener('click', function (evento) {
      if (MENU.aberto && !refs.menuAcoes.contains(evento.target) && !refs.botaoAcoes.contains(evento.target)) fecharMenu(false);
    });
    document.addEventListener('focusin', function (evento) {
      if (MENU.aberto && !refs.menuAcoes.contains(evento.target) && !refs.botaoAcoes.contains(evento.target)) fecharMenu(false);
    });
    // Verificações e Ações da ficha moram na linha de identidade em ≤ 1023 px e na faixa do agente no computador (A.5);
    // abaixo de 1024 o botão abre um diálogo (gaveta), não um menu
    posicionarFerramentas();
    // Mudou de largura com o menu aberto: fecha (a apresentação troca)
    if (MENU.consulta) {
      const aoMudar = function () { fecharMenu(false); posicionarFerramentas(); };
      if (MENU.consulta.addEventListener) MENU.consulta.addEventListener('change', aoMudar);
      else if (MENU.consulta.addListener) MENU.consulta.addListener(aoMudar);
    }
    // Trocar de tela ou de ficha: o menu não fica aberto para trás
    if (OP.uiApp) OP.uiApp.aoTrocarVista(function () { fecharMenu(false); });

    // Verificações (n): a contagem acompanha a do painel (js/ui-verificacoes.js); o clique abre o painel
    const contagem = document.getElementById('verificacoes-contagem');
    if (contagem && refs.verificacoesN) {
      const copiar = function () { definirTexto(refs.verificacoesN, contagem.textContent || '0'); };
      copiar();
      if ('MutationObserver' in window) new MutationObserver(copiar).observe(contagem, { childList: true, characterData: true, subtree: true });
    }
    if (refs.botaoVerificacoes) {
      refs.botaoVerificacoes.addEventListener('click', function () {
        if (OP.uiPaginas) OP.uiPaginas.irParaSecao('verificacoes', { abrir: true, realce: true, verificacoes: true });
      });
    }
  }


  /* ------------------------------------------------------------------------
     Montagem
     ------------------------------------------------------------------------ */

  function montar() {
    refs.vista = document.getElementById('vista-ficha');
    refs.rolagens = document.getElementById('rolagens');
    refs.atmosfera = document.getElementById('atmosfera');
    refs.seletorTema = document.getElementById('seletor-tema');
    refs.opcoesTema = document.getElementById('seletor-tema-opcoes');
    refs.temaAtual = document.getElementById('seletor-tema-atual');
    refs.botaoTema = document.getElementById('dossie-tema');
    refs.temaIcone = document.getElementById('dossie-tema-icone');
    refs.temaNome = document.getElementById('dossie-tema-nome');
    refs.monograma = document.getElementById('dossie-monograma');
    refs.codigo = document.getElementById('dossie-codigo');
    refs.seloIcone = document.getElementById('dossie-selo-icone');
    refs.tituloTela = document.getElementById('ficha-titulo');
    refs.campoNome = document.getElementById('campo-nome');
    refs.trilhoAgente = document.getElementById('trilho-agente');
    refs.trilhoMono = document.getElementById('trilho-agente-mono');
    refs.trilhoNome = document.getElementById('trilho-agente-nome');
    refs.trilhoSub = document.getElementById('trilho-agente-sub');
    refs.avisoClasse = document.getElementById('aviso-classe');
    refs.hudSemClasse = document.getElementById('hud-sem-classe');
    refs.hudTurno = document.getElementById('hud-turno');
    refs.vitais = {};
    document.querySelectorAll('[data-vital]').forEach(function (elemento) {
      refs.vitais[elemento.getAttribute('data-vital')] = elemento;
    });

    montarSeletorTema();
    montarFolhaVital();
    montarAcoes();

    // O indicador do tema abre o diálogo Aparência, onde o tema da ficha é escolhido
    refs.botaoTema.addEventListener('click', function () {
      if (OP.uiAparencia) OP.uiAparencia.abrirAparencia(refs.botaoTema, 'seletor-tema');
    });

    medirTrilho();

    // O tema da ficha aberta mudou nas preferências: acompanha
    OP.prefs.aoMudar(function (prefs, tipo) {
      if (tipo !== 'temas') return;
      const id = OP.fichas.idAtual();
      if (id) aplicarTema(OP.prefs.tema(id), true);
    });

    OP.ui.registrarExtensao({ desenhar: desenhar });
  }

  OP.uiDossie = {
    montar: montar,
    aplicarTema: aplicarTema,
    sincronizarSeletor: sincronizarSeletor,
    irParaSecao: irParaSecao
  };
})(window.OP);
