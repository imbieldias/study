(function () {
  'use strict';

  /* ---------- configuração da prova (edital 03/2026) ---------- */
  var MATERIAS = [
    { chave: 'portugues', nome: 'Língua Portuguesa', curto: 'Português', icone: 'livro', naProva: 15 },
    { chave: 'matematica', nome: 'Matemática', curto: 'Matemática', icone: 'calculadora', naProva: 15 },
    { chave: 'tecnicos', nome: 'Conhecimentos Técnicos', curto: 'Técnicos', icone: 'planta', naProva: 30 }
  ];
  var DURACAO = 4 * 60 * 60 * 1000;   // 4 horas
  var TOLERANCIA_FOCO = 1000;         // perder o foco por menos que isso não conta como saída
  var GUARDA = 'questoes-recenseador';

  /* ---------- banco ---------- */
  var Q = {}, TODAS = [];
  MATERIAS.forEach(function (m) {
    (window.BANCO[m.chave] || []).forEach(function (q) { q.materia = m.chave; Q[q.id] = q; TODAS.push(q); });
  });
  var materia = function (c) { return MATERIAS.find(function (m) { return m.chave === c; }); };

  /* ---------- memória do navegador ---------- */
  var S = { vistas: [], feitas: 0, acertos: 0, sessao: null, ultima: null };
  try { Object.assign(S, JSON.parse(localStorage.getItem(GUARDA) || '{}')); } catch (e) { /* começa do zero */ }
  S.vistas = S.vistas.filter(function (id) { return Q[id]; });
  // se uma questão foi retirada do banco, descarta a sessão que dependia dela
  function inteira(x) { return x && (x.ids || [x.id]).every(function (id) { return Q[id]; }); }
  if (!inteira(S.sessao)) S.sessao = null;
  if (!inteira(S.ultima)) S.ultima = null;
  function salvar() { try { localStorage.setItem(GUARDA, JSON.stringify(S)); } catch (e) { /* sem espaço ou bloqueado */ } }

  /* ---------- utilidades ---------- */
  var tela = document.getElementById('app'), modal = document.getElementById('modal');
  var relogio = null;

  // Ícones do Plenum: traços de 24 px, 1,75 de espessura, na cor do texto.
  var TRACOS = {
    fechar: ['M6 6l12 12', 'M18 6L6 18'],
    seta: ['M5 12h14', 'M13 6l6 6l-6 6'],
    voltar: ['M19 12H5', 'M11 6l-6 6l6 6'],
    abaixo: ['M6 9l6 6l6-6'],
    direita: ['M9 6l6 6l-6 6'],
    check: ['M5 12.5l4.5 4.5L19 7.5'],
    alerta: ['M12 3.5l9.5 16.5h-19z', 'M12 10v4.5', 'M12 17.6v.01'],
    documento: ['M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z', 'M14 3v5h5', 'M9 13h6', 'M9 17h4'],
    livro: ['M5 6a2 2 0 0 1 2-2h12v13H7a2 2 0 0 0-2 2z', 'M5 19a2 2 0 0 0 2 2h12v-4'],
    editar: ['M4 20h4L19 9l-4-4L4 16z', 'M13.5 6.5l4 4'],
    lixeira: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13'],
    relogio: ['M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18', 'M12 7.5V12l3 2'],
    grafico: ['M4 20h16', 'M7 16v-5', 'M12 16V7', 'M17 16v-8'],
    varias: ['M4 6.5l1.75 1.75L9 5', 'M12 7h8', 'M4 12.5l1.75 1.75L9 11', 'M12 13h8', 'M4 18.5l1.75 1.75L9 17', 'M12 19h8'],
    inicio: ['M4 11l8-7l8 7', 'M6 9.5V20h12V9.5', 'M10 20v-5h4v5'],
    sair: ['M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4', 'M15 8l4 4l-4 4', 'M19 12H9'],
    sol: ['M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8', 'M12 3v2', 'M12 19v2', 'M4.9 4.9l1.4 1.4', 'M17.7 17.7l1.4 1.4', 'M3 12h2', 'M19 12h2', 'M4.9 19.1l1.4-1.4', 'M17.7 6.3l1.4-1.4'],
    lua: ['M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z'],
    monitor: ['M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1', 'M9 21h6', 'M12 17v4'],
    // desenhados para este site, no mesmo traço
    infinito: ['M12 12c-2-2.7-3.5-4-5.5-4a4 4 0 0 0 0 8c2 0 3.5-1.3 5.5-4c2-2.7 3.5-4 5.5-4a4 4 0 0 1 0 8c-2 0-3.5-1.3-5.5-4'],
    calculadora: ['M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2', 'M8.5 7h7', 'M9 12v.01', 'M12 12v.01', 'M15 12v.01', 'M9 16.5v.01', 'M12 16.5h3'],
    planta: ['M12 20v-9', 'M12 11c0-4-2.8-6.5-7.5-6.5C4.500 8.500 7.500 11 12 11', 'M12 14.500c0-3 2.500-5 7.500-5c0 3.500-3 5-7.500 5', 'M8 20h8'],
    lampada: ['M9.500 18h5', 'M10.500 21h3', 'M9.500 15.500c0-1-.500-1.700-1.200-2.500a5.500 5.500 0 1 1 7.400 0c-.700.800-1.200 1.500-1.200 2.500z']
  };
  function ic(nome, t) {
    return '<svg width="' + (t || 18) + '" height="' + (t || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      TRACOS[nome].map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</svg>';
  }

  /* ---------- tema claro, escuro ou do aparelho ---------- */
  var TEMA = 'questoes-tema', escuroSistema = matchMedia('(prefers-color-scheme: dark)');
  function temaEscolhido() { try { return localStorage.getItem(TEMA) || 'claro'; } catch (e) { return 'claro'; } }
  function aplicarTema() {
    var p = temaEscolhido(), escuro = p === 'escuro' || (p === 'auto' && escuroSistema.matches), r = document.documentElement;
    if (escuro) r.dataset.tema = 'escuro'; else delete r.dataset.tema;
    document.querySelector('meta[name=theme-color]').content = escuro ? '#171719' : '#FFFFFF';
    var b = document.getElementById('tema');
    if (b) b.innerHTML = ic(p === 'auto' ? 'monitor' : escuro ? 'lua' : 'sol', 20);
  }
  escuroSistema.addEventListener('change', aplicarTema);
  function escolherTema() {
    var atual = temaEscolhido();
    janela('Aparência', '<div class="escolhas" role="radiogroup" aria-label="Aparência">' + [['claro', 'Claro', 'sol'], ['escuro', 'Escuro', 'lua'], ['auto', 'Igual ao aparelho', 'monitor']].map(function (o) {
      return '<button type="button" class="escolha" role="radio" aria-checked="' + (atual === o[0]) + '" data-v="' + o[0] + '"><span class="quadro">' + ic(o[2], 20) + '</span><span class="tx">' + o[1] + '</span>' + (atual === o[0] ? ic('check', 20) : '') + '</button>';
    }).join('') + '</div>', []);
    ao('.escolha', function (e) { try { localStorage.setItem(TEMA, e.dataset.v); } catch (x) { /* só nesta visita */ } aplicarTema(); fechar(); }, modal);
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function linha(s) { return esc(s).replace(/&lt;(\/?b)&gt;/g, '<$1>'); }
  function tabela(corpo) {
    var ls = corpo.split('|').map(function (l) { return l.split(';').map(function (c) { return linha(c.trim()); }); });
    return '<div class="rola"><table><thead><tr>' + ls[0].map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') +
      '</tr></thead><tbody>' + ls.slice(1).map(function (l) { return '<tr>' + l.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  // texto com <b>, quebras de linha e tabelas {t|Título;Título|célula;célula}
  function rico(s) {
    return s.split(/(\{t\|[^}]*\})/).map(function (p) {
      if (p.indexOf('{t|') === 0) return tabela(p.slice(3, -1));
      return p.split('\n').filter(function (l) { return l.trim(); }).map(function (l) { return '<p>' + linha(l) + '</p>'; }).join('');
    }).join('');
  }
  function embaralhar(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function plural(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
  function horas(ms) {
    var s = Math.max(0, Math.ceil(ms / 1000)), d = function (n) { return String(n).padStart(2, '0'); };
    return d(Math.floor(s / 3600)) + ':' + d(Math.floor(s / 60) % 60) + ':' + d(s % 60);
  }
  function vista(id) { var i = S.vistas.indexOf(id); if (i >= 0) S.vistas.splice(i, 1); S.vistas.push(id); }
  // o: { barra, dock, larga, parada } — parada: mesma questão, sem subir a página nem animar
  function mostrar(html, o) {
    clearInterval(relogio);
    tela.className = (o.dock ? 'com-dock' : '') + (o.parada ? '' : ' entra');
    tela.innerHTML = '<header class="barra"><div class="barra-dentro">' + o.barra + '</div>' + (o.avanco == null ? '' : '<div class="avanco"><i style="transform:scaleX(' + o.avanco + ')"></i></div>') + '</header>' +
      '<main tabindex="-1"' + (o.larga ? ' class="larga"' : '') + '>' + html + '</main>' + (o.dock ? '<div class="dock">' + o.dock + '</div>' : '');
    if (o.parada) return;
    window.scrollTo(0, 0);
    tela.querySelector('main').focus({ preventScroll: true });
  }
  function ao(sel, fn, raiz) { (raiz || tela).querySelectorAll(sel).forEach(function (e) { e.addEventListener('click', function () { fn(e); }); }); }

  function janela(titulo, html, botoes) {
    delete modal.dataset.saindo;
    document.getElementById('modal-titulo').textContent = titulo;
    var corpo = document.getElementById('modal-corpo');
    corpo.innerHTML = html;
    var b = document.getElementById('modal-botoes');
    b.innerHTML = '';
    botoes.forEach(function (x) {
      var e = document.createElement('button');
      e.type = 'button'; e.className = 'bt ' + (x.tipo || 'suave'); e.innerHTML = esc(x.nome) + (x.icone ? ic(x.icone) : '');
      e.addEventListener('click', function () { if (x.faz) { modal.close(); x.faz(); } else fechar(); });
      b.appendChild(e);
    });
    if (!modal.open) modal.showModal();
    corpo.scrollTop = 0;
  }
  // fecha com a animação de saída
  function fechar() {
    if (!modal.open || 'saindo' in modal.dataset) return;
    modal.dataset.saindo = '';
    setTimeout(function () { if ('saindo' in modal.dataset) modal.close(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 190);
  }
  modal.addEventListener('cancel', function (e) { e.preventDefault(); fechar(); });
  modal.addEventListener('click', function (e) { if (e.target === modal) fechar(); });
  document.getElementById('modal-x').innerHTML = ic('fechar', 20);
  document.getElementById('modal-x').addEventListener('click', fechar);

  function explicar(q, proxima) {
    janela('Explicação',
      '<div class="alerta ok">' + ic('check', 20) + '<div><strong>Resposta certa: ' + q.correta + '</strong><span>' + linha(q.opcoes['ABCDE'.indexOf(q.correta)]) + '</span></div></div>' +
      '<div class="explica">' + rico(q.explicacao) + '</div>' + fonte(q),
      proxima ? [{ nome: 'Próxima questão', icone: 'seta', tipo: 'forte', faz: proxima }] : []);
  }

  /* ---------- desenho de uma questão ---------- */
  function fonte(q) { return '<p class="fonte">' + ic(/inédita/.test(q.fonte) ? 'editar' : 'documento', 16) + '<span>' + esc(q.fonte) + '</span></p>'; }
  // o: { marcada, travada, gabarito, nome, numero }
  function desenho(q, o) {
    var t = q.texto == null ? null : window.TEXTOS[q.texto], m = materia(q.materia);
    return (o.numero ? '<h1 class="oculto">Questão ' + o.numero + '</h1>' : '') +
      '<div class="selos">' + (o.numero ? '<span class="selo num">Questão ' + o.numero + '</span>' : '') + '<span class="selo casa">' + ic(m.icone, 14) + m.curto + '</span><span class="selo">' + esc(q.assunto) + '</span></div>' + fonte(q) +
      (t ? '<div class="texto"><h3>' + esc(t.titulo) + '</h3>' + t.paragrafos.map(function (p) { return '<p>' + linha(p) + '</p>'; }).join('') + '</div>' : '') +
      '<div class="enunciado">' + rico(q.enunciado) + '</div>' +
      '<fieldset' + (o.travada ? ' disabled class="travada"' : '') + '><legend class="oculto">Alternativas</legend>' +
      q.opcoes.map(function (op, i) {
        var L = 'ABCDE'[i], cl = '', fim = '';
        if (o.gabarito) {
          if (L === q.correta) { cl = ' certa'; fim = ic('check', 20) + '<span class="oculto">' + (o.marcada === L ? 'Sua resposta, certa' : 'Resposta certa') + '</span>'; }
          else if (L === o.marcada) { cl = ' errada'; fim = ic('fechar', 20) + '<span class="oculto">Sua resposta, errada</span>'; }
        }
        return '<label class="op' + cl + '"><input type="radio" name="' + (o.nome || 'op') + '" value="' + L + '"' + (o.marcada === L ? ' checked' : '') + '>' +
          '<span class="letra">' + L + '</span><span class="t">' + linha(op) + '</span>' + fim + '</label>';
      }).join('') + '</fieldset>';
  }

  /* ---------- início ---------- */
  function atalho(id, icone, nome, desc) {
    return '<button type="button" class="atalho" id="' + id + '"><span class="quadro">' + ic(icone, 24) + '</span><span><strong>' + nome + '</strong><span class="desc">' + desc + '</span></span>' + ic('direita', 20) + '</button>';
  }
  function indicador(icone, rot, val) {
    return '<div class="indicador"><span class="rot">' + ic(icone, 14) + rot + '</span><span class="val">' + val + '</span></div>';
  }
  function inicio() {
    mostrar(
      '<div class="capa">' + MARCA.cena + '</div><div class="abertura"><h1>Passe na prova de Recenseador do IBGE</h1><p>' + TODAS.length + ' questões com resposta explicada, no programa do edital 03/2026.</p></div>' +
      '<div class="modos">' +
      atalho('ir-prova', 'relogio', 'Prova completa', '60 questões em 4 horas, com a correção no final') +
      atalho('ir-inf', 'infinito', 'Questões infinitas', 'Sem tempo, com a resposta certa na hora') + '</div>' +
      '<div class="alerta atencao">' + ic('alerta', 20) + '<div><strong>Saiu da página, errou a questão</strong><span>Vale para trocar de aba ou de aplicativo, recarregar e bloquear a tela.</span></div></div>' +
      (S.feitas || S.ultima ? '<h2 class="subtitulo">Seu progresso</h2><div class="indicadores">' +
        indicador('varias', 'Feitas', S.feitas) + indicador('check', 'Acertos', (S.feitas ? Math.round(100 * S.acertos / S.feitas) : 0) + '%') +
        indicador('grafico', 'Banco visto', Math.floor(100 * S.vistas.length / TODAS.length) + '%') + '</div><div class="linha-botoes">' +
        (S.ultima ? '<button class="bt borda" id="rever" type="button">' + ic('documento') + 'Última prova</button>' : '') +
        '<button class="bt borda" id="zerar" type="button">' + ic('lixeira') + 'Apagar</button></div><p class="nota-menor">O progresso fica guardado só neste navegador.</p>' : '') +
      '<p class="rodape">' + MARCA.nome + ' é um site de estudo independente, sem ligação com o IBGE ou a Cesgranrio.</p>',
      { barra: '<span class="marca">' + MARCA.simbolo + '<span>' + MARCA.nome + '</span></span><button type="button" class="bt suave so-icone" id="tema" aria-label="Mudar a aparência"></button>' });
    aplicarTema();
    ao('#tema', escolherTema);
    // tocar na marca repete a animação
    ao('.marca', function (e) { var s = e.querySelector('svg'); s.replaceWith(s.cloneNode(true)); });
    ao('#ir-prova', function () {
      janela('Começar a prova?', '<ul class="fatos"><li><span class="quadro">' + ic('varias', 20) + '</span>15 de Português, 15 de Matemática e 30 de Conhecimentos Técnicos</li>' +
        '<li><span class="quadro">' + ic('relogio', 20) + '</span>O relógio de 4 horas não para, nem se você fechar a página</li>' +
        '<li><span class="quadro nao">' + ic('sair', 20) + '</span>Cada saída da página custa uma questão</li></ul>',
        [{ nome: 'Começar', icone: 'seta', tipo: 'forte', faz: novaProva }]);
    });
    ao('#ir-inf', escolherMateria);
    ao('#rever', resultado);
    ao('#zerar', function () {
      janela('Apagar o progresso?', '<p>Os acertos, a última prova e a lista de questões já vistas saem deste navegador. Não dá para desfazer.</p>',
        [{ nome: 'Voltar' }, { nome: 'Apagar', tipo: 'perigo', faz: function () { S = { vistas: [], feitas: 0, acertos: 0, sessao: null, ultima: null }; salvar(); inicio(); } }]);
    });
  }
  function escolherMateria() {
    var vistas = {}; S.vistas.forEach(function (id) { vistas[id] = 1; });
    janela('Qual matéria?', '<div class="escolhas">' + [{ chave: 'todas', nome: 'Todas as matérias', icone: 'infinito' }].concat(MATERIAS).map(function (m) {
      var l = TODAS.filter(function (q) { return m.chave === 'todas' || q.materia === m.chave; }), f = l.filter(function (q) { return !vistas[q.id]; }).length;
      return '<button type="button" class="escolha" data-m="' + m.chave + '"><span class="quadro">' + ic(m.icone, 20) + '</span><span class="tx">' + m.nome +
        '<small class="num">' + (f === l.length ? l.length + ' questões' : f ? plural(f, 'nova', 'novas') + ' de ' + l.length : 'Todas vistas, vai repetir') + '</small></span>' + ic('direita', 20) + '</button>';
    }).join('') + '</div>', []);
    ao('.escolha', function (e) { modal.close(); novaInfinita(e.dataset.m); }, modal);
  }

  /* ---------- modo questões infinitas ---------- */
  function sortear(filtro) {
    var grupo = TODAS.filter(function (q) { return filtro === 'todas' || q.materia === filtro; });
    var novas = grupo.filter(function (q) { return S.vistas.indexOf(q.id) < 0; }), volta = false;
    if (!novas.length) {
      // acabou o banco: libera as questões do grupo, menos a última vista
      var ultima = S.vistas[S.vistas.length - 1];
      S.vistas = S.vistas.filter(function (id) { return filtro !== 'todas' && Q[id].materia !== filtro; });
      novas = grupo.filter(function (q) { return q.id !== ultima; });
      volta = true;
    }
    return { id: novas[Math.floor(Math.random() * novas.length)].id, volta: volta };
  }
  function novaInfinita(filtro) {
    S.sessao = { modo: 'inf', filtro: filtro, n: 0, ok: 0 };
    proximaInfinita();
  }
  function proximaInfinita() {
    var s = S.sessao, x = sortear(s.filtro);
    s.id = x.id; s.resp = null; s.fim = false; s.perdida = false;
    vista(x.id); salvar(); infinita();
    if (x.volta) janela('Você viu todas as questões', '<p>O banco acabou. A partir de agora as questões voltam a aparecer, em outra ordem.</p>', [{ nome: 'Continuar', tipo: 'forte' }]);
  }
  function corrigirInfinita(letra, perdida) {
    var s = S.sessao, ok = !perdida && letra === Q[s.id].correta;
    s.resp = letra; s.fim = true; s.perdida = !!perdida; s.n++; S.feitas++;
    if (ok) { s.ok++; S.acertos++; }
    salvar();
  }
  function infinita(parada) {
    var s = S.sessao, q = Q[s.id], ok = s.fim && !s.perdida && s.resp === q.correta;
    mostrar(
      '<form class="cartao" id="questao">' + desenho(q, { marcada: s.resp, travada: s.fim, gabarito: s.fim, numero: s.n + (s.fim ? 0 : 1) }) +
      (s.fim ? '<div class="alerta ' + (ok ? 'ok' : 'nao') + '" role="status">' + ic(ok ? 'check' : s.perdida ? 'sair' : 'fechar', 20) + '<div><strong>' + (ok ? 'Você acertou' : s.perdida ? 'Errada: você saiu da página' : 'Você errou') + '</strong>' + (ok ? '' : '<span>A resposta certa é a ' + q.correta + '.</span>') + '</div></div>' : '') + '</form>',
      {
        parada: parada,
        barra: '<button class="bt suave so-icone" id="encerrar" type="button" aria-label="Encerrar">' + ic('fechar', 20) + '</button><span class="placar">' + (s.n ? ic('check', 20) + plural(s.ok, 'acerto', 'acertos') + ' em ' + s.n : 'Questões infinitas') + '</span><span style="width:44px"></span>',
        dock: s.fim ? '<button class="bt suave" id="expl" type="button">' + ic('lampada', 20) + 'Explicação</button><button class="bt forte cheio" id="prox" type="button">Próxima' + ic('seta', 20) + '</button>'
          : '<button class="bt forte cheio" id="conf" type="submit" form="questao" disabled>Escolha uma alternativa</button>'
      });
    var form = tela.querySelector('form'), conf = document.getElementById('conf');
    form.addEventListener('change', function () { conf.disabled = false; conf.innerHTML = ic('check', 20) + 'Confirmar resposta'; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = form.querySelector('input:checked');
      if (s.fim || !m) return;
      corrigirInfinita(m.value); infinita(true);
      mostrarAviso();
      document.getElementById('expl').focus({ preventScroll: true });
    });
    ao('#prox', proximaInfinita);
    ao('#expl', function () { explicar(q, proximaInfinita); });
    ao('#encerrar', function () {
      var sair = function () { S.sessao = null; salvar(); inicio(); };
      if (s.fim) return sair();
      janela('Encerrar agora?', '<p>A questão aberta ainda não foi respondida e vai contar como errada.</p>',
        [{ nome: 'Voltar' }, { nome: 'Encerrar', tipo: 'perigo', faz: function () { if (!s.fim) corrigirInfinita(null, true); sair(); } }]);
    });
  }
  // traz o "acertou ou errou" para a vista, acima da dock
  function mostrarAviso() {
    var a = tela.querySelector('.cartao .alerta'), sobra = a.getBoundingClientRect().bottom - (innerHeight - 110);
    if (sobra > 0) window.scrollBy({ top: sobra, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }

  /* ---------- modo prova completa ---------- */
  function novaProva() {
    var ids = [];
    MATERIAS.forEach(function (m) {
      var grupo = TODAS.filter(function (q) { return q.materia === m.chave; });
      var novas = embaralhar(grupo.filter(function (q) { return S.vistas.indexOf(q.id) < 0; }));
      // faltando inéditas para você, completa com as vistas há mais tempo
      var antigas = S.vistas.filter(function (id) { return Q[id].materia === m.chave; }).map(function (id) { return Q[id]; });
      var l = novas.concat(antigas).slice(0, m.naProva);
      // questões do mesmo texto ficam juntas, no começo
      l.sort(function (a, b) { return (a.texto == null ? 99 : a.texto) - (b.texto == null ? 99 : b.texto); });
      l.forEach(function (q) { ids.push(q.id); });
    });
    ids.forEach(vista);
    S.sessao = { modo: 'prova', ids: ids, i: 0, resp: {}, rasc: {}, perd: {}, fimEm: Date.now() + DURACAO };
    salvar(); prova();
  }
  function cartao(s) {
    return MATERIAS.map(function (m) {
      return '<h3>' + ic(m.icone) + m.nome + '</h3><div class="casas">' + s.ids.map(function (id, i) {
        if (Q[id].materia !== m.chave) return '';
        var r = s.resp[i], p = s.perd[i];
        return '<button type="button" class="casinha' + (p ? ' perdida' : r ? ' feita' : '') + '" data-i="' + i + '"' + (i === s.i ? ' aria-current="true"' : '') +
          ' aria-label="Questão ' + (i + 1) + ', ' + (p ? 'perdida' : r ? 'resposta ' + r : 'em branco') + '">' + (i + 1) + (p ? '<small>' + ic('fechar', 11) + '</small>' : r ? '<small>' + r + '</small>' : '') + '</button>';
      }).join('') + '</div>';
    }).join('') + '<p class="legenda"><span><i class="feita"></i>Respondida</span><span><i></i>Em branco</span><span><i class="perdida"></i>Perdida</span></p>';
  }
  function irPara(i) { S.sessao.i = i; salvar(); prova(); }
  function prova(parada) {
    var s = S.sessao, q = Q[s.ids[s.i]], perdida = s.perd[s.i], ult = s.i === s.ids.length - 1;
    var marcada = s.rasc[s.i] || s.resp[s.i] || null, feitas = s.ids.filter(function (_, i) { return s.resp[i] || s.perd[i]; }).length;
    var rotulo = ic('check', 20) + 'Confirmar';
    mostrar(
      '<div class="prova"><form class="cartao" id="questao">' + desenho(q, { marcada: perdida ? null : marcada, travada: perdida, numero: s.i + 1 }) +
      (perdida ? '<div class="alerta nao">' + ic('sair', 20) + '<div><strong>Questão perdida</strong><span>Você saiu da página com ela aberta.</span></div></div>' : '') + '</form>' +
      '<aside class="cartao gabarito" aria-label="Cartão-resposta">' + cartao(s) + '</aside></div>',
      {
        larga: true, parada: parada, avanco: feitas / s.ids.length,
        barra: '<button class="bt suave" id="entregar" type="button">Entregar</button><span class="relogio" role="timer" aria-label="Tempo restante">' + ic('relogio', 20) + '<span></span></span>' +
          '<button class="bt suave num so-estreita" id="ver-cartao" type="button" aria-label="Cartão-resposta, ' + feitas + ' de ' + s.ids.length + '">' + ic('varias') + feitas + '/' + s.ids.length + '</button>',
        dock: '<button class="bt suave so-icone" id="ant" type="button" aria-label="Questão anterior"' + (s.i ? '' : ' disabled') + '>' + ic('voltar', 20) + '</button>' +
          (perdida ? '<button class="bt forte cheio" id="seg" type="button"' + (ult ? ' disabled' : '') + '>Próxima' + ic('seta', 20) + '</button>'
            : '<button class="bt forte cheio" id="conf" type="submit" form="questao"' + (marcada ? '>' + rotulo : ' disabled>Escolha uma') + '</button>' +
            '<button class="bt suave so-icone" id="seg" type="button" aria-label="Pular para a próxima questão"' + (ult ? ' disabled' : '') + '>' + ic('seta', 20) + '</button>')
      });
    var form = tela.querySelector('form'), r = tela.querySelector('.relogio');
    function tique() {
      var falta = s.fimEm - Date.now();
      r.lastChild.textContent = horas(falta); r.classList.toggle('pouco', falta < 15 * 60000);
      if (falta <= 0) entregar(true);
    }
    relogio = setInterval(tique, 500); tique();
    if (S.sessao !== s) return;
    form.addEventListener('change', function (e) { s.rasc[s.i] = e.target.value; salvar(); var c = document.getElementById('conf'); c.disabled = false; c.innerHTML = rotulo; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var m = form.querySelector('input:checked');
      if (!m || s.perd[s.i]) return;
      s.resp[s.i] = m.value; delete s.rasc[s.i];
      if (ult) { salvar(); prova(true); pedirEntrega(); } else irPara(s.i + 1);
    });
    ao('#ant', function () { irPara(s.i - 1); });
    ao('#seg', function () { irPara(s.i + 1); });
    ao('.casinha', function (e) { irPara(+e.dataset.i); });
    ao('#entregar', pedirEntrega);
    ao('#ver-cartao', function () {
      janela('Cartão-resposta', '<div class="gabarito">' + cartao(s) + '</div>', []);
      ao('.casinha', function (e) { modal.close(); irPara(+e.dataset.i); }, modal);
    });
  }
  function pedirEntrega() {
    var s = S.sessao, b = s.ids.filter(function (_, i) { return !s.resp[i] && !s.perd[i]; }).length;
    janela('Entregar a prova?', '<p>' + (b ? plural(b, 'questão está', 'questões estão') + ' sem resposta confirmada e vão contar como erradas.' : 'Todas as questões estão respondidas.') + ' Depois de entregar não dá para mudar.</p>',
      [{ nome: 'Voltar' }, { nome: 'Entregar', tipo: 'forte', faz: function () { entregar(false); } }]);
  }
  function entregar(tempo) {
    var s = S.sessao;
    if (!s || s.modo !== 'prova') return;
    S.ultima = { ids: s.ids, resp: s.resp, perd: s.perd, tempo: tempo, usado: Math.min(DURACAO, Date.now() - (s.fimEm - DURACAO)) };
    S.feitas += s.ids.length; S.acertos += s.ids.filter(function (_, i) { return certa(S.ultima, i); }).length;
    S.sessao = null; salvar();
    if (modal.open) modal.close();
    resultado();
  }
  function certa(p, i) { return !p.perd[i] && p.resp[i] === Q[p.ids[i]].correta; }
  function resultado() {
    var p = S.ultima, n = p.ids.length, ok = p.ids.filter(function (_, i) { return certa(p, i); }).length, perd = Object.keys(p.perd).length, pct = Math.round(100 * ok / n);
    var volta = 2 * Math.PI * 16.5;
    mostrar(
      '<div class="cartao nota"><div class="anel"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16.5"/><circle cx="18" cy="18" r="16.5" stroke-dasharray="' + (volta * ok / n) + ' ' + volta + '"' + (ok ? '' : ' style="stroke:none"') + '/></svg><b>' + pct + '%</b></div>' +
      '<div><h1 class="num">' + ok + ' de ' + n + ' certas</h1><p class="num">' + (p.tempo ? 'O tempo acabou.' : 'Feita em ' + horas(p.usado) + '.') + (perd ? ' ' + plural(perd, 'perdida', 'perdidas') + ' por sair da página.' : '') + '</p></div></div>' +
      '<div class="cartao materias">' + MATERIAS.map(function (m) {
        var t = 0, a = 0; p.ids.forEach(function (id, i) { if (Q[id].materia === m.chave) { t++; if (certa(p, i)) a++; } });
        return '<div class="mat"><span class="quadro">' + ic(m.icone, 20) + '</span><span>' + m.nome + '</span><b class="num">' + a + '/' + t + '</b><span class="trilho"><i style="width:' + (t ? 100 * a / t : 0) + '%"></i></span></div>';
      }).join('') + '</div>' +
      '<h2 class="subtitulo">Correção</h2>' +
      '<div class="pilulas" role="radiogroup" aria-label="Mostrar">' + [['', 'Todas', n], ['nao', 'Erradas', n - ok], ['ok', 'Certas', ok]].map(function (f, i) {
        return '<button type="button" role="radio" aria-checked="' + !i + '" data-f="' + f[0] + '">' + f[1] + ' <span class="num">' + f[2] + '</span></button>';
      }).join('') + '</div>' +
      '<div class="lista">' + p.ids.map(function (id, i) {
        var q = Q[id], c = certa(p, i);
        return '<details class="rev" data-i="' + i + '" data-r="' + (c ? 'ok' : 'nao') + '"><summary><span class="quadro ' + (c ? 'ok' : 'nao') + '">' + ic(c ? 'check' : p.perd[i] ? 'sair' : 'fechar') + '</span>' +
          '<span class="tx"><b class="num">' + (i + 1) + '. ' + esc(q.assunto) + '</b><span>' + materia(q.materia).curto + ', ' + (c ? 'certa' : p.perd[i] ? 'saiu da página' : p.resp[i] ? 'errada' : 'em branco') + '</span></span>' + ic('abaixo', 20) + '</summary><div class="dentro"></div></details>';
      }).join('') + '</div>',
      { barra: '<button class="bt suave so-icone" id="casa" type="button" aria-label="Voltar ao início">' + ic('voltar', 20) + '</button><span class="placar" style="gap:0">Resultado</span><span style="width:44px"></span>' });
    ao('#casa', inicio);
    ao('.pilulas button', function (e) {
      tela.querySelectorAll('.pilulas button').forEach(function (b) { b.setAttribute('aria-checked', b === e); });
      tela.querySelectorAll('.rev').forEach(function (d) { d.hidden = !!e.dataset.f && d.dataset.r !== e.dataset.f; });
    });
    tela.querySelectorAll('.rev').forEach(function (d) {
      d.addEventListener('toggle', function () {
        var alvo = d.querySelector('.dentro'), i = +d.dataset.i, q = Q[p.ids[i]];
        if (!d.open || alvo.innerHTML) return;
        alvo.innerHTML = desenho(q, { marcada: p.resp[i], travada: true, gabarito: true, nome: 'r' + i }) + '<button class="bt suave" type="button">' + ic('lampada', 20) + 'Ver explicação</button>';
        ao('button', function () { explicar(q); }, alvo);
      });
    });
  }

  /* ---------- saiu da página = errou a questão ---------- */
  function saiu() {
    var s = S.sessao;
    if (!s || s.fora) return;
    s.fora = true;                       // uma saída só conta uma vez, até a pessoa voltar
    if (s.modo === 'inf') {
      if (!s.fim) { corrigirInfinita(null, true); s.aviso = 'A questão que estava aberta foi marcada como errada.'; }
    } else if (Date.now() < s.fimEm) {
      // perde a questão aberta; se ela já estava perdida, perde a próxima sem resposta
      var n = s.ids.length, alvo = -1;
      if (!s.perd[s.i]) alvo = s.i;
      else for (var k = 1; k < n && alvo < 0; k++) { var j = (s.i + k) % n; if (!s.perd[j] && !s.resp[j]) alvo = j; }
      if (alvo >= 0) { s.perd[alvo] = 1; delete s.rasc[alvo]; s.aviso = 'A questão ' + (alvo + 1) + ' foi marcada como errada. O relógio continuou correndo.'; }
    }
    salvar();
  }
  function voltou() {
    var s = S.sessao;
    if (!s || !s.fora || document.hidden) return;
    var aviso = s.aviso;
    s.fora = false; delete s.aviso; salvar();
    if (modal.open && aviso) modal.close();
    if (aviso) {
      if (s.modo === 'inf') infinita(); else prova();
      if (S.sessao === s) janela('Você saiu da página', '<p>' + aviso + '</p>', [{ nome: 'Entendi', tipo: 'forte' }]);
    }
  }
  var espera = null;
  document.addEventListener('visibilitychange', function () { if (document.hidden) saiu(); else voltou(); });
  window.addEventListener('pagehide', saiu);
  window.addEventListener('pageshow', function (e) { if (e.persisted) voltou(); });
  window.addEventListener('blur', function () { clearTimeout(espera); espera = setTimeout(saiu, TOLERANCIA_FOCO); });
  window.addEventListener('focus', function () { clearTimeout(espera); voltou(); });

  /* ---------- abertura ---------- */
  aplicarTema();
  if (S.sessao) {
    saiu();                              // recarregou ou fechou no meio: conta como saída
    if (S.sessao.modo === 'inf') infinita(); else prova();
    voltou();
  } else inicio();
})();
