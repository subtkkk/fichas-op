/* ==========================================================================
   js/atmosfera-sangue.js — fundo animado do tema Sangue (OP.atmosfera.sangue)
   --------------------------------------------------------------------------
   "O pulso sob a pele." Um tecido vivo visto de perto: uma membrana de
   células, fibras em volta de alguns corações e uma rede de vasos que nasce
   deles e se ramifica para as bordas, deixando o centro em respiro para o
   conteúdo. Parado, parece só textura escura; a cada batida (tum-tum, com
   o segundo mais fraco) uma onda de calor percorre os vasos do coração para
   fora, a membrana se expande de leve e os corpúsculos aceleram. Algumas
   cicatrizes suturadas marcam o tecido e coram a cada batida.
   O ritmo nunca é um ciclo exato: cada coração tem a própria frequência, que
   deriva; às vezes falta ou sobra uma batida, e raramente o tecido entra
   num surto (o coração dispara por alguns segundos e acalma).
   Controlado por js/atmosfera.js. Linguagem: docs/tema-sangue/LINGUAGEM.md.

   - criarTecido(): a simulação, sem DOM (testável, sorteio injetável).
   - criar(canvas): o desenho. A parte parada (membrana, fibras, vasos e
     cicatrizes) é pintada uma vez numa tela de apoio; cada quadro só põe a
     respiração, a onda da batida e os corpúsculos por cima.
   ========================================================================== */
window.OP = window.OP || {};

