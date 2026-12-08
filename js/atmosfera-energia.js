/* ==========================================================================
   js/atmosfera-energia.js — fundo animado do tema Energia (OP.atmosfera.energia)
   --------------------------------------------------------------------------
   Caos, eletricidade e combustão. Pontos de condução derivam pela tela e
   acumulam carga num ritmo irregular (uma "tempestade" sobe e desce sem
   ciclo fixo). Carregado, um ponto descarrega: num arco até outro ponto,
   numa descarga que procura caminho no vazio ou que mira um raio ainda
   aceso (e colide com ele). Controlado por js/atmosfera.js.

   A linguagem (a mesma em todo o tema; veja docs/tema-energia/LINGUAGEM.md):
   - Raio: trajetória tortuosa (curva larga + aspereza fractal), espessura
     que varia ao longo do caminho, ramos que se dividem e às vezes voltam a
     se ligar ao tronco. Três personalidades: agressivo (rápido, áspero),
     sinuoso (fluido, se contorce) e ramificado.
   - Três níveis: comum (fino, núcleo lilás), intenso (núcleo branco, onda,
     mais faíscas) e excepcional (sobrecarga: clarão, onda grande, falha de
     sinal e, muitas vezes, combustão).
   - Efeitos secundários: pulsos que percorrem o tronco, faíscas, ondas
     que se propagam dos pontos de ligação, filamentos suspensos, o rastro
     que a descarga deixa e falhas de sinal raras.
   - Eventos raros: curto-circuito (o raio se interrompe e solta faíscas),
     colisão (explosão no encontro de dois raios) e combustão violeta
     (línguas de plasma que nascem de um colapso, nunca sozinhas).

   - criarDescargas(): a simulação, sem DOM (testável, sorteio injetável).
   - criar(canvas): o desenho. No escuro soma luz ('lighter'): núcleo
     branco, corpo violeta, ramos magenta e halo roxo profundo. No claro é
     tinta: núcleo roxo profundo, corpo violeta, halo lilás.
   ========================================================================== */
window.OP = window.OP || {};

