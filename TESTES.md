# Relatório de testes — Natal à Mesa

Data: 05/12/2026. Todos os números abaixo foram medidos de fato. Ambiente e limites estão no fim do documento.

## 1. Regras de preço (unitário, Node 22)

`node tests/precos.test.js` → **19/19 passaram**

| Caso | Esperado | Resultado |
|---|---|---|
| Tradicional 9 / 10 / 11 | R$ 63,00 / R$ 65,00 / R$ 71,50 | ok |
| Recheada 9 / 10 / 11 | R$ 117,00 / R$ 120,00 / R$ 132,00 | ok |
| 10 tradicionais + 10 recheadas | R$ 185,00 | ok |
| 5 tradicionais + 5 recheadas | R$ 100,00 (não somam) | ok |
| 10 → 9 | volta à tarifa normal | ok |
| Itens sob consulta | fora do total, em lista própria | ok |
| Quantidades 0, −1, 1,5, "abc", "", NaN, ∞ | recusadas | ok |
| Seleção salva com outra versão, ids inexistentes ou valores inválidos | descartados | ok |
| WhatsApp: validação, link `wa.me` e codificação da mensagem | ok | ok |
| Catálogo: travessas, guirlandas e contatos continuam `null` | ok | ok |

## 2. Interface no navegador (Playwright + Chrome headless)

`python3 tests/navegador.py <url>`

- Via **http://** (servidor estático local): **58/58 passaram**
- Via **file://** (duplo clique em `index.html`): **54/54 passaram**. O teste com WhatsApp configurado depende de interceptar `catalogo.js`, o que só funciona em http.

O que foi verificado:

- Subtotais no cartão e total na gaveta para todos os casos da tabela acima, inclusive 10 → 9 com o botão "−" dentro da gaveta.
- Degrau de preço "10 ou mais" destacado ao atingir a faixa. Economia exibida (R$ 15,00 em 10 + 10).
- Digitar −3, 2.5, 0, "abc" ou campo vazio restaura a quantidade anterior e avisa o leitor de tela.
- Itens sob consulta: lista separada e fora do total.
- Sem WhatsApp: nenhum link `wa.me`, e **Copiar lista** coloca a mensagem na área de transferência, com "(nome provisório)" nos itens não confirmados.
- Com WhatsApp configurado: link `https://wa.me/<número>?text=…`, mensagem com produtos, total, itens sob consulta e o aviso de que não é compra concluída; abre com `target="_blank" rel="noopener"`; contato aparece no rodapé.
- Sem Clipboard API e sem `execCommand`: o texto aparece selecionado para cópia manual.
- Persistência após recarregar; remover; limpar em dois passos.
- JSON corrompido e dados inválidos no `localStorage` não quebram a página. Com `localStorage` bloqueado, a seleção funciona durante a visita.
- Gaveta e galeria: Escape fecha e o foco volta ao elemento de origem; o foco continua no controle após cada atualização; setas navegam na galeria; todas as fotos têm texto alternativo.
- `?modo=publicacao` esconde o aviso de protótipo, as pendências e os blocos de logística e contato vazios.
- `prefers-reduced-motion: reduce`: conteúdo visível sem animação.
- 320, 375, 390, 768, 1024 e 1440 px: sem rolagem horizontal; nenhum controle visível com menos de 40 px de altura ou largura.
- Nenhum erro de console, nenhuma requisição quebrada.

## 3. Lighthouse 13.7.0

Servidor `python3 -m http.server` local, sem compressão nem cache HTTP.

| Perfil | Desempenho | Acessibilidade | Boas práticas | SEO |
|---|---:|---:|---:|---:|
| Mobile (412×823 simulado, rede e CPU com limitação simulada), 3 execuções | 92 · 93 · 93 | 100 | 100 | 100 |
| Desktop (preset desktop), 1 execução | 100 | 100 | 100 | 100 |

Métricas mobile: FCP 1,4 s · LCP 3,2 s · TBT 50–120 ms · CLS 0–0,001. Desktop: LCP 0,5 s · CLS 0,028.

Uma hospedagem com gzip/brotli e cache (GitHub Pages, Netlify) deve melhorar os itens que o Lighthouse marcou: cache e CSS/JS sem minificação.

## 4. Revisão visual

Capturas reais em `capturas/` (Chrome headless): primeira dobra e página inteira em 390 e 1440 px, gaveta de seleção e seções de rabanadas e travessas. Também foram renderizados 320, 768 e 1024 px. Ajustes feitos após a revisão:

- conflito de classe que deixava o botão "Sua seleção" com 110 px de altura;
- título do hero quebrando em três linhas no desktop;
- espaço vazio abaixo do hero;
- ramo de pinheiro sobre o texto em 1024 px;
- layout das travessas deixando uma coluna vazia;
- item ativo do menu errado no topo da página;
- zoom de entrada do hero causando 1 px de rolagem horizontal;
- preload de fonte bloqueado em `file://`;
- resumo da barra móvel quebrando em duas linhas desalinhadas.

## Ambiente e limites

- Linux (contêiner), Google Chrome for Testing 158 headless, Playwright (Python), Node 22, Lighthouse 13.7.0.
- **Não testado:** Safari/iOS e Firefox reais, aparelhos físicos, gesto de deslizar com toque real (o código usa Pointer Events, mas não foi exercitado por toque), leitores de tela reais (só a estrutura ARIA e os textos anunciados foram verificados).
- Lighthouse em servidor local não reproduz a latência nem a compressão de uma hospedagem real.
