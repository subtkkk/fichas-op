/* ==========================================================================
   js/tests-campanhas.js — verificações das campanhas (js/campanhas.js)
   --------------------------------------------------------------------------
   Só funções puras e checagens do DOM (sem servidor). Não roda sozinho: o
   OP.runTests() (js/tests.js) chama OP.testesCampanhas().
   ========================================================================== */
window.OP = window.OP || {};

(function (OP) {
  'use strict';

  const PIXEL = 'data:image/png;base64,iVBORw0KGgo=';

  function testesCampanhas(contexto) {
    const c = OP.campanhas;
    if (!c) return [];
    const fichaDeTeste = contexto && contexto.fichaDeTeste;
    const jpeg = 'data:image/jpeg;base64,/9j/4AAQ';
    const idFalso = '0123456789abcdef0123456789abcdef';
    const tokenFalso = '0123456789abcdef0123456789abcdef0123456789abcdef';

    function dim(l, a) {
      const d = c.dimensoesBanner(l, a);
      return d.largura + 'x' + d.altura;
    }

    return [
      { nome: 'Campanhas · bannerValido aceita JPEG em base64 e recusa PNG, SVG, javascript:, http:, vazio e texto longo demais', obtido: function () {
        return [
          c.bannerValido(jpeg),
          c.bannerValido(PIXEL),
          c.bannerValido('data:image/svg+xml;base64,PHN2Zz4='),
          c.bannerValido('javascript:alert(1)'),
          c.bannerValido('http://exemplo.com/a.jpg'),
          c.bannerValido(''),
          c.bannerValido(jpeg + 'A'.repeat(200000 - jpeg.length)),
          c.bannerValido(jpeg + 'A'.repeat(200001 - jpeg.length))
        ].join('/');
      }, esperado: 'true/false/false/false/false/false/true/false' },
      { nome: 'Campanhas · dimensoesBanner: banner sempre 3:1 (até 1200×400), recortando o centro da imagem', obtido: function () {
        const r = c.dimensoesBanner(4000, 1000); // mais larga que 3:1: corta as laterais
        const v = c.dimensoesBanner(800, 1600);  // em pé: corta em cima e embaixo
        return [dim(4000, 1000), dim(800, 1600), dim(600, 200), dim(3000, 1000),
          r.sx + ',' + r.sy + ',' + r.sl + ',' + r.sa, v.sx + ',' + v.sy + ',' + v.sl + ',' + v.sa].join('/');
      }, esperado: '1200x400/800x267/600x200/1200x400/500,0,3000,1000/0,667,800,267' },
      { nome: 'Campanhas · urlDoConvite termina em #/convite/<token>', obtido: function () {
        return c.urlDoConvite(tokenFalso).slice(-('#/convite/' + tokenFalso).length) === '#/convite/' + tokenFalso;
      }, esperado: true },
      { nome: 'Links curtos · urlDoConvite com código vira <origem>/c/<código>; sem código ou fora do formato, continua #/convite/<token>', obtido: function () {
        const longo = '#/convite/' + tokenFalso;
        const curto = c.urlDoConvite(tokenFalso, 'aB3dE5gH7k');
        return [curto.endsWith('/c/aB3dE5gH7k'), curto.indexOf('#') === -1]
          .concat([null, 'curto', 'aB3dE5gH7k"><'].map(function (x) { return c.urlDoConvite(tokenFalso, x).endsWith(longo); }))
          .join('/');
      }, esperado: 'true/true/true/true/true' },
      { nome: 'Links curtos · urlDoLink com código vira <origem>/f/<código>; sem código ou fora do formato, continua #/compartilhada/<token>', obtido: function () {
        const longo = '#/compartilhada/' + tokenFalso;
        const curto = OP.nuvem.urlDoLink(tokenFalso, 'aB3dE5gH7k');
        return [curto.endsWith('/f/aB3dE5gH7k'), curto.indexOf('#') === -1]
          .concat([null, 'curto', 'aB3dE5gH7k"><'].map(function (x) { return OP.nuvem.urlDoLink(tokenFalso, x).endsWith(longo); }))
          .join('/');
      }, esperado: 'true/true/true/true/true' },
      { nome: 'Campanhas · rotaDeVolta aceita as rotas de campanha, convite e link de ficha e recusa #/ficha/x e javascript:', obtido: function () {
        return [
          c.rotaDeVolta('#/campanhas'),
          c.rotaDeVolta('#/campanha/' + idFalso),
          c.rotaDeVolta('#/campanha/' + idFalso + '/ficha/12'),
          c.rotaDeVolta('#/convite/' + tokenFalso),
          c.rotaDeVolta('#/compartilhada/' + tokenFalso),
          c.rotaDeVolta('#/ficha/x'),
          c.rotaDeVolta('javascript:alert(1)'),
          c.rotaDeVolta(null)
        ].join('/');
      }, esperado: 'true/true/true/true/true/false/false/false' },
      { nome: 'Campanhas · lerRota entende #/campanhas, #/campanha/<id>, a ficha da campanha e #/convite/<token>', obtido: function () {
        const r = OP.uiApp.lerRota;
        const a = r('#/campanhas');
        const b = r('#/campanha/' + idFalso);
        const f = r('#/campanha/' + idFalso + '/ficha/12');
        const v = r('#/convite/' + tokenFalso);
        return [a.vista, b.vista + ':' + b.campanha, f.vista + ':' + f.campanha + ':' + f.ref, v.vista + ':' + v.convite].join('|');
      }, esperado: 'campanhas|campanha:' + idFalso + '|ficha:' + idFalso + ':12|campanha:' + tokenFalso },
      { nome: 'Campanhas · lerRota: id, ref ou token fora do formato caem em campanhas; as rotas de antes não mudam', obtido: function () {
        const r = OP.uiApp.lerRota;
        const invalidas = ['#/campanha/xyz', '#/campanha/' + idFalso.toUpperCase(), '#/campanha/' + idFalso + '/ficha/0', '#/campanha/' + idFalso + '/ficha/abc', '#/campanha/' + idFalso + '/outra', '#/convite/curto', '#/convite/' + idFalso]
          .map(function (h) { return r(h).vista + ':' + r(h).invalida; });
        const antigas = [r('#/central').vista, r('#/arquivo').vista, r('#/compartilhada/' + tokenFalso).token === tokenFalso, r('#/ficha/abc').id];
        return invalidas.join(',') + '|' + antigas.join(',');
      }, esperado: 'campanhas:true,campanhas:true,campanhas:true,campanhas:true,campanhas:true,campanhas:true,campanhas:true|central,arquivo,true,abc' },
      { nome: 'Campanhas · ID, token e ref têm formato fixo', obtido: function () {
        return [c.ID_VALIDO.test(idFalso), c.ID_VALIDO.test(idFalso.toUpperCase()), c.TOKEN_VALIDO.test(tokenFalso), c.TOKEN_VALIDO.test(idFalso), c.REF_VALIDA.test('12'), c.REF_VALIDA.test('0'), c.REF_VALIDA.test('abc')].join('/');
      }, esperado: 'true/false/true/false/true/false/false' },
      { nome: 'Campanhas · resumoDeFicha devolve nome, retrato e vitais PV/PE/SAN; com retrato inválido, retrato vem vazio', obtido: function () {
        if (!fichaDeTeste || !OP.uiFichas || !OP.uiFichas.pecas) return 'sem peças';
        const f = fichaDeTeste({ classe: 'ocultista', nex: 35, atributos: { vig: 1, pre: 2 } });
        f.identificacao.nome = 'Ana Lima';
        f.biografia.retrato = PIXEL;
        const r = OP.uiFichas.pecas.resumoDeFicha(f);
        f.biografia.retrato = 'javascript:alert(1)';
        const invalido = OP.uiFichas.pecas.resumoDeFicha(f);
        return [r.nome, r.retrato === PIXEL, Object.keys(r.vitais).join(','), JSON.stringify(invalido.retrato)].join('/');
      }, esperado: 'Ana Lima/true/pv,pe,san/""' },
      { nome: 'Campanhas · resumoDeFicha com Jogando sem Sanidade devolve PV e PD e nenhum SAN', obtido: function () {
        if (!fichaDeTeste || !OP.uiFichas || !OP.uiFichas.pecas) return 'sem peças';
        const f = fichaDeTeste({ classe: 'combatente', nex: 35, atributos: { pre: 2 } });
        f.config.semSanidade = true;
        const r = OP.uiFichas.pecas.resumoDeFicha(f);
        return Object.keys(r.vitais).join(',') + '/' + r.vitais.pe.sigla;
      }, esperado: 'pv,pe/PD' },
      { nome: 'Campanhas · #vista-campanhas e #vista-campanha têm exatamente uma <h1> cada', obtido: function () {
        return ['vista-campanhas', 'vista-campanha'].map(function (id) { return document.getElementById(id).querySelectorAll('h1').length; }).join('/');
      }, esperado: '1/1' },
      { nome: 'Campanhas · o item Campanhas da barra e da navegação inferior fica escondido sem o Worker; o Ir para também não o traz', obtido: function () {
        const conta = OP.conta.estado;
        const disponivel = conta.disponivel;
        const itens = ['nav-campanhas', 'nav-base-campanhas'].map(function (id) { return document.getElementById(id); });
        if (disponivel) return 'n/a'; // com o Worker o item aparece
        const escondidos = itens.every(function (item) { return item && item.hidden; });
        const dialogo = document.getElementById('dialogo-paginas');
        let noIrPara = false;
        if (!dialogo.open && OP.uiPaginas.abrirIrPara(null, { teclado: true })) {
          noIrPara = Array.prototype.some.call(dialogo.querySelectorAll('[role="option"]'), function (o) { return /Campanhas/.test(o.textContent); });
          dialogo.close();
        }
        return escondidos + '/' + noIrPara;
      }, esperado: OP.conta && OP.conta.estado && OP.conta.estado.disponivel ? 'n/a' : 'true/false' },
      { nome: 'Campanhas · a navegação inferior tem Central, Arquivo, Campanhas, Ficha e Rolagens (sem Ir para), e a lupa do topo se chama Ir para', obtido: function () {
        const rotulos = Array.prototype.map.call(document.querySelectorAll('#nav-base .nav-base__rotulo'), function (r) { return r.textContent; }).join(',');
        const lupa = document.getElementById('botao-ir-para-topo');
        return rotulos + '|' + lupa.getAttribute('aria-label') + '|' + Boolean(document.getElementById('nav-base-ir-para'));
      }, esperado: 'Central,Arquivo,Campanhas,Ficha,Rolagens|Ir para|false' }
    ];
  }

  OP.testesCampanhas = testesCampanhas;
})(window.OP);
