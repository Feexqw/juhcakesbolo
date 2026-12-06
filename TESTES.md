# Relatório de testes — Natal à Mesa V2 (Juh Cakes)

Data: 05/12/2026. Todos os números abaixo foram medidos de fato.

## Atualização de 06/12 — mensagem do WhatsApp reorganizada

A mensagem agora vem agrupada por categoria (*TORTAS*, *RABANADAS*, *GUIRLANDAS*, *TRAVESSAS*), com uma linha curta por item ("• 2x Red Velvet grande (2 L): R$ 270,00"), o preço unitário só quando a faixa de 10+ se aplica, o *Total* em negrito e um fechamento curto. Testes: 21/21 de preço e 64/64 no navegador.

## Atualização de 06/12 (preços das travessas, fotos novas, modo publicação)

- `node tests/precos.test.js` → **21/21**, incluindo pequena R$ 65,00, grande R$ 135,00 e foto em todas as travessas.
- `tests/navegador.py` → **64/64** em http e **61/61** em file://. Agora as travessas entram no total (R$ 100 + 65 + 135 = R$ 300,00), a mensagem mostra "Torta de maracujá · Pequena (1 litro)" e nada fica sob consulta.

## Atualização de 05/12 (dados da confeitaria)

- `node tests/precos.test.js` → **21/21**. Novos testes: a guirlanda de R$ 129,00 entra no total; 5 doce de leite + 5 chocolate = R$ 120,00 (sabores somam); 5 + 4 = R$ 117,00; tradicional e recheada continuam separadas.
- `tests/navegador.py`: **64/64** em http e **61/61** em file://. Novos: sabores somam no cartão e na gaveta, guirlanda no total, mensagem com o tamanho da travessa ("Torta de limão · 1 litro"), 18 controles de compra.
- Lighthouse mobile: 98 / 100 / 100 / 100 (LCP 2,0 s, CLS 0).

## 1. Regras de preço — `node tests/precos.test.js` → 19/19 (V2 inicial)

- Tradicional: 9 = R$ 63,00, 10 = R$ 65,00, 11 = R$ 71,50.
- Recheada: 9 = R$ 117,00, 10 = R$ 120,00, 11 = R$ 132,00.
- 10 tradicionais + 10 recheadas = R$ 185,00; 5 + 5 = R$ 100,00 (os tipos não se somam).
- Voltar de 10 para 9 restaura o preço normal.
- Itens sob consulta ficam fora do total.
- Quantidades inválidas são recusadas e a seleção salva é sanitizada.
- WhatsApp: validação do número e codificação do link `wa.me`.
- Mensagem começa com "Olá, Juh Cakes!".
- Catálogo: WhatsApp real e válido; e-mail e logotipo continuam `null`; travessas e guirlandas sem preço.

## 2. Interface — `python3 tests/navegador.py <url>` (Playwright + Chrome headless)

- **http://** → **61/61**
- **file://** → **58/58** (o teste "sem WhatsApp" altera o catálogo em memória, o que só funciona em http)

O que foi verificado:

- **Preços na tela:** totais no cartão e na gaveta; 10 → 9 dentro da gaveta; degrau de preço ativo; economia exibida; entradas inválidas recusadas.
- **WhatsApp configurado:** link `wa.me/5521965576351`; a mensagem traz a saudação, os produtos, o total parcial, os itens sob consulta e o aviso de que não é compra concluída; abre com `rel=noopener`. O rodapé mostra WhatsApp, Instagram e mapa, e o link da abertura aparece.
- **Sem WhatsApp:** nenhum link `wa.me`, copiar a lista vira a ação principal e os links de WhatsApp da página somem.
- **Cópia:** pela Clipboard API e por seleção manual quando ela não existe.
- **Seleção salva:** persiste ao recarregar; remover e limpar em dois passos funcionam; JSON corrompido e `localStorage` bloqueado não quebram a página.
- **Gaveta e galeria:** Escape fecha, o foco volta ao lugar certo, as setas navegam e as fotos têm texto alternativo.
- **Modo publicação:** esconde as pendências e mostra logística e contato.
- **Movimento reduzido:** o conteúdo aparece sem animação.
- **Larguras de 320, 375, 390, 768, 1024 e 1440 px:** sem rolagem horizontal; controles com pelo menos 40 px.
- **Console:** sem erros e sem requisições quebradas.

## 3. Lighthouse 13.7.0 (servidor local sem compressão)

| Perfil | Desempenho | Acessibilidade | Boas práticas | SEO |
|---|---:|---:|---:|---:|
| Mobile (simulado), 2 execuções finais | 98 · 98 | 100 | 100 | 100 |
| Desktop | 99 | 100 | 100 | 100 |

Mobile: LCP 2,0 s · TBT 40–60 ms · CLS 0,064. Desktop: LCP 0,5 s · CLS 0,074.

A primeira medição deu CLS 0,10. Caiu para 0,064 depois de três ajustes: pré-carregar a fonte do nome da marca, deixar o link do WhatsApp visível desde o HTML e reservar a altura da linha de preços.

## 4. Revisão visual

Capturas em `capturas/`. Ajustes feitos depois de ver a página renderizada:

- vitrine e foto em arco;
- ondas de neve que não chegavam às bordas;
- rena sobre a foto das guirlandas;
- presentes cobrindo a frase da abertura no celular;
- nome da marca invisível no cabeçalho do celular;
- botão "Sua seleção" quebrando a linha em 390 px (agora só ícone e contador abaixo de 430 px);
- árvore e boneco de neve sobre o texto das travessas;
- moldura creme na guirlanda;
- contorno no menu ativo do computador;
- festão causando rolagem horizontal.

## Ambiente e limites

Linux, Chrome for Testing 158 headless, Playwright, Node 22, Lighthouse 13.7.0. Não foram testados Safari/iOS, Firefox, aparelhos físicos, toque real nem leitores de tela reais.
