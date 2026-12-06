/*
 * Regras de preço e seleção — funções puras, sem DOM.
 * Funciona no navegador (window.NatalPrecos) e no Node (module.exports),
 * o que permite rodar os testes em tests/precos.test.js.
 */
(function (raiz) {
  'use strict';

  var formatador = null;
  function formatarBRL(centavos) {
    if (!formatador) {
      formatador = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
    }
    return formatador.format(centavos / 100);
  }

  /* Converte qualquer entrada em quantidade inteira válida, ou null. */
  function normalizarQuantidade(valor, maximo) {
    var max = maximo || 999;
    if (typeof valor === 'string') valor = valor.trim();
    if (valor === '' || valor === null || valor === undefined) return null;
    var n = Number(valor);
    if (!isFinite(n) || Math.floor(n) !== n) return null;
    if (n < 1) return null;
    return Math.min(n, max);
  }

  function temPreco(produto) {
    return typeof produto.precoCentavos === 'number' && produto.precoCentavos >= 0;
  }

  /* Preço unitário pela quantidade total do grupo de faixa. */
  function precoUnitario(produto, quantidadeGrupo) {
    if (!temPreco(produto)) return null;
    if (!produto.faixas || !produto.faixas.length) return produto.precoCentavos;
    var faixas = produto.faixas.slice().sort(function (a, b) { return b.minimo - a.minimo; });
    for (var i = 0; i < faixas.length; i++) {
      if (quantidadeGrupo >= faixas[i].minimo) return faixas[i].centavos;
    }
    return produto.precoCentavos;
  }

  /* Próxima faixa ainda não atingida (para a mensagem "faltam N"). */
  function proximaFaixa(produto, quantidadeGrupo) {
    if (!produto.faixas || !produto.faixas.length) return null;
    var faixas = produto.faixas.slice().sort(function (a, b) { return a.minimo - b.minimo; });
    for (var i = 0; i < faixas.length; i++) {
      if (faixas[i].minimo > quantidadeGrupo) {
        return { minimo: faixas[i].minimo, centavos: faixas[i].centavos, faltam: faixas[i].minimo - quantidadeGrupo };
      }
    }
    return null;
  }

  function faixaBase(produto) {
    if (!produto.faixas || !produto.faixas.length) return null;
    return produto.faixas.slice().sort(function (a, b) { return a.minimo - b.minimo; })[0];
  }

  /*
   * Calcula a seleção.
   * itens: { idProduto: quantidade }  (ordem de inserção preservada)
   * produtos: lista do catálogo
   * regras: { faixaPorGrupo: boolean }
   */
  function calcularSelecao(itens, produtos, regras) {
    var porId = {};
    produtos.forEach(function (p) { porId[p.id] = p; });
    var agrupar = !regras || regras.faixaPorGrupo !== false;

    var totaisGrupo = {};
    Object.keys(itens).forEach(function (id) {
      var p = porId[id];
      if (!p) return;
      var g = agrupar && p.faixaGrupo ? p.faixaGrupo : id;
      totaisGrupo[g] = (totaisGrupo[g] || 0) + itens[id];
    });

    var comPreco = [], sobConsulta = [], total = 0, unidades = 0, economia = 0;
    Object.keys(itens).forEach(function (id) {
      var p = porId[id];
      if (!p) return;
      var q = itens[id];
      unidades += q;
      if (!temPreco(p)) {
        sobConsulta.push({ id: id, produto: p, quantidade: q });
        return;
      }
      var g = agrupar && p.faixaGrupo ? p.faixaGrupo : id;
      var qg = totaisGrupo[g];
      var unit = precoUnitario(p, qg);
      var linha = unit * q;
      var base = faixaBase(p);
      var desconto = base && unit < base.centavos ? (base.centavos - unit) * q : 0;
      total += linha;
      economia += desconto;
      comPreco.push({
        id: id, produto: p, quantidade: q, quantidadeGrupo: qg,
        unitarioCentavos: unit, linhaCentavos: linha,
        faixaAplicada: !!(base && unit < base.centavos),
        descontoCentavos: desconto,
        proxima: proximaFaixa(p, qg)
      });
    });

    return {
      comPreco: comPreco, sobConsulta: sobConsulta,
      totalCentavos: total, economiaCentavos: economia,
      unidades: unidades, quantidadeItens: comPreco.length + sobConsulta.length
    };
  }

  /* WhatsApp válido: apenas dígitos, 10 a 15 (padrão E.164 sem "+"). */
  function whatsappValido(numero) {
    if (typeof numero !== 'string') return false;
    return /^\d{10,15}$/.test(numero);
  }

  function nomeExibicao(p) {
    return p.nomeConfirmado === false ? p.nome + ' (nome provisório)' : p.nome;
  }

  /* Mensagem em português para WhatsApp ou cópia. */
  /* Mensagem para o WhatsApp: curta, agrupada por categoria, com o total em destaque.
     *texto* vira negrito no WhatsApp. Cada item mostra só a quantidade, o nome e o valor final. */
  function montarMensagem(resumo, config) {
    var titulo = (config && config.campanha && config.campanha.titulo) || 'Natal';
    var marca = config && config.marca && config.marca.nome;
    var cats = (config && config.categorias) || [];
    var l = [];
    l.push((marca ? 'Olá, ' + marca + '!' : 'Olá!') + ' 🎄');
    l.push('Quero fazer uma encomenda da coleção *' + titulo + '*:');

    var todos = resumo.comPreco.concat(resumo.sobConsulta);
    var grupos = cats.map(function (c) { return { id: c.id, titulo: c.titulo }; });
    grupos.push({ id: null, titulo: 'Outros' });
    grupos.forEach(function (g) {
      var itens = todos.filter(function (it) {
        var cat = it.produto.categoria;
        return g.id ? cat === g.id : !cats.some(function (c) { return c.id === cat; });
      });
      if (!itens.length) return;
      l.push('');
      l.push('*' + g.titulo.toUpperCase() + '*');
      itens.forEach(function (it) {
        var nome = it.produto.nomeMensagem || nomeExibicao(it.produto);
        var txt = '• ' + it.quantidade + 'x ' + nome + ': ';
        if (typeof it.linhaCentavos === 'number') {
          txt += formatarBRL(it.linhaCentavos);
          if (it.faixaAplicada) txt += ' (' + formatarBRL(it.unitarioCentavos) + ' cada)';
        } else {
          txt += 'valor a consultar';
        }
        l.push(txt);
      });
    });

    if (resumo.comPreco.length) {
      l.push('');
      l.push('*Total: ' + formatarBRL(resumo.totalCentavos) + '*' + (resumo.sobConsulta.length ? ' (+ itens a consultar)' : ''));
    }
    l.push('');
    l.push('Retirada ou entrega: a combinar.');
    l.push('Fico no aguardo da confirmação!');
    return l.join('\n');
  }

  function faixaAtingida(it) {
    var fs = it.produto.faixas.slice().sort(function (a, b) { return b.minimo - a.minimo; });
    for (var i = 0; i < fs.length; i++) if (it.quantidadeGrupo >= fs[i].minimo) return fs[i].minimo;
    return 1;
  }

  function linkWhatsapp(numero, mensagem) {
    if (!whatsappValido(numero)) return null;
    return 'https://wa.me/' + numero + '?text=' + encodeURIComponent(mensagem);
  }

  /* Valida a seleção salva contra o catálogo atual. */
  function sanitizarSelecao(bruto, produtos, versao, maximo) {
    var limpo = {};
    if (!bruto || typeof bruto !== 'object' || bruto.v !== versao || !bruto.itens || typeof bruto.itens !== 'object') {
      return limpo;
    }
    var ids = {};
    produtos.forEach(function (p) { ids[p.id] = true; });
    Object.keys(bruto.itens).forEach(function (id) {
      if (!ids[id]) return;
      var q = normalizarQuantidade(bruto.itens[id], maximo);
      if (q !== null) limpo[id] = q;
    });
    return limpo;
  }

  var api = {
    formatarBRL: formatarBRL,
    normalizarQuantidade: normalizarQuantidade,
    temPreco: temPreco,
    precoUnitario: precoUnitario,
    proximaFaixa: proximaFaixa,
    faixaBase: faixaBase,
    calcularSelecao: calcularSelecao,
    whatsappValido: whatsappValido,
    montarMensagem: montarMensagem,
    linkWhatsapp: linkWhatsapp,
    sanitizarSelecao: sanitizarSelecao
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else raiz.NatalPrecos = api;
})(typeof window !== 'undefined' ? window : this);
