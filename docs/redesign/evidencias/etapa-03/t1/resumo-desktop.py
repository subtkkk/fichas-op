# Resumo das métricas de desktop de checks.json (etapa 03). Lê só a pasta da tentativa.
import json, sys, collections
pasta = sys.argv[1]
d = json.load(open(pasta + '/checks.json'))
caps = d['capturas']
print('viewport | telas | overflow | sobrepos | alvos<44 | alvos<24 | txt<12 | axe graves | console | falhas | avisos aceite1/2 dy,dh | faixa h')
vps = sorted({c['viewport'] for c in caps if c['tema'] == 'escuro' and c['tipo'] == 'principal'}, key=lambda v: int(v.split('x')[0]))
for vp in vps:
    cs = [c for c in caps if c['viewport'] == vp and c['tema'] == 'escuro' and c['tipo'] == 'principal']
    ov = [c['tela'] for c in cs if c.get('overflow', {}).get('estoura')]
    so = [(c['tela'], c['sobreposicao']['total']) for c in cs if c.get('sobreposicao', {}).get('total')]
    m44 = max((c['alvos']['menor44'] for c in cs), default=0)
    m24 = sum(c['alvos']['menor24'] for c in cs)
    t12 = sum(c.get('textosPequenos', {}).get('elementos', 0) for c in cs)
    axe = collections.Counter(g['id'] for c in cs for g in (c.get('axe') or {}).get('graves', []))
    con = sum(len(c.get('console') or []) for c in cs)
    fal = collections.Counter((f.get('url'), f.get('status')) for c in cs for f in (c.get('requisicoesFalhas') or []))
    av = [c.get('avisosDesktop') for c in cs if c.get('avisosDesktop')]
    a1 = all(a.get('aceite1_avisoContidoNaFaixa') for a in av if a.get('faixaExiste')) if av else None
    a2 = sorted({(a['aceite2_diferencaFaixaSemEComAviso']['dy'], a['aceite2_diferencaFaixaSemEComAviso']['dh']) for a in av if a.get('faixaExiste')})
    fh = sorted({f['altura'] for c in cs for f in (c.get('fixos') or {}).get('elementos', []) if f.get('el') == 'div#faixa-avisos'})
    print(f"{vp} | {len(cs)} | overflow {ov or 0} | sobrep {so or 0} | menor44 max {m44} | <24 {m24} | txt<12 {t12} | axe {dict(axe) or 0} | console {con} | falhas {dict(fal) or 0} | aceite1 {a1} aceite2 {a2} | faixa {fh}")
print()
print('colunas e conteúdo livre (fichas, escuro)')
for c in caps:
    if c['tema'] != 'escuro' or c['tipo'] != 'principal' or not c.get('colunas'): continue
    cl = c['colunas']; cl2 = c.get('conteudoLivre') or {}
    pior = cl2.get('maisApertada') or {}
    print(f"{c['viewport']} {c['tela']}: lado_a_lado {cl['lado_a_lado']} modo {cl['modo']} zonas {[ (z['x'], z['w']) for z in cl['zonas']]} livrePct {cl2.get('livrePct')} paginaRola {cl2.get('paginaRola')} pior {pior.get('el')} w{pior.get('w')}")
