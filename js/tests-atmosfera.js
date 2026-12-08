/* ==========================================================================
   js/tests-atmosfera.js — verificações dos fundos animados (js/atmosfera-*.js)
   --------------------------------------------------------------------------
   Só a simulação (sem DOM), com sorteio fixo. Não roda sozinho: o
   OP.runTests() (js/tests.js) chama OP.testesAtmosfera().
   ========================================================================== */
window.OP = window.OP || {};

(function (OP) {
  'use strict';

  /** Sorteio fixo e repetível (LCG) para a simulação dar sempre o mesmo resultado. */
  function sorteioFixo(semente) {
    let s = semente;
    return function () {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  }

  function testesAtmosfera() {
    const atmosfera = OP.atmosfera && OP.atmosfera.conhecimento;
    const morte = OP.atmosfera && OP.atmosfera.morte;
    const energia = OP.atmosfera && OP.atmosfera.energia;
    const sangue = OP.atmosfera && OP.atmosfera.sangue;
    if (!atmosfera || !morte || !energia || !sangue) return [];

    /** Roda a simulação de Energia por "segundos" e devolve os arcos vistos (cada um uma vez). */
    function rodarEnergia(sim, segundos, aCada) {
      const vistos = new Map();
      for (let t = 0; t < segundos * 20; t++) {
        sim.passo(0.05);
        sim.arcos.forEach(function (a) { if (!vistos.has(a.id)) vistos.set(a.id, a); });
        if (aCada) aCada(sim);
      }
      return Array.from(vistos.values());
    }

    function acesas(sim) {
      let n = 0;
      for (let i = 0; i < sim.brilho.length; i++) if (sim.brilho[i] > 0) n++;
      return n;
    }

    return [
      { nome: 'Atmosfera · Os sigilos usam só as 52 letras (A–Z e a–z), sem repetir', obtido: function () {
        return atmosfera.LETRAS.length + '/' + /^[A-Za-z]+$/.test(atmosfera.LETRAS) + '/' + new Set(atmosfera.LETRAS.split('')).size;
      }, esperado: '52/true/52' },
      { nome: 'Atmosfera · Ao popular, há células acesas e todo sigilo e brilho ficam nos limites', obtido: function () {
        const sim = atmosfera.criarSigilos(40, 25, sorteioFixo(7));
        sim.popular();
        let ok = true;
        for (let i = 0; i < sim.brilho.length; i++) {
          if (sim.brilho[i] < 0 || sim.brilho[i] > 1 || sim.sigilo[i] >= atmosfera.LETRAS.length) ok = false;
        }
        return ok + '/' + (acesas(sim) > 20);
      }, esperado: 'true/true' },
      { nome: 'Atmosfera · Os fluxos sobem (a fila só diminui) e sempre há fluxos ativos', obtido: function () {
        const sim = atmosfera.criarSigilos(30, 20, sorteioFixo(3));
        sim.popular();
        const antes = sim.fluxos.map(function (f) { return f.fila; });
        const primeiro = sim.fluxos[0];
        sim.passo(0.5);
        const sobe = !sim.fluxos.includes(primeiro) || primeiro.fila < antes[0];
        return sobe + '/' + (sim.fluxos.length > 0);
      }, esperado: 'true/true' },
      { nome: 'Atmosfera · Sigilos surgem e somem: o número de células acesas varia e nunca enche a tela', obtido: function () {
        const sim = atmosfera.criarSigilos(30, 20, sorteioFixo(11));
        sim.popular();
        let menor = Infinity;
        let maior = 0;
        for (let t = 0; t < 200; t++) {
          sim.passo(0.1);
          const n = acesas(sim);
          menor = Math.min(menor, n);
          maior = Math.max(maior, n);
        }
        return (maior < sim.brilho.length * 0.8) + '/' + (menor < maior) + '/' + (menor > 0);
      }, esperado: 'true/true/true' },
      { nome: 'Atmosfera · Células acesas trocam de sigilo com o tempo', obtido: function () {
        const sim = atmosfera.criarSigilos(30, 20, sorteioFixo(5));
        sim.popular();
        const antes = Array.from(sim.sigilo);
        let trocou = 0;
        sim.passo(0.1);
        for (let i = 0; i < sim.sigilo.length; i++) {
          if (sim.brilho[i] > 0 && sim.sigilo[i] !== antes[i]) trocou++;
        }
        return trocou > 0;
      }, esperado: true },
      { nome: 'Morte · As espirais crescem de dentro para fora (as voltas externas ficam mais longe do ponto de origem)', obtido: function () {
        const sim = morte.criarEspirais(900, 600, sorteioFixo(5));
        sim.popular();
        let vista = false;
        let abre = false;
        for (let t = 0; t < 200; t++) {
          sim.passo(0.1);
          sim.espirais.forEach(function (e) {
            if (e.n < 60) return;
            vista = true;
            const quarto = Math.floor(e.n / 4);
            let inicio = 0;
            let fim = 0;
            for (let i = 0; i < quarto; i++) {
              inicio += Math.hypot(e.xs[i] - e.xs[0], e.ys[i] - e.ys[0]);
              fim += Math.hypot(e.xs[e.n - 1 - i] - e.xs[0], e.ys[e.n - 1 - i] - e.ys[0]);
            }
            if (fim > inicio) abre = true;
          });
        }
        return vista + '/' + abre;
      }, esperado: 'true/true' },
      { nome: 'Morte · Espirais diferentes nunca se tocam: ficam a pelo menos uma célula uma da outra, dentro da tela', obtido: function () {
        const sim = morte.criarEspirais(300, 200, sorteioFixo(9));
        sim.nascimentos = false;
        for (let n = 0; n < 6; n++) sim.nascer(0);
        const juntas = sim.espirais.length;
        let menor = Infinity;
        let fora = false;
        for (let t = 0; t < 250; t++) {
          sim.passo(0.1);
          sim.espirais.forEach(function (a, ia) {
            for (let i = Math.floor(a.inicio); i < a.n; i++) {
              if (a.xs[i] < -45 || a.xs[i] > 345 || a.ys[i] < -45 || a.ys[i] > 245) fora = true;
              sim.espirais.forEach(function (b, ib) {
                if (ib <= ia) return;
                for (let j = Math.floor(b.inicio); j < b.n; j += 2) {
                  menor = Math.min(menor, Math.hypot(a.xs[i] - b.xs[j], a.ys[i] - b.ys[j]));
                }
              });
            }
          });
        }
        return (juntas >= 2) + '/' + (menor >= 7.5) + '/' + (!fora);
      }, esperado: 'true/true/true' },
      { nome: 'Morte · Depois de um tempo as espirais somem de dentro para fora e liberam o espaço', obtido: function () {
        const sim = morte.criarEspirais(600, 400, sorteioFixo(21));
        sim.nascimentos = false;
        for (let n = 0; n < 3; n++) sim.nascer(0);
        let viuApagar = false;
        let recuou = false;
        const ultimo = {};
        for (let t = 0; t < 900 && sim.espirais.length; t++) {
          sim.passo(0.1);
          sim.espirais.forEach(function (e) {
            if (e.inicio > 5 && e.n - e.inicio > 5) viuApagar = true;
            if (ultimo[e.id] !== undefined && e.inicio < ultimo[e.id]) recuou = true;
            ultimo[e.id] = e.inicio;
          });
        }
        let livre = true;
        for (let i = 0; i < sim.dono.length; i++) if (sim.dono[i] !== 0) livre = false;
        return [sim.espirais.length, livre, viuApagar, !recuou].join('/');
      }, esperado: '0/true/true/true' },
      { nome: 'Morte · Umas espirais ficam pequenas e outras grandes', obtido: function () {
        let menor = Infinity;
        let maior = 0;
        for (let semente = 1; semente <= 40; semente++) {
          const sim = morte.criarEspirais(1200, 800, sorteioFixo(semente));
          sim.nascimentos = false;
          sim.nascer(0);
          sim.espirais.forEach(function (e) {
            menor = Math.min(menor, e.pontosMax);
            maior = Math.max(maior, e.pontosMax);
          });
        }
        return (menor < 100) + '/' + (maior > 600);
      }, esperado: 'true/true' },
      { nome: 'Energia · Um arco liga os dois pontos de condução: o caminho começa num e termina no outro', obtido: function () {
        const sim = energia.criarDescargas(900, 600, sorteioFixo(4));
        sim.nascimentos = false;
        const arco = sim.descarregar(0, { tipo: 'conexao', alvo: 1, curto: false });
        const g = arco.geo;
        const n = g.forma.n;
        const a = sim.nos[0];
        const b = sim.nos[1];
        const inicio = Math.hypot(g.xs[0] - a.x, g.ys[0] - a.y) < 0.5;
        const fim = Math.hypot(g.xs[n - 1] - b.x, g.ys[n - 1] - b.y) < 0.5;
        return inicio + '/' + fim;
      }, esperado: 'true/true' },
      { nome: 'Energia · O raio é tortuoso e muda de espessura: sai da reta e alterna trechos finos e grossos', obtido: function () {
        const sim = energia.criarDescargas(900, 600, sorteioFixo(8));
        sim.nascimentos = false;
        let tortuoso = 0;
        let varia = 0;
        for (let k = 0; k < 12; k++) {
          const arco = sim.descarregar(k % sim.nos.length, { tipo: 'procura', curto: false });
          const g = arco.geo;
          const n = g.forma.n;
          const dx = g.xs[n - 1] - g.xs[0];
          const dy = g.ys[n - 1] - g.ys[0];
          const comp = Math.hypot(dx, dy) || 1;
          let maior = 0;
          let fino = Infinity;
          let grosso = 0;
          for (let i = 0; i < n; i++) {
            maior = Math.max(maior, Math.abs(((g.xs[i] - g.xs[0]) * dy - (g.ys[i] - g.ys[0]) * dx) / comp));
            fino = Math.min(fino, g.ws[i]);
            grosso = Math.max(grosso, g.ws[i]);
          }
          if (maior > comp * 0.04) tortuoso++;
          if (fino < grosso * 0.6) varia++;
        }
        return (tortuoso >= 10) + '/' + (varia >= 10);
      }, esperado: 'true/true' },
      { nome: 'Energia · Há ramos, e alguns voltam a se ligar ao tronco', obtido: function () {
        let ramos = 0;
        let voltam = 0;
        const rnd = sorteioFixo(12);
        for (let k = 0; k < 60; k++) {
          const forma = energia.gerarForma(60, 'ramificado', rnd, false, 0);
          ramos += forma.ramos.length;
          forma.ramos.forEach(function (r) { if (r.reconecta > r.i) voltam++; });
        }
        return (ramos > 60) + '/' + (voltam > 0);
      }, esperado: 'true/true' },
      { nome: 'Energia · As três personalidades existem (agressivo, sinuoso, ramificado) e o sinuoso se contorce com o tempo', obtido: function () {
        const nomes = Object.keys(energia.PERSONALIDADES).sort().join(',');
        const forma = energia.gerarForma(40, 'sinuoso', sorteioFixo(2), false, 0);
        const a = { xs: new Float32Array(40), ys: new Float32Array(40), ws: new Float32Array(40) };
        const b = { xs: new Float32Array(40), ys: new Float32Array(40), ws: new Float32Array(40) };
        energia.tracarForma(forma, 0, 0, 300, 0, 0, a);
        energia.tracarForma(forma, 0, 0, 300, 0, 0.5, b);
        let mexeu = 0;
        for (let i = 0; i < 40; i++) mexeu = Math.max(mexeu, Math.abs(a.ys[i] - b.ys[i]));
        return nomes + '/' + (mexeu > 3) + '/' + (a.ys[0] === 0 && Math.abs(a.ys[39]) < 1e-6);
      }, esperado: 'agressivo,ramificado,sinuoso/true/true' },
      { nome: 'Energia · Descargas em ritmo irregular: intervalos desiguais, sem ciclo fixo', obtido: function () {
        const sim = energia.criarDescargas(1200, 800, sorteioFixo(31));
        rodarEnergia(sim, 90);
        const t = sim.instantes;
        const intervalos = [];
        for (let i = 1; i < t.length; i++) intervalos.push(t[i] - t[i - 1]);
        const media = intervalos.reduce(function (a, b) { return a + b; }, 0) / (intervalos.length || 1);
        const desvio = Math.sqrt(intervalos.reduce(function (a, b) { return a + (b - media) * (b - media); }, 0) / (intervalos.length || 1));
        return (t.length > 40) + '/' + (desvio > media * 0.5);
      }, esperado: 'true/true' },
      { nome: 'Energia · Comuns são a maioria, intensas menos e excepcionais raras (mas acontecem)', obtido: function () {
        const sim = energia.criarDescargas(1400, 900, sorteioFixo(17));
        rodarEnergia(sim, 400);
        const c = sim.contagem;
        return [c.comum > c.intensa, c.intensa > c.excepcional, c.excepcional > 0, c.excepcional < c.descargas * 0.12].join('/');
      }, esperado: 'true/true/true/true' },
      { nome: 'Energia · Curto-circuito, colisão e combustão acontecem, e a combustão é rara', obtido: function () {
        const sim = energia.criarDescargas(1400, 900, sorteioFixo(23));
        rodarEnergia(sim, 400);
        const c = sim.contagem;
        return [c.curto > 0, c.colisao > 0, c.combustao > 0, c.combustao < c.descargas * 0.15, c.reacendeu > 0].join('/');
      }, esperado: 'true/true/true/true/true' },
      { nome: 'Energia · Sem descargas novas tudo se apaga (arcos, faíscas, ondas, chamas, rastros e filamentos)', obtido: function () {
        const sim = energia.criarDescargas(800, 500, sorteioFixo(6));
        sim.popular();
        sim.descarregar(0, { tipo: 'conexao', nivel: 'excepcional' });
        const tinha = sim.faiscas.length > 0 && sim.ondas.length > 0;
        sim.nascimentos = false;
        for (let t = 0; t < 200; t++) sim.passo(0.05);
        const restos = sim.arcos.length + sim.faiscas.length + sim.ondas.length + sim.claroes.length + sim.chamas.length + sim.rastros.length + sim.filamentos.length;
        return tinha + '/' + restos;
      }, esperado: 'true/0' },
      { nome: 'Energia · Tudo fica finito e perto da tela; nunca passa do limite de raios ao mesmo tempo', obtido: function () {
        const sim = energia.criarDescargas(1000, 700, sorteioFixo(41));
        let ok = true;
        let maisArcos = 0;
        rodarEnergia(sim, 60, function (s) {
          maisArcos = Math.max(maisArcos, s.arcos.length);
          s.arcos.forEach(function (a) {
            for (let i = 0; i < a.geo.forma.n; i++) {
              const x = a.geo.xs[i];
              const y = a.geo.ys[i];
              if (!isFinite(x) || !isFinite(y) || x < -500 || y < -500 || x > 1500 || y > 1200) ok = false;
            }
          });
          s.nos.forEach(function (no) { if (no.x < 0 || no.y < 0 || no.x > 1000 || no.y > 700) ok = false; });
        });
        return ok + '/' + (maisArcos > 0 && maisArcos <= sim.maxArcos + 2);
      }, esperado: 'true/true' },
      { nome: 'Energia · O quadro inicial (e o parado do movimento reduzido) já tem raios no ar', obtido: function () {
        const sim = energia.criarDescargas(1280, 800, sorteioFixo(13));
        sim.popular();
        return sim.arcos.length >= 2;
      }, esperado: true },
      { nome: 'Sangue · Os vasos nascem dos corações e se ramificam (há ramos com pai)', obtido: function () {
        const sim = sangue.criarTecido(1440, 900, sorteioFixo(3));
        const troncos = sim.vasos.filter(function (v) { return v.pai < 0; });
        const nascem = troncos.every(function (v) {
          const c = sim.coracoes[v.coracao];
          return Math.hypot(v.xs[0] - c.x, v.ys[0] - c.y) <= 23;
        });
        const ramos = sim.vasos.filter(function (v) { return v.pai >= 0; }).length;
        return [sim.coracoes.length >= 2, nascem, ramos > troncos.length].join('/');
      }, esperado: 'true/true/true' },
      { nome: 'Sangue · Os vasos afinam: ao longo do caminho e de pai para ramo', obtido: function () {
        const sim = sangue.criarTecido(1440, 900, sorteioFixo(5));
        let afinam = true;
        let ramoMaisFino = true;
        sim.vasos.forEach(function (v) {
          for (let i = 1; i < v.n; i++) if (v.ws[i] > v.ws[i - 1] + 1e-6) afinam = false;
          if (v.pai >= 0 && v.ws[0] >= sim.vasos[v.pai].ws[0]) ramoMaisFino = false;
        });
        return afinam + '/' + ramoMaisFino;
      }, esperado: 'true/true' },
      { nome: 'Sangue · O centro fica em respiro: nenhum vaso entra na elipse do conteúdo (desktop e celular)', obtido: function () {
        return [[1440, 900, 7], [390, 844, 8], [1024, 768, 9]].map(function (t) {
          const sim = sangue.criarTecido(t[0], t[1], sorteioFixo(t[2]));
          let dentro = 0;
          sim.vasos.forEach(function (v) { for (let i = 0; i < v.n; i++) if (sim.dentroDoRespiro(v.xs[i], v.ys[i]) < 0.9) dentro++; });
          return dentro;
        }).join('/');
      }, esperado: '0/0/0' },
      { nome: 'Sangue · O ritmo é tum-tum: o segundo vem logo depois do primeiro, a pausa é longa e a frequência fica humana', obtido: function () {
        const sim = sangue.criarTecido(1200, 800, sorteioFixo(11));
        sim.nascimentos = false;
        for (let t = 0; t < 600; t++) sim.passo(0.05);
        const minhas = sim.batidas.filter(function (b) { return b.coracao === 0; });
        const curtos = [];
        const longos = [];
        for (let i = 1; i < minhas.length; i++) {
          const d = minhas[i].tempo - minhas[i - 1].tempo;
          (minhas[i].segunda ? curtos : longos).push(d);
        }
        const media = function (l) { return l.reduce(function (a, b) { return a + b; }, 0) / (l.length || 1); };
        const bpm = 60 * minhas.filter(function (b) { return !b.segunda; }).length / 30;
        return [curtos.length > 10, media(curtos) * 1.8 < media(longos), bpm >= 40 && bpm <= 90].join('/');
      }, esperado: 'true/true/true' },
      { nome: 'Sangue · O ritmo não é um ciclo exato: os intervalos variam', obtido: function () {
        const sim = sangue.criarTecido(1200, 800, sorteioFixo(13));
        sim.nascimentos = false;
        for (let t = 0; t < 3000; t++) sim.passo(0.01);
        const primeiras = sim.batidas.filter(function (b) { return b.coracao === 0 && !b.segunda; }).map(function (b) { return b.tempo; });
        const intervalos = [];
        for (let i = 1; i < primeiras.length; i++) intervalos.push(primeiras[i] - primeiras[i - 1]);
        const faixa = Math.max.apply(null, intervalos) - Math.min.apply(null, intervalos);
        return intervalos.length > 10 && faixa > 0.08;
      }, esperado: true },
      { nome: 'Sangue · A onda da batida viaja do coração para fora', obtido: function () {
        const sim = sangue.criarTecido(1440, 900, sorteioFixo(17));
        sim.nascimentos = false;
        sim.coracoes.forEach(function (c) { c.proxima = 1e9; });
        sim.coracoes[0].proxima = 0;
        sim.passo(0.01);
        sim.coracoes[0].proxima = 1e9;
        const vaso = sim.vasos.filter(function (v) { return v.coracao === 0 && v.pai < 0; }).sort(function (a, b) { return b.n - a.n; })[0];
        function pico() {
          let melhor = 0;
          let onde = 0;
          for (let i = 0; i < vaso.n; i++) { const q = sim.intensidade(vaso, i); if (q > melhor) { melhor = q; onde = vaso.ds[i]; } }
          return onde;
        }
        sim.passo(0.2);
        const a = pico();
        sim.passo(0.3);
        const b = pico();
        return b > a + 50;
      }, esperado: true },
      { nome: 'Sangue · Surtos (o coração dispara) acontecem, mas raramente, e passam', obtido: function () {
        const sim = sangue.criarTecido(1440, 900, sorteioFixo(19));
        let maior = 0;
        for (let t = 0; t < 12000; t++) {
          sim.passo(0.05);
          sim.coracoes.forEach(function (c) { maior = Math.max(maior, c.bpm); });
        }
        const acalmou = sim.coracoes.every(function (c) { return c.surto > 0 || c.bpm < 95; });
        return [sim.surtos > 0, sim.surtos < 20, maior > 90, acalmou].join('/');
      }, esperado: 'true/true/true/true' },
      { nome: 'Sangue · Corpúsculos ficam nos vasos, e o quadro inicial já está logo depois de uma batida', obtido: function () {
        const sim = sangue.criarTecido(1280, 800, sorteioFixo(23));
        sim.popular();
        let ok = sim.corpusculos.length > 0;
        for (let t = 0; t < 200; t++) {
          sim.passo(0.05);
          sim.corpusculos.forEach(function (c) { if (!sim.vasos[c.v] || c.s < 0 || c.s >= sim.vasos[c.v].n || !isFinite(c.s)) ok = false; });
        }
        const s2 = sangue.criarTecido(1280, 800, sorteioFixo(23));
        s2.popular();
        return ok + '/' + (s2.envoltorio() > 0.05);
      }, esperado: 'true/true' }
    ];
  }

  OP.testesAtmosfera = testesAtmosfera;
})(window.OP);
