# Natal à Mesa — cardápio de Natal 2026 da Juh Cakes

Site estático do cardápio natalino da **Juh Cakes** ("Cada fatia, um carinho."). Traz tortas especiais, rabanadas, guirlandas e travessas, com seleção de encomenda enviada pelo WhatsApp. "Natal à Mesa" é o nome da coleção; Juh Cakes é a marca.

**V2 — direção "Natal Clássico Encantado"**, aprovada entre três explorações (pasta `exploracoes/`).

## Como usar

- **Abrir no computador:** dê dois cliques em `index.html`. Funciona sem internet e sem servidor.
- **Publicar:** envie a pasta para qualquer hospedagem estática HTTPS. Todos os caminhos são relativos.
  - *GitHub Pages:* **Settings → Pages → Deploy from a branch → `main` / (root)**. O arquivo `.nojekyll` já está incluído.
- As pastas `tests/`, `capturas/` e `exploracoes/` não são usadas pela página principal.

## Onde editar (um arquivo só)

Tudo o que é comercial fica em **`js/catalogo.js`**. A interface é montada a partir dele.

| Campo | Hoje |
|---|---|
| `modo` | `'prototipo'`: mostra a faixa "versão para aprovação" e a lista do que ainda está em confirmação. Para publicar, use `'publicacao'` (ou teste com `index.html?modo=publicacao`). |
| `marca` | `nome: 'Juh Cakes'`, `slogan`, `proprietaria: 'Juliana'`, `logotipo: null` |
| `contato` | WhatsApp `5521965576351` (exibido como (21) 96557-6351), Instagram `@juhcakes.rj`, `email: null` |
| `logistica` | Encomendas até 22/12, retirada na Rua Pedro Américo, 320, entrega a combinar pelo WhatsApp, pagamento por Pix, dinheiro ou cartão (com acréscimo) |
| `produtos[]` | Preços em centavos. `null` = valor sob consulta (fora do total). `nomeConfirmado: false` = selo "nome provisório". |

Prazo, retirada, entrega, guirlanda, sabores das travessas e sabores das recheadas foram informados pela confeitaria em 05/12/2026. Contatos e pagamento vieram do site institucional.

**Cardápio atual:**

- Tortas cookie com Nutella (R$ 190), cheesecake de frutas vermelhas (R$ 200) e Raffaello (R$ 200).
- Rabanada tradicional: R$ 7,00, ou R$ 6,50 a partir de 10.
- Rabanada recheada: doce de leite, chocolate ou ninho com Nutella; R$ 13,00, ou R$ 12,00 a partir de 10, podendo misturar sabores.
- Guirlanda de massa de brownie: 20 cm, serve 15 pessoas, R$ 129,00, recheio à escolha.
- Travessas: banoffee, torta de limão, torta de maracujá, red velvet e delícia de abacaxi, em 1 litro (serve 4 a 6) ou 2 litros (serve 12 a 14). Valores sob consulta.

Tarefas comuns:

- *Preço das travessas:* preencha `precoCentavos` em cada tamanho, por exemplo `{ id: '1l', nome: '1 litro', rendimento: 'Serve 4 a 6 pessoas', precoCentavos: 9000 }`. O tamanho passa a mostrar o preço e entra no total.
- *Sabores e tamanhos (`variantes`):* cada variante vira um item próprio na seleção (id `produto--variante`). Os sabores das recheadas compartilham `faixaGrupo: 'rabanada-recheada'`, por isso somam juntos para a faixa de 10.
- *Foto de maracujá ou abacaxi:* gere os derivados em `assets/img/`, registre em `imagens` e preencha `imagem`. Sem foto, o item aparece como um cartão de texto.
- *Logotipo oficial:* coloque o arquivo em `assets/` e preencha `marca.logotipo`. Hoje o nome aparece em letra cursiva (Dancing Script). O site institucional não tem logotipo, e nenhum foi inventado.

## Seleção e WhatsApp

