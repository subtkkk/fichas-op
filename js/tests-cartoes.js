/* ==========================================================================
   js/tests-cartoes.js — verificações dos cartões de ficha enxutos
   (docs/cartoes-enxutos/PLANO.md §7)
   --------------------------------------------------------------------------
   Montam o DOM dos cartões pelas peças (OP.uiFichas.pecas e
   OP.uiCampanhas.criarCartaoDeFicha), sem desenhar telas. Não roda sozinho:
   o OP.runTests() (js/tests.js) chama OP.testesCartoes().
   ========================================================================== */
window.OP = window.OP || {};

(function (OP) {
  'use strict';

  const PIXEL = 'data:image/png;base64,iVBORw0KGgo=';

  function testesCartoes(contexto) {
    const fichaDeTeste = contexto && contexto.fichaDeTeste;
    const pecas = OP.uiFichas && OP.uiFichas.pecas;
    if (!fichaDeTeste || !pecas || !pecas.criarCartaoFicha) return [];

    /** Resumo do Arquivo a partir de uma ficha de teste (o que resumir() montaria). */
    function resumoDoArquivo(config, extra) {
      const ficha = fichaDeTeste(Object.assign({ classe: 'ocultista', nex: 35, atributos: { vig: 1, pre: 2 } }, config || {}));
      ficha.identificacao.nome = 'Ana Lima';
      ficha.biografia.retrato = PIXEL;
      const e = extra || {};
      if (e.preparar) e.preparar(ficha);
      return Object.assign({ id: 'teste-cartao', aberta: false, corrompida: false }, pecas.resumoDeFicha(ficha), e.resumo || {});
    }

    function texto(el, seletor) {
      const alvo = el.querySelector(seletor);
      return alvo ? alvo.textContent : '(nenhum)';
    }

    return [
      { nome: 'Cartões · Arquivo: li com foto, nome, classe · NEX e 3 vitais, sem registro, detalhes, topo nem data', obtido: function () {
        const c = pecas.cartaoDoArquivo(resumoDoArquivo());
        return [c.tagName, c.querySelectorAll('img.retrato-mini').length, texto(c, '.cartao-agente__link'), texto(c, '.cartao-agente__classe'),
          c.querySelectorAll('.mini-vital').length, c.querySelectorAll('time, .cartao-agente__detalhes, .cartao-agente__codigo, .cartao-agente__topo').length].join('/');
      }, esperado: 'LI/1/Ana Lima/Ocultista · NEX 35%/3/0' },
      { nome: 'Cartões · Arquivo: Duplicar, Exportar e Excluir como ícones com nome que começa pela dica, sem title; Excluir em perigo', obtido: function () {
        const c = pecas.cartaoDoArquivo(resumoDoArquivo());
        return Array.prototype.map.call(c.querySelectorAll('.cartao-agente__acao'), function (b) {
          const dica = b.getAttribute('data-dica');
          return [b.getAttribute('data-ficha-acao'), b.querySelector('use').getAttribute('href'),
            b.getAttribute('aria-label').indexOf(dica) === 0, b.hasAttribute('title'), b.classList.contains('botao-icone--perigo')].join(':');
        }).join(' ');
      }, esperado: 'duplicar:#ic-duplicar:true:false:false exportar:#ic-exportar:true:false:false excluir:#ic-lixeira:true:false:true' },
      { nome: 'Cartões · Arquivo: ficha aberta ganha --aberta, o selo Em uso e ", em uso, abrir" no nome do link', obtido: function () {
        const c = pecas.cartaoDoArquivo(resumoDoArquivo(null, { resumo: { aberta: true } }));
        const rotulo = c.querySelector('.cartao-agente__link').getAttribute('aria-label');
        return [c.classList.contains('cartao-agente--aberta'), texto(c, '.cartao-agente__meta .cartao-agente__selo'), / · Ocultista · NEX 35%, em uso, abrir$/.test(rotulo)].join('/');
      }, esperado: 'true/Em uso/true' },
      { nome: 'Cartões · Arquivo: ficha ilegível desativa Duplicar e Exportar, mantém Excluir, mostra o selo e o aviso nos vitais', obtido: function () {
        const r = { id: 'teste-ilegivel', aberta: false, corrompida: true, nome: 'Ana Lima', nomeVazio: false, monograma: 'AL', classeTexto: 'Ocultista · NEX 35%', vitais: null, tema: OP.data.temasFicha[0] };
        const c = pecas.cartaoDoArquivo(r);
        const estados = Array.prototype.map.call(c.querySelectorAll('.cartao-agente__acao'), function (b) { return b.disabled; }).join(',');
        return [estados, texto(c, '.cartao-agente__selo--erro'), texto(c, '.mini-vitais--vazio'), c.classList.contains('cartao-agente--corrompida')].join('/');
      }, esperado: 'true,true,false/Ilegível/Não foi possível ler esta ficha./true' },
      { nome: 'Cartões · Arquivo: sem classe, os vitais dão lugar a "Vitais calculados após escolher a classe."', obtido: function () {
        const c = pecas.cartaoDoArquivo(resumoDoArquivo({ classe: '' }));
        return [c.querySelectorAll('.mini-vital').length, texto(c, '.mini-vitais--vazio')].join('/');
      }, esperado: '0/Vitais calculados após escolher a classe.' },
      { nome: 'Cartões · Jogando sem Sanidade: duas células (PV e PD), a segunda com --pd', obtido: function () {
        const c = pecas.cartaoDoArquivo(resumoDoArquivo({ classe: 'combatente' }, { preparar: function (f) { f.config.semSanidade = true; } }));
        return Array.prototype.map.call(c.querySelectorAll('.mini-vital'), function (v) {
          return v.classList.contains('mini-vital--pv') ? 'pv' : v.classList.contains('mini-vital--pd') ? 'pd' : v.className;
        }).join(',') + '/' + c.querySelectorAll('.mini-vital[title]').length;
      }, esperado: 'pv,pd/0' },
      { nome: 'Cartões · nome vazio vira "Sem nome" com o link em --vazio', obtido: function () {
        const c = pecas.cartaoDoArquivo(resumoDoArquivo(null, { preparar: function (f) { f.identificacao.nome = '  '; } }));
        const link = c.querySelector('.cartao-agente__link');
        return [link.textContent, link.classList.contains('cartao-agente__link--vazio')].join('/');
      }, esperado: 'Sem nome/true' },
      { nome: 'Cartões · campanha: Tirar como ícone #ic-tirar só com permissão; "Sua ficha" ou o dono ("Jogador: Marina"); sem data', obtido: function () {
        if (!OP.uiCampanhas || !OP.uiCampanhas.criarCartaoDeFicha) return 'sem construtor';
        const guardado = { resumo: resumoDoArquivo() };
        const f = { ref: 7, nome: 'Ana Lima', dono: 'Marina', minha: false, ficha_id: '' };
        const mestre = OP.uiCampanhas.criarCartaoDeFicha(f, { campanhaId: 'c1', papel: 'mestre', guardado: guardado });
        const jogador = OP.uiCampanhas.criarCartaoDeFicha(f, { campanhaId: 'c1', papel: 'jogador', guardado: guardado });
        const minha = OP.uiCampanhas.criarCartaoDeFicha(Object.assign({}, f, { minha: true }), { campanhaId: 'c1', papel: 'jogador', guardado: guardado });
        const tirar = mestre.querySelector('[data-tirar]');
        return [
          mestre.querySelectorAll('[data-tirar]').length, tirar.querySelector('use').getAttribute('href'), tirar.getAttribute('aria-label'), tirar.getAttribute('data-dica'),
          jogador.querySelectorAll('[data-tirar]').length,
          minha.querySelectorAll('[data-tirar]').length, texto(minha, '.cartao-agente__selo'), minha.querySelectorAll('.cartao-agente__dono').length,
          texto(jogador, '.cartao-agente__dono'), mestre.querySelectorAll('time').length + jogador.querySelectorAll('time').length
        ].join('/');
      }, esperado: '1/#ic-tirar/Tirar Ana Lima da campanha/Tirar da campanha/0/1/Sua ficha/0/Jogador: Marina/0' },
      { nome: 'Cartões · campanha: a ficha de outra pessoa abre pela campanha; o rótulo diz "para editar" ao mestre e "só para ler" ao jogador', obtido: function () {
        if (!OP.uiCampanhas || !OP.uiCampanhas.criarCartaoDeFicha) return 'sem construtor';
        const guardado = { resumo: resumoDoArquivo() };
        const f = { ref: 7, nome: 'Ana Lima', dono: 'Marina', minha: false, ficha_id: '' };
        return ['mestre', 'jogador'].map(function (papel) {
          const link = OP.uiCampanhas.criarCartaoDeFicha(f, { campanhaId: 'c1', papel: papel, guardado: guardado }).querySelector('.cartao-agente__link');
          const rotulo = link.getAttribute('aria-label');
          return link.getAttribute('href') + ' ' + rotulo.slice(rotulo.indexOf(', de ') + 2);
        }).join(' | ');
      }, esperado: '#/campanha/c1/ficha/7 de Marina, abrir para editar | #/campanha/c1/ficha/7 de Marina, abrir só para ler' },
      { nome: 'Cartões · Central: o "Continuar" é um article sem botões, com seta e "continuar na ficha"; os recentes são li sem botões', obtido: function () {
        const principal = pecas.cartaoDaCentral(resumoDoArquivo(null, { resumo: { aberta: true } }), true);
        const recente = pecas.cartaoDaCentral(resumoDoArquivo(), false);
        return [principal.tagName, principal.querySelectorAll('button').length, principal.querySelectorAll('.cartao-agente__seta').length,
          /, continuar na ficha$/.test(principal.querySelector('.cartao-agente__link').getAttribute('aria-label')),
          recente.tagName, recente.querySelectorAll('button').length, /, abrir$/.test(recente.querySelector('.cartao-agente__link').getAttribute('aria-label'))].join('/');
      }, esperado: 'ARTICLE/0/1/true/LI/0/true' },
      { nome: 'Cartões · o sprite tem #ic-tirar e as três listas usam .grade-fichas', obtido: function () {
        return [Boolean(document.getElementById('ic-tirar'))].concat(['lista-fichas', 'central-recentes', 'campanha-grade'].map(function (id) {
          const el = document.getElementById(id);
          return Boolean(el && el.classList.contains('grade-fichas'));
        })).join('/');
      }, esperado: 'true/true/true/true' }
    ];
  }

  OP.testesCartoes = testesCartoes;
})(window.OP);
