/*
 * Natal à Mesa — interface do cardápio.
 * Lê window.NatalConfig (catalogo.js) e window.NatalPrecos (precos.js).
 * Script clássico (sem módulos) para abrir também via file://.
 */
(function () {
  'use strict';

  var C = window.NatalConfig;
  var P = window.NatalPrecos;
  if (!C || !P) return;

  var CHAVE = 'natalAMesa.selecao';
  var MAX = (C.regras && C.regras.quantidadeMaxima) || 999;
  /* Sabores e tamanhos (variantes) viram itens próprios da seleção: id "produto--variante".
     O produto-pai só é exibido; quem entra na seleção é cada variante. */
  var derivados = [];
  C.produtos.forEach(function (p) {
    (p.variantes || []).forEach(function (v) {
      var d = {};
      Object.keys(p).forEach(function (k) { d[k] = p[k]; });
      d.id = p.id + '--' + v.id;
      d.nome = p.nome + ' · ' + v.nome;
      d.precoCentavos = typeof v.precoCentavos === 'number' ? v.precoCentavos : p.precoCentavos;
      d.rendimento = v.rendimento || p.rendimento || null;
      d.variantes = []; d.derivadoDe = p.id; d.variante = v;
      d.nomeMensagem = v.nomeMensagem || (p.nome + ' ' + (v.sufixoMensagem || v.nome.toLowerCase()));
      derivados.push(d);
    });
  });
  C.produtos = C.produtos.concat(derivados);
  var porId = {};
  C.produtos.forEach(function (p) { porId[p.id] = p; });
  function temVariantes(p) { return p.variantes && p.variantes.length > 0; }
  function variantesDe(p) { return derivados.filter(function (d) { return d.derivadoDe === p.id; }); }

  var reduzMovimento = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Modo (protótipo × publicação) ---------- */
  var modo = C.modo === 'publicacao' ? 'publicacao' : 'prototipo';
  try {
    var m = new URLSearchParams(window.location.search).get('modo');
    if (m === 'publicacao' || m === 'prototipo') modo = m;
  } catch (e) { /* URLSearchParams indisponível: mantém config */ }
  var prototipo = modo === 'prototipo';
  document.documentElement.setAttribute('data-modo', modo);

  var whatsapp = C.contato && P.whatsappValido(C.contato.whatsapp) ? C.contato.whatsapp : null;

  /* ---------- Utilidades ---------- */
  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var brl = P.formatarBRL;
  function presente(v) { return v !== null && v !== undefined && v !== ''; }

  /* ---------- Estado da seleção (localStorage com versão) ---------- */
  var itens = carregar();
  var locais = {}; // quantidade escolhida no cartão antes de adicionar

  function carregar() {
    try {
      var bruto = window.localStorage.getItem(CHAVE);
      if (!bruto) return {};
      return P.sanitizarSelecao(JSON.parse(bruto), C.produtos, C.versaoSchemaSelecao, MAX);
    } catch (e) {
      return {};
    }
  }
  function salvar() {
    try {
      window.localStorage.setItem(CHAVE, JSON.stringify({ v: C.versaoSchemaSelecao, itens: itens }));
    } catch (e) { /* armazenamento indisponível ou cheio: a seleção vale só nesta visita */ }
  }

  function definirQuantidade(id, q, origem) {
    var n = P.normalizarQuantidade(q, MAX);
    if (n === null || !porId[id]) return;
    var antes = itens[id];
    itens[id] = n;
    salvar();
    atualizarTudo();
    if (antes !== n) anunciarMudanca(id, origem);
  }
  function adicionar(id, q) {
    var n = P.normalizarQuantidade(q, MAX) || 1;
    itens[id] = Math.min(MAX, (itens[id] || 0) + n);
    delete locais[id];
    salvar();
    atualizarTudo();
    var p = porId[id];
    mostrarAviso((P.temPreco(p) ? 'Na sua seleção: ' : 'Interesse guardado: ') + p.nome);
    anunciarMudanca(id, 'adicionar');
    pulsarContador();
  }
  function remover(id) {
    if (!(id in itens)) return;
    var p = porId[id];
    delete itens[id];
    salvar();
    atualizarTudo();
    anunciar(p.nome + ' removido da seleção. ' + textoTotal());
  }
  function limpar() {
    itens = {};
    salvar();
    atualizarTudo();
    anunciar('Seleção limpa.');
  }

  function resumo() { return P.calcularSelecao(itens, C.produtos, C.regras); }
  function textoTotal() {
    var r = resumo();
    if (!r.quantidadeItens) return 'Seleção vazia.';
    var t = r.comPreco.length ? 'Total dos itens com preço: ' + brl(r.totalCentavos) + '.' : '';
    if (r.sobConsulta.length) t += ' ' + r.sobConsulta.length + ' item(ns) sob consulta.';
    return t.trim();
  }

  /* ---------- Anúncios para leitores de tela ---------- */
  var anuncioEl = $('[data-anuncio]');
  var anuncioTimer;
  function anunciar(msg) {
    clearTimeout(anuncioTimer);
    anuncioEl.textContent = '';
    anuncioTimer = setTimeout(function () { anuncioEl.textContent = msg; }, 60);
  }
  function anunciarMudanca(id) {
    var p = porId[id];
    var r = resumo();
    var linha = r.comPreco.filter(function (l) { return l.id === id; })[0];
    var msg = p.nome + ': ' + (itens[id] || 0) + ' ' + (itens[id] === 1 ? 'unidade' : 'unidades') + '.';
    if (linha && linha.faixaAplicada) msg += ' Preço de ' + brl(linha.unitarioCentavos) + ' por unidade aplicado.';
    msg += ' ' + textoTotal();
    anunciar(msg);
  }

  var avisoEl = $('[data-aviso]');
  var avisoTimer;
  function mostrarAviso(txt) {
    avisoEl.textContent = txt;
    avisoEl.hidden = false;
    avisoEl.classList.remove('visivel');
    void avisoEl.offsetWidth;
    avisoEl.classList.add('visivel');
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(function () {
      avisoEl.classList.remove('visivel');
      setTimeout(function () { avisoEl.hidden = true; }, 300);
    }, 2600);
  }
  function pulsarContador() {
    $$('[data-contador]').forEach(function (el) {
      el.classList.remove('pulsa'); void el.offsetWidth; el.classList.add('pulsa');
    });
  }

  /* ---------- Imagens ---------- */
  function srcset(chave, ext) {
    var im = C.imagens[chave];
    return im.larguras.map(function (w) { return 'assets/img/' + chave + '-' + w + '.' + ext + ' ' + w + 'w'; }).join(', ');
  }
  function srcPadrao(chave) {
    var im = C.imagens[chave];
    var w = im.larguras.indexOf(800) >= 0 ? 800 : im.larguras[im.larguras.length - 1];
    return 'assets/img/' + chave + '-' + w + '.jpg';
  }
  function foto(chave, sizes, opts) {
    var im = C.imagens[chave];
    if (!im) return '';
    opts = opts || {};
    return '<picture>' +
      '<source type="image/webp" srcset="' + srcset(chave, 'webp') + '" sizes="' + sizes + '">' +
      '<img src="' + srcPadrao(chave) + '" srcset="' + srcset(chave, 'jpg') + '" sizes="' + sizes + '"' +
      ' width="' + im.w + '" height="' + im.h + '" loading="lazy" decoding="async"' +
      ' alt="' + esc(opts.alt != null ? opts.alt : im.alt) + '">' +
      '</picture>';
  }
  function fotosDo(p) { return p.galeria && p.galeria.length ? p.galeria : (p.imagem ? [p.imagem] : []); }

  function figura(p, sizes, classe) {
    if (!p.imagem) return '';
    var lista = fotosDo(p);
    var rotulo = 'Ampliar foto' + (lista.length > 1 ? 's' : '') + ': ' + p.nome;
    return '<figure class="foto ' + (classe || '') + '">' +
      '<button type="button" class="foto__btn" data-abrir-galeria="' + p.id + '" data-indice="0" aria-label="' + esc(rotulo) + '">' +
      foto(p.imagem, sizes) +
      '<span class="foto__lupa" aria-hidden="true"><svg><use href="#ic-lupa"/></svg></span>' +
      '</button></figure>';
  }
  function miniaturas(p, titulo, inicio) {
    var lista = fotosDo(p);
    var de = inicio || 0;
    if (lista.length <= de) return '';
    var html = '<div class="miniaturas"><p class="miniaturas__titulo">' + esc(titulo) + '</p><ul>';
    for (var i = de; i < lista.length; i++) {
      html += '<li><button type="button" class="miniatura" data-abrir-galeria="' + p.id + '" data-indice="' + i + '" aria-label="' + esc('Ver foto ' + (i + 1) + ' de ' + lista.length + ': ' + p.nome) + '">' +
        foto(lista[i], '72px', { alt: '' }) + '</button></li>';
    }
    return html + '</ul></div>';
  }

  /* ---------- Blocos de produto ---------- */
  function nomeHTML(p, tag) {
    var t = tag || 'h3';
    var marca = p.nomeConfirmado === false ? ' <span class="selo">nome provisório</span>' : '';
    return '<' + t + ' class="prato__nome">' + esc(p.nome) + marca + '</' + t + '>';
  }
  function precoHTML(p) {
    if (temVariantes(p)) {
      var precos = variantesDe(p).map(function (d) { return d.precoCentavos; });
      if (precos.every(function (v) { return typeof v === 'number'; }) && !(p.faixas && p.faixas.length > 1)) {
        return '<p class="prato__preco"><span class="un">a partir de</span><span class="valor">' + brl(Math.min.apply(null, precos)) + '</span></p>';
      }
    }
    if (!P.temPreco(p)) return '<p class="prato__preco prato__preco--consulta">Valor sob consulta</p>';
    if (p.faixas && p.faixas.length > 1) return escadaHTML(p);
    return '<p class="prato__preco"><span class="valor">' + brl(p.precoCentavos) + '</span><span class="un">por unidade</span></p>';
  }
  function escadaHTML(p) {
    var fs = p.faixas.slice().sort(function (a, b) { return a.minimo - b.minimo; });
    var html = '<div class="escada" role="group" aria-label="' + esc('Faixas de preço: ' + p.nome) + '">';
    fs.forEach(function (f, i) {
      var prox = fs[i + 1];
      var qtd = prox ? (f.minimo === 1 ? 'até ' + (prox.minimo - 1) + ' un.' : f.minimo + ' a ' + (prox.minimo - 1) + ' un.') : f.minimo + ' ou mais';
      html += '<div class="escada__degrau" data-faixa-min="' + f.minimo + '" data-faixa-max="' + (prox ? prox.minimo - 1 : '') + '">' +
        '<span class="escada__qtd">' + qtd + '</span>' +
        '<span class="escada__valor">' + brl(f.centavos) + '</span>' +
        '<span class="escada__un">' + (prox ? 'cada' : 'cada, em todas') + '</span></div>';
    });
    return html + '</div>';
  }
  function acaoHTML(p) {
    if (!temVariantes(p)) return '<div class="acao" data-acao="' + p.id + '"></div>';
    var titulo = p.categoria === 'rabanadas' ? 'Escolha os sabores' : 'Escolha o tamanho';
    var html = '<div class="variantes" role="group" aria-label="' + esc(titulo + ': ' + p.nome) + '"><p class="variantes__titulo">' + titulo + '</p>';
    variantesDe(p).forEach(function (d) {
      html += '<div class="variante"><p class="variante__nome">' + esc(d.variante.nome) +
        (d.variante.rendimento ? ' <span>' + esc(d.variante.rendimento) + '</span>' : '') +
        (typeof d.variante.precoCentavos === 'number' ? ' <b>' + brl(d.variante.precoCentavos) + '</b>' : '') + '</p>' +
        '<div class="acao" data-acao="' + d.id + '"></div></div>';
    });
    if (p.faixas && p.faixas.length > 1) html += '<p class="acao__faixa variantes__faixa" data-faixa-status="' + p.id + '"></p>';
    else if (variantesDe(p).some(function (d) { return !P.temPreco(d); })) html += '<p class="acao__faixa variantes__faixa">Valores confirmados pela confeitaria; ficam fora do total.</p>';
    return html + '</div>';
  }
  function detalhesHTML(p) {
    var itens = [p.tamanho, p.rendimento].filter(presente);
    if (!itens.length) return '';
    return '<ul class="detalhes">' + itens.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
  }
  function descHTML(p) { return presente(p.descricao) ? '<p class="prato__desc">' + esc(p.descricao) + '</p>' : ''; }

  function blocoTorta(p, i) {
    var mods = ['destaque', 'larga', 'retrato'];
    var sizes = i === 0 ? '(min-width: 1024px) 60vw, 100vw' : '(min-width: 1024px) 40vw, 100vw';
    return '<article class="prato prato--' + (mods[i] || 'larga') + ' revelar" id="p-' + p.id + '" data-produto="' + p.id + '">' +
      figura(p, sizes) +
      '<div class="prato__texto">' +
      '<p class="prato__indice">' + ['i.', 'ii.', 'iii.', 'iv.'][i] + '</p>' +
      nomeHTML(p) +
      '<p class="prato__desc">' + esc(p.descricao) + '</p>' +
      precoHTML(p) + acaoHTML(p) +
      '</div></article>';
  }
  function blocoRabanada(p, i) {
    return '<article class="rabanada rabanada--' + (i === 0 ? 'a' : 'b') + ' revelar" id="p-' + p.id + '" data-produto="' + p.id + '">' +
      figura(p, '(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw') +
      '<div class="prato__texto">' +
      nomeHTML(p) + descHTML(p) +
      precoHTML(p) +
      (fotosDo(p).length > 1 ? miniaturas(p, 'Algumas das recheadas', 0) : '') +
      acaoHTML(p) +
      '</div></article>';
  }
  function blocoGuirlanda(p) {
    return '<article class="guirlanda revelar" id="p-' + p.id + '" data-produto="' + p.id + '">' +
      figura(p, '(min-width: 1024px) 62vw, 100vw') +
      '<div class="prato__texto">' +
      '<p class="sobretitulo">' + esc(p.rotulo || (P.temPreco(p) ? 'Edição de Natal' : 'Coleção sob consulta')) + '</p>' +
      nomeHTML(p) + descHTML(p) + detalhesHTML(p) +
      '<p class="prato__nota">A foto mostra três guirlandas.</p>' +
      precoHTML(p) + acaoHTML(p) +
      '</div></article>';
  }
  function blocoTravessa(p, i) {
    var mods = ['a', 'b', 'c', 'd', 'e', 'd', 'e'];
    var sizes = i === 0 ? '(min-width: 1024px) 56vw, 100vw' : '(min-width: 1024px) 34vw, 100vw';
    return '<article class="travessa travessa--' + (mods[i] || 'b') + (p.imagem ? '' : ' travessa--sem-foto') + ' revelar" id="p-' + p.id + '" data-produto="' + p.id + '">' +
      figura(p, sizes) +
      '<div class="prato__texto">' +
      (p.imagem ? '' : '<img class="travessa__orn" src="assets/decor/azevinho.svg" alt="" width="160" height="110" loading="lazy">') +
      (p.rotulo ? '<p class="sobretitulo">' + esc(p.rotulo) + '</p>' : '') +
      nomeHTML(p) + descHTML(p) +
      (p.imagem ? '' : '<p class="prato__nota">Ainda sem foto no cardápio.</p>') +
      miniaturas(p, 'Outros ângulos', 1) +
      precoHTML(p) + acaoHTML(p) +
      '</div></article>';
  }

  function renderCatalogo() {
    var grupos = {};
    C.produtos.forEach(function (p) {
      if (p.disponivel === false || p.derivadoDe) return; // indisponível ou variante: não vira bloco próprio
      (grupos[p.categoria] = grupos[p.categoria] || []).push(p);
    });
    var fab = { tortas: blocoTorta, rabanadas: blocoRabanada, guirlandas: blocoGuirlanda, travessas: blocoTravessa };
    C.categorias.forEach(function (cat) {
      var alvo = $('[data-lista="' + cat.id + '"]');
      if (!alvo) return;
      var lista = grupos[cat.id] || [];
      if (!lista.length) { // categoria sem produtos: esconde a seção e o link
        var sec = document.getElementById(cat.ancora);
        if (sec) sec.hidden = true;
        $$('a[href="#' + cat.ancora + '"]').forEach(function (a) { a.parentNode.hidden = true; });
        return;
      }
      alvo.innerHTML = lista.map(function (p, i) { return fab[cat.id](p, i); }).join('');
    });
  }

  /* Controle de quantidade + ação, atualizado a cada mudança */
  function stepperHTML(p, valor, contexto, emSelecao) {
    var base = contexto + ':' + p.id;
    var nome = esc(p.nome);
    return '<div class="stepper">' +
      '<button type="button" class="stepper__btn" data-menos="' + p.id + '" data-ctx="' + contexto + '" data-foco="' + base + ':menos" aria-label="Diminuir quantidade: ' + nome + '"' + (valor <= 1 ? ' disabled' : '') + '><svg aria-hidden="true"><use href="#ic-menos"/></svg></button>' +
      '<input class="stepper__input" type="number" inputmode="numeric" min="1" max="' + MAX + '" step="1" value="' + valor + '" data-qtd="' + p.id + '" data-ctx="' + contexto + '" data-foco="' + base + ':input" aria-label="Quantidade: ' + nome + '"' + (emSelecao ? '' : '') + '>' +
      '<button type="button" class="stepper__btn" data-mais="' + p.id + '" data-ctx="' + contexto + '" data-foco="' + base + ':mais" aria-label="Aumentar quantidade: ' + nome + '"' + (valor >= MAX ? ' disabled' : '') + '><svg aria-hidden="true"><use href="#ic-mais"/></svg></button>' +
      '</div>';
  }

  function statusFaixa(p, q) {
    if (!p.faixas || p.faixas.length < 2) return '';
    var prox = P.proximaFaixa(p, q);
    var unit = P.precoUnitario(p, q);
    if (!prox) return 'Preço de ' + brl(unit) + ' aplicado a todas as unidades.';
    return 'Com mais ' + prox.faltam + (prox.faltam === 1 ? ' unidade' : ' unidades') + ', cada uma sai por ' + brl(prox.centavos) + '.';
  }

  function renderAcoes() {
    $$('[data-acao]').forEach(function (el) {
      var id = el.getAttribute('data-acao');
      var p = porId[id];
      var naSelecao = id in itens;
      var q = naSelecao ? itens[id] : (locais[id] || 1);
      var comPreco = P.temPreco(p);
      var html = '<div class="acao__linha">' + stepperHTML(p, q, 'cartao', naSelecao);
      if (naSelecao) {
        html += '<button type="button" class="btn btn--marcado" data-abrir-selecao data-foco="cartao:' + id + ':ver" aria-haspopup="dialog" aria-controls="gaveta">' +
          '<span class="check" aria-hidden="true"></span>' + (comPreco ? 'Na seleção' : 'Interesse guardado') + '</button>';
      } else {
        html += '<button type="button" class="btn btn--acao" data-adicionar="' + id + '" data-foco="cartao:' + id + ':add">' +
          (comPreco ? 'Adicionar' : 'Guardar interesse') + '</button>';
      }
      html += '</div><div class="acao__info">';
      var partes = [];
      if (comPreco) {
        var grupoQ = q;
        if (p.faixaGrupo && C.regras.faixaPorGrupo !== false) {
          grupoQ = 0;
          C.produtos.forEach(function (o) {
            if (o.faixaGrupo === p.faixaGrupo) grupoQ += (o.id === id ? q : (itens[o.id] || 0));
          });
        }
        var unit = P.precoUnitario(p, grupoQ);
        if (q > 1 || naSelecao) partes.push('<span class="acao__subtotal">Subtotal <strong>' + brl(unit * q) + '</strong></span>');
        if (!p.derivadoDe) {
          var sf = statusFaixa(p, grupoQ);
          if (sf) partes.push('<span class="acao__faixa">' + sf + '</span>');
          marcarDegrau(id, grupoQ);
        }
      } else if (!p.derivadoDe) {
        partes.push('<span class="acao__faixa">Fica fora do total; o valor vem na confirmação.</span>');
      }
      html += partes.join('');
      if (naSelecao) html += '<button type="button" class="link acao__remover" data-remover="' + id + '" data-foco="cartao:' + id + ':rem">Remover</button>';
      html += '</div>';
      el.innerHTML = html;
      el.closest('[data-produto]').classList.toggle('na-selecao', naSelecao);
    });
    // produtos com variantes: um status de faixa e um destaque para o grupo todo
    C.produtos.forEach(function (p) {
      if (!temVariantes(p)) return;
      var vs = variantesDe(p);
      var bloco = document.getElementById('p-' + p.id);
      if (bloco) bloco.classList.toggle('na-selecao', vs.some(function (d) { return d.id in itens; }));
      var st = $('[data-faixa-status="' + p.id + '"]');
      if (st && p.faixas) {
        var gq = 0;
        C.produtos.forEach(function (o) { if (p.faixaGrupo && o.faixaGrupo === p.faixaGrupo) gq += itens[o.id] || 0; });
        st.textContent = gq ? gq + (gq === 1 ? ' unidade' : ' unidades') + ' na seleção. ' + statusFaixa(p, gq) : 'Os sabores somam juntos para chegar às 10 unidades.';
        marcarDegrau(p.id, Math.max(1, gq));
      }
    });
  }
  function marcarDegrau(id, q) {
    var bloco = document.getElementById('p-' + id);
    if (!bloco) return;
    $$('[data-faixa-min]', bloco).forEach(function (d) {
      var min = +d.getAttribute('data-faixa-min');
      var maxA = d.getAttribute('data-faixa-max');
      var max = maxA ? +maxA : Infinity;
      d.classList.toggle('ativo', q >= min && q <= max);
    });
  }

  /* ---------- Gaveta da seleção ---------- */
  var gaveta = $('#gaveta');
  var gavetaCorpo = $('[data-gaveta-corpo]');
  var gavetaRodape = $('[data-gaveta-rodape]');
  var confirmandoLimpeza = false;

  function miniFoto(p) {
    var im = p.imagem && C.imagens[p.imagem];
    if (!im) return '<span class="mini-sem-foto" aria-hidden="true"><img src="assets/decor/azevinho.svg" alt="" width="160" height="110"></span>';
    return '<img src="assets/img/' + p.imagem + '-160.webp" width="' + im.w + '" height="' + im.h + '" alt="" loading="lazy" decoding="async">';
  }


  function renderGaveta() {
    var r = resumo();
    if (!r.quantidadeItens) {
      gavetaCorpo.innerHTML = '<div class="sel-vazia">' +
        '<svg class="sel-vazia__orn" aria-hidden="true"><use href="#orn-estrela"/></svg>' +
        '<p class="sel-vazia__titulo">Sua seleção está vazia.</p>' +
        '<p>Adicione tortas e rabanadas, ou guarde interesse nos itens sob consulta.</p>' +
        '<a class="btn btn--primario" href="#tortas" data-ir-cardapio data-foco="gaveta:explorar">Explorar cardápio</a></div>';
      gavetaRodape.innerHTML = '';
      gavetaRodape.hidden = true;
      return;
    }
    gavetaRodape.hidden = false;
    var html = '';
    if (r.comPreco.length) {
      html += '<section class="lista-sel" aria-labelledby="sel-preco"><h3 id="sel-preco" class="lista-sel__titulo">Com preço</h3><ul>';
      r.comPreco.forEach(function (l) {
        var p = l.produto;
        var detalhe = brl(l.unitarioCentavos) + '/' + (p.unidade || 'un.');
        if (l.faixaAplicada) detalhe += ' · preço de ' + faixaMinima(l) + '+ aplicado';
        else if (l.proxima) detalhe += ' · com mais ' + l.proxima.faltam + ', ' + brl(l.proxima.centavos) + ' cada';
        html += '<li class="linha-sel">' + miniFoto(p) +
          '<div class="linha-sel__info"><p class="linha-sel__nome">' + esc(p.nome) + '</p>' +
          '<p class="linha-sel__detalhe' + (l.faixaAplicada ? ' ok' : '') + '">' + detalhe + '</p>' +
          '<div class="linha-sel__ctrl">' + stepperHTML(p, l.quantidade, 'gaveta', true) +
          '<button type="button" class="link" data-remover="' + p.id + '" data-foco="gaveta:' + p.id + ':rem" aria-label="Remover ' + esc(p.nome) + '">Remover</button></div></div>' +
          '<p class="linha-sel__valor">' + brl(l.linhaCentavos) + '</p></li>';
      });
      html += '</ul>';
      if (r.economiaCentavos > 0) html += '<p class="economia">Economia com as faixas de quantidade <span>− ' + brl(r.economiaCentavos) + '</span></p>';
      html += '<p class="total"><span>Total dos itens com preço</span><strong>' + brl(r.totalCentavos) + '</strong></p></section>';
    }
    if (r.sobConsulta.length) {
      html += '<section class="lista-sel lista-sel--consulta" aria-labelledby="sel-consulta"><h3 id="sel-consulta" class="lista-sel__titulo">Sob consulta</h3>' +
        '<p class="lista-sel__nota">Interesse guardado. Estes itens não entram no total; o valor vem na confirmação.</p><ul>';
      r.sobConsulta.forEach(function (l) {
        var p = l.produto;
        html += '<li class="linha-sel">' + miniFoto(p) +
          '<div class="linha-sel__info"><p class="linha-sel__nome">' + esc(p.nome) + (p.nomeConfirmado === false ? ' <span class="selo">nome provisório</span>' : '') + '</p>' +
          '<p class="linha-sel__detalhe">Valor sob consulta</p>' +
          '<div class="linha-sel__ctrl">' + stepperHTML(p, l.quantidade, 'gaveta', true) +
          '<button type="button" class="link" data-remover="' + p.id + '" data-foco="gaveta:' + p.id + ':rem" aria-label="Remover ' + esc(p.nome) + '">Remover</button></div></div></li>';
      });
      html += '</ul></section>';
    }
    gavetaCorpo.innerHTML = html;

    var rod = '<p class="gaveta__aviso">Enviar esta lista é um <strong>pedido de confirmação</strong>. Não é uma compra concluída nem um pagamento.</p>';
    if (whatsapp) {
      var msg = P.montarMensagem(r, C);
      rod += '<a class="btn btn--primario btn--largo" href="' + esc(P.linkWhatsapp(whatsapp, msg)) + '" target="_blank" rel="noopener" data-foco="gaveta:whats">Pedir confirmação pelo WhatsApp</a>' +
        '<p class="gaveta__dica">Abre o WhatsApp' + (C.marca.nome ? ' da ' + esc(C.marca.nome) : '') + ' com a lista pronta. Disponibilidade e valores são confirmados na conversa.</p>' +
        '<button type="button" class="btn btn--secundario btn--largo" data-copiar data-foco="gaveta:copiar">Copiar lista</button>';
    } else {
      rod += '<button type="button" class="btn btn--primario btn--largo" data-copiar data-foco="gaveta:copiar">Copiar lista da encomenda</button>' +
        '<p class="gaveta__dica">Cole a lista na conversa com a confeitaria.' + (prototipo ? ' <span class="selo selo--pendente">WhatsApp não configurado</span>' : '') + '</p>';
    }
    rod += '<div class="copia-manual" data-copia-manual hidden><label for="texto-selecao">Não foi possível copiar automaticamente. Selecione o texto abaixo e copie:</label><textarea id="texto-selecao" readonly rows="8"></textarea></div>';
    rod += '<button type="button" class="link gaveta__limpar" data-limpar data-foco="gaveta:limpar">' + (confirmandoLimpeza ? 'Confirmar: limpar toda a seleção' : 'Limpar seleção') + '</button>';
    gavetaRodape.innerHTML = rod;
  }
  function faixaMinima(l) {
    var fs = l.produto.faixas.slice().sort(function (a, b) { return b.minimo - a.minimo; });
    for (var i = 0; i < fs.length; i++) if (l.quantidadeGrupo >= fs[i].minimo) return fs[i].minimo;
    return 1;
  }

  var ultimoGatilho = null;
  function abrirGaveta(gatilho) {
    ultimoGatilho = gatilho || document.activeElement;
    confirmandoLimpeza = false;
    renderGaveta();
    if (typeof gaveta.showModal === 'function') {
      if (!gaveta.open) gaveta.showModal();
    } else {
      gaveta.setAttribute('open', '');
    }
    document.documentElement.classList.add('travado');
    requestAnimationFrame(function () { gaveta.classList.add('aberta'); });
    var foco = $('.btn-icone[data-fechar]', gaveta);
    if (foco) foco.focus();
  }
  function fecharDialogo(dlg, depois) {
    dlg.classList.remove('aberta');
    var fim = function () {
      if (dlg.open && typeof dlg.close === 'function') dlg.close();
      else dlg.removeAttribute('open');
      if (!$('dialog[open]')) document.documentElement.classList.remove('travado');
      if (depois) depois();
    };
    if (reduzMovimento) fim(); else setTimeout(fim, 280);
  }
  function fecharGaveta(depois) {
    fecharDialogo(gaveta, function () {
      if (ultimoGatilho && document.body.contains(ultimoGatilho)) ultimoGatilho.focus();
      if (depois) depois();
    });
  }
  gaveta.addEventListener('cancel', function (e) { e.preventDefault(); fecharGaveta(); });
  gaveta.addEventListener('click', function (e) { if (e.target === gaveta) fecharGaveta(); });

  /* ---------- Copiar lista ---------- */
  function copiar() {
    var msg = P.montarMensagem(resumo(), C);
    var ok = function () { mostrarAviso('Lista copiada. É só colar na conversa.'); anunciar('Lista copiada para a área de transferência.'); };
    var manual = function () {
      var box = $('[data-copia-manual]');
      if (!box) return;
      box.hidden = false;
      var ta = $('textarea', box);
      ta.value = msg;
      ta.focus();
      ta.select();
      anunciar('Não foi possível copiar automaticamente. O texto está selecionado para cópia manual.');
    };
    var legado = function () {
      try {
        var ta = document.createElement('textarea');
        ta.value = msg;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.opacity = '0'; ta.style.top = '0';
        gaveta.appendChild(ta);
        ta.select();
        var feito = document.execCommand && document.execCommand('copy');
        gaveta.removeChild(ta);
        if (feito) ok(); else manual();
      } catch (e) { manual(); }
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(msg).then(ok, legado);
    } else {
      legado();
    }
  }

  /* ---------- Galeria ---------- */
  var galeria = $('#galeria');
  var gImg = $('[data-galeria-img]');
  var gLeg = $('[data-galeria-legenda]');
  var gCont = $('[data-galeria-contagem]');
  var gLista = [], gIdx = 0, gProduto = null, gGatilho = null;

  function mostrarFoto(i) {
    gIdx = (i + gLista.length) % gLista.length;
    var chave = gLista[gIdx];
    var im = C.imagens[chave];
    gImg.removeAttribute('src');
    gImg.width = im.w; gImg.height = im.h;
    gImg.srcset = srcset(chave, 'webp');
    gImg.sizes = '(min-width: 900px) 80vw, 100vw';
    gImg.src = 'assets/img/' + chave + '-' + im.larguras[im.larguras.length - 1] + '.webp';
    gImg.alt = im.alt;
    gLeg.textContent = gProduto.nome + (gProduto.nomeConfirmado === false ? ' (nome provisório)' : '');
    gCont.textContent = gLista.length > 1 ? (gIdx + 1) + ' de ' + gLista.length : '';
    galeria.classList.toggle('unica', gLista.length < 2);
    if (gLista.length > 1) anunciar('Foto ' + (gIdx + 1) + ' de ' + gLista.length + ': ' + im.alt);
  }
  function abrirGaleria(id, i, gatilho) {
    gProduto = porId[id];
    gLista = fotosDo(gProduto);
    gGatilho = gatilho;
    mostrarFoto(i || 0);
    if (typeof galeria.showModal === 'function') galeria.showModal(); else galeria.setAttribute('open', '');
    document.documentElement.classList.add('travado');
    requestAnimationFrame(function () { galeria.classList.add('aberta'); });
    $('.galeria__fechar', galeria).focus();
  }
  function fecharGaleria() {
    fecharDialogo(galeria, function () { if (gGatilho) gGatilho.focus(); });
  }
  galeria.addEventListener('cancel', function (e) { e.preventDefault(); fecharGaleria(); });
  galeria.addEventListener('click', function (e) {
    if (e.target === galeria || e.target.classList.contains('galeria__palco')) fecharGaleria();
  });
  galeria.addEventListener('keydown', function (e) {
    if (gLista.length < 2) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); mostrarFoto(gIdx + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); mostrarFoto(gIdx - 1); }
  });
  (function toque() {
    var x0 = null, y0 = null;
    galeria.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
    galeria.addEventListener('pointerup', function (e) {
      if (x0 === null || gLista.length < 2) return;
      var dx = e.clientX - x0, dy = e.clientY - y0;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) mostrarFoto(gIdx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  })();

  /* ---------- Eventos (delegação) ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('button, a');
    if (!t) return;
    var id;

    if (t.hasAttribute('data-fechar')) {
      if (t.closest('#gaveta')) fecharGaveta(); else if (t.closest('#galeria')) fecharGaleria();
      return;
    }
    if (t.hasAttribute('data-galeria-ant')) { mostrarFoto(gIdx - 1); return; }
    if (t.hasAttribute('data-galeria-prox')) { mostrarFoto(gIdx + 1); return; }
    if ((id = t.getAttribute('data-abrir-galeria'))) { abrirGaleria(id, +t.getAttribute('data-indice') || 0, t); return; }

    if (t.hasAttribute('data-abrir-selecao')) {
      if (gaveta.open) return;
      abrirGaveta(t); return;
    }
    if (t.hasAttribute('data-ir-cardapio')) {
      e.preventDefault();
      fecharGaveta(function () { irPara('tortas'); });
      return;
    }
    if ((id = t.getAttribute('data-adicionar'))) {
      adicionar(id, locais[id] || 1);
      restaurarFoco('cartao:' + id + ':ver');
      return;
    }
    if ((id = t.getAttribute('data-remover'))) {
      var naGaveta = !!t.closest('#gaveta');
      remover(id);
      if (naGaveta) {
        var prox = $('[data-foco^="gaveta:"]', gaveta) || $('.btn-icone[data-fechar]', gaveta);
        if (prox) prox.focus();
      } else {
        restaurarFoco('cartao:' + id + ':add');
      }
      return;
    }
    if ((id = t.getAttribute('data-mais')) || (id = t.getAttribute('data-menos'))) {
      var delta = t.hasAttribute('data-mais') ? 1 : -1;
      var atual = id in itens ? itens[id] : (locais[id] || 1);
      var novo = Math.max(1, Math.min(MAX, atual + delta));
      var foco = t.getAttribute('data-foco');
      if (id in itens) definirQuantidade(id, novo);
      else { locais[id] = novo; renderAcoes(); }
      restaurarFoco(foco, delta > 0 ? ':mais' : ':menos');
      return;
    }
    if (t.hasAttribute('data-copiar')) { copiar(); return; }
    if (t.hasAttribute('data-limpar')) {
      if (!confirmandoLimpeza) {
        confirmandoLimpeza = true; renderGaveta(); restaurarFoco('gaveta:limpar');
        anunciar('Toque de novo para confirmar a limpeza da seleção.');
      } else {
        confirmandoLimpeza = false; limpar(); restaurarFoco('gaveta:explorar');
      }
      return;
    }
  });

  /* Digitação direta da quantidade: aplica ao confirmar (change) */
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el.matches || !el.matches('[data-qtd]')) return;
    var id = el.getAttribute('data-qtd');
    var n = P.normalizarQuantidade(el.value, MAX);
    var foco = el.getAttribute('data-foco');
    if (n === null) {
      el.value = id in itens ? itens[id] : (locais[id] || 1);
      anunciar('Quantidade inválida. Use um número inteiro a partir de 1.');
      return;
    }
    if (id in itens) definirQuantidade(id, n);
    else { locais[id] = n; renderAcoes(); }
    restaurarFoco(foco);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.matches && e.target.matches('[data-qtd]')) {
      e.target.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  function restaurarFoco(chave, fallbackSufixo) {
    if (!chave) return;
    var el = $('[data-foco="' + chave + '"]');
    if (el && el.disabled && fallbackSufixo) {
      var alt = chave.replace(/:(mais|menos)$/, fallbackSufixo === ':mais' ? ':menos' : ':mais');
      el = $('[data-foco="' + chave.replace(/:(mais|menos)$/, ':input') + '"]') || $('[data-foco="' + alt + '"]');
    }
    if (el) el.focus();
  }

  /* ---------- Atualização geral ---------- */
  var barra = $('[data-barra]');
  function atualizarTudo() {
    var r = resumo();
    var focoAntes = document.activeElement && document.activeElement.getAttribute && document.activeElement.getAttribute('data-foco');
    renderAcoes();
    if (gaveta.open) {
      renderGaveta();
    }
    if (focoAntes) restaurarFoco(focoAntes);

    $$('[data-contador]').forEach(function (el) {
      el.textContent = r.unidades > 99 ? '99+' : r.unidades;
      el.classList.toggle('zero', !r.unidades);
    });
    $$('[data-contador-sr]').forEach(function (el) {
      el.textContent = r.quantidadeItens ? ', ' + r.unidades + (r.unidades === 1 ? ' unidade' : ' unidades') : ', vazia';
    });
    if (r.quantidadeItens) {
      var linha2 = [r.unidades + ' un.'];
      if (r.sobConsulta.length) linha2.push(r.sobConsulta.length + ' sob consulta');
      $('[data-barra-resumo]').innerHTML = '<strong>' + (r.comPreco.length ? brl(r.totalCentavos) : 'Sua seleção') + '</strong>' +
        '<span>' + linha2.join(' · ') + '</span>';
      barra.hidden = false;
      document.body.classList.add('com-barra');
    } else {
      barra.hidden = true;
      document.body.classList.remove('com-barra');
    }
  }

  /* ---------- Conteúdo dependente da configuração ---------- */
  function renderConfig() {
    $$('[data-so-prototipo]').forEach(function (el) { el.hidden = !prototipo; });

    if (C.marca && presente(C.marca.nome)) {
      $$('[data-marca-nome]').forEach(function (el) { el.textContent = C.marca.nome; el.hidden = false; });
      document.title = 'Natal à Mesa · ' + C.marca.nome + ' — Cardápio de Natal ' + C.campanha.ano;
    }
    $$('[data-marca-slogan]').forEach(function (el) {
      if (C.marca && presente(C.marca.slogan)) el.textContent = C.marca.slogan.replace(/\.$/, '');
      else el.hidden = true;
    });
    $$('[data-whatsapp-link]').forEach(function (el) {
      if (whatsapp) { el.href = 'https://wa.me/' + whatsapp; el.hidden = false; } else el.hidden = true;
    });

    // Fatos do hero, derivados dos preços confirmados
    var fatos = [];
    var tortas = C.produtos.filter(function (p) { return p.categoria === 'tortas' && P.temPreco(p); });
    if (tortas.length) {
      var min = Math.min.apply(null, tortas.map(function (p) { return p.precoCentavos; }));
      fatos.push('<li><span>Tortas</span> a partir de ' + brl(min) + '</li>');
    }
    var rab = C.produtos.filter(function (p) { return p.categoria === 'rabanadas' && p.faixas; });
    if (rab.length) {
      var menor = Infinity, minimo = 0;
      rab.forEach(function (p) { p.faixas.forEach(function (f) { if (f.centavos < menor) { menor = f.centavos; minimo = f.minimo; } }); });
      fatos.push('<li><span>Rabanadas</span> a partir de ' + brl(menor) + '/un. com ' + minimo + ' ou mais</li>');
    }
    if (C.logistica && presente(C.logistica.prazoEncomenda)) fatos.push('<li><span>' + esc(C.logistica.prazoEncomenda) + '</span></li>');
    $('[data-hero-fatos]').innerHTML = fatos.join('');

    // Passo de envio
    if (whatsapp) $('[data-passo-envio]').textContent = 'Envie a seleção pelo WhatsApp com um toque. A mensagem já sai pronta.';

    // Logística
    var rotulos = { prazoEncomenda: 'Prazo', retirada: 'Retirada', entrega: 'Entrega', endereco: 'Endereço', pagamento: 'Pagamento' };
    var dl = '';
    Object.keys(rotulos).forEach(function (k) {
      if (C.logistica && presente(C.logistica[k])) dl += '<dt>' + rotulos[k] + '</dt><dd>' + esc(C.logistica[k]) + '</dd>';
    });
    if (dl) { $('[data-logistica-lista]').innerHTML = dl; $('[data-logistica]').hidden = false; }

    // Contato
    var ct = '';
    if (whatsapp) ct += '<li><a href="https://wa.me/' + whatsapp + '" target="_blank" rel="noopener">WhatsApp ' + esc(C.contato.whatsappExibicao || '') + '</a></li>';
    if (C.contato && /^https:\/\//.test(C.contato.instagram || '')) ct += '<li><a href="' + esc(C.contato.instagram) + '" target="_blank" rel="noopener">Instagram ' + esc(C.contato.instagramExibicao || '') + '</a></li>';
    if (C.contato && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(C.contato.email || '')) ct += '<li><a href="mailto:' + esc(C.contato.email) + '">' + esc(C.contato.email) + '</a></li>';
    if (C.logistica && presente(C.logistica.endereco)) ct += '<li><a href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(C.logistica.endereco) + '" target="_blank" rel="noopener">Ver endereço no mapa</a></li>';
    if (ct) { $('[data-contato-lista]').innerHTML = ct; $('[data-contato]').hidden = false; }

    if (prototipo) renderPendencias();
  }

  function renderPendencias() {
    var pend = [];
    if (!presente(C.marca.nome)) pend.push('Nome da marca');
    if (!presente(C.marca.logotipo)) pend.push('Logotipo oficial (por enquanto, o nome em letra cursiva)');
    if (!whatsapp) pend.push(C.contato.whatsapp ? 'WhatsApp em formato inválido (use só dígitos com DDI e DDD)' : 'WhatsApp para encomendas');
    if (!presente(C.contato.email)) pend.push('E-mail comercial');
    var rot = { retirada: 'Retirada', entrega: 'Entrega', endereco: 'Endereço', pagamento: 'Formas de pagamento' };
    Object.keys(rot).forEach(function (k) { if (!presente(C.logistica[k])) pend.push(rot[k]); });
    if (!presente(C.logistica.prazoEncomenda)) pend.push('Prazo para as encomendas de Natal');
    var semPreco = C.produtos.filter(function (p) { return !P.temPreco(p) && !p.derivadoDe; }).map(function (p) { return p.nome; });
    if (semPreco.length) pend.push('Valores: ' + semPreco.join(', '));
    var prov = C.produtos.filter(function (p) { return p.nomeConfirmado === false; }).map(function (p) { return p.nome; });
    if (prov.length) pend.push('Nomes e tamanhos definitivos das travessas (provisórios: ' + prov.join(', ') + ')');
    pend.push('Opções de recheio da guirlanda (tabela citada pela confeitaria)');
    var semFoto = C.produtos.filter(function (p) { return !p.imagem && !p.derivadoDe; }).map(function (p) { return p.nome; });
    if (semFoto.length) pend.push('Fotos: ' + semFoto.join(', '));
    pend.push('Peso, rendimento, ingredientes e alergênicos');
    pend.push('Confirmar se tradicionais e recheadas podem se somar para as 10 unidades (hoje: só os sabores de recheada se somam)');
    $('[data-pendencias-lista]').innerHTML = pend.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  }

  /* ---------- Paralaxe leve (só transform, desligado com movimento reduzido) ---------- */
  function paralaxe() {
    var els = $$('[data-paralaxe]');
    if (reduzMovimento || !els.length) return;
    var pedido = false;
    function aplicar() {
      pedido = false;
      var h = window.innerHeight;
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > h + 200) return;
        var d = (r.top + r.height / 2 - h / 2) * (+el.getAttribute('data-paralaxe'));
        el.style.translate = '0 ' + d.toFixed(1) + 'px';
      });
    }
    window.addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(aplicar); } }, { passive: true });
    aplicar();
  }

  /* ---------- Navegação ---------- */
  var topo = $('#topo');
  function medirTopo() {
    document.documentElement.style.setProperty('--topo-h', topo.offsetHeight + 'px');
  }
  medirTopo();
  if (window.ResizeObserver) new ResizeObserver(medirTopo).observe(topo);
  else window.addEventListener('resize', medirTopo);

  function irPara(ancora) {
    var alvo = document.getElementById(ancora);
    if (!alvo) return;
    alvo.scrollIntoView({ behavior: reduzMovimento ? 'auto' : 'smooth', block: 'start' });
    var h = alvo.querySelector('h2');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }

  var navLinks = $$('.nav__lista a');
  var navLista = $('.nav__lista');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = en.target.id;
        if (id === 'inicio' && navLista.scrollLeft > 0) navLista.scrollTo({ left: 0, behavior: reduzMovimento ? 'auto' : 'smooth' });
        navLinks.forEach(function (a) {
          var ativo = a.getAttribute('href') === '#' + id;
          if (ativo) {
            a.setAttribute('aria-current', 'true');
            if (navLista.scrollWidth > navLista.clientWidth) {
              var alvoX = a.offsetLeft - (navLista.clientWidth - a.offsetWidth) / 2;
              navLista.scrollTo({ left: alvoX, behavior: reduzMovimento ? 'auto' : 'smooth' });
            }
          } else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    $$('[data-secao]').forEach(function (s) { secObs.observe(s); });
  }

  /* ---------- Revelações por rolagem ---------- */
  function revelar() {
    var els = $$('.revelar');
    if (reduzMovimento || !('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('visivel'); });
      return;
    }
    var obs = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visivel'); obs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { obs.observe(el); });
  }

  /* ---------- Inicialização ---------- */
  renderConfig();
  renderCatalogo();
  atualizarTudo();
  revelar();
  paralaxe();
  document.documentElement.classList.add('pronto');

  // Sincroniza entre abas
  window.addEventListener('storage', function (e) {
    if (e.key === CHAVE) { itens = carregar(); atualizarTudo(); }
  });
})();
