"""
Testes de interface no navegador (Playwright + Chrome headless).
Uso:  python3 tests/navegador.py http://localhost:8765/   (ou file:///.../index.html)
"""
import sys, asyncio, re
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
CHROME = sys.argv[2] if len(sys.argv) > 2 else '/usr/bin/google-chrome'
resultados = []

def ok(nome, cond, extra=''):
    resultados.append((nome, bool(cond), extra))
    print(('PASSOU ' if cond else 'FALHOU ') + nome + (f'  [{extra}]' if extra else ''))

def norm(s):
    return re.sub(r'\s+', ' ', s.replace('\xa0', ' ')).strip()

async def total_gaveta(pg):
    el = await pg.query_selector('#gaveta .total strong')
    return norm(await el.inner_text()) if el else None

async def abrir_gaveta(pg):
    await pg.click('.topo [data-abrir-selecao]')
    await pg.wait_for_selector('#gaveta[open]')

async def fechar_gaveta(pg):
    await pg.keyboard.press('Escape')
    await pg.wait_for_timeout(450)

async def definir(pg, pid, q):
    """Define quantidade digitando no campo do cartão (aplica no change)."""
    sel = f'#p-{pid} [data-qtd]'
    await pg.fill(sel, str(q))
    await pg.press(sel, 'Enter')
    await pg.wait_for_timeout(60)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width': 390, 'height': 844})
        await ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
        pg = await ctx.new_page()
        erros = []
        pg.on('console', lambda m: erros.append(m.text) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: erros.append(str(e)))
        pg.on('requestfailed', lambda r: erros.append('falhou: ' + r.url))
        await pg.goto(URL, wait_until='networkidle')
        await pg.evaluate("localStorage.clear()")
        await pg.reload(wait_until='networkidle')

        # --- Faixas de preço: tradicional ---
        T, R = 'rabanada-tradicional', 'rabanada-recheada'
        await pg.click(f'#p-{T} [data-adicionar]')
        for q, esperado in [(9, 'R$ 63,00'), (10, 'R$ 65,00'), (11, 'R$ 71,50'), (9, 'R$ 63,00')]:
            await definir(pg, T, q)
            sub = norm(await pg.inner_text(f'#p-{T} .acao__subtotal'))
            ok(f'tradicional {q} = {esperado} (cartão)', esperado in sub, sub)
        await definir(pg, T, 10)
        ativo = await pg.inner_text(f'#p-{T} .escada__degrau.ativo .escada__qtd')
        ok('degrau "10 ou mais" destacado com 10 un.', '10' in ativo, ativo)
        await abrir_gaveta(pg)
        ok('gaveta: tradicional 10 = R$ 65,00', await total_gaveta(pg) == 'R$ 65,00', await total_gaveta(pg))
        # botão menos dentro da gaveta 10 -> 9 restaura tarifa
        await pg.click(f'#gaveta [data-menos="{T}"]')
        ok('gaveta: 10 → 9 restaura R$ 63,00', await total_gaveta(pg) == 'R$ 63,00', await total_gaveta(pg))
        foco = await pg.evaluate("document.activeElement.getAttribute('data-foco')")
        ok('foco permanece no controle após re-render', foco and foco.startswith('gaveta:' + T), foco)
        await fechar_gaveta(pg)
        ok('Escape fecha a gaveta', not await pg.evaluate("document.getElementById('gaveta').open"))
        foco = await pg.evaluate("document.activeElement.matches('[data-abrir-selecao]')")
        ok('foco volta ao botão que abriu', foco)

        # --- Recheada e combinação ---
        await pg.click(f'#p-{R} [data-adicionar]')
        for q, esperado in [(9, 'R$ 117,00'), (10, 'R$ 120,00'), (11, 'R$ 132,00')]:
            await definir(pg, R, q)
            sub = norm(await pg.inner_text(f'#p-{R} .acao__subtotal'))
            ok(f'recheada {q} = {esperado}', esperado in sub, sub)
        await definir(pg, T, 10); await definir(pg, R, 10)
        await abrir_gaveta(pg)
        ok('10 trad + 10 rech = R$ 185,00', await total_gaveta(pg) == 'R$ 185,00', await total_gaveta(pg))
        econ = norm(await pg.inner_text('#gaveta .economia'))
        ok('economia exibida (R$ 15,00)', 'R$ 15,00' in econ, econ)
        await fechar_gaveta(pg)
        await definir(pg, T, 5); await definir(pg, R, 5)
        await abrir_gaveta(pg)
        ok('5 trad + 5 rech = R$ 100,00 (não somam)', await total_gaveta(pg) == 'R$ 100,00', await total_gaveta(pg))
        await fechar_gaveta(pg)

        # --- Sabores de recheada somam para a faixa ---
        await pg.evaluate("localStorage.clear()"); await pg.reload(wait_until='networkidle')
        for sab in ['doce-de-leite', 'chocolate']:
            await pg.click(f'[data-adicionar="rabanada-recheada--{sab}"]')
            await pg.fill(f'[data-qtd="rabanada-recheada--{sab}"]', '5'); await pg.press(f'[data-qtd="rabanada-recheada--{sab}"]', 'Enter'); await pg.wait_for_timeout(60)
        st = norm(await pg.inner_text('[data-faixa-status="rabanada-recheada"]'))
        ok('5 doce de leite + 5 chocolate aplicam R$ 12,00', '10 unidades' in st and 'R$ 12,00' in st, st)
        await abrir_gaveta(pg)
        ok('gaveta: 5 + 5 sabores = R$ 120,00', await total_gaveta(pg) == 'R$ 120,00', await total_gaveta(pg))
        await fechar_gaveta(pg)
        await pg.click('[data-adicionar="guirlandas-colecao"]')
        await abrir_gaveta(pg)
        ok('guirlanda R$ 129,00 entra no total (R$ 249,00)', await total_gaveta(pg) == 'R$ 249,00', await total_gaveta(pg))
        await fechar_gaveta(pg)
        await pg.evaluate("localStorage.clear()"); await pg.reload(wait_until='networkidle')
        await pg.click(f'#p-{T} [data-adicionar]'); await definir(pg, T, 5)
        await pg.click(f'[data-adicionar="rabanada-recheada--chocolate"]')
        await pg.fill('[data-qtd="rabanada-recheada--chocolate"]', '5'); await pg.press('[data-qtd="rabanada-recheada--chocolate"]', 'Enter'); await pg.wait_for_timeout(60)

        # --- Quantidades inválidas ---
        for v in ['-3', '2.5', '0', 'abc', '']:
            sel = f'#p-{T} [data-qtd]'
            try:
                await pg.fill(sel, v)
            except Exception:
                pass
            await pg.press(sel, 'Enter'); await pg.wait_for_timeout(50)
            val = await pg.input_value(sel)
            ok(f'entrada inválida "{v}" é recusada', val == '5', val)

        # --- Sob consulta ---
        await pg.click('[data-adicionar="travessa-maracuja--1l"]')
        await pg.click('[data-adicionar="travessa-limao--2l"]')
        await abrir_gaveta(pg)
        n_consulta = await pg.locator('#gaveta .lista-sel--consulta .linha-sel').count()
        ok('travessas com preço: nada fica sob consulta', n_consulta == 0, str(n_consulta))
        ok('travessas somam no total (R$ 100 + 65 + 135 = R$ 300,00)', await total_gaveta(pg) == 'R$ 300,00', await total_gaveta(pg))
        href0 = await pg.get_attribute('#gaveta a[href*="wa.me"]', 'href')
        ok('WhatsApp da confeitaria: link wa.me na gaveta', bool(href0) and href0.startswith('https://wa.me/5521965576351?text='), (href0 or '')[:44])
        await pg.click('#gaveta [data-copiar]')
        await pg.wait_for_timeout(300)
        clip = await pg.evaluate("navigator.clipboard.readText()")
        ok('copiar lista: área de transferência recebe a mensagem', 'pedido de confirmação' in clip and 'Torta de maracujá · Pequena (1 litro)' in clip and 'R$' in clip, clip[:60])
        ok('mensagem traz o tamanho da travessa', 'Torta de limão · Grande (2 litros)' in clip)
        await fechar_gaveta(pg)

        # --- Persistência e recarga ---
        await pg.reload(wait_until='networkidle')
        await abrir_gaveta(pg)
        ok('seleção persiste após recarregar', await total_gaveta(pg) == 'R$ 300,00' and await pg.locator('#gaveta .linha-sel').count() == 4)
        # remover
        await pg.click('#gaveta [data-remover="travessa-maracuja--1l"]')
        ok('remover item', await pg.locator('#gaveta .linha-sel').count() == 3)
        # limpar em dois passos
        await pg.click('#gaveta [data-limpar]')
        ok('limpar pede confirmação', 'Confirmar' in await pg.inner_text('#gaveta [data-limpar]'))
        await pg.click('#gaveta [data-limpar]')
        ok('limpar esvazia', await pg.locator('#gaveta .sel-vazia').count() == 1)
        await fechar_gaveta(pg)

        # --- Galeria ---
        await pg.click('#p-travessa-red-velvet .foto__btn')
        await pg.wait_for_selector('#galeria[open]')
        c1 = await pg.inner_text('[data-galeria-contagem]')
        await pg.keyboard.press('ArrowRight'); await pg.wait_for_timeout(80)
        c2 = await pg.inner_text('[data-galeria-contagem]')
        ok('galeria: seta → avança', c1.lower().startswith('1 de') and c2.lower().startswith('2 de'), f'{c1} / {c2}')
        alt = await pg.get_attribute('[data-galeria-img]', 'alt')
        ok('galeria: texto alternativo presente', bool(alt and len(alt) > 10), alt)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(450)
        ok('galeria: Escape fecha', not await pg.evaluate("document.getElementById('galeria').open"))
        ok('galeria: foco volta à foto', await pg.evaluate("document.activeElement.closest('#p-travessa-red-velvet') !== null"))

        # --- Seleção corrompida no armazenamento ---
        await pg.evaluate("localStorage.setItem('natalAMesa.selecao','{lixo')")
        await pg.reload(wait_until='networkidle')
        ok('JSON corrompido não quebra a página', await pg.locator('[data-acao]').count() == 18)
        await pg.evaluate("localStorage.setItem('natalAMesa.selecao', JSON.stringify({v:2, itens:{'rabanada-tradicional':-2,'x':3,'torta-raffaello':2}}))")
        await pg.reload(wait_until='networkidle')
        await abrir_gaveta(pg)
        ok('dados inválidos são filtrados', await total_gaveta(pg) == 'R$ 400,00', await total_gaveta(pg))
        await fechar_gaveta(pg)

        # --- Modo publicação ---
        await pg.goto(URL + ('&' if '?' in URL else '?') + 'modo=publicacao', wait_until='networkidle')
        vis = await pg.evaluate("[...document.querySelectorAll('[data-so-prototipo]')].some(e=>!e.hidden)")
        ok('modo publicação esconde pendências', not vis)
        vis2 = await pg.evaluate("!document.querySelector('[data-logistica]').hidden || !document.querySelector('[data-contato]').hidden")
        ok('modo publicação: logística e contato configurados aparecem', vis2)
        ok('sem erros de console', not erros, '; '.join(erros))
        await ctx.close()

        # --- Sem WhatsApp (catálogo alterado em memória; interceptação requer http) ---
        if URL.startswith('http'):
            ctx2 = await b.new_context(viewport={'width': 1280, 'height': 900})
            pg2 = await ctx2.new_page()
            async def rota(route):
                resp = await route.fetch()
                corpo = (await resp.text()).replace("whatsapp: '5521965576351',", "whatsapp: null,")
                await route.fulfill(response=resp, body=corpo)
            await pg2.route('**/catalogo.js', rota)
            await pg2.goto(URL, wait_until='networkidle')
            await pg2.click('#p-torta-raffaello [data-adicionar]')
            await pg2.click('.topo [data-abrir-selecao]')
            ok('sem WhatsApp: nenhum link wa.me na gaveta', await pg2.locator('#gaveta a[href*="wa.me"]').count() == 0)
            ok('sem WhatsApp: copiar lista vira a ação principal', await pg2.locator('#gaveta .btn--primario[data-copiar]').count() == 1)
            ok('sem WhatsApp: links de WhatsApp da página ficam ocultos', await pg2.evaluate("[...document.querySelectorAll('[data-whatsapp-link]')].every(e => e.hidden)"))
            await ctx2.close()
        else:
            print('(teste sem WhatsApp roda apenas via http)')

        # --- Mensagem do WhatsApp configurado ---
        ctx6 = await b.new_context(viewport={'width': 1280, 'height': 900})
        pg6 = await ctx6.new_page()
        await pg6.goto(URL, wait_until='networkidle')
        await pg6.click('#p-torta-raffaello [data-adicionar]')
        await pg6.click('[data-adicionar="travessa-limao--1l"]')
        await pg6.click('.topo [data-abrir-selecao]')
        from urllib.parse import unquote
        href = await pg6.get_attribute('#gaveta a[href*="wa.me"]', 'href')
        txt = unquote(href.split('?text=')[1]) if href else ''
        ok('mensagem: saudação, produtos, total parcial, sob consulta e aviso', txt.startswith('Olá, Juh Cakes!') and 'Torta Raffaello' in txt and 'Total parcial (itens com preço): R$' in txt and 'Torta de limão · Pequena (1 litro)' in txt and 'não uma compra concluída' in txt, txt[:60])
        ok('WhatsApp abre em nova aba com rel=noopener', await pg6.get_attribute('#gaveta a[href*="wa.me"]', 'rel') == 'noopener')
        ok('rodapé: WhatsApp, Instagram e mapa', await pg6.locator('[data-contato-lista] a').count() == 3)
        ok('abertura: link do WhatsApp visível', await pg6.locator('.hero [data-whatsapp-link]:not([hidden])').count() == 1)
        await ctx6.close()

        # --- Clipboard indisponível: cópia manual ---
        ctx3 = await b.new_context(viewport={'width': 390, 'height': 844})
        await ctx3.add_init_script("Object.defineProperty(navigator,'clipboard',{value:undefined}); document.execCommand = function(){ return false; };")
        pg3 = await ctx3.new_page()
        await pg3.goto(URL, wait_until='networkidle')
        await pg3.click('#p-torta-raffaello [data-adicionar]')
        await pg3.click('.barra-selecao__btn')
        await pg3.click('#gaveta [data-copiar]')
        await pg3.wait_for_timeout(100)
        vis = await pg3.evaluate("!document.querySelector('[data-copia-manual]').hidden && document.activeElement.id === 'texto-selecao'")
        ok('sem Clipboard API: texto selecionado para cópia manual', vis)
        await ctx3.close()

        # --- localStorage bloqueado ---
        ctx4 = await b.new_context()
        await ctx4.add_init_script("Storage.prototype.setItem = function(){ throw new Error('bloqueado'); }; Storage.prototype.getItem = function(){ throw new Error('bloqueado'); };")
        pg4 = await ctx4.new_page()
        e4 = []
        pg4.on('pageerror', lambda e: e4.append(str(e)))
        await pg4.goto(URL, wait_until='networkidle')
        await pg4.click('#p-torta-raffaello [data-adicionar]')
        n = await pg4.inner_text('.topo [data-contador]')
        ok('localStorage indisponível: seleção funciona na visita', n == '1' and not e4, n)
        await ctx4.close()

        # --- Movimento reduzido ---
        ctx5 = await b.new_context(reduced_motion='reduce')
        pg5 = await ctx5.new_page()
        await pg5.goto(URL, wait_until='load')
        op = await pg5.evaluate("getComputedStyle(document.querySelector('.revelar')).opacity")
        ok('prefers-reduced-motion: conteúdo visível sem animação', op == '1', op)
        await ctx5.close()

        # --- Larguras: sem rolagem horizontal ---
        for w in [320, 375, 390, 768, 1024, 1440]:
            c = await b.new_context(viewport={'width': w, 'height': 800})
            pp = await c.new_page()
            await pp.goto(URL, wait_until='networkidle')
            sw = await pp.evaluate('document.documentElement.scrollWidth')
            ok(f'{w}px sem rolagem horizontal', sw <= w, f'{sw}')
            pequenos = await pp.evaluate("""[...document.querySelectorAll('button, a, input')].filter(e => {
                const r = e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).visibility==='hidden') return false;
                if (e.closest('dialog:not([open])') || e.closest('[hidden]') || e.classList.contains('pular')) return false;
                return r.height < 40 || r.width < 40; }).map(e => (e.className||e.tagName) + ':' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height))""")
            ok(f'{w}px alvos de toque ≥ 40px', not pequenos, ', '.join(pequenos[:6]))
            await c.close()
        await b.close()

    falhas = [r for r in resultados if not r[1]]
    print(f'\n{len(resultados) - len(falhas)}/{len(resultados)} verificações passaram.')
    sys.exit(1 if falhas else 0)

asyncio.run(main())
