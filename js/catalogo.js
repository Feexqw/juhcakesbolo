/*
 * CATÁLOGO E CONFIGURAÇÃO — Natal à Mesa 2026
 * ------------------------------------------------------------------
 * Este é o ÚNICO arquivo que precisa ser editado para atualizar marca,
 * contato, logística, produtos, fotos e preços. A interface é montada
 * a partir daqui; não é preciso mexer em HTML, CSS ou app.js.
 *
 * Regras:
 *  - Informação desconhecida = null. Nunca preencha com um valor "provável".
 *  - Preços SEMPRE em centavos inteiros (R$ 7,00 = 700).
 *  - Produto com precoCentavos null aparece como "sob consulta" e nunca entra
 *    no total; o visitante pode apenas guardar interesse.
 *  - Arquivo carregado como <script> comum (sem fetch, sem módulos), para
 *    funcionar também abrindo index.html por duplo clique.
 */
window.NatalConfig = {
  versaoSchemaSelecao: 2,              // 2: sabores e tamanhos viram itens próprios (seleções antigas são descartadas)

  /* 'prototipo' mostra pendências de dados; 'publicacao' esconde tudo o que
     estiver ausente. Pode ser testado por URL: ?modo=publicacao */
  modo: 'publicacao',

  campanha: {
    titulo: 'Natal à Mesa',            // título editorial da coleção (não é a marca)
    ano: 2026
  },

  marca: {
    nome: 'Juh Cakes',
    slogan: 'Cada fatia, um carinho.',
    proprietaria: 'Juliana',
    logotipo: null                     // sem logotipo oficial confirmado: usar o nome com tratamento tipográfico
  },

  /* Fonte: site institucional da Juh Cake’s (luiztech.vercel.app/projetos/juh-cakes). */
  contato: {
    whatsapp: '5521965576351',         // +55 21 96557-6351
    whatsappExibicao: '(21) 96557-6351',
    instagram: 'https://www.instagram.com/juhcakes.rj/',
    instagramExibicao: '@juhcakes.rj',
    email: null                        // PENDENTE
  },

  logistica: {
    /* Informado pela confeitaria em 05/12/2026. */
    prazoEncomenda: 'Encomendas até 22/12',
    retirada: 'Rua Pedro Américo, 320',
    entrega: 'A combinar pelo WhatsApp',
    endereco: 'Rua Pedro Américo, 320 – Rio de Janeiro – RJ',
    pagamento: 'Pix, dinheiro ou cartão (com acréscimo no cartão).'
  },

  /* Interpretação inicial (sujeita a confirmação): a faixa de preço vale por
     categoria (faixaGrupo). Tradicionais e recheadas NÃO se somam. */
  regras: {
    faixaPorGrupo: true,
    quantidadeMaxima: 999
  },

  categorias: [
    { id: 'tortas',     titulo: 'Tortas',     ancora: 'tortas' },
    { id: 'rabanadas',  titulo: 'Rabanadas',  ancora: 'rabanadas' },
    { id: 'guirlandas', titulo: 'Guirlandas', ancora: 'guirlandas' },
    { id: 'travessas',  titulo: 'Travessas',  ancora: 'travessas' }
  ],

  /* Fotos derivadas (originais preservados no kit recebido).
     base + '-' + largura + '.webp|.jpg' ; larguras disponíveis em 'larguras'. */
  imagens: {
    'tortas-conjunto':      { w: 1200, h: 900,  larguras: [160, 480, 800, 1200], alt: 'Torta cookie com Nutella cortada, mostrando o recheio de chocolate, à frente de um cheesecake coberto de frutas vermelhas' },
    'cookie-nutella':       { w: 1200, h: 900,  larguras: [160, 480, 800, 1200], alt: 'Torta cookie com gotas de chocolate, com uma fatia retirada que mostra o recheio cremoso de chocolate' },
    'cheesecake':           { w: 1200, h: 900,  larguras: [160, 480, 800, 1200], alt: 'Cheesecake com cobertura de frutas vermelhas escorrendo pelas laterais, com uma fatia retirada' },
    'raffaello':            { w: 831,  h: 692,  larguras: [160, 480, 800, 831],  alt: 'Torta branca coberta de coco ralado, com esferas de coco na borda e um bombom aberto ao centro' },
    'rabanada-tradicional': { w: 1151, h: 1439, larguras: [160, 480, 800, 1151], alt: 'Rabanadas tradicionais douradas e polvilhadas, servidas em prato branco' },
    'rabanada-recheada-1':  { w: 1200, h: 1500, larguras: [160, 480, 800, 1200], alt: 'Duas rabanadas recheadas com cobertura de creme claro e fios de chocolate' },
    'rabanada-recheada-2':  { w: 1200, h: 1500, larguras: [160, 480, 800, 1200], alt: 'Rabanadas recheadas com cobertura cor de caramelo' },
    'rabanada-recheada-3':  { w: 1200, h: 1500, larguras: [160, 480, 800, 1200], alt: 'Rabanadas recheadas com cobertura de chocolate' },
    'guirlandas':           { w: 1200, h: 900,  larguras: [160, 480, 800, 1200], alt: 'Três guirlandas doces sobre bases douradas, cada uma com laço vermelho de cetim, morangos e decorações diferentes' },
    'red-velvet-1':         { w: 1200, h: 900,  larguras: [160, 480, 800, 1200], alt: 'Travessa transparente vista de lado, com camadas de massa vermelha e creme, chantilly e morangos por cima' },
    'red-velvet-2':         { w: 1200, h: 1600, larguras: [160, 480, 800, 1200], alt: 'Mesma travessa vista de cima, com chantilly, farelo vermelho e morangos' },
    'red-velvet-3':         { w: 1200, h: 1600, larguras: [160, 480, 800, 1200], alt: 'Travessa com chantilly e morangos vista em diagonal' },
    'red-velvet-4':         { w: 1200, h: 899,  larguras: [160, 480, 800, 1200], alt: 'Travessa com morangos fatiados sobre chantilly, vista de frente' },
    'red-velvet-5':         { w: 1200, h: 899,  larguras: [160, 480, 800, 1200], alt: 'Travessa com morangos, chantilly e camadas aparentes, fotografada com flash' },
    'banoffee-1':           { w: 1200, h: 899,  larguras: [160, 480, 800, 1200], alt: 'Travessa redonda coberta de chantilly polvilhado, com camada dourada na base' },
    'banoffee-2':           { w: 1200, h: 899,  larguras: [160, 480, 800, 1200], alt: 'A mesma travessa de chantilly polvilhado em outro ângulo' },
    'limao-1':              { w: 1200, h: 899,  larguras: [160, 480, 800, 1200], alt: 'Travessa com creme claro, chantilly e rodela de limão, vista de lado' },
    'limao-2':              { w: 1200, h: 899,  larguras: [160, 480, 800, 1200], alt: 'Travessa com chantilly, raspas e rodela de limão vista em diagonal' },
    'abacaxi-1':            { w: 1200, h: 900,  larguras: [160, 480, 800, 1200], alt: 'Travessa redonda de delícia de abacaxi com rosetas de chantilly, pedaços de abacaxi, farofa dourada e folhas de hortelã' },
    'maracuja-1':           { w: 1200, h: 900,  larguras: [160, 480, 800, 1200], alt: 'Travessa redonda de torta de maracujá com rosetas de chantilly e calda de maracujá com sementes' },
    'limao-3':              { w: 1200, h: 899,  larguras: [160, 480, 800, 1200], alt: 'Travessa com chantilly e rodela de limão vista de frente' }
  },

  produtos: [
    /* ---------- TORTAS (preços confirmados) ---------- */
    {
      id: 'torta-cookie-nutella', categoria: 'tortas',
      nome: 'Torta cookie com Nutella', nomeConfirmado: true,
      descricao: 'Casca de cookie com gotas de chocolate e recheio de Nutella, que aparece no corte.',
      precoCentavos: 19000, unidade: 'un.', faixas: null, faixaGrupo: null,
      imagem: 'cookie-nutella', galeria: [],
      variantes: [], disponivel: null, peso: null, rendimento: null, ingredientes: null, alergenicos: null
    },
    {
      id: 'torta-cheesecake-frutas-vermelhas', categoria: 'tortas',
      nome: 'Cheesecake de frutas vermelhas', nomeConfirmado: true,
      descricao: 'Cheesecake alto, coberto de frutas vermelhas que escorrem pelas bordas.',
      precoCentavos: 20000, unidade: 'un.', faixas: null, faixaGrupo: null,
      imagem: 'cheesecake', galeria: [],
      variantes: [], disponivel: null, peso: null, rendimento: null, ingredientes: null, alergenicos: null
    },
    {
      id: 'torta-raffaello', categoria: 'tortas',
      nome: 'Torta Raffaello', nomeConfirmado: true,
      descricao: 'Toda branca, coberta de coco e coroada por esferas de coco na borda.',
      precoCentavos: 20000, unidade: 'un.', faixas: null, faixaGrupo: null,
      imagem: 'raffaello', galeria: [],
      variantes: [], disponivel: null, peso: null, rendimento: null, ingredientes: null, alergenicos: null
    },

    /* ---------- RABANADAS (faixas confirmadas) ---------- */
    {
      id: 'rabanada-tradicional', categoria: 'rabanadas',
      nome: 'Rabanada tradicional', nomeConfirmado: true,
      descricao: 'A rabanada clássica da ceia: fatias douradas e polvilhadas, do jeito que a mesa de Natal pede.',
      precoCentavos: 700, unidade: 'un.',
      faixas: [ { minimo: 1, centavos: 700 }, { minimo: 10, centavos: 650 } ],
      faixaGrupo: 'rabanada-tradicional',
      imagem: 'rabanada-tradicional', galeria: [],
      variantes: [], disponivel: null, peso: null, rendimento: null, ingredientes: null, alergenicos: null
    },
    {
      id: 'rabanada-recheada', categoria: 'rabanadas',
      nome: 'Rabanada recheada', nomeConfirmado: true,
      descricao: 'Recheada e coberta, em três sabores. Dá para misturar os sabores para chegar às 10 unidades.',
      precoCentavos: 1300, unidade: 'un.',
      faixas: [ { minimo: 1, centavos: 1300 }, { minimo: 10, centavos: 1200 } ],
      faixaGrupo: 'rabanada-recheada',
      imagem: 'rabanada-recheada-1',
      galeria: ['rabanada-recheada-1', 'rabanada-recheada-2', 'rabanada-recheada-3'],
      /* Cada sabor vira um item próprio na seleção; todos somam na mesma faixaGrupo. */
      variantes: [
        { id: 'doce-de-leite', nome: 'Doce de leite', nomeMensagem: 'Rabanada recheada de doce de leite' },
        { id: 'chocolate', nome: 'Chocolate', nomeMensagem: 'Rabanada recheada de chocolate' },
        { id: 'ninho-nutella', nome: 'Ninho com Nutella', nomeMensagem: 'Rabanada recheada de ninho com Nutella' }
      ],
      disponivel: null, peso: null, rendimento: null, ingredientes: null, alergenicos: null
    },

    /* ---------- GUIRLANDA (informada em 05/12/2026) ---------- */
    {
      id: 'guirlandas-colecao', categoria: 'guirlandas',
      nome: 'Guirlanda de Natal', nomeConfirmado: true,
      rotulo: 'Massa de brownie',
      descricao: 'Guirlanda de massa de brownie com o recheio da sua preferência. Consulte as opções de recheio pelo WhatsApp.',
      precoCentavos: 12900, unidade: 'un.', faixas: null, faixaGrupo: null,
      tamanho: '20 cm', rendimento: 'Serve 15 pessoas',
      imagem: 'guirlandas', galeria: [],
      variantes: [], disponivel: null, peso: null, ingredientes: null, alergenicos: null
    },

    /* ---------- TRAVESSAS (sabores confirmados; valores pendentes) ---------- */
    {
      id: 'travessa-red-velvet', categoria: 'travessas',
      nome: 'Red Velvet', nomeConfirmado: true,
      descricao: 'Camadas de massa vermelha e creme, chantilly e morangos por cima.',
      precoCentavos: null, unidade: 'travessa', faixas: null, faixaGrupo: null,
      imagem: 'red-velvet-1', galeria: ['red-velvet-1', 'red-velvet-4', 'red-velvet-2', 'red-velvet-3', 'red-velvet-5'],
      variantes: [
        { id: '1l', nome: 'Pequena (1 litro)', sufixoMensagem: 'pequena (1 L)', rendimento: 'Serve 4 a 6 pessoas', precoCentavos: 6500 },
        { id: '2l', nome: 'Grande (2 litros)', sufixoMensagem: 'grande (2 L)', rendimento: 'Serve 12 a 14 pessoas', precoCentavos: 13500 }
      ],
      disponivel: null, peso: null, ingredientes: null, alergenicos: null
    },
    {
      id: 'travessa-banoffee', categoria: 'travessas',
      nome: 'Banoffee', nomeConfirmado: true,
      descricao: 'Chantilly polvilhado sobre uma camada dourada.',
      precoCentavos: null, unidade: 'travessa', faixas: null, faixaGrupo: null,
      imagem: 'banoffee-1', galeria: ['banoffee-1', 'banoffee-2'],
      variantes: [
        { id: '1l', nome: 'Pequena (1 litro)', sufixoMensagem: 'pequena (1 L)', rendimento: 'Serve 4 a 6 pessoas', precoCentavos: 6500 },
        { id: '2l', nome: 'Grande (2 litros)', sufixoMensagem: 'grande (2 L)', rendimento: 'Serve 12 a 14 pessoas', precoCentavos: 13500 }
      ],
      disponivel: null, peso: null, ingredientes: null, alergenicos: null
    },
    {
      id: 'travessa-limao', categoria: 'travessas',
      nome: 'Torta de limão', nomeConfirmado: true,
      descricao: 'Creme claro, chantilly em rosetas, raspas e uma rodela de limão.',
      precoCentavos: null, unidade: 'travessa', faixas: null, faixaGrupo: null,
      imagem: 'limao-2', galeria: ['limao-2', 'limao-1', 'limao-3'],
      variantes: [
        { id: '1l', nome: 'Pequena (1 litro)', sufixoMensagem: 'pequena (1 L)', rendimento: 'Serve 4 a 6 pessoas', precoCentavos: 6500 },
        { id: '2l', nome: 'Grande (2 litros)', sufixoMensagem: 'grande (2 L)', rendimento: 'Serve 12 a 14 pessoas', precoCentavos: 13500 }
      ],
      disponivel: null, peso: null, ingredientes: null, alergenicos: null
    },
    {
      id: 'travessa-maracuja', categoria: 'travessas',
      nome: 'Torta de maracujá', nomeConfirmado: true,
      descricao: 'Biscoito maisena triturado, creme de maracujá, finalizado com chantilly.',
      precoCentavos: null, unidade: 'travessa', faixas: null, faixaGrupo: null,
      imagem: 'maracuja-1', galeria: [],
      variantes: [
        { id: '1l', nome: 'Pequena (1 litro)', sufixoMensagem: 'pequena (1 L)', rendimento: 'Serve 4 a 6 pessoas', precoCentavos: 6500 },
        { id: '2l', nome: 'Grande (2 litros)', sufixoMensagem: 'grande (2 L)', rendimento: 'Serve 12 a 14 pessoas', precoCentavos: 13500 }
      ],
      disponivel: null, peso: null, ingredientes: null, alergenicos: null
    },
    {
      id: 'travessa-abacaxi', categoria: 'travessas',
      nome: 'Delícia de abacaxi', nomeConfirmado: true,
      descricao: 'Biscoito maisena triturado, creme de abacaxi com geleia, finalizado com chantilly e pedaços de abacaxi.',
      precoCentavos: null, unidade: 'travessa', faixas: null, faixaGrupo: null,
      imagem: 'abacaxi-1', galeria: [],
      variantes: [
        { id: '1l', nome: 'Pequena (1 litro)', sufixoMensagem: 'pequena (1 L)', rendimento: 'Serve 4 a 6 pessoas', precoCentavos: 6500 },
        { id: '2l', nome: 'Grande (2 litros)', sufixoMensagem: 'grande (2 L)', rendimento: 'Serve 12 a 14 pessoas', precoCentavos: 13500 }
      ],
      disponivel: null, peso: null, ingredientes: null, alergenicos: null
    }
  ]
};