- **Faixa das rabanadas:** a partir de 10 unidades, o preço menor vale para todas as unidades (R$ 7,00 → R$ 6,50; R$ 13,00 → R$ 12,00). Os sabores de recheada podem ser misturados ("pode ser variadas"). Tradicionais e recheadas continuam contando separado, o que ainda precisa ser confirmado.
- **Seleção salva:** passou para o schema `v: 2`, porque sabores e tamanhos viraram itens. Seleções antigas são descartadas.
- **Mensagem:** a gaveta abre `wa.me/5521965576351` com a mensagem pronta. Ela começa com "Olá, Juh Cakes!" e lista produtos, quantidades, valores unitários, a faixa aplicada, o **total parcial** dos itens com preço e os itens sob consulta (fora do total). Termina avisando que é um pedido de confirmação, não uma compra concluída.
- **Copiar lista:** continua disponível como alternativa, com recurso de cópia manual se o navegador não permitir.
- **Sem WhatsApp no catálogo:** se o número for removido, os links somem e copiar a lista vira a ação principal.
- **Seleção salva:** fica no `localStorage` (`natalAMesa.selecao`, schema `v: 1`), sem dados pessoais.

## Direção visual (V2)

- **Abertura:** fundo de veludo vermelho com estrelas douradas. Festão com luzes piscando e bolas em pêndulo. A foto real das tortas fica numa vitrine em arco dourado, com laço, azevinho, Papai Noel, quebra-nozes, bengala e presentes.
- **Cada categoria tem sua própria composição:**
  - Tortas: toalha creme xadrez, galhos de pinheiro com bolas, molduras douradas (a principal em arco, com laço).
  - Transição: festão com luzes.
  - Rabanadas: veludo vermelho com biscoitos de gengibre e bengalas.
  - Guirlandas: noite verde com estrelas cintilando, guirlanda ao fundo, quebra-nozes e rena.
  - Travessas: toalha creme com árvore, boneco de neve e azevinho.
  - Como encomendar: etiquetas de presente sob o festão, com Papai Noel e presentes.
  - Rodapé: verde-pinheiro com os contatos reais.
- **Movimento:** luzes piscando, estrelas cintilando, bolas em pêndulo, entrada animada das ilustrações, decorações que aparecem com a rolagem e paralaxe leve. Tudo usa só `transform` e `opacity`, e é desligado com `prefers-reduced-motion`.
- **Ilustrações:** 19 SVGs autorais em `assets/decor/`, com o mesmo traço (contorno cacau, cores chapadas, luz e sombra). O festão, o galho e a guirlanda foram gerados por código. Nenhum doce foi desenhado ou gerado: todos os produtos são as fotos reais.
- **Paleta:** vermelho `#9E1029` / veludo `#C3203D → #620A1A`, verde `#174A33`, dourado `#E2BC6E` / `#F6DFA6`, creme `#FFF4E2`. Dourado como texto só aparece sobre fundos escuros.
- **Fontes locais (OFL):** Fraunces (títulos), Instrument Sans (interface e números) e Dancing Script (nome da marca).

## Pendências

Ainda faltam:

- valores das travessas;
- tabela de recheios da guirlanda;
- fotos da torta de maracujá e da delícia de abacaxi;
- se tradicionais e recheadas podem se somar para as 10 unidades;
- peso, ingredientes e alergênicos;
- e-mail comercial;
- logotipo oficial;
- uso dos nomes "Raffaello" e "Nutella". No modo protótipo, essa lista aparece no rodapé.

## Estrutura

```
index.html               página
css/estilos.css          componentes e base (V1)
css/natal.css            tema V2: paleta, abertura, cenas por categoria, animações
js/catalogo.js           ← dados comerciais e configuração
js/precos.js             regras de preço e mensagem (testáveis no Node)
js/app.js                interface: catálogo, seleção, gaveta, galeria, navegação, paralaxe
assets/img/              fotos reais derivadas (WebP/JPEG, 160–1200 px)
assets/decor/            ilustrações natalinas em SVG
assets/fonts/            Fraunces, Instrument Sans, Dancing Script + licenças OFL
exploracoes/             as três aberturas exploradas (A aprovada) e a página de comparação
tests/                   precos.test.js (Node) e navegador.py (Playwright)
TESTES.md                relatório de testes
capturas/                capturas renderizadas
```
