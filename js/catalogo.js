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
  versaoSchemaSelecao: 1,

  /* 'prototipo' mostra pendências de dados; 'publicacao' esconde tudo o que
     estiver ausente. Pode ser testado por URL: ?modo=publicacao */
  modo: 'prototipo',

  campanha: {
    titulo: 'Natal à Mesa',            // título editorial da coleção (não é a marca)
    ano: 2026
  },

  marca: {
    nome: 'Juh Cake’s',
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
    /* O site institucional fala em 7 dias de antecedência, mas isso não foi confirmado para o Natal. */
    prazoEncomenda: 'Consulte a disponibilidade para o Natal pelo WhatsApp.',
    retirada: 'Na confeitaria, na Glória.',
    entrega: 'Consulte a disponibilidade para o seu bairro pelo WhatsApp.',
    endereco: 'Rua Santo Amaro, 349 – Glória, Rio de Janeiro – RJ',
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
      descricao: 'Rabanada com recheio e cobertura. As fotos mostram coberturas diferentes; os sabores disponíveis serão informados na confirmação.',
      precoCentavos: 1300, unidade: 'un.',
      faixas: [ { minimo: 1, centavos: 1300 }, { minimo: 10, centavos: 1200 } ],
      faixaGrupo: 'rabanada-recheada',
      imagem: 'rabanada-recheada-1',
      galeria: ['rabanada-recheada-1', 'rabanada-recheada-2', 'rabanada-recheada-3'],
      /* Quando os sabores forem confirmados, inclua aqui, ex.:
         { id: 'doce-de-leite', nome: 'Doce de leite' } — todos somam na mesma faixaGrupo. */
      variantes: [], disponivel: null, peso: null, rendimento: null, ingredientes: null, alergenicos: null
    },

    /* ---------- GUIRLANDAS (coleção sob consulta) ---------- */
    {
      id: 'guirlandas-colecao', categoria: 'guirlandas',
      nome: 'Guirlandas de Natal', nomeConfirmado: true,
      descricao: 'Coleção de guirlandas doces para a ceia. Sabores, tamanhos e valores serão informados na confirmação.',
      precoCentavos: null, unidade: 'un.', faixas: null, faixaGrupo: null,
      imagem: 'guirlandas', galeria: [],
      variantes: [], disponivel: null, peso: null, rendimento: null, ingredientes: null, alergenicos: null
    },

    /* ---------- TRAVESSAS (nomes provisórios, sem preço) ---------- */
    {
      id: 'travessa-red-velvet', categoria: 'travessas',
      nome: 'Red Velvet', nomeConfirmado: false,
      rotulo: 'Travessa com morangos e chantilly',
      descricao: 'Camadas de massa vermelha e creme, chantilly e morangos por cima.',
      precoCentavos: null, unidade: 'travessa', faixas: null, faixaGrupo: null,
      imagem: 'red-velvet-1',
      galeria: ['red-velvet-1', 'red-velvet-4', 'red-velvet-2', 'red-velvet-3', 'red-velvet-5'],
      /* Tamanhos futuros, ex.: { id: 'p', nome: 'Pequena', precoCentavos: null } */
      variantes: [], disponivel: null, peso: null, rendimento: null, ingredientes: null, alergenicos: null
    },
    {
      id: 'travessa-banoffee', categoria: 'travessas',
      nome: 'Banoffee', nomeConfirmado: false,
      rotulo: 'Travessa com chantilly polvilhado',
      descricao: 'Chantilly polvilhado sobre uma camada dourada.',
      precoCentavos: null, unidade: 'travessa', faixas: null, faixaGrupo: null,
      imagem: 'banoffee-1', galeria: ['banoffee-1', 'banoffee-2'],
      variantes: [], disponivel: null, peso: null, rendimento: null, ingredientes: null, alergenicos: null
    },
    {
      id: 'travessa-limao', categoria: 'travessas',
      nome: 'Torta de limão', nomeConfirmado: false,
      rotulo: 'Travessa com limão e chantilly',
      descricao: 'Creme claro, chantilly em rosetas, raspas e uma rodela de limão.',
      precoCentavos: null, unidade: 'travessa', faixas: null, faixaGrupo: null,
      imagem: 'limao-2', galeria: ['limao-2', 'limao-1', 'limao-3'],
      variantes: [], disponivel: null, peso: null, rendimento: null, ingredientes: null, alergenicos: null
    }
  ]
};
