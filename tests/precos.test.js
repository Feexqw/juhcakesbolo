/* Rode com: node tests/precos.test.js */
'use strict';
var assert = require('assert');
var vm = require('vm');
var fs = require('fs');
var path = require('path');
var P = require('../js/precos.js');
var ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/catalogo.js'), 'utf8'), ctx);
var C = ctx.window.NatalConfig;
var ok = 0;
function t(nome, fn) { fn(); ok++; console.log('✔ ' + nome); }
function total(itens) { return P.calcularSelecao(itens, C.produtos, C.regras).totalCentavos; }
var T = 'rabanada-tradicional', R = 'rabanada-recheada';

t('tradicional 9 = R$ 63,00', function () { assert.strictEqual(total({ [T]: 9 }), 6300); });
t('tradicional 10 = R$ 65,00', function () { assert.strictEqual(total({ [T]: 10 }), 6500); });
t('tradicional 11 = R$ 71,50', function () { assert.strictEqual(total({ [T]: 11 }), 7150); });
t('recheada 9 = R$ 117,00', function () { assert.strictEqual(total({ [R]: 9 }), 11700); });
t('recheada 10 = R$ 120,00', function () { assert.strictEqual(total({ [R]: 10 }), 12000); });
t('recheada 11 = R$ 132,00', function () { assert.strictEqual(total({ [R]: 11 }), 13200); });
t('10 trad + 10 rech = R$ 185,00', function () { assert.strictEqual(total({ [T]: 10, [R]: 10 }), 18500); });
t('5 trad + 5 rech = R$ 100,00 (categorias não se somam)', function () { assert.strictEqual(total({ [T]: 5, [R]: 5 }), 10000); });
t('10 → 9 restaura tarifa normal', function () {
  assert.strictEqual(total({ [T]: 10 }), 6500); assert.strictEqual(total({ [T]: 9 }), 6300);
});
t('tortas com preço fixo', function () {
  assert.strictEqual(total({ 'torta-cookie-nutella': 1, 'torta-cheesecake-frutas-vermelhas': 1, 'torta-raffaello': 2 }), 18000 + 18000 + 36000);
});
t('itens sob consulta ficam fora do total', function () {
  var r = P.calcularSelecao({ 'travessa-maracuja': 2, 'travessa-limao': 1, [T]: 10 }, C.produtos, C.regras);
  assert.strictEqual(r.totalCentavos, 6500);
  assert.strictEqual(r.sobConsulta.length, 2);
  assert.strictEqual(r.comPreco.length, 1);
});
t('economia por faixa', function () {
  var r = P.calcularSelecao({ [T]: 10, [R]: 10 }, C.produtos, C.regras);
  assert.strictEqual(r.economiaCentavos, 500 + 1000);
});
t('faltam N para a faixa', function () {
  var r = P.calcularSelecao({ [T]: 7 }, C.produtos, C.regras);
  assert.deepStrictEqual(r.comPreco[0].proxima, { minimo: 10, centavos: 650, faltam: 3 });
});
t('formatação BRL', function () {
  assert.strictEqual(P.formatarBRL(7150).replace(/\s/g, ' '), 'R$ 71,50');
});
t('quantidades inválidas são rejeitadas', function () {
  [0, -1, 1.5, 'abc', '', null, undefined, NaN, Infinity, '2.5', '-3'].forEach(function (v) {
    assert.strictEqual(P.normalizarQuantidade(v), null, String(v));
  });
  assert.strictEqual(P.normalizarQuantidade('12'), 12);
  assert.strictEqual(P.normalizarQuantidade(5000, 999), 999);
});
t('seleção salva é sanitizada (versão, ids, quantidades)', function () {
  assert.deepStrictEqual(P.sanitizarSelecao({ v: 99, itens: { [T]: 3 } }, C.produtos, 1), {});
  assert.deepStrictEqual(P.sanitizarSelecao('lixo', C.produtos, 1), {});
  assert.deepStrictEqual(P.sanitizarSelecao({ v: 1, itens: { [T]: 3, inexistente: 2, [R]: -4, 'torta-raffaello': 1.2 } }, C.produtos, 1), { [T]: 3 });
});
t('WhatsApp: validação e link', function () {
  assert.strictEqual(P.whatsappValido(null), false);
  assert.strictEqual(P.whatsappValido('+55 21 99999-9999'), false);
  assert.strictEqual(P.whatsappValido('5521999999999'), true);
  var msg = P.montarMensagem(P.calcularSelecao({ [T]: 10 }, C.produtos, C.regras), C);
  var link = P.linkWhatsapp('5521999999999', msg);
  assert.ok(link.indexOf('https://wa.me/5521999999999?text=') === 0);
  assert.strictEqual(decodeURIComponent(link.split('?text=')[1]), msg);
  assert.strictEqual(P.linkWhatsapp(null, msg), null);
});
t('mensagem cita confirmação e itens sob consulta', function () {
  var msg = P.montarMensagem(P.calcularSelecao({ [T]: 12, 'travessa-limao': 1 }, C.produtos, C.regras), C);
  assert.ok(/• 12x Rabanada tradicional: R\$\s78,00 \(R\$\s6,50 cada\)/.test(msg), msg);
  assert.ok(/R\$\s78,00/.test(msg));
  assert.ok(/valor a consultar/.test(msg));
  assert.ok(/\*RABANADAS\*/.test(msg) && /\*TRAVESSAS\*/.test(msg));
  assert.ok(/\*Total: R\$\s78,00\*/.test(msg));
  assert.ok(/aguardo da confirmação/.test(msg));
  assert.ok(/^Olá, Juh Cakes!/.test(msg));
});
t('catálogo: preços informados, contato real e e-mail/logo pendentes', function () {
  C.produtos.filter(function (p) { return p.categoria === 'travessas'; })
    .forEach(function (p) {
      assert.strictEqual(p.variantes.length, 2, p.id);
      assert.strictEqual(p.variantes[0].precoCentavos, 6500, p.id + ' pequena');
      assert.strictEqual(p.variantes[1].precoCentavos, 13500, p.id + ' grande');
      assert.ok(p.imagem, p.id + ' tem foto');
    });
  var g = C.produtos.filter(function (p) { return p.id === 'guirlandas-colecao'; })[0];
  assert.strictEqual(g.precoCentavos, 12900); assert.strictEqual(g.tamanho, '20 cm'); assert.strictEqual(g.rendimento, 'Serve 15 pessoas');
  assert.strictEqual(C.logistica.prazoEncomenda, 'Encomendas até 22/12');
  assert.ok(P.whatsappValido(C.contato.whatsapp), 'WhatsApp configurado e válido');
  assert.strictEqual(C.contato.email, null);
  assert.strictEqual(C.marca.logotipo, null);
});
t('guirlanda R$ 129,00 entra no total', function () { assert.strictEqual(total({ 'guirlandas-colecao': 2, 'torta-raffaello': 1 }), 25800 + 18000); });
t('sabores de recheada somam na mesma faixa (5 + 5 = R$ 120,00)', function () {
  var rech = C.produtos.filter(function (p) { return p.id === R; })[0];
  var sabores = rech.variantes.map(function (v) { return Object.assign({}, rech, { id: R + '--' + v.id, variantes: [] }); });
  var lista = C.produtos.concat(sabores);
  var r = P.calcularSelecao({ [R + '--doce-de-leite']: 5, [R + '--chocolate']: 5 }, lista, C.regras);
  assert.strictEqual(r.totalCentavos, 12000);
  r = P.calcularSelecao({ [R + '--doce-de-leite']: 5, [R + '--chocolate']: 4 }, lista, C.regras);
  assert.strictEqual(r.totalCentavos, 11700);
  r = P.calcularSelecao({ [R + '--ninho-nutella']: 5, [T]: 5 }, lista, C.regras);
  assert.strictEqual(r.totalCentavos, 6500 + 3500, 'tradicional e recheada não se somam');
});
console.log('\n' + ok + ' testes passaram.');
