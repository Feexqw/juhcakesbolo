# Natal à Mesa — cardápio digital de Natal 2026

Site estático do cardápio natalino da **Juh Cakes**: tortas especiais, rabanadas, guirlandas e travessas, com seleção de encomenda (sem pagamento). "Natal à Mesa" é o título da coleção, não o nome da empresa.

## Como usar

- **Abrir no computador:** dê dois cliques em `index.html`. Funciona sem internet e sem servidor.
- **Publicar:** envie a pasta inteira para qualquer hospedagem estática HTTPS. Todos os caminhos são relativos.
  - *GitHub Pages:* crie um repositório, envie o conteúdo desta pasta para a raiz e ative **Settings → Pages → Deploy from branch** (`main`, pasta `/`).
  - *Netlify / Cloudflare Pages:* arraste a pasta para a área de deploy, sem comando de build.
- As pastas `tests/` e `capturas/` não são usadas pelo site. Pode publicá-las junto ou removê-las.

## Onde editar (um arquivo só)

Tudo o que é comercial fica em **`js/catalogo.js`**. A interface é montada a partir dele, sem mexer em HTML, CSS ou `app.js`.

| Campo | O que é | Hoje |
|---|---|---|
| `modo` | `'prototipo'` mostra as pendências; `'publicacao'` esconde tudo o que estiver ausente | `'prototipo'` |
| `marca.nome`, `marca.logotipo` | Nome da empresa e caminho do logo | `'Juh Cakes'` · logo `null` |
| `contato.whatsapp` | Só dígitos com DDI e DDD, ex.: `'5521999999999'` | `null` |
| `contato.instagram`, `contato.email` | Links do rodapé (Instagram precisa começar com `https://`) | `null` |
| `logistica.*` | `prazoEncomenda`, `retirada`, `entrega`, `endereco`, `pagamento` (texto livre) | `null` |
| `regras.faixaPorGrupo` | `true`: a faixa de 10+ vale por tipo de rabanada (`faixaGrupo`) | `true` |
| `produtos[]` | Nome, descrição, preço em **centavos**, faixas, fotos, variantes, disponibilidade | ver arquivo |
| `imagens{}` | Dimensões, larguras geradas e texto alternativo de cada foto | ver arquivo |

**Regras do catálogo**

- Informação desconhecida = `null`. Não preencha com valores prováveis.
- Preço em centavos inteiros: R$ 7,00 = `700`.
- `precoCentavos: null` faz o produto aparecer como **Valor sob consulta**. Ele nunca entra no total, e o visitante pode apenas guardar interesse.
- `nomeConfirmado: false` exibe o selo "nome provisório", também na mensagem enviada.
- `disponivel: false` esconde o produto. Uma categoria sem produtos some junto com o link do menu.

**Tarefas comuns**

- *Configurar o WhatsApp:* preencha `contato.whatsapp`. A gaveta passa a mostrar **Pedir confirmação pelo WhatsApp**, com a mensagem pronta (`wa.me` + texto codificado), e mantém a opção de copiar a lista.
- *Dar preço às travessas ou guirlandas:* troque `precoCentavos: null` pelo valor. Para tamanhos, a estrutura `variantes` já está prevista. Ex.: `{ id: 'p', nome: 'Pequena', precoCentavos: 9000 }`. A interface de escolha de tamanho ainda precisa ser ligada quando os dados existirem (ver Próximos passos).
- *Sabores das rabanadas recheadas:* quando confirmados, crie um produto por sabor com o **mesmo** `faixaGrupo: 'rabanada-recheada'`. Assim, 10 recheadas de sabores diferentes somam para a faixa, se essa regra for confirmada.
- *Publicar:* mude `modo` para `'publicacao'`. Para testar antes, abra `index.html?modo=publicacao`.

## Seleção de encomenda

- O preço da faixa vale para **todas** as unidades do tipo a partir de 10 (tradicional: R$ 7,00 → R$ 6,50; recheada: R$ 13,00 → R$ 12,00). Ao voltar para 9, a tarifa normal volta.
- Tradicionais e recheadas **não se somam** para chegar a 10. É a interpretação inicial e precisa ser confirmada.
- Cálculo em centavos inteiros, formatado com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- A seleção fica no `localStorage` (`natalAMesa.selecao`, schema `v: 1`) e só guarda ids e quantidades, nenhum dado pessoal. Dados corrompidos ou de outra versão são descartados. Se o armazenamento estiver bloqueado, a seleção vale só durante a visita.
- Sem WhatsApp configurado, a gaveta oferece **Copiar lista da encomenda**. Ela usa a Clipboard API, depois `execCommand` e, se nenhuma funcionar, mostra o texto selecionado para cópia manual. Nenhum link falso é criado.
- O site não simula pagamento nem confirmação: a mensagem diz que é um pedido de confirmação, não uma compra concluída.

## Pendências (dados que dependem da confeitaria)

1. Logotipo (o nome Juh Cakes já está configurado).
2. WhatsApp e demais contatos.
3. Prazo de encomendas, retirada, entrega, endereço e formas de pagamento.
4. Preços, sabores e tamanhos das **guirlandas**. A foto é coletiva, com 3 peças, e foi tratada como coleção, sem SKUs inventados.
5. Nomes, tamanhos e preços das **travessas**. "Red Velvet", "Banoffee" e "Torta de limão" são provisórios.
6. Sabores das **rabanadas recheadas**. As três coberturas fotografadas aparecem só como galeria, não como opções.
7. Peso, rendimento, ingredientes e alergênicos de todos os produtos.
8. Confirmar a regra da faixa de 10+ por tipo de rabanada.
9. Validar o uso do nome "Raffaello" (marca de terceiro) e "Nutella" no nome dos produtos.
10. Domínio final, para incluir imagem de compartilhamento (Open Graph), que exige URL absoluta.

