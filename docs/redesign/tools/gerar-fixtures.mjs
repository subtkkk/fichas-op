// Gera docs/redesign/fixtures/*.json usando a API OP do site (modelo atual).
// Uso: node /home/user/fichas-op/docs/redesign/tools/gerar-fixtures.mjs [--base http://127.0.0.1:8765/]
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const saida = path.resolve(aqui, '..', 'fixtures');
const i = process.argv.indexOf('--base');
const base = i > 0 ? process.argv[i + 1] : 'http://127.0.0.1:8765/';
fs.mkdirSync(saida, { recursive: true });

function montar(OP, tipo) {
  const S = OP.state;
  const f = S.modeloVazio();
  const trein = (ids, g) => ids.forEach(id => { f.pericias[id].grau = g || 1; });
  const bio = (o) => Object.assign(f.biografia, o);
  const item = (o) => Object.assign(S.novoItem(), o);
  if (tipo === 'nova') return f;
  if (tipo === 'combatente') {
    Object.assign(f.identificacao, { nome: 'Marcos Valente', jogador: 'Fixture A', origem: 'cacador-de-recompensas', classe: 'combatente', trilha: 'combatente-tropa-de-choque', nex: 40, nivel: 8, estagio: 1 });
    Object.assign(f.atributos, { agi: { base: 2, bonus: 0 }, for: { base: 4, bonus: 0 }, int: { base: 1, bonus: 0 }, pre: { base: 1, bonus: 0 }, vig: { base: 3, bonus: 0 } });
    trein(['luta', 'pontaria', 'fortitude', 'iniciativa', 'atletismo', 'percepcao'], 1);
    trein(['luta', 'fortitude'], 2);
    f.recursos.pv.atual = 31; f.recursos.pe.atual = 9; f.recursos.san.atual = 22;
    const arma = item({ nome: 'Fuzil de assalto', tipo: 'arma', categoria: 2, espacos: 2, equipada: true, descricao: 'Item de teste.' });
    const colete = item({ nome: 'Colete balístico', tipo: 'protecao', categoria: 1, espacos: 2, equipada: true, defesa: 5, penalidade: 0 });
    const kit = item({ nome: 'Kit de medicina', tipo: 'kit', espacos: 1, periciaKit: 'medicina' });
    const geral = item({ nome: 'Lanterna tática', tipo: 'geral', espacos: 1, quantidade: 2 });
    f.inventario.itens = [arma, colete, kit, geral]; f.inventario.patente = 'operador';
    f.defesa.protecao = { nome: 'Colete balístico', defesa: 5 };
    f.defesa.rd = [Object.assign(S.novaRd(), { })];
    f.ataques = [Object.assign(S.novoAtaque(), { nome: 'Fuzil de assalto', pericia: 'pontaria', dano: '2d10', critMargem: 19, critMult: 2, alcance: 'Longo', tipoDano: 'balístico', usaMunicao: true, municao: 24, itemId: arma.id }),
                 Object.assign(S.novoAtaque(), { nome: 'Soco', pericia: 'luta', dano: '1d4', danoBonus: 4 })];
    f.habilidades = [Object.assign(S.novaHabilidade(), { nome: 'Ataque especial', fonte: 'classe', custoPE: 2, descricao: 'Habilidade de teste.' })];
    f.condicoes.ativas = [Object.assign(S.novaCondicao(), { id: 'sangrando', rodadas: 3 }), Object.assign(S.novaCondicao(), { id: 'abalado', ateFimCena: true })];
    bio({ aparencia: 'Alto, cicatriz no queixo.', personalidade: 'Direto e leal.', historico: 'Ex-militar recrutado pela Ordem.', objetivo: 'Proteger a equipe.', medos: 'Perder alguém.', notas: 'Notas de teste da fixture.', aliados: [Object.assign(S.novaPessoa(), { nome: 'Dra. Lúcia', nota: 'Médica' })], rivais: [Object.assign(S.novaPessoa(), { nome: 'Cap. Ramos', nota: 'Rival antigo' })], diario: [Object.assign(S.novaEntradaDiario(), { data: '2026-01-10', titulo: 'Primeira missão', texto: 'Texto de diário de teste.' })] });
  } else if (tipo === 'especialista') {
    Object.assign(f.identificacao, { nome: 'Helena Prado', jogador: 'Fixture B', origem: 'academico', classe: 'especialista', trilha: 'especialista-tecnico', nex: 25, nivel: 5 });
    Object.assign(f.atributos, { agi: { base: 2, bonus: 0 }, for: { base: 1, bonus: 0 }, int: { base: 4, bonus: 0 }, pre: { base: 2, bonus: 0 }, vig: { base: 2, bonus: 0 } });
    trein(['investigacao', 'tecnologia', 'ciencias', 'atualidades', 'percepcao', 'furtividade', 'crime', 'intuicao', 'vontade'], 1);
    trein(['investigacao', 'tecnologia'], 2);
    f.recursos.pv.atual = 20; f.recursos.pe.atual = 12; f.recursos.san.atual = 30;
    const pist = item({ nome: 'Pistola', tipo: 'arma', categoria: 1, espacos: 1, equipada: true });
    const jaq = item({ nome: 'Jaqueta reforçada', tipo: 'protecao', categoria: 1, espacos: 1, equipada: true, defesa: 2 });
    const kit = item({ nome: 'Kit de perícia: Tecnologia', tipo: 'kit', espacos: 1, periciaKit: 'tecnologia' });
    const geral = item({ nome: 'Notebook', tipo: 'geral', espacos: 2 });
    f.inventario.itens = [pist, jaq, kit, geral];
    f.defesa.protecao = { nome: 'Jaqueta reforçada', defesa: 2 };
    f.ataques = [Object.assign(S.novoAtaque(), { nome: 'Pistola', pericia: 'pontaria', dano: '1d12', critMargem: 18, critMult: 2, alcance: 'Curto', tipoDano: 'balístico', usaMunicao: true, municao: 15, itemId: pist.id })];
    f.condicoes.ativas = [Object.assign(S.novaCondicao(), { id: 'fatigado', ateFimCena: true })];
    bio({ aparencia: 'Óculos grandes, cabelo preso.', personalidade: 'Curiosa.', historico: 'Pesquisadora universitária.', objetivo: 'Entender o Outro Lado.', medos: 'Perder a razão.', notas: 'Fixture especialista.' });
  } else if (tipo === 'ocultista') {
    Object.assign(f.identificacao, { nome: 'Rafael Moura', jogador: 'Fixture C', origem: 'amnesico', classe: 'ocultista', trilha: 'ocultista-conduite', nex: 55, nivel: 11 });
    Object.assign(f.atributos, { agi: { base: 1, bonus: 0 }, for: { base: 1, bonus: 0 }, int: { base: 3, bonus: 0 }, pre: { base: 4, bonus: 0 }, vig: { base: 2, bonus: 0 } });
    trein(['ocultismo', 'vontade', 'religiao', 'percepcao', 'intuicao', 'diplomacia', 'reflexos'], 1);
    trein(['ocultismo', 'vontade'], 2);
    f.conjuracao.elementoConectado = 'conhecimento';
    f.recursos.pv.atual = 18; f.recursos.pe.atual = 25; f.recursos.san.atual = 14; f.recursos.san.perdaPermanente = 0;
    const faca = item({ nome: 'Faca ritual', tipo: 'arma', categoria: 0, espacos: 1, equipada: true });
    const manto = item({ nome: 'Manto reforçado', tipo: 'protecao', categoria: 0, espacos: 1, equipada: true, defesa: 1 });
    const kit = item({ nome: 'Kit de ocultismo', tipo: 'kit', espacos: 1, periciaKit: 'ocultismo' });
    const geral = item({ nome: 'Grimório', tipo: 'geral', espacos: 1 });
    f.inventario.itens = [faca, manto, kit, geral];
    f.defesa.protecao = { nome: 'Manto reforçado', defesa: 1 };
    f.ataques = [Object.assign(S.novoAtaque(), { nome: 'Faca ritual', pericia: 'luta', dano: '1d4', critMargem: 19, critMult: 2, tipoDano: 'corte', itemId: faca.id })];
    f.rituais = [
      Object.assign(S.novoRitual(), { nome: 'Compreensão paranormal', circulo: 1, elemento: 'conhecimento', execucao: 'Padrão', alcance: 'Toque', alvo: '1 pessoa', duracao: 'Cena', notas: 'Ritual de teste.' }),
      Object.assign(S.novoRitual(), { nome: 'Rastro de ideias', circulo: 2, elemento: 'conhecimento', execucao: 'Padrão', alcance: 'Curto', alvo: '1 ser', duracao: 'Instantânea', resistencia: { teste: 'vontade', efeito: 'parcial' } })
    ];
    f.habilidades = [Object.assign(S.novaHabilidade(), { nome: 'Escolhido pelo Outro Lado', fonte: 'classe', custoPE: 0, descricao: 'Habilidade de teste.' })];
    f.condicoes.ativas = [Object.assign(S.novaCondicao(), { id: 'perturbado', ateFimCena: true })];
    bio({ aparencia: 'Pálido, olhar distante.', personalidade: 'Reservado.', historico: 'Perdeu a memória após um ritual.', objetivo: 'Descobrir o passado.', medos: 'O que lembrou.', notas: 'Fixture ocultista.', diario: [Object.assign(S.novaEntradaDiario(), { data: '2026-02-02', titulo: 'Sonho', texto: 'Texto de teste.' })] });
  }
  return f;
}