(function (OP) {
  'use strict';

  const DOIS_PI = Math.PI * 2;
  const PASSO = 5;              // distância entre pontos de um vaso (px)
  const VEL_ONDA = 300;         // px/s: velocidade da onda da batida nos vasos
  const ALCANCE_ONDA = 950;     // px: a onda enfraquece com a distância do coração

  /* ------------------------------------------------------------------------
     Simulação
     ------------------------------------------------------------------------ */

  /**
   * Tecido de largura × altura (px). aleatorio: função 0…1 (padrão
   * Math.random). Devolve o estado; "nascimentos" false impede surtos novos
   * (testes). O respiro é uma elipse no centro onde os vasos não entram.
   */
  function criarTecido(largura, altura, aleatorio) {
    const rnd = aleatorio || Math.random;
    const area = largura * altura;
    // Em tela estreita o conteúdo ocupa quase tudo: o respiro cresce e os vasos ficam nas bordas, mais finos
    const estreita = largura < 700;
    const respiro = { x: largura * 0.5, y: altura * 0.48, rx: largura * (estreita ? 0.44 : 0.3), ry: altura * (estreita ? 0.34 : 0.3) };
    const espessura = Math.max(0.55, Math.min(1, largura / 1200));
    const sim = {
      largura: largura,
      altura: altura,
      tempo: 0,
      respiro: respiro,
      coracoes: [],
      vasos: [],
      ondas: [],
      corpusculos: [],
      cicatrizes: [],
      batidas: [],
      surtos: 0,
      nascimentos: true,
      passo: passo,
      popular: popular,
      intensidade: intensidade,
      dentroDoRespiro: dentroDoRespiro,
      envoltorio: envoltorio
    };

    function entre(a, b) { return a + (b - a) * rnd(); }
    function limitar(v, a, b) { return Math.max(a, Math.min(b, v)); }

    /** Distância normalizada ao centro do respiro (1 = na borda da elipse). */
    function dentroDoRespiro(x, y) {
      const dx = (x - respiro.x) / respiro.rx;
      const dy = (y - respiro.y) / respiro.ry;
      return Math.sqrt(dx * dx + dy * dy);
    }

    function diferencaAngulo(a, b) {
      let d = a - b;
      while (d > Math.PI) d -= DOIS_PI;
      while (d < -Math.PI) d += DOIS_PI;
      return d;
    }

    /* ---- Corações: perto das bordas, distribuídos em volta do respiro ---- */
    const totalCoracoes = Math.max(2, Math.min(4, Math.round(area / 450000) + 1));
    const giro = rnd() * DOIS_PI;
    for (let k = 0; k < totalCoracoes; k++) {
      const a = giro + (k / totalCoracoes) * DOIS_PI + entre(-0.35, 0.35);
      const x = limitar(respiro.x + Math.cos(a) * largura * entre(0.42, 0.5), largura * 0.03, largura * 0.97);
      const y = limitar(respiro.y + Math.sin(a) * altura * entre(0.42, 0.5), altura * 0.04, altura * 0.96);
      const bpm = entre(54, 68);
      sim.coracoes.push({
        x: x, y: y,
        bpm: bpm, alvo: bpm, base: bpm,
        proxima: entre(0, 60 / bpm),
        segunda: false,         // a próxima batida é o "tum" fraco
        surto: 0,               // segundos de surto que restam
        forca: entre(0.85, 1.15)
      });
    }

    /* ---- Vasos: ramificação a partir dos corações, fugindo do respiro ---- */
    const limitePontos = Math.round(Math.min(9000, area / 160));
    let pontos = 0;
    const fila = [];
    sim.coracoes.forEach(function (c, k) {
      const paraFora = Math.atan2(c.y - respiro.y, c.x - respiro.x);
      const troncos = 3 + Math.floor(rnd() * 2);
      for (let t = 0; t < troncos; t++) {
        // Os troncos saem em leque: para fora e ao longo da borda, nunca direto para o centro
        const ang = paraFora + (t - (troncos - 1) / 2) * entre(0.7, 1.1) + entre(-0.2, 0.2);
        // Cada tronco sai de um ponto um pouco diferente: o coração é uma massa, não um vértice
        const ox = Math.cos(ang) * entre(6, 22);
        const oy = Math.sin(ang) * entre(6, 22);
        fila.push({ x: c.x + ox, y: c.y + oy, ang: ang, larg: entre(4.5, 7.5) * espessura, dist: 0, coracao: k, pai: -1, profundidade: 0, comprimento: entre(380, 820) });
      }
    });

    while (fila.length && pontos < limitePontos) {
      const r = fila.shift();
      const vaso = { xs: [r.x], ys: [r.y], ws: [r.larg], ds: [r.dist], coracao: r.coracao, pai: r.pai, profundidade: r.profundidade };
      let x = r.x;
      let y = r.y;
      let ang = r.ang;
      let larg = r.larg;
      let dist = r.dist;
      let curva = 0;
      const maximo = Math.round(r.comprimento / PASSO);
      for (let n = 0; n < maximo && pontos < limitePontos; n++) {
        curva = curva * 0.9 + (rnd() * 2 - 1) * 0.045;   // veia: curva larga, sem enrolar
        ang += curva;
        const dn = dentroDoRespiro(x, y);
        if (dn < 1.3) {
          // Perto do respiro: vira para fora, mais forte quanto mais perto
          const fora = Math.atan2((y - respiro.y) / respiro.ry, (x - respiro.x) / respiro.rx);
          ang -= diferencaAngulo(ang, fora) * Math.min(0.5, (1.3 - dn) * 0.9);
        }
        x += Math.cos(ang) * PASSO;
        y += Math.sin(ang) * PASSO;
        dist += PASSO;
        if (x < -30 || y < -30 || x > largura + 30 || y > altura + 30) break;
        if (dentroDoRespiro(x, y) < 0.92) break;
        larg *= 0.993;
        if (larg < 0.6) break;
        vaso.xs.push(x);
        vaso.ys.push(y);
        vaso.ws.push(larg);
        vaso.ds.push(dist);
        pontos++;
        // Ramos: mais finos que o tronco; os grossos ramificam mais
        if (r.profundidade < 6 && n > 5 && rnd() < (larg > 2 ? 0.06 : 0.035)) {
          const lado = rnd() < 0.5 ? -1 : 1;
          fila.push({
            x: x, y: y,
            ang: ang + lado * entre(0.4, 1.0),
            larg: larg * entre(0.5, 0.72),
            dist: dist,
            coracao: r.coracao,
            pai: sim.vasos.length,
            profundidade: r.profundidade + 1,
            comprimento: entre(80, 340) * (1 - r.profundidade * 0.09)
          });
          larg *= 0.9;
        }
      }
      if (vaso.xs.length >= 3) {
        vaso.n = vaso.xs.length;
        vaso.xs = Float32Array.from(vaso.xs);
        vaso.ys = Float32Array.from(vaso.ys);
        vaso.ws = Float32Array.from(vaso.ws);
        vaso.ds = Float32Array.from(vaso.ds);
        sim.vasos.push(vaso);
      }
    }

    /* ---- Cicatrizes: costuras curvas nas margens ---- */
    const totalCicatrizes = 2 + Math.floor(rnd() * 2);
    for (let k = 0; k < totalCicatrizes; k++) {
      let x0 = 0;
      let y0 = 0;
      for (let tentativa = 0; tentativa < 12; tentativa++) {
        x0 = entre(0.05, 0.95) * largura;
        y0 = entre(0.06, 0.94) * altura;
        if (dentroDoRespiro(x0, y0) > 1.15) break;
      }
      const comp = entre(80, 190);
      let ang = entre(0, DOIS_PI);
      const curva = entre(-0.04, 0.04);
      const xs = [x0];
      const ys = [y0];
      const ws = [0.2];
      const n = Math.round(comp / 5);
      for (let i = 1; i < n; i++) {
        ang += curva + (rnd() * 2 - 1) * 0.12;
        xs.push(xs[i - 1] + Math.cos(ang) * 5);
        ys.push(ys[i - 1] + Math.sin(ang) * 5);
        // Mais larga no meio, irregular: a pele fechou de um jeito torto
        ws.push(Math.sin(Math.PI * i / (n - 1)) * entre(0.7, 1.3));
      }
      const pontosSutura = [];
      for (let i = 3; i < n - 3; i += 2 + Math.floor(rnd() * 3)) {
        const t = Math.atan2(ys[i + 1] - ys[i - 1], xs[i + 1] - xs[i - 1]);
        pontosSutura.push({ x: xs[i] + entre(-1, 1), y: ys[i] + entre(-1, 1), ang: t + Math.PI / 2 + entre(-0.45, 0.45), comp: entre(4, 10) * Math.sin(Math.PI * i / (n - 1)) + 2 });
      }
      sim.cicatrizes.push({ xs: xs, ys: ys, ws: ws, suturas: pontosSutura, largura: entre(1.2, 2.2) });
    }

    /* ---- Corpúsculos: correm pelos vasos, para fora ---- */
    const totalCorpusculos = Math.min(160, Math.round(pontos / 30));
    function novoCorpusculo(c) {
      const v = Math.floor(rnd() * sim.vasos.length);
      c.v = v;
      c.s = rnd() * Math.max(1, sim.vasos[v].n - 1) * 0.6;
      c.vel = entre(6, 14);           // pontos por segundo
      c.tam = entre(0.8, 1.7);
      return c;
    }
    for (let k = 0; k < totalCorpusculos && sim.vasos.length; k++) sim.corpusculos.push(novoCorpusculo({}));

    /* ---- Ritmo ---- */
    function bater(c, k) {
      const forca = c.forca * (c.segunda ? 0.55 : 1) * (c.surto > 0 ? 1.3 : 1);
      sim.ondas.push({ coracao: k, inicio: sim.tempo, forca: forca });
      sim.batidas.push({ coracao: k, tempo: sim.tempo, segunda: c.segunda });
      if (sim.batidas.length > 600) sim.batidas.shift();
      const periodo = 60 / c.bpm;
      if (!c.segunda) {
        // "tum": o segundo vem logo depois; às vezes ele falha (extrassístole)
        c.segunda = rnd() > 0.04;
        c.proxima = sim.tempo + (c.segunda ? periodo * entre(0.26, 0.32) : periodo * entre(0.9, 1.1));
      } else {
        c.segunda = false;
        c.proxima = sim.tempo + periodo * entre(0.64, 0.8) * (rnd() < 0.03 ? 0.5 : 1);
      }
    }

    function passo(dt) {
      sim.tempo += dt;
      sim.coracoes.forEach(function (c, k) {
        if (c.surto > 0) {
          c.surto -= dt;
          if (c.surto <= 0) c.alvo = c.base;
        } else if (rnd() < dt * 0.05) {
          c.alvo = limitar(c.base + entre(-6, 8), 48, 80);  // a frequência deriva
        }
        if (sim.nascimentos && c.surto <= 0 && rnd() < dt * 0.006) {
          // Surto: o coração dispara (intensidade, susto, paixão) e depois acalma
          c.surto = entre(4, 8);
          c.alvo = entre(96, 118);
          sim.surtos++;
        }
        c.bpm += (c.alvo - c.bpm) * Math.min(1, dt * 0.8);
        if (sim.tempo >= c.proxima) bater(c, k);
      });
      for (let k = sim.ondas.length - 1; k >= 0; k--) {
        if ((sim.tempo - sim.ondas[k].inicio) * VEL_ONDA > ALCANCE_ONDA * 2.2) sim.ondas.splice(k, 1);
      }
      sim.corpusculos.forEach(function (c) {
        const vaso = sim.vasos[c.v];
        const i = Math.min(vaso.n - 1, Math.floor(c.s));
        c.s += c.vel * dt * (1 + 2.5 * intensidade(vaso, i));
        if (c.s >= vaso.n - 1) novoCorpusculo(c);
      });
    }

    /**
     * Quanto a onda das batidas aquece o ponto i do vaso agora (0 a ~1,5).
     * A frente é curta e a cauda, longa: chega de repente e esfria devagar.
     */
    function intensidade(vaso, i) {
      const d = vaso.ds[i];
      let soma = 0;
      for (let k = 0; k < sim.ondas.length; k++) {
        const onda = sim.ondas[k];
        if (onda.coracao !== vaso.coracao) continue;
        const f = (sim.tempo - onda.inicio) * VEL_ONDA - d;
        const largura = f < 0 ? 22 : 64;
        if (f < -70 || f > 230) continue;
        soma += onda.forca * Math.exp(-(f / largura) * (f / largura)) * Math.exp(-d / ALCANCE_ONDA);
      }
      return soma;
    }

    /** O "inchaço" do tecido: soma das batidas recentes (0 a ~1), para a respiração da membrana. */
    function envoltorio() {
      let soma = 0;
      for (let k = 0; k < sim.ondas.length; k++) {
        const t = sim.tempo - sim.ondas[k].inicio;
        if (t < 0 || t > 1.2) continue;
        soma += sim.ondas[k].forca * (t < 0.08 ? t / 0.08 : Math.exp(-(t - 0.08) * 4));
      }
      return Math.min(1.4, soma / Math.max(1, sim.coracoes.length * 0.6));
    }

    /** Estado inicial: uns segundos de ritmo; o quadro parado cai logo depois de uma batida. */
    function popular() {
      for (let t = 0; t < 60; t++) passo(0.05);
      const k = Math.floor(rnd() * sim.coracoes.length);
      sim.coracoes[k].proxima = sim.tempo;
      sim.coracoes[k].segunda = false;
      passo(0.001);
      for (let t = 0; t < 7; t++) passo(0.05);
    }

    return sim;
  }

  /* ------------------------------------------------------------------------
     Desenho
     ------------------------------------------------------------------------ */

  function lerCor(texto) {
    const t = (texto || '').trim();
    let m = /^#([0-9a-f]{3})$/i.exec(t);
    if (m) return m[1].split('').map(function (c) { return parseInt(c + c, 16); });
    m = /^#([0-9a-f]{6})$/i.exec(t);
    if (m) return [0, 2, 4].map(function (i) { return parseInt(m[1].slice(i, i + 2), 16); });
    m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(t);
    if (m) return [Math.round(+m[1]), Math.round(+m[2]), Math.round(+m[3])];
    return null;
  }

  function rgba(c, a) {
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')';
  }

  function misturar(a, b, t) {
    return [0, 1, 2].map(function (i) { return Math.round(a[i] * (1 - t) + b[i] * t); });
  }

  function criar(canvas) {
    const e = { sim: null, ctx: null, dpr: 1, largura: 0, altura: 0, claro: false, chave: '', cor: null, base: null, sujo: true, escala: 1 };
    // A parte parada mora num canvas próprio, atrás deste: é pintada uma vez e só
    // respira por transform (trabalho do compositor). Sem ele, cai numa cópia por quadro.
    const camadaBase = document.getElementById('atmosfera-tecido-base');

    /**
     * Cores do tema: carmesim (--acento), rosa queimado (--acento-claro),
     * vinho (--acento-2), sangue oxidado (--acento-3), quase-negro
     * (--sangue-fundo) e púrpura avermelhado (--sangue-purpura).
     */
    function lerCores() {
      const estilo = getComputedStyle(canvas);
      const claro = parseFloat(estilo.getPropertyValue('--claro')) >= 0.5;
      function v(nome, padrao) { return lerCor(estilo.getPropertyValue(nome)) || padrao; }
      return {
        claro: claro,
        carmesim: v('--acento', [255, 74, 106]),
        rosa: v('--acento-claro', [255, 154, 166]),
        vinho: v('--acento-2', [110, 13, 31]),
        oxidado: v('--acento-3', [163, 48, 31]),
        negro: v('--sangue-fundo', [18, 3, 6]),
        purpura: v('--sangue-purpura', [75, 15, 46])
      };
    }

    function cores() {
      const c = lerCores();
      const chave = JSON.stringify(c);
      if (chave === e.chave) return;
      e.chave = chave;
      e.cor = c;
      e.claro = c.claro;
      e.sujo = true;
    }

    function ajustar(largura, altura) {
      if (!largura || !altura) return false;
      if (e.sim && Math.abs(largura - e.largura) <= 8 && Math.abs(altura - e.altura) <= 80) return true;
      e.largura = largura;
      e.altura = altura;
      e.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(largura * e.dpr);
      canvas.height = Math.round(altura * e.dpr);
      canvas.style.width = largura + 'px';
      canvas.style.height = altura + 'px';
      e.ctx = canvas.getContext('2d');
      e.sim = criarTecido(largura, altura);
      e.sim.popular();
      e.chave = '';
      e.sujo = true;
      cores();
      return true;
    }

    function passo(dt) {
      e.sim.passo(dt);
    }

    /* ---- A parte parada, pintada uma vez ---- */

    /** Vaso com largura variável: segmentos agrupados por espessura (poucos traços por vaso). */
    function tracarVaso(ctx, vaso, escala, extra) {
      let i = 0;
      while (i < vaso.n - 1) {
        const w = vaso.ws[i];
        ctx.beginPath();
        ctx.moveTo(vaso.xs[i], vaso.ys[i]);
        let j = i + 1;
        while (j < vaso.n - 1 && Math.abs(vaso.ws[j] - w) < 0.35) { ctx.lineTo(vaso.xs[j], vaso.ys[j]); j++; }
        ctx.lineTo(vaso.xs[j], vaso.ys[j]);
        ctx.lineWidth = w * escala + extra;
        ctx.stroke();
        i = j;
      }
    }

    function pintarBase() {
      const sim = e.sim;
      const c = e.cor;
      if (!e.base) e.base = camadaBase || document.createElement('canvas');
      e.base.width = canvas.width;
      e.base.height = canvas.height;
      if (e.base === camadaBase) {
        camadaBase.style.width = e.largura + 'px';
        camadaBase.style.height = e.altura + 'px';
      }
      const ctx = e.base.getContext('2d');
      ctx.setTransform(e.dpr, 0, 0, e.dpr, 0, 0);
      ctx.clearRect(0, 0, e.largura, e.altura);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const claro = e.claro;
      // Sorteio fixo por tamanho: a membrana não muda quando só a cor muda
      let s = Math.round(e.largura * 7 + e.altura);
      function r() { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }

      // 1. Membrana: células macias, mais densas longe do centro (respiro)
      const passoCelula = 34;
      for (let y = -passoCelula; y < e.altura + passoCelula; y += passoCelula * 0.86) {
        for (let x = -passoCelula; x < e.largura + passoCelula; x += passoCelula) {
          const cx = x + (r() - 0.5) * passoCelula * 0.8 + (Math.round(y / passoCelula) % 2) * passoCelula * 0.5;
          const cy = y + (r() - 0.5) * passoCelula * 0.7;
          const dn = sim.dentroDoRespiro(cx, cy);
          const presenca = Math.max(0, Math.min(1, (dn - 0.55) / 0.6));
          if (presenca <= 0.02) continue;
          const raio = passoCelula * (0.5 + r() * 0.3);
          const g = ctx.createRadialGradient(cx, cy - raio * 0.2, 0, cx, cy, raio);
          if (claro) {
            g.addColorStop(0, rgba(c.vinho, 0));
            g.addColorStop(0.75, rgba(c.vinho, 0.035 * presenca));
            g.addColorStop(1, rgba(c.vinho, 0));
          } else {
            g.addColorStop(0, rgba(c.vinho, 0.2 * presenca));
            g.addColorStop(0.7, rgba(c.purpura, 0.1 * presenca));
            g.addColorStop(1, rgba(c.negro, 0));
          }
          ctx.fillStyle = g;
          ctx.fillRect(cx - raio, cy - raio, raio * 2, raio * 2);
          // Parede da célula
          ctx.beginPath();
          ctx.ellipse(cx, cy, raio * 0.86, raio * (0.74 + r() * 0.16), r() * Math.PI, 0, DOIS_PI);
          ctx.strokeStyle = rgba(claro ? c.vinho : c.rosa, (claro ? 0.06 : 0.035) * presenca);
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      // 2. Fibras: estrias curvas em volta de cada coração (o músculo que bate)
      sim.coracoes.forEach(function (co) {
        for (let k = 0; k < 14; k++) {
          const raio = 40 + k * 13 + r() * 8;
          const a0 = r() * DOIS_PI;
          const arco = 0.6 + r() * 1.4;
          ctx.beginPath();
          for (let t = 0; t <= 16; t++) {
            const a = a0 + arco * t / 16;
            const rr = raio * (1 + 0.06 * Math.sin(a * 3 + k));
            const x = co.x + Math.cos(a) * rr * 1.15;
            const y = co.y + Math.sin(a) * rr * 0.9;
            if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = rgba(claro ? c.oxidado : c.rosa, (claro ? 0.07 : 0.045) * (1 - k / 16));
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
        // Concentração de calor no coração
        const g = ctx.createRadialGradient(co.x, co.y, 0, co.x, co.y, 150);
        g.addColorStop(0, rgba(claro ? c.vinho : c.carmesim, claro ? 0.08 : 0.12));
        g.addColorStop(0.4, rgba(c.vinho, claro ? 0.05 : 0.18));
        g.addColorStop(1, rgba(c.vinho, 0));
        ctx.fillStyle = g;
        ctx.fillRect(co.x - 150, co.y - 150, 300, 300);
      });

      // 3. Vasos em repouso: parede escura, luz interna fraca e um fio de brilho
      ctx.strokeStyle = rgba(claro ? c.vinho : c.negro, claro ? 0.22 : 0.85);
      sim.vasos.forEach(function (v) { tracarVaso(ctx, v, 1, 2); });
      ctx.strokeStyle = rgba(claro ? c.oxidado : misturar(c.vinho, c.negro, 0.25), claro ? 0.3 : 0.95);
      sim.vasos.forEach(function (v) { tracarVaso(ctx, v, 1, 0); });
      ctx.strokeStyle = rgba(claro ? c.carmesim : c.rosa, claro ? 0.12 : 0.07);
      sim.vasos.forEach(function (v) { tracarVaso(ctx, v, 0.25, 0); });

      // 4. Cicatrizes: tecido levantado, a costura e os pontos de sutura
      sim.cicatrizes.forEach(function (ci) {
        // Tecido levantado em volta (largo e fraco), depois a costura de largura irregular
        for (let i = 1; i < ci.xs.length; i++) {
          ctx.beginPath();
          ctx.moveTo(ci.xs[i - 1], ci.ys[i - 1]);
          ctx.lineTo(ci.xs[i], ci.ys[i]);
          ctx.strokeStyle = rgba(c.vinho, claro ? 0.1 : 0.3);
          ctx.lineWidth = ci.largura * (2 + 5 * ci.ws[i]);
          ctx.stroke();
          ctx.strokeStyle = rgba(claro ? c.oxidado : c.rosa, (claro ? 0.35 : 0.14) * (0.4 + ci.ws[i]));
          ctx.lineWidth = 0.5 + ci.largura * ci.ws[i];
          ctx.stroke();
        }
        ctx.lineWidth = 0.8;
        ci.suturas.forEach(function (p) {
          const dx = Math.cos(p.ang) * p.comp / 2;
          const dy = Math.sin(p.ang) * p.comp / 2;
          ctx.beginPath();
          ctx.moveTo(p.x - dx, p.y - dy);
          ctx.quadraticCurveTo(p.x + dy * 0.2, p.y - dx * 0.2, p.x + dx, p.y + dy);
          ctx.strokeStyle = rgba(claro ? c.vinho : c.rosa, claro ? 0.4 : 0.2);
          ctx.stroke();
          // Os furos da agulha
          ctx.fillStyle = rgba(claro ? c.vinho : c.negro, claro ? 0.35 : 0.8);
          ctx.fillRect(p.x - dx - 0.7, p.y - dy - 0.7, 1.4, 1.4);
          ctx.fillRect(p.x + dx - 0.7, p.y + dy - 0.7, 1.4, 1.4);
        });
      });
      e.sujo = false;
    }

    /* ---- Cada quadro ---- */

    function desenharOnda(ctx) {
      const sim = e.sim;
      const c = e.cor;
      // Os trechos aquecidos são agrupados em 5 faixas de intensidade: poucos traços por quadro
      const faixas = [[], [], [], [], []];
      sim.vasos.forEach(function (v) {
        let inicio = -1;
        let nivel = -1;
        for (let i = 0; i < v.n; i++) {
          const q = sim.intensidade(v, i);
          const nv = q < 0.06 ? -1 : Math.min(4, Math.floor(q * 4));
          if (nv !== nivel) {
            if (nivel >= 0 && i - 1 > inicio) faixas[nivel].push([v, inicio, i]);
            nivel = nv;
            inicio = i - 1 < 0 ? 0 : i - 1;
          }
        }
        if (nivel >= 0 && v.n - 1 > inicio) faixas[nivel].push([v, inicio, v.n - 1]);
      });
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      faixas.forEach(function (trechos, nivel) {
        if (!trechos.length) return;
        const forca = (nivel + 1) / 5;
        // Halo quente, depois o lúmen aceso; o núcleo rosa só nos níveis altos
        const passes = e.claro
          ? [[c.carmesim, 0.08 * forca, 2.4, 2], [c.carmesim, 0.42 * forca, 0.9, 0]]
          : [[c.vinho, 0.32 * forca, 2.4, 3], [c.carmesim, 0.42 * forca, 0.8, 0], [c.rosa, nivel >= 4 ? 0.24 * forca : 0, 0.25, 0]];
        passes.forEach(function (p) {
          if (p[1] <= 0) return;
          ctx.strokeStyle = rgba(p[0], p[1]);
          // Um traço por espessura (arredondada a meio pixel), não um por trecho;
          // a onda é larga, então um ponto a cada dois basta
          const porLargura = new Map();
          trechos.forEach(function (t) {
            const v = t[0];
            const largura = Math.max(0.5, Math.round((v.ws[Math.floor((t[1] + t[2]) / 2)] * p[2] + p[3]) * 2) / 2);
            let grupo = porLargura.get(largura);
            if (!grupo) { grupo = []; porLargura.set(largura, grupo); }
            grupo.push(t);
          });
          porLargura.forEach(function (grupo, largura) {
            ctx.lineWidth = largura;
            ctx.beginPath();
            grupo.forEach(function (t) {
              const v = t[0];
              ctx.moveTo(v.xs[t[1]], v.ys[t[1]]);
              for (let i = t[1] + 2; i < t[2]; i += 2) ctx.lineTo(v.xs[i], v.ys[i]);
              ctx.lineTo(v.xs[t[2]], v.ys[t[2]]);
            });
            ctx.stroke();
          });
        });
      });
    }

    function desenharCoracoes(ctx, inchaco) {
      const c = e.cor;
      e.sim.coracoes.forEach(function (co, k) {
        let pulso = 0;
        e.sim.ondas.forEach(function (o) {
          if (o.coracao !== k) return;
          const t = e.sim.tempo - o.inicio;
          if (t >= 0 && t < 0.9) pulso += o.forca * Math.exp(-t * 5);
        });
        if (pulso < 0.02) return;
        const raio = 70 + 40 * Math.min(1, pulso) + 30 * inchaco;
        const g = ctx.createRadialGradient(co.x, co.y, 0, co.x, co.y, raio);
        g.addColorStop(0, rgba(e.claro ? c.carmesim : c.rosa, (e.claro ? 0.08 : 0.16) * pulso));
        g.addColorStop(0.35, rgba(c.carmesim, (e.claro ? 0.06 : 0.14) * pulso));
        g.addColorStop(1, rgba(c.vinho, 0));
        ctx.fillStyle = g;
        ctx.fillRect(co.x - raio, co.y - raio, raio * 2, raio * 2);
      });
    }

    function desenharCicatrizes(ctx, inchaco) {
      if (inchaco < 0.05) return;
      const c = e.cor;
      ctx.lineCap = 'round';
      e.sim.cicatrizes.forEach(function (ci) {
        ctx.beginPath();
        ctx.moveTo(ci.xs[0], ci.ys[0]);
        for (let i = 1; i < ci.xs.length; i++) ctx.lineTo(ci.xs[i], ci.ys[i]);
        ctx.strokeStyle = rgba(c.carmesim, (e.claro ? 0.08 : 0.14) * Math.min(1, inchaco));
        ctx.lineWidth = ci.largura * 2;
        ctx.stroke();
      });
    }

    function desenharCorpusculos(ctx) {
      const c = e.cor;
      const sim = e.sim;
      sim.corpusculos.forEach(function (p) {
        const v = sim.vasos[p.v];
        const i = Math.min(v.n - 2, Math.floor(p.s));
        const f = p.s - i;
        const x = v.xs[i] + (v.xs[i + 1] - v.xs[i]) * f;
        const y = v.ys[i] + (v.ys[i + 1] - v.ys[i]) * f;
        const ang = Math.atan2(v.ys[i + 1] - v.ys[i], v.xs[i + 1] - v.xs[i]);
        const q = Math.min(1, sim.intensidade(v, i));
        const tam = Math.min(p.tam, v.ws[i] * 0.45 + 0.4);
        ctx.beginPath();
        ctx.ellipse(x, y, tam * 1.7, tam, ang, 0, DOIS_PI);
        ctx.fillStyle = rgba(e.claro ? c.vinho : misturar(c.carmesim, c.rosa, q * 0.6), (e.claro ? 0.35 : 0.3) + 0.5 * q);
        ctx.fill();
      });
    }

    function desenhar() {
      const ctx = e.ctx;
      const sim = e.sim;
      if (!ctx || !sim || !e.cor) return;
      if (e.sujo) pintarBase();
      const inchaco = sim.envoltorio();
      // A membrana respira: expande um pouco a cada batida, a partir do centro
      const escala = 1 + 0.007 * inchaco;
      const ox = e.largura * 0.5 * (1 - escala);
      const oy = e.altura * 0.5 * (1 - escala);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (e.base === camadaBase) {
        if (Math.abs(escala - e.escala) > 0.0002) {
          e.escala = escala;
          camadaBase.style.transform = 'scale(' + escala.toFixed(4) + ')';
        }
      } else {
        ctx.drawImage(e.base, ox * e.dpr, oy * e.dpr, canvas.width * escala, canvas.height * escala);
      }
      ctx.setTransform(e.dpr * escala, 0, 0, e.dpr * escala, ox * e.dpr, oy * e.dpr);
      ctx.globalCompositeOperation = e.claro ? 'source-over' : 'lighter';
      desenharCoracoes(ctx, inchaco);
      desenharOnda(ctx);
      desenharCicatrizes(ctx, inchaco);
      ctx.globalCompositeOperation = 'source-over';
      desenharCorpusculos(ctx);
    }

    return { quadros: 30, ajustar: ajustar, cores: cores, passo: passo, desenhar: desenhar };
  }

  OP.atmosfera.sangue = { criarTecido: criarTecido, VEL_ONDA: VEL_ONDA };
  OP.atmosfera.registrar({ tema: 'sangue', canvas: 'atmosfera-tecido', criar: criar });
})(window.OP);