## Decisões de direção

**Rotas consideradas**

1. **Editorial bordô e creme ("Natal à Mesa")**: revista de temporada, papel creme, títulos serifados grandes e fotos como cópias impressas com passe-partout. Faixas de cor alternadas organizam as categorias.
2. **Ceia cinematográfica em verde escuro**: fundo escuro e fotos "acesas". Funciona com as tortas fotografadas em granito, mas deixa duras as fotos de rabanadas em prato branco sobre inox e cansa em páginas longas.
3. **Presente artesanal creme e dourado**: etiquetas, fitas, papel kraft. É afetiva, mas corre o risco de parecer cartão de template, e dourado em texto falha no contraste.

**Escolhida: rota 1, com o verde como contraponto.** As 19 fotos têm fundos muito diferentes (granito escuro, inox, pratos brancos, celular com e sem flash). O passe-partout creme com fio dourado as transforma em uma mesma família visual sem alterar o alimento. Bordô (rabanadas) e pinheiro (guirlandas, cujos laços vermelhos e bases douradas ganham força no verde) marcam as categorias e trazem os 30% de Natal.

**Sistema visual**

- Fontes locais (SIL OFL): **Fraunces** variável (títulos, eixo óptico) e **Instrument Sans** variável (interface e números, com algarismos tabulares). Nenhuma CDN.
- Paleta do briefing com ajustes de contraste: dourado `#C5A467` só em ornamentos e sobre fundos escuros (≥ 5:1). Sobre creme, o texto dourado usa `#7A5C22` (5,3:1).
- Ornamentos autorais em SVG: ramo de pinheiro gerado por código, estrela e fio com losango. Textura de papel em PNG de 22 KB. Sem neve, partículas, emojis ou glassmorphism.
- Ritmo assimétrico por seção: torta em destaque com foto à esquerda e par desencontrado; rabanadas em zigue-zague; guirlanda em formato panorâmico; travessa principal com foto à direita e duas menores desencontradas.

**Fotos**

| Produto | Foto principal | Observação |
|---|---|---|
| Hero | `tortas/01-cookie-e-cheesecake` | A foto mais bem produzida do kit. Sem texto sobre ela. |
| Torta cookie com Nutella | `tortas/03-cookie-nutella` | — |
| Cheesecake | `tortas/02-cheesecake-frutas-vermelhas` | — |
| Torta Raffaello | `tortas/04-raffaello` | **Corte** que remove o logotipo da caixa de bombons ao fundo, para não sugerir que a caixa acompanha o produto. Uma faixa vermelha da caixa ainda aparece atrás das esferas. Sugestão: refazer a foto sem a caixa. |
| Rabanada tradicional | `rabanadas/tradicional-01` | Corte 4:5 centrado no prato. É a foto de menor qualidade do kit; vale refazer. |
| Rabanada recheada | `recheada-01` (+ 02, 03 na galeria) | Corte 4:5. |
| Guirlandas | `guirlandas/01-…` | Foto inteira, sem recortes individuais. |
| Travessa "Red Velvet" | `red-velvet-01` (+ 4 ângulos) | A vista lateral mostra as camadas. |
| Travessa "Banoffee" | `banoffee-01` (+ 1) | — |
| Travessa "Torta de limão" | `limao-02` (+ 2) | — |

- Ajuste moderado e uniforme nas fotos sobre inox (leve correção do tom frio e +4% de contraste). As fotos de tortas não foram alteradas. Nenhum alimento foi editado ou gerado.
- Derivados em WebP e JPEG (160, 480, 800 e 1200 px, sem ampliar além do original) com `srcset`/`sizes`, dimensões explícitas e `loading="lazy"` abaixo da dobra. Só a foto do hero tem `fetchpriority="high"`.
- Os PNGs originais continuam intactos no kit recebido e não fazem parte do pacote publicável.
- As capturas da pasta `referencias/` não foram usadas no site.

**Textos**

As descrições se limitam ao nome e ao que se vê na foto. Nenhum peso, rendimento, ingrediente além do nome, prazo, desconto ou promessa foi inventado.

## Estrutura

```
index.html              página (HTML semântico; produtos injetados a partir do catálogo)
css/estilos.css         tokens + estilos, mobile-first
js/catalogo.js          ← dados comerciais e configuração
js/precos.js            regras de preço (puras, testáveis no Node)
js/app.js               interface: catálogo, seleção, gaveta, galeria, navegação
assets/img/             fotos derivadas (WebP/JPEG)
assets/fonts/           Fraunces e Instrument Sans (woff2) + licenças OFL
assets/textura-papel.png, assets/favicon.svg
tests/precos.test.js    testes de preço (node tests/precos.test.js)
tests/navegador.py      testes de interface (Playwright)
TESTES.md               relatório de testes
capturas/               capturas desktop e mobile renderizadas
```

## Próximos passos sugeridos

- Quando houver tamanhos de travessa, ligar `variantes` a um seletor no cartão. O modelo de dados e o cálculo já tratam cada id de produto separadamente.
- Refazer as fotos da rabanada tradicional e da torta Raffaello, se possível no mesmo cenário das tortas.
- Com o domínio definido, adicionar `og:image` e `og:url`.