const b = await chromium.launch();
const ctx = await b.newContext();
const p = await ctx.newPage();
await p.goto(base);
await p.waitForFunction(() => window.OP && OP.state && OP.fichas);
const tipos = [['nova', 'ficha-nova'], ['combatente', 'ficha-combatente'], ['especialista', 'ficha-especialista'], ['ocultista', 'ficha-ocultista']];
const IDS = { nova: 'fx-nova', combatente: 'fx-combatente', especialista: 'fx-especialista', ocultista: 'fx-ocultista' };
for (const [tipo, arq] of tipos) {
  const r = await p.evaluate(([tipo, idFixo, montarSrc]) => {
    const montar = new Function('OP', 'tipo', 'return (' + montarSrc + ')(OP, tipo)');
    const bruta = montar(OP, tipo);
    OP.storage.remover('op_idx_v2');
    const id = OP.fichas.criar(bruta);
    const ficha = JSON.parse(OP.storage.ler('op_f_' + id));
    ficha.id = idFixo;
    return { ficha, versaoModelo: OP.state.VERSAO_MODELO };
  }, [tipo, IDS[tipo], montar.toString()]);
  const f = r.ficha;
  const linha = { id: f.id, nome: f.identificacao.nome, classe: f.identificacao.classe, nex: f.identificacao.nex, estagio: f.identificacao.estagio, atualizadoEm: '2026-11-29T12:00:00.000Z' };
  const doc = { _fixture: tipo, _versaoModelo: r.versaoModelo, indice: linha, ficha: f };
  fs.writeFileSync(path.join(saida, arq + '.json'), JSON.stringify(doc, null, 1));
  console.log(arq, f.identificacao.classe || '(sem classe)', 'itens', f.inventario.itens.length, 'ataques', f.ataques.length);
}
await b.close();
