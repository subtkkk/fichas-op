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
      { nome: 'Campanhas · dimensoesBanner mantém a proporção dentro de 1200×600', obtido: function () {
        return [dim(4000, 1000), dim(800, 1600), dim(600, 200)].join('/');
      }, esperado: '1200x300/300x600/600x200' },
      { nome: 'Campanhas · urlDoConvite termina em #/convite/<token>', obtido: function () {
        return c.urlDoConvite(tokenFalso).slice(-('#/convite/' + tokenFalso).length) === '#/convite/' + tokenFalso;
      }, esperado: true },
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
      }, esperado: 'pv,pe/PD' }
    ];
  }

  OP.testesCampanhas = testesCampanhas;
})(window.OP);