(function (OP) {
  'use strict';

  const DOIS_PI = Math.PI * 2;
  const SEGMENTO = 7;              // distância aproximada entre pontos do raio (px)

  /**
   * Personalidades do raio. curva: amplitude da curva larga (fração do
   * comprimento); aspereza: amplitude do zigue-zague fractal; ramos: chance
   * de um ramo por ponto; vida: duração (s); reacender: chance de mudar de
   * caminho no meio; contorcer: velocidade com que a curva se mexe.
   */
  const PERSONALIDADES = {
    agressivo: { curva: 0.09, aspereza: 0.16, ramos: 0.045, vida: [0.2, 0.45], reacender: 0.45, contorcer: 0.4, rugosidade: 0.62 },
    sinuoso: { curva: 0.26, aspereza: 0.05, ramos: 0.02, vida: [0.7, 1.6], reacender: 0.12, contorcer: 2.4, rugosidade: 0.5 },
    ramificado: { curva: 0.14, aspereza: 0.11, ramos: 0.13, vida: [0.35, 0.8], reacender: 0.3, contorcer: 0.9, rugosidade: 0.58 }
  };

  /** Níveis: largura do tronco, núcleo branco, faíscas no golpe, onda e clarão. */
  const NIVEIS = {
    comum: { largura: 1.35, nucleo: false, faiscas: 4, onda: 0.35, clarao: 0 },
    intensa: { largura: 1.9, nucleo: true, faiscas: 11, onda: 1, clarao: 0.5 },
    excepcional: { largura: 2.9, nucleo: true, faiscas: 30, onda: 1, clarao: 1 }
  };

  const LIMITES = { faiscas: 420, ondas: 24, claroes: 16, chamas: 6, rastros: 14, filamentos: 46 };

  /* ------------------------------------------------------------------------
     Forma de um raio (pura): o que não muda quando os pontos se mexem
     ------------------------------------------------------------------------ */

  /** Zigue-zague fractal (deslocamento do ponto médio), de −1 a 1, zero nas pontas. */
  function zigueZague(n, rugosidade, rnd) {
    const v = new Float32Array(n);
    function dividir(a, b, amp) {
      if (b - a < 2) return;
      const m = (a + b) >> 1;
      v[m] = (v[a] + v[b]) / 2 + (rnd() * 2 - 1) * amp;
      dividir(a, m, amp * rugosidade);
      dividir(m, b, amp * rugosidade);
    }
    dividir(0, n - 1, 1);
    let maior = 0;
    for (let i = 0; i < n; i++) maior = Math.max(maior, Math.abs(v[i]));
    if (maior > 0) for (let i = 0; i < n; i++) v[i] /= maior;
    return v;
  }

  /** Largura relativa ao longo do caminho: alterna trechos grossos e filamentos finos. */
  function perfilLargura(n, rnd) {
    const w = new Float32Array(n);
    // Trechos de 3 a 9 pontos, cada um fino (filamento) ou grosso; sempre há pelo menos um de cada
    const fino = Math.floor(rnd() * n);
    const grosso = (fino + Math.floor(n / 2)) % n;
    let alvo = 0.65 + rnd() * 0.8;
    let resta = 0;
    let atual = alvo;
    for (let i = 0; i < n; i++) {
      if (resta-- <= 0) {
        resta = 3 + Math.floor(rnd() * 7);
        alvo = rnd() < 0.3 ? 0.28 + rnd() * 0.22 : 0.7 + rnd() * 0.75;
      }
      if (Math.abs(i - fino) <= 1) alvo = 0.3;
      if (Math.abs(i - grosso) <= 1) alvo = 1.35;
      atual += (alvo - atual) * 0.45;
      w[i] = atual;
    }
    return w;
  }

  /**
   * Gera a forma de um raio de n pontos. livre: a ponta final não está
   * presa (descarga que procura caminho ou ramo). profundidade: 0 tronco,
   * 1 ramo, 2 ramo do ramo.
   */
  function gerarForma(n, personalidade, rnd, livre, profundidade) {
    const p = PERSONALIDADES[personalidade];
    const forma = {
      n: n,
      livre: Boolean(livre),
      profundidade: profundidade || 0,
      personalidade: personalidade,
      jag: zigueZague(n, p.rugosidade, rnd),
      larg: perfilLargura(n, rnd),
      ondas: [],
      ramos: []
    };
    const lado = rnd() < 0.5 ? -1 : 1;
    for (let k = 0; k < 3; k++) {
      forma.ondas.push({
        amp: p.curva * (k === 0 ? 1 : 0.45 / k) * (0.6 + rnd() * 0.8) * (k === 0 ? lado : (rnd() < 0.5 ? -1 : 1)),
        freq: k === 0 ? 1 : 1 + k + rnd() * 2,
        fase: rnd() * DOIS_PI,
        vel: p.contorcer * (0.5 + rnd()) * (rnd() < 0.5 ? -1 : 1)
      });
    }
    forma.aspereza = p.aspereza * (0.7 + rnd() * 0.6);
    if ((profundidade || 0) < 2 && n >= 8) {
      const chance = p.ramos * (profundidade ? 0.45 : 1);
      for (let i = 3; i < n - 3; i++) {
        if (rnd() >= chance) continue;
        const restante = (n - i) / n;
        const reconecta = !profundidade && rnd() < 0.22 && n - i > 14;
        const ramo = {
          i: i,
          lado: rnd() < 0.5 ? -1 : 1,
          angulo: 0.3 + rnd() * 0.75,
          comprimento: (0.18 + rnd() * 0.4) * Math.max(0.3, restante),
          reconecta: reconecta ? Math.min(n - 2, i + 8 + Math.floor(rnd() * (n - i - 9))) : -1,
          forma: null
        };
        const m = Math.max(5, Math.round(n * ramo.comprimento));
        ramo.forma = gerarForma(m, rnd() < 0.5 ? personalidade : 'agressivo', rnd, !reconecta, (profundidade || 0) + 1);
        if (reconecta) ramo.forma.ondas[0].amp = Math.abs(ramo.forma.ondas[0].amp) * 2.2 * ramo.lado;
        forma.ramos.push(ramo);
        i += 2;
      }
    }
    return forma;
  }

  /** Novo caminho para o mesmo raio (reacender): sorteia de novo zigue-zague, curva e ramos. */
  function refazerForma(forma, rnd) {
    const nova = gerarForma(forma.n, forma.personalidade, rnd, forma.livre, forma.profundidade);
    forma.jag = nova.jag;
    forma.larg = nova.larg;
    forma.ondas = nova.ondas;
    forma.ramos = nova.ramos;
    forma.aspereza = nova.aspereza;
  }

  /**
   * Posições do raio entre (x0, y0) e (x1, y1) no instante t. Preenche
   * saida.xs, ys e ws (largura relativa) com forma.n pontos. A curva larga
   * se mexe com o tempo (contorcer); o zigue-zague fica.
   */
  function tracarForma(forma, x0, y0, x1, y1, t, saida) {
    const n = forma.n;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const comp = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = -dy / comp;
    const ny = dx / comp;
    const escala = Math.min(comp, 420);
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1);
      // Envelope: zero nas pontas presas; a ponta livre fica solta
      const env = forma.livre ? Math.sin(Math.PI * 0.5 * u) : Math.sin(Math.PI * u);
      let desl = 0;
      for (let o = 0; o < forma.ondas.length; o++) {
        const onda = forma.ondas[o];
        desl += onda.amp * Math.sin(onda.freq * Math.PI * u + onda.fase + onda.vel * t);
      }
      desl = desl * env + forma.jag[k] * forma.aspereza * Math.pow(env, 0.6);
      saida.xs[k] = x0 + dx * u + nx * desl * escala;
      saida.ys[k] = y0 + dy * u + ny * desl * escala;
      saida.ws[k] = forma.larg[k];
    }
  }

  /** Pontos de um raio já traçado: tronco e ramos, com os buffers reaproveitados. */
  function novaGeometria(forma, escala) {
    return {
      forma: forma,
      escala: escala,
      xs: new Float32Array(forma.n),
      ys: new Float32Array(forma.n),
      ws: new Float32Array(forma.n),
      filhos: forma.ramos.map(function (ramo) { return novaGeometria(ramo.forma, escala * (ramo.forma.profundidade === 1 ? 0.55 : 0.6)); })
    };
  }

  /** Traça um raio e seus ramos (recursivo). Os ramos partem de um ponto do pai e, às vezes, voltam a ele. */
  function tracarGeometria(geo, x0, y0, x1, y1, t) {
    const forma = geo.forma;
    tracarForma(forma, x0, y0, x1, y1, t, geo);
    const comp = Math.hypot(x1 - x0, y1 - y0);
    for (let r = 0; r < forma.ramos.length; r++) {
      const ramo = forma.ramos[r];
      const filho = geo.filhos[r];
      if (!filho || filho.forma !== ramo.forma) {
        geo.filhos[r] = novaGeometria(ramo.forma, geo.escala * (ramo.forma.profundidade === 1 ? 0.55 : 0.6));
      }
      const g = geo.filhos[r];
      const i = ramo.i;
      const ax = geo.xs[i];
      const ay = geo.ys[i];
      let bx;
      let by;
      if (ramo.reconecta >= 0) {
        bx = geo.xs[ramo.reconecta];
        by = geo.ys[ramo.reconecta];
      } else {
        const a = Math.max(i - 2, 0);
        const b = Math.min(i + 2, forma.n - 1);
        const ang = Math.atan2(geo.ys[b] - geo.ys[a], geo.xs[b] - geo.xs[a]) + ramo.lado * ramo.angulo;
        const len = Math.min(comp * ramo.comprimento, 170);
        bx = ax + Math.cos(ang) * len;
        by = ay + Math.sin(ang) * len;
      }
      tracarGeometria(g, ax, ay, bx, by, t);
    }
    geo.filhos.length = forma.ramos.length;
  }

  /* ------------------------------------------------------------------------
     Simulação
     ------------------------------------------------------------------------ */

  /**
   * Tela de largura × altura (px). aleatorio: função 0…1 (padrão
   * Math.random; os testes passam uma fixa). "nascimentos" false impede
   * descargas e filamentos novos por conta própria (testes).
   */
  function criarDescargas(largura, altura, aleatorio) {
    const rnd = aleatorio || Math.random;
    const area = largura * altura;
    const sim = {
      largura: largura,
      altura: altura,
      tempo: 0,
      nos: [],
      arcos: [],
      faiscas: [],
      ondas: [],
      claroes: [],
      chamas: [],
      rastros: [],
      filamentos: [],
      falha: { tempo: 0, faixas: [] },
      tempestade: 0.6,
      nascimentos: true,
      contagem: { descargas: 0, comum: 0, intensa: 0, excepcional: 0, curto: 0, colisao: 0, combustao: 0, reacendeu: 0 },
      instantes: [],
      maxArcos: 3 + Math.floor(area / 520000),
      descarregar: descarregar,
      passo: passo,
      popular: popular
    };
    let proximoId = 1;
    const fases = [rnd() * DOIS_PI, rnd() * DOIS_PI, rnd() * DOIS_PI];

    function entre(a, b) { return a + (b - a) * rnd(); }
    function sortear(lista) { return lista[Math.floor(rnd() * lista.length) % lista.length]; }

    /* ---- Pontos de condução ---- */
    const totalNos = Math.max(3, Math.min(8, Math.round(area / 210000) + 2));
    for (let k = 0; k < totalNos; k++) {
      // O melhor de vários sorteios (o mais longe dos pontos que já existem): espalha pela tela sem virar grade
      let melhor = null;
      let distMelhor = -1;
      for (let tentativa = 0; tentativa < 8; tentativa++) {
        const x = entre(0.06, 0.94) * largura;
        const y = entre(0.08, 0.92) * altura;
        let perto = Infinity;
        sim.nos.forEach(function (no) { perto = Math.min(perto, Math.hypot(no.x - x, no.y - y)); });
        if (perto > distMelhor) { distMelhor = perto; melhor = [x, y]; }
      }
      sim.nos.push({
        x: melhor[0],
        y: melhor[1],
        vx: entre(-8, 8),
        vy: entre(-8, 8),
        carga: rnd(),
        taxa: entre(0.16, 0.5),
        limiar: entre(0.75, 1),
        fase: rnd() * DOIS_PI,
        brilho: 0
      });
    }

    function moverNos(dt) {
      const margemX = largura * 0.04;
      const margemY = altura * 0.05;
      sim.nos.forEach(function (no) {
        no.vx += (rnd() * 2 - 1) * 40 * dt;
        no.vy += (rnd() * 2 - 1) * 40 * dt;
        const vel = Math.hypot(no.vx, no.vy);
        if (vel > 16) { no.vx *= 16 / vel; no.vy *= 16 / vel; }
        no.x += no.vx * dt;
        no.y += no.vy * dt;
        if (no.x < margemX) { no.x = margemX; no.vx = Math.abs(no.vx); }
        if (no.x > largura - margemX) { no.x = largura - margemX; no.vx = -Math.abs(no.vx); }
        if (no.y < margemY) { no.y = margemY; no.vy = Math.abs(no.vy); }
        if (no.y > altura - margemY) { no.y = altura - margemY; no.vy = -Math.abs(no.vy); }
        no.brilho = Math.max(0, no.brilho - dt * 2.2);
      });
    }

    /* ---- Efeitos ---- */
    function soltarFaiscas(x, y, quantas, forca, cores) {
      for (let k = 0; k < quantas && sim.faiscas.length < LIMITES.faiscas; k++) {
        const ang = rnd() * DOIS_PI;
        const vel = entre(40, 230) * forca;
        const vida = entre(0.18, 0.75);
        sim.faiscas.push({ x: x, y: y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel - 20, vida: vida, max: vida, cor: cores ? sortear(cores) : (rnd() < 0.5 ? 1 : 0), tam: entre(0.8, 1.8) });
      }
    }

    function soltarOnda(x, y, raio, forca) {
      if (sim.ondas.length >= LIMITES.ondas) return;
      const vida = entre(0.45, 0.8);
      sim.ondas.push({ x: x, y: y, r: 2, rmax: raio, vida: vida, max: vida, forca: forca, fase: rnd() * DOIS_PI });
    }

    function soltarClarao(x, y, raio, forca) {
      if (sim.claroes.length >= LIMITES.claroes) return;
      const vida = entre(0.16, 0.34) * (0.7 + forca * 0.5);
      sim.claroes.push({ x: x, y: y, r: raio, vida: vida, max: vida, forca: forca });
    }

    /** Combustão violeta: línguas de plasma que sobem de um ponto de colapso. */
    function acender(x, y, forca) {
      if (sim.chamas.length >= LIMITES.chamas) return;
      sim.contagem.combustao++;
      const linguas = [];
      const total = 3 + Math.floor(rnd() * 4);
      for (let k = 0; k < total; k++) {
        linguas.push({
          dx: entre(-9, 9) * forca,
          ang: -Math.PI / 2 + entre(-0.55, 0.55),
          comp: entre(12, 32) * (0.7 + forca * 0.5),
          larg: entre(2.6, 6.5),
          fase: rnd() * DOIS_PI,
          vel: entre(7, 15)
        });
      }
      const vida = entre(0.55, 1.15);
      sim.chamas.push({ x: x, y: y, linguas: linguas, vida: vida, max: vida, forca: forca });
      for (let k = 0; k < 5; k++) {
        if (sim.faiscas.length >= LIMITES.faiscas) break;
        const v = entre(0.6, 1.3);
        sim.faiscas.push({ x: x + entre(-6, 6), y: y, vx: entre(-14, 14), vy: entre(-70, -30), vida: v, max: v, cor: 1, tam: entre(0.8, 1.4), brasa: true });
      }
    }

    function falhar(intensidade) {
      const faixas = [];
      const total = 1 + Math.floor(rnd() * (1 + 2 * intensidade));
      for (let k = 0; k < total; k++) {
        faixas.push({ y: rnd() * altura, h: entre(3, 10 + 18 * intensidade), dx: entre(4, 10 + 14 * intensidade) * (rnd() < 0.5 ? -1 : 1) });
      }
      sim.falha.tempo = entre(0.06, 0.12 + 0.12 * intensidade);
      sim.falha.faixas = faixas;
    }

    function soltarFilamento(x, y, preso) {
      if (sim.filamentos.length >= LIMITES.filamentos) return;
      const vida = entre(1.2, 3.6);
      sim.filamentos.push({
        x: x, y: y,
        vx: entre(-6, 6), vy: entre(-10, 2),
        comp: entre(10, 28),
        ang: rnd() * DOIS_PI,
        giro: entre(-1.2, 1.2),
        fase: rnd() * DOIS_PI,
        vida: vida, max: vida,
        preso: preso === undefined ? -1 : preso
      });
    }

    function deixarRastro(arco) {
      if (sim.rastros.length >= LIMITES.rastros) sim.rastros.shift();
      const g = arco.geo;
      const vida = entre(0.35, 0.8) * (arco.nivel === 'comum' ? 0.7 : 1.2);
      sim.rastros.push({ xs: Float32Array.from(g.xs), ys: Float32Array.from(g.ys), n: g.forma.n, vida: vida, max: vida, largura: g.escala });
    }

    /* ---- Descargas ---- */
    function pontaDe(arco) {
      if (arco.destino.no !== undefined) {
        const no = sim.nos[arco.destino.no];
        return [no.x, no.y];
      }
      if (arco.destino.arco) {
        const alvo = arco.destino.arco;
        if (alvo.vivo) {
          const i = Math.min(arco.destino.i, alvo.geo.forma.n - 1);
          arco.destino.x = alvo.geo.xs[i];
          arco.destino.y = alvo.geo.ys[i];
        }
      }
      return [arco.destino.x, arco.destino.y];
    }

    function origemDe(arco) {
      const no = sim.nos[arco.origem];
      return [no.x, no.y];
    }

    function escolherNivel(forcado) {
      if (forcado) return forcado;
      const r = rnd();
      const tensao = Math.max(0, sim.tempestade - 0.6);
      if (r < 0.04 + tensao * 0.04) return 'excepcional';
      if (r < 0.2 + tensao * 0.18) return 'intensa';
      return 'comum';
    }

    /**
     * Descarga a partir do ponto "origem" (índice em sim.nos). opcoes:
     * { tipo: 'conexao' | 'procura' | 'colisao', alvo, nivel, personalidade, curto }.
     * Devolve o arco criado (ou null).
     */
    function descarregar(origem, opcoes) {
      const op = opcoes || {};
      const no = sim.nos[origem];
      if (!no) return null;
      let tipo = op.tipo;
      if (!tipo) {
        const r = rnd();
        const vivos = sim.arcos.filter(function (a) { return a.vivo && a.idade > 0.03; });
        tipo = r < 0.6 ? 'conexao' : (r < 0.9 || !vivos.length ? 'procura' : 'colisao');
      }

      const destino = {};
      if (tipo === 'conexao') {
        const candidatos = [];
        sim.nos.forEach(function (outro, k) {
          if (k === origem) return;
          const d = Math.hypot(outro.x - no.x, outro.y - no.y);
          if (d > 70 && d < 560) candidatos.push({ k: k, peso: 1 / d });
        });
        if (!candidatos.length) {
          tipo = 'procura';
        } else {
          let soma = 0;
          candidatos.forEach(function (c) { soma += c.peso; });
          let r = rnd() * soma;
          let escolhido = candidatos[0];
          for (let c = 0; c < candidatos.length; c++) {
            r -= candidatos[c].peso;
            if (r <= 0) { escolhido = candidatos[c]; break; }
          }
          destino.no = op.alvo !== undefined ? op.alvo : escolhido.k;
        }
      }
      if (tipo === 'colisao') {
        const vivos = sim.arcos.filter(function (a) { return a.vivo; });
        const alvo = op.alvo || (vivos.length ? sortear(vivos) : null);
        if (!alvo) {
          tipo = 'procura';
        } else {
          destino.arco = alvo;
          destino.i = Math.floor(alvo.geo.forma.n * entre(0.25, 0.75));
          destino.x = alvo.geo.xs[destino.i];
          destino.y = alvo.geo.ys[destino.i];
        }
      }
      if (tipo === 'procura') {
        const ang = rnd() * DOIS_PI;
        const len = entre(80, 260);
        destino.x = Math.max(-20, Math.min(largura + 20, no.x + Math.cos(ang) * len));
        destino.y = Math.max(-20, Math.min(altura + 20, no.y + Math.sin(ang) * len));
      }

      const nivel = escolherNivel(op.nivel);
      const r = rnd();
      const personalidade = op.personalidade || (tipo === 'procura' ? (r < 0.6 ? 'ramificado' : 'agressivo') : (r < 0.38 ? 'agressivo' : r < 0.7 ? 'sinuoso' : 'ramificado'));
      const p = PERSONALIDADES[personalidade];
      const fimX = destino.no !== undefined ? sim.nos[destino.no].x : destino.x;
      const fimY = destino.no !== undefined ? sim.nos[destino.no].y : destino.y;
      const n = Math.max(10, Math.min(90, Math.round(Math.hypot(fimX - no.x, fimY - no.y) / SEGMENTO)));
      const forma = gerarForma(n, personalidade, rnd, tipo === 'procura', 0);
      const vida = entre(p.vida[0], p.vida[1]) * (nivel === 'excepcional' ? 1.5 : 1);
      const arco = {
        id: proximoId++,
        tipo: tipo,
        nivel: nivel,
        personalidade: personalidade,
        origem: origem,
        destino: destino,
        geo: novaGeometria(forma, NIVEIS[nivel].largura),
        idade: 0,
        vida: vida,
        intens: 1,
        alvoIntens: 1,
        troca: 0,
        reacender: rnd() < p.reacender ? entre(0.3, 0.7) * vida : -1,
        curto: null,
        pulsos: [],
        golpeou: false,
        vivo: true
      };
      // Curto-circuito: o raio se interrompe no meio e apaga de repente
      const querCurto = op.curto !== undefined ? op.curto : (tipo !== 'procura' && personalidade !== 'sinuoso' && rnd() < 0.11);
      if (querCurto) {
        const a = Math.floor(n * entre(0.3, 0.6));
        arco.curto = { quando: entre(0.25, 0.55) * vida, de: a, ate: Math.min(n - 2, a + 2 + Math.floor(rnd() * 5)), aconteceu: false };
      }
      const [x0, y0] = origemDe(arco);
      const [x1, y1] = pontaDe(arco);
      tracarGeometria(arco.geo, x0, y0, x1, y1, sim.tempo);
      sim.arcos.push(arco);

      no.carga = 0;
      no.brilho = 1;
      if (destino.no !== undefined) {
        sim.nos[destino.no].carga *= 0.3;
        sim.nos[destino.no].brilho = 1;
      }
      sim.contagem.descargas++;
      sim.contagem[nivel]++;
      sim.instantes.push(sim.tempo);
      if (sim.instantes.length > 400) sim.instantes.shift();
      golpe(arco);
      return arco;
    }

    /** O instante do golpe: faíscas nas pontas, onda nos pontos de ligação, clarão e (raro) sobrecarga. */
    function golpe(arco) {
      const nv = NIVEIS[arco.nivel];
      const [x0, y0] = origemDe(arco);
      const [x1, y1] = pontaDe(arco);
      soltarFaiscas(x0, y0, Math.ceil(nv.faiscas / 2), 0.7, [0, 1]);
      soltarFaiscas(x1, y1, nv.faiscas, arco.nivel === 'excepcional' ? 1.4 : 0.9, arco.nivel === 'comum' ? [0, 1] : [0, 1, 2]);
      if (rnd() < nv.onda) {
        soltarOnda(x0, y0, entre(26, 60) * (arco.nivel === 'comum' ? 0.7 : 1), arco.nivel === 'comum' ? 0.5 : 1);
        if (arco.destino.no !== undefined) soltarOnda(x1, y1, entre(26, 60), 0.8);
      }
      if (nv.clarao) soltarClarao(x1, y1, entre(28, 46) * (arco.nivel === 'excepcional' ? 3 : 1), nv.clarao);
      if (arco.tipo === 'colisao') {
        sim.contagem.colisao++;
        soltarClarao(x1, y1, entre(50, 90), 1);
        soltarFaiscas(x1, y1, 22, 1.3, [0, 1, 2]);
        soltarOnda(x1, y1, entre(60, 110), 1);
        if (rnd() < 0.22) acender(x1, y1, 0.9);
      }
      if (arco.nivel === 'excepcional') {
        soltarOnda(x1, y1, entre(120, 200), 1);
        falhar(1);
        if (rnd() < 0.45) acender(x1, y1, 1.2);
      } else if (arco.nivel === 'intensa' && rnd() < 0.03) {
        acender(x1, y1, 0.8);
      }
      // Os pulsos que percorrem o tronco
      const pulsos = arco.nivel === 'comum' ? (rnd() < 0.5 ? 1 : 0) : 1 + Math.floor(rnd() * 3);
      for (let k = 0; k < pulsos; k++) arco.pulsos.push({ pos: -entre(0, 0.5), vel: entre(1.6, 3.4) });
    }

    function curtoCircuito(arco) {
      arco.curto.aconteceu = true;
      sim.contagem.curto++;
      const g = arco.geo;
      const i = arco.curto.de;
      const j = arco.curto.ate;
      soltarFaiscas(g.xs[i], g.ys[i], 9, 1, [0, 1, 2]);
      soltarFaiscas(g.xs[j], g.ys[j], 6, 0.8, [1]);
      soltarClarao((g.xs[i] + g.xs[j]) / 2, (g.ys[i] + g.ys[j]) / 2, entre(18, 32), 0.7);
      if (rnd() < 0.25) acender(g.xs[i], g.ys[i], 0.7);
      if (rnd() < 0.3) falhar(0.4);
      arco.vida = Math.min(arco.vida, arco.idade + entre(0.05, 0.12)); // a corrente falha: apaga de repente
    }

    function passoArcos(dt) {
      for (let k = sim.arcos.length - 1; k >= 0; k--) {
        const arco = sim.arcos[k];
        arco.idade += dt;
        const [x0, y0] = origemDe(arco);
        const [x1, y1] = pontaDe(arco);

        if (arco.reacender > 0 && arco.idade >= arco.reacender) {
          arco.reacender = -1;
          refazerForma(arco.geo.forma, rnd);
          arco.geo = novaGeometria(arco.geo.forma, arco.geo.escala);
          arco.intens = 1;
          sim.contagem.reacendeu++;
          soltarFaiscas(x1, y1, 4, 0.8, [0, 1]);
        }
        tracarGeometria(arco.geo, x0, y0, x1, y1, sim.tempo);

        if (arco.curto && !arco.curto.aconteceu && arco.idade >= arco.curto.quando) curtoCircuito(arco);

        // Pulsar irregular: a intensidade salta para um valor novo a intervalos curtos e desiguais
        arco.troca -= dt;
        if (arco.troca <= 0) {
          arco.troca = entre(0.018, 0.075);
          const fundo = arco.personalidade === 'agressivo' ? 0.2 : arco.personalidade === 'sinuoso' ? 0.55 : 0.35;
          arco.alvoIntens = fundo + (1 - fundo) * rnd();
          if (rnd() < 0.06) arco.alvoIntens = 0.08; // quase apaga e volta
        }
        arco.intens += (arco.alvoIntens - arco.intens) * Math.min(1, dt * 30);
        const resto = arco.vida - arco.idade;
        const fim = Math.max(0, Math.min(1, resto / (arco.vida * 0.3)));
        arco.brilho = arco.idade < 0.04 ? 1 : arco.intens * Math.pow(fim, 1.4);

        arco.pulsos.forEach(function (p) { p.pos += p.vel * dt; });
        arco.pulsos = arco.pulsos.filter(function (p) { return p.pos < 1.15; });
        if (arco.nivel !== 'comum' && rnd() < dt * 2.5) arco.pulsos.push({ pos: 0, vel: entre(1.8, 3.6) });

        // Partículas que se desprendem nos picos
        if (arco.alvoIntens > 0.9 && rnd() < dt * 9) {
          const i = Math.floor(rnd() * arco.geo.forma.n);
          soltarFaiscas(arco.geo.xs[i], arco.geo.ys[i], 1, 0.5, [0, 1]);
        }

        if (arco.idade >= arco.vida) {
          arco.vivo = false;
          deixarRastro(arco);
          // Filamentos que ficam suspensos onde a descarga passou
          if (rnd() < 0.7) {
            const i = Math.floor(rnd() * arco.geo.forma.n);
            soltarFilamento(arco.geo.xs[i], arco.geo.ys[i]);
          }
          sim.arcos.splice(k, 1);
        }
      }
    }

    function passoEfeitos(dt) {
      for (let k = sim.faiscas.length - 1; k >= 0; k--) {
        const f = sim.faiscas[k];
        f.vida -= dt;
        if (f.vida <= 0) { sim.faiscas.splice(k, 1); continue; }
        const arrasto = Math.exp(-dt * (f.brasa ? 1.2 : 3.2));
        f.vx = f.vx * arrasto + (f.brasa ? Math.sin(f.vida * 9) * 30 * dt : 0);
        f.vy = f.vy * arrasto + (f.brasa ? -8 : 70) * dt;
        f.x += f.vx * dt;
        f.y += f.vy * dt;
      }
      for (let k = sim.ondas.length - 1; k >= 0; k--) {
        const o = sim.ondas[k];
        o.vida -= dt;
        if (o.vida <= 0) { sim.ondas.splice(k, 1); continue; }
        const p = 1 - o.vida / o.max;
        o.r = 2 + (o.rmax - 2) * (1 - Math.pow(1 - p, 2.2));
      }
      for (let k = sim.claroes.length - 1; k >= 0; k--) {
        sim.claroes[k].vida -= dt;
        if (sim.claroes[k].vida <= 0) sim.claroes.splice(k, 1);
      }
      for (let k = sim.chamas.length - 1; k >= 0; k--) {
        sim.chamas[k].vida -= dt;
        if (sim.chamas[k].vida <= 0) sim.chamas.splice(k, 1);
      }
      for (let k = sim.rastros.length - 1; k >= 0; k--) {
        sim.rastros[k].vida -= dt;
        if (sim.rastros[k].vida <= 0) sim.rastros.splice(k, 1);
      }
      for (let k = sim.filamentos.length - 1; k >= 0; k--) {
        const f = sim.filamentos[k];
        f.vida -= dt;
        if (f.vida <= 0) { sim.filamentos.splice(k, 1); continue; }
        if (f.preso >= 0 && sim.nos[f.preso]) {
          const no = sim.nos[f.preso];
          f.x += (no.x + Math.cos(f.fase + sim.tempo * 0.7) * 22 - f.x) * Math.min(1, dt * 2);
          f.y += (no.y + Math.sin(f.fase + sim.tempo * 0.9) * 22 - f.y) * Math.min(1, dt * 2);
        } else {
          f.x += f.vx * dt;
          f.y += f.vy * dt;
        }
        f.ang += f.giro * dt + (rnd() * 2 - 1) * dt * 3;
      }
      if (sim.falha.tempo > 0) {
        sim.falha.tempo -= dt;
        if (sim.falha.tempo <= 0) sim.falha.faixas = [];
      }
    }

    /** A tempestade: um nível que sobe e desce sem ciclo fixo (senos incomensuráveis e saltos). */
    function passoTempestade(dt) {
      const t = sim.tempo;
      const base = 0.62 + 0.22 * Math.sin(t * 0.131 + fases[0]) + 0.14 * Math.sin(t * 0.0517 + fases[1]) + 0.1 * Math.sin(t * 0.337 + fases[2]);
      if (rnd() < dt * 0.05) sim.tempestade += entre(0.2, 0.45);  // rajada
      sim.tempestade += (base - sim.tempestade) * Math.min(1, dt * 0.6);
    }

    function passo(dt) {
      sim.tempo += dt;
      passoTempestade(dt);
      moverNos(dt);
      passoArcos(dt);
      passoEfeitos(dt);

      if (!sim.nascimentos) return;
      const vivos = sim.arcos.length;
      sim.nos.forEach(function (no, k) {
        no.carga += no.taxa * sim.tempestade * dt * (0.4 + rnd() * 1.2);
        if (no.carga >= no.limiar && vivos < sim.maxArcos && rnd() < dt * 6) {
          no.limiar = entre(0.7, 1);
          descarregar(k);
        }
      });
      // Filamentos presos aos pontos de condução, mais com carga alta
      if (rnd() < dt * 1.6) {
        const k = Math.floor(rnd() * sim.nos.length);
        if (sim.nos[k].carga > 0.35) soltarFilamento(sim.nos[k].x, sim.nos[k].y, k);
      }
      // Falha de sinal rara, sem descarga
      if (rnd() < dt * 0.025) falhar(0.3);
    }

    /** Estado inicial: alguns segundos rodados e duas descargas no ar (é o quadro parado do movimento reduzido). */
    function popular() {
      for (let t = 0; t < 40; t++) passo(0.1);
      const a = Math.floor(rnd() * sim.nos.length);
      descarregar(a, { tipo: 'conexao', nivel: 'intensa', personalidade: 'ramificado', curto: false });
      descarregar((a + 1) % sim.nos.length, { tipo: 'procura', nivel: 'comum', curto: false });
      passo(0.03);
    }

    return sim;
  }

  /* ------------------------------------------------------------------------
     Desenho
     ------------------------------------------------------------------------ */

  /** "#rgb", "#rrggbb", "rgb(…)" ou "rgba(…)" → [r, g, b]; null se não entender. */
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

  function criar(canvas) {
    const e = { sim: null, ctx: null, dpr: 1, largura: 0, altura: 0, claro: false, chave: '', cor: null };
    let faixa = new Float32Array(1024);

    /**
     * Cores do tema: violeta (--acento), lilás (--acento-claro), magenta
     * (--acento-2), roxo profundo (--acento-3) e núcleo (--energia-nucleo).
     * No claro o núcleo vira o roxo profundo (tinta) e o halo, lilás.
     */
    function lerCores() {
      const estilo = getComputedStyle(canvas);
      const claro = parseFloat(estilo.getPropertyValue('--claro')) >= 0.5;
      function v(nome, padrao) { return lerCor(estilo.getPropertyValue(nome)) || padrao; }
      const violeta = v('--acento', [181, 113, 255]);
      const lilas = v('--acento-claro', [220, 182, 255]);
      const magenta = v('--acento-2', [255, 63, 207]);
      const profundo = v('--acento-3', [58, 15, 110]);
      const nucleo = v('--energia-nucleo', [251, 243, 255]);
      return {
        claro: claro,
        violeta: violeta,
        lilas: lilas,
        magenta: magenta,
        profundo: profundo,
        nucleo: claro ? profundo : nucleo,
        halo: claro ? lilas : profundo
      };
    }

    function cores() {
      const c = lerCores();
      const chave = JSON.stringify(c);
      if (chave === e.chave) return;
      e.chave = chave;
      e.cor = c;
      e.claro = c.claro;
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
      e.sim = criarDescargas(largura, altura);
      e.sim.popular();
      e.chave = '';
      cores();
      return true;
    }

    function passo(dt) {
      e.sim.passo(dt);
    }

    /** Faixa de espessura variável entre os pontos i0 e i1 (inclusive), afinando nas pontas soltas. */
    function fita(ctx, g, escala, i0, i1, afinaFim) {
      const total = i1 - i0 + 1;
      if (total < 2) return false;
      if (faixa.length < total * 4) faixa = new Float32Array(total * 8);
      const n = g.forma.n;
      for (let i = i0; i <= i1; i++) {
        const a = Math.max(i - 1, 0);
        const b = Math.min(i + 1, n - 1);
        let tx = g.xs[b] - g.xs[a];
        let ty = g.ys[b] - g.ys[a];
        const tam = Math.sqrt(tx * tx + ty * ty) || 1;
        tx /= tam;
        ty /= tam;
        let w = g.ws[i] * escala;
        if (afinaFim) w *= Math.max(0.15, 1 - i / (n - 1)) * 1.15;
        w = Math.max(w, 0.3) / 2;
        const k = (i - i0) * 4;
        faixa[k] = g.xs[i] - ty * w;
        faixa[k + 1] = g.ys[i] + tx * w;
        faixa[k + 2] = g.xs[i] + ty * w;
        faixa[k + 3] = g.ys[i] - tx * w;
      }
      ctx.beginPath();
      ctx.moveTo(faixa[0], faixa[1]);
      for (let i = 1; i < total; i++) ctx.lineTo(faixa[i * 4], faixa[i * 4 + 1]);
      for (let i = total - 1; i >= 0; i--) ctx.lineTo(faixa[i * 4 + 2], faixa[i * 4 + 3]);
      ctx.closePath();
      return true;
    }

    function linha(ctx, g, i0, i1) {
      ctx.beginPath();
      ctx.moveTo(g.xs[i0], g.ys[i0]);
      for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(g.xs[i], g.ys[i]);
    }

    /** Trechos visíveis de um raio (o curto-circuito abre um vão no meio). */
    function trechos(arco, g, raiz) {
      const n = g.forma.n;
      if (raiz && arco.curto && arco.curto.aconteceu) return [[0, arco.curto.de], [arco.curto.ate, n - 1]];
      return [[0, n - 1]];
    }

    /** Um raio e seus ramos: halo profundo, halo violeta, corpo e núcleo. */
    function desenharGeo(ctx, arco, g, brilho, raiz) {
      const c = e.cor;
      const nv = NIVEIS[arco.nivel];
      const ramo = !raiz;
      const livre = g.forma.livre;
      const partes = trechos(arco, g, raiz);
      const claro = e.claro;
      partes.forEach(function (p) {
        if (p[1] - p[0] < 1) return;
        // Halo largo (roxo profundo no escuro; lilás no claro)
        linha(ctx, g, p[0], p[1]);
        ctx.strokeStyle = rgba(c.halo, (claro ? 0.22 : 0.55) * brilho);
        ctx.lineWidth = g.escala * 9 + 6;
        ctx.stroke();
        ctx.strokeStyle = rgba(ramo ? c.magenta : c.violeta, (claro ? 0.12 : 0.2) * brilho);
        ctx.lineWidth = g.escala * 3.6 + 2;
        ctx.stroke();
        // Corpo: violeta no tronco, magenta nos ramos
        if (fita(ctx, g, g.escala * 1.5, p[0], p[1], livre)) {
          ctx.fillStyle = rgba(ramo ? c.magenta : c.violeta, (claro ? 0.75 : 0.9) * brilho);
          ctx.fill();
        }
        // Núcleo: branco quase puro nos intensos; lilás nos comuns
        if (!ramo || g.forma.profundidade === 1) {
          if (fita(ctx, g, g.escala * (ramo ? 0.45 : 0.6), p[0], p[1], livre)) {
            ctx.fillStyle = rgba(nv.nucleo ? c.nucleo : (claro ? c.profundo : c.lilas), (ramo ? 0.7 : 0.95) * brilho);
            ctx.fill();
          }
        }
      });
      for (let r = 0; r < g.filhos.length; r++) desenharGeo(ctx, arco, g.filhos[r], brilho * 0.85, false);
    }

    function desenharPulsos(ctx, arco, brilho) {
      const g = arco.geo;
      const n = g.forma.n;
      arco.pulsos.forEach(function (p) {
        if (p.pos < 0 || p.pos > 1) return;
        const centro = Math.round(p.pos * (n - 1));
        if (arco.curto && arco.curto.aconteceu && centro > arco.curto.de && centro < arco.curto.ate) return;
        const i0 = Math.max(0, centro - 3);
        const i1 = Math.min(n - 1, centro + 1);
        if (fita(ctx, g, g.escala * 2.3, i0, i1, false)) {
          ctx.fillStyle = rgba(e.cor.nucleo, 0.9 * brilho);
          ctx.fill();
        }
        const x = g.xs[centro];
        const y = g.ys[centro];
        const raio = 6 + g.escala * 4;
        const grad = ctx.createRadialGradient(x, y, 0, x, y, raio);
        grad.addColorStop(0, rgba(e.claro ? e.cor.magenta : e.cor.lilas, 0.55 * brilho));
        grad.addColorStop(1, rgba(e.cor.magenta, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(x - raio, y - raio, raio * 2, raio * 2);
      });
    }

    function desenharNos(ctx) {
      const c = e.cor;
      e.sim.nos.forEach(function (no) {
        const carga = Math.min(1, no.carga);
        const forca = 0.15 + carga * 0.35 + no.brilho * 0.6;
        const raio = 10 + carga * 10 + no.brilho * 16;
        const grad = ctx.createRadialGradient(no.x, no.y, 0, no.x, no.y, raio);
        grad.addColorStop(0, rgba(e.claro ? c.violeta : c.lilas, forca * 0.7));
        grad.addColorStop(0.35, rgba(c.violeta, forca * 0.3));
        grad.addColorStop(1, rgba(c.profundo, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(no.x - raio, no.y - raio, raio * 2, raio * 2);
      });
    }

    function desenharOndas(ctx) {
      const c = e.cor;
      e.sim.ondas.forEach(function (o) {
        const p = o.vida / o.max;
        ctx.beginPath();
        // Anel ondulado: o espaço em volta da ligação se distorce
        const lados = 28;
        for (let k = 0; k <= lados; k++) {
          const a = (k / lados) * DOIS_PI;
          const r = o.r * (1 + 0.07 * Math.sin(a * 5 + o.fase + o.r * 0.08) + 0.04 * Math.sin(a * 9 - o.fase));
          const x = o.x + Math.cos(a) * r;
          const y = o.y + Math.sin(a) * r;
          if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(c.violeta, (e.claro ? 0.35 : 0.42) * p * o.forca);
        ctx.lineWidth = 1 + 3 * p;
        ctx.stroke();
        ctx.strokeStyle = rgba(c.lilas, (e.claro ? 0.15 : 0.25) * p * p * o.forca);
        ctx.lineWidth = 0.8;
        ctx.stroke();
      });
    }

    function desenharRastros(ctx) {
      const c = e.cor;
      e.sim.rastros.forEach(function (r) {
        const p = r.vida / r.max;
        ctx.beginPath();
        ctx.moveTo(r.xs[0], r.ys[0]);
        for (let i = 1; i < r.n; i++) ctx.lineTo(r.xs[i], r.ys[i]);
        ctx.strokeStyle = rgba(c.violeta, (e.claro ? 0.18 : 0.22) * p * p);
        ctx.lineWidth = 3 + r.largura * 2;
        ctx.stroke();
        ctx.strokeStyle = rgba(c.lilas, (e.claro ? 0.12 : 0.18) * p);
        ctx.lineWidth = 0.7;
        ctx.stroke();
      });
    }

    function desenharFilamentos(ctx) {
      const c = e.cor;
      const t = e.sim.tempo;
      e.sim.filamentos.forEach(function (f) {
        const p = f.vida / f.max;
        const entrada = Math.min(1, (f.max - f.vida) * 4);
        const tremor = 0.55 + 0.45 * Math.sin(t * 23 + f.fase) * Math.sin(t * 7.3 + f.fase * 2);
        ctx.beginPath();
        const passos = 6;
        let x = f.x;
        let y = f.y;
        let a = f.ang;
        ctx.moveTo(x, y);
        for (let k = 1; k <= passos; k++) {
          a += Math.sin(t * 4.1 + f.fase + k * 1.7) * 0.9;
          x += Math.cos(a) * f.comp / passos;
          y += Math.sin(a) * f.comp / passos;
          ctx.lineTo(x, y);
        }
        ctx.strokeStyle = rgba(e.claro ? c.violeta : c.lilas, (e.claro ? 0.35 : 0.5) * p * entrada * tremor);
        ctx.lineWidth = 0.8;
        ctx.stroke();
      });
    }

    function desenharChamas(ctx) {
      const c = e.cor;
      const t = e.sim.tempo;
      e.sim.chamas.forEach(function (ch) {
        const idade = ch.max - ch.vida;
        const vigor = Math.min(1, idade * 8) * Math.pow(ch.vida / ch.max, 0.7);
        const base = ctx.createRadialGradient(ch.x, ch.y, 0, ch.x, ch.y, 26 * ch.forca);
        base.addColorStop(0, rgba(c.magenta, 0.35 * vigor));
        base.addColorStop(1, rgba(c.profundo, 0));
        ctx.fillStyle = base;
        ctx.fillRect(ch.x - 30, ch.y - 30, 60, 60);
        ch.linguas.forEach(function (l) {
          const x0 = ch.x + l.dx;
          const y0 = ch.y;
          const comp = l.comp * (0.55 + 0.45 * vigor) * (0.85 + 0.15 * Math.sin(t * l.vel + l.fase));
          const passos = 9;
          const esq = [];
          const dir = [];
          for (let k = 0; k <= passos; k++) {
            const u = k / passos;
            // A língua ondula mais na ponta: plasma, não chama comum
            const ondula = Math.sin(t * l.vel - u * 5 + l.fase) * 5 * u;
            const cx = x0 + Math.cos(l.ang) * comp * u + Math.cos(l.ang + Math.PI / 2) * ondula;
            const cy = y0 + Math.sin(l.ang) * comp * u + Math.sin(l.ang + Math.PI / 2) * ondula;
            const w = l.larg * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.95)) * (1 - u * 0.7);
            esq.push([cx + Math.cos(l.ang + Math.PI / 2) * w, cy + Math.sin(l.ang + Math.PI / 2) * w]);
            dir.push([cx - Math.cos(l.ang + Math.PI / 2) * w, cy - Math.sin(l.ang + Math.PI / 2) * w]);
          }
          ctx.beginPath();
          ctx.moveTo(esq[0][0], esq[0][1]);
          for (let k = 1; k < esq.length; k++) ctx.lineTo(esq[k][0], esq[k][1]);
          for (let k = dir.length - 1; k >= 0; k--) ctx.lineTo(dir[k][0], dir[k][1]);
          ctx.closePath();
          const grad = ctx.createLinearGradient(x0, y0, x0 + Math.cos(l.ang) * comp, y0 + Math.sin(l.ang) * comp);
          grad.addColorStop(0, rgba(e.claro ? c.profundo : c.nucleo, 0.85 * vigor));
          grad.addColorStop(0.3, rgba(c.magenta, 0.8 * vigor));
          grad.addColorStop(0.75, rgba(c.violeta, 0.45 * vigor));
          grad.addColorStop(1, rgba(c.violeta, 0));
          ctx.fillStyle = grad;
          ctx.fill();
        });
      });
    }

    function desenharClaroes(ctx) {
      const c = e.cor;
      e.sim.claroes.forEach(function (cl) {
        const p = cl.vida / cl.max;
        const r = cl.r * (1.15 - 0.4 * p);
        const grad = ctx.createRadialGradient(cl.x, cl.y, 0, cl.x, cl.y, r);
        grad.addColorStop(0, rgba(e.claro ? c.magenta : c.nucleo, 0.8 * p * cl.forca));
        grad.addColorStop(0.18, rgba(c.magenta, 0.5 * p * cl.forca));
        grad.addColorStop(0.55, rgba(c.violeta, 0.18 * p * cl.forca));
        grad.addColorStop(1, rgba(c.profundo, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(cl.x - r, cl.y - r, r * 2, r * 2);
      });
    }

    function desenharFaiscas(ctx) {
      const c = e.cor;
      const paleta = [c.lilas, c.magenta, c.nucleo];
      ctx.lineCap = 'round';
      e.sim.faiscas.forEach(function (f) {
        const p = f.vida / f.max;
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(f.x - f.vx * 0.025, f.y - f.vy * 0.025);
        ctx.strokeStyle = rgba(e.claro && f.cor === 2 ? c.profundo : paleta[f.cor], 0.95 * p);
        ctx.lineWidth = f.tam;
        ctx.stroke();
      });
      ctx.lineCap = 'butt';
    }

    /** Falha de sinal: faixas da tela copiadas com deslocamento, como interferência. */
    function desenharFalha(ctx) {
      const falha = e.sim.falha;
      if (falha.tempo <= 0 || !falha.faixas.length) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = e.claro ? 'source-over' : 'lighter';
      ctx.globalAlpha = 0.55;
      falha.faixas.forEach(function (f) {
        const y = Math.max(0, Math.round(f.y * e.dpr));
        const h = Math.min(canvas.height - y, Math.round(f.h * e.dpr));
        if (h <= 0) return;
        ctx.drawImage(canvas, 0, y, canvas.width, h, Math.round(f.dx * e.dpr), y, canvas.width, h);
        ctx.fillStyle = rgba(e.cor.magenta, 0.12);
        ctx.fillRect(0, y, canvas.width, Math.max(1, Math.round(e.dpr)));
      });
      ctx.globalAlpha = 1;
    }

    function desenhar() {
      const ctx = e.ctx;
      const sim = e.sim;
      if (!ctx || !sim || !e.cor) return;
      ctx.setTransform(e.dpr, 0, 0, e.dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, e.largura, e.altura);
      ctx.lineJoin = 'round';
      // No escuro a luz soma; no claro, tinta sobre o papel
      ctx.globalCompositeOperation = e.claro ? 'source-over' : 'lighter';
      desenharNos(ctx);
      desenharRastros(ctx);
      desenharOndas(ctx);
      desenharFilamentos(ctx);
      sim.arcos.forEach(function (arco) {
        const brilho = Math.max(0, Math.min(1, arco.brilho === undefined ? 1 : arco.brilho));
        if (brilho < 0.02) return;
        desenharGeo(ctx, arco, arco.geo, brilho, true);
        desenharPulsos(ctx, arco, brilho);
      });
      desenharChamas(ctx);
      desenharClaroes(ctx);
      desenharFaiscas(ctx);
      desenharFalha(ctx);
      ctx.globalCompositeOperation = 'source-over';
    }

    return { quadros: 30, ajustar: ajustar, cores: cores, passo: passo, desenhar: desenhar };
  }

  OP.atmosfera.energia = {
    criarDescargas: criarDescargas,
    gerarForma: gerarForma,
    tracarForma: tracarForma,
    PERSONALIDADES: PERSONALIDADES,
    NIVEIS: NIVEIS
  };
  OP.atmosfera.registrar({ tema: 'energia', canvas: 'atmosfera-raios', criar: criar });
})(window.OP);
