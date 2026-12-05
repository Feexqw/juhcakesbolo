# Natal à Mesa — cardápio de Natal 2026 da Juh Cake’s

Site estático do cardápio natalino da **Juh Cake’s** ("Cada fatia, um carinho."). Traz tortas especiais, rabanadas, guirlandas e travessas, com seleção de encomenda enviada pelo WhatsApp. "Natal à Mesa" é o nome da coleção; Juh Cake’s é a marca.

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
| `marca` | `nome: 'Juh Cake’s'`, `slogan`, `proprietaria: 'Juliana'`, `logotipo: null` |
| `contato` | WhatsApp `5521965576351` (exibido como (21) 96557-6351), Instagram `@juhcakes.rj`, `email: null` |
| `logistica` | Retirada na Glória, entrega e prazo de Natal "consultar pelo WhatsApp", endereço Rua Santo Amaro, 349, e pagamento por Pix, dinheiro ou cartão (com acréscimo) |
| `produtos[]` | Preços em centavos. `null` = valor sob consulta (fora do total). `nomeConfirmado: false` = selo "nome provisório". |

Os dados comerciais vieram do site institucional da Juh Cake’s. Ele fala em 7 dias de antecedência, mas essa regra **não** foi usada como prazo de Natal: o site orienta a consultar pelo WhatsApp.

Tarefas comuns:

- *Preço de travessa ou guirlanda:* troque `precoCentavos: null` pelo valor. Para tamanhos, a estrutura `variantes` já está prevista, mas o seletor de tamanho ainda precisa ser ligado na interface.
- *Sabores das recheadas:* um produto por sabor, com o mesmo `faixaGrupo: 'rabanada-recheada'`.
- *Logotipo oficial:* coloque o arquivo em `assets/` e preencha `marca.logotipo`. Hoje o nome aparece em letra cursiva (Dancing Script). O site institucional não tem logotipo, e nenhum foi inventado.

## Seleção e WhatsApp

- **Faixa das rabanadas:** a partir de 10 unidades do mesmo tipo, o preço menor vale para todas as unidades (R$ 7,00 → R$ 6,50; R$ 13,00 → R$ 12,00). Tradicionais e recheadas não se somam. Essa é a interpretação atual e ainda precisa de confirmação.
- **Mensagem:** a gaveta abre `wa.me/5521965576351` com a mensagem pronta. Ela começa com "Olá, Juh Cake’s!" e lista produtos, quantidades, valores unitários, a faixa aplicada, o **total parcial** dos itens com preço e os itens sob consulta (fora do total). Termina avisando que é um pedido de confirmação, não uma compra concluída.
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

Valores, sabores e tamanhos das guirlandas e travessas; nomes definitivos das travessas; sabores das rabanadas recheadas; peso, rendimento, ingredientes e alergênicos; prazo específico de Natal; regra definitiva do desconto por quantidade; e-mail comercial; logotipo oficial; uso dos nomes "Raffaello" e "Nutella". No modo protótipo, essa lista aparece no rodapé.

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
