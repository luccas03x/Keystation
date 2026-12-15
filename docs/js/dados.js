/*
 * Catálogo da versão web do Keystation.
 * Os jogos, preços, promoções e cupons são os mesmos do seed do projeto (prisma/seed.ts),
 * para a demonstração ficar igual à loja que roda com o banco de dados.
 */

// Capas e screenshots vêm direto da loja Steam e do IGDB, como no projeto original.
const steam = (appId, arquivo) =>
  `https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/${appId}/${arquivo}`;
const igdb = (id) => `https://images.igdb.com/igdb/image/upload/t_1080p/${id}.jpg`;

const PLATAFORMAS = [
  { slug: "steam", nome: "Steam", sufixo: "DEVKS", temRequisitos: true },
  { slug: "playstation", nome: "PlayStation", sufixo: "DEVPS", temRequisitos: false },
  { slug: "xbox", nome: "Xbox", sufixo: "DEVXB", temRequisitos: false },
];

const GENEROS = [
  { slug: "acao", nome: "Ação" },
  { slug: "rpg", nome: "RPG" },
  { slug: "mundo-aberto", nome: "Mundo Aberto" },
  { slug: "soulslike", nome: "Soulslike" },
  { slug: "corrida", nome: "Corrida" },
  { slug: "estrategia", nome: "Estratégia" },
  { slug: "indie", nome: "Indie" },
];

const CATEGORIAS = { GAME: "Jogo base", DLC: "DLC", SPECIAL_EDITION: "Edição especial" };

const REQUISITOS_CYBERPUNK = {
  minimo: {
    so: "Windows 10 64 bits",
    processador: "Intel i7-6700 / AMD Ryzen 5 1600",
    memoria: "12 GB",
    video: "GTX 1060 6 GB / RX 580 8 GB",
    espaco: "70 GB",
  },
  recomendado: {
    so: "Windows 10 64 bits",
    processador: "Intel i7-12700 / AMD Ryzen 7 7800X3D",
    memoria: "16 GB",
    video: "RTX 2060 SUPER / RX 5700 XT",
    espaco: "70 GB",
  },
};

const GALERIA_CYBERPUNK = [
  steam(1091500, "ss_2f649b68d579bf87011487d29bc4ccbfdd97d34f.1920x1080.jpg"),
  steam(1091500, "900f9bda156599fcd235f08ffb64667f9baa1afe/ss_900f9bda156599fcd235f08ffb64667f9baa1afe.1920x1080.jpg"),
  steam(1091500, "f678ed77c2fe7060ac9c64e32e1472e3ec3ab7dc/ss_f678ed77c2fe7060ac9c64e32e1472e3ec3ab7dc.1920x1080.jpg"),
  steam(1091500, "0ed9487e305983d60646ba163a3d8970efb6b347/ss_0ed9487e305983d60646ba163a3d8970efb6b347.1920x1080.jpg"),
];

/*
 * Cada produto tem uma ou mais versões (uma por plataforma). O preço, a promoção e o
 * estoque ficam na versão, porque o mesmo jogo pode custar diferente em cada plataforma.
 * "vendas" só serve para ordenar a vitrine de mais vendidos antes de existir qualquer pedido.
 */
const PRODUTOS = [
  {
    slug: "cyberpunk-2077",
    titulo: "Cyberpunk 2077",
    categoria: "GAME",
    desenvolvedora: "CD PROJEKT RED",
    publicadora: "CD PROJEKT",
    capa: steam(1091500, "capsule_616x353.jpg"),
    trailer: "8X2kIfS6fb8",
    descricao: [
      "Cyberpunk 2077 é um RPG de ação e aventura em mundo aberto que se passa em Night City, uma megalópole perigosa onde todos são obcecados por poder, glamour e modificações corporais.",
      "Jogue como V, um mercenário fora da lei em busca de um implante único que é a chave para a imortalidade. Personalize o cyberware, as habilidades e o estilo de jogo do seu personagem e explore uma cidade enorme, onde cada escolha muda a história e o mundo ao seu redor.",
    ],
    generos: ["acao", "rpg"],
    galeria: GALERIA_CYBERPUNK,
    requisitos: REQUISITOS_CYBERPUNK,
    prefixo: "CP77B",
    vendas: 41,
    versoes: [{ plataforma: "steam", preco: 129.9, desconto: null, lancamento: "2020-12-10", chaves: 5 }],
  },
  {
    slug: "cyberpunk-2077-phantom-liberty",
    titulo: "Cyberpunk 2077: Phantom Liberty",
    categoria: "DLC",
    base: "cyberpunk-2077",
    desenvolvedora: "CD PROJEKT RED",
    publicadora: "CD PROJEKT",
    capa: steam(2138330, "capsule_616x353.jpg"),
    trailer: "kfX9n_G0N2Y",
    descricao: [
      "Phantom Liberty é uma expansão de suspense e espionagem para Cyberpunk 2077. V, um mercenário aprimorado com cibernéticas, se junta ao agente secreto Solomon Reed para desvendar uma rede de traições e intrigas políticas.",
      "Explore Dogtown, um novo distrito de Night City, com novas habilidades, armas, implantes e veículos. Requer o jogo base Cyberpunk 2077.",
    ],
    generos: ["acao", "rpg"],
    galeria: [
      steam(2138330, "ss_5c4b46c61d7d1d5903835a68eac6582b4e62367f.1920x1080.jpg"),
      steam(2138330, "ss_0976dd58d12a6faf07cbd2c7713a2fdb4d151896.1920x1080.jpg"),
      steam(2138330, "ss_2d24468f7ca6dfe4cb79017db119e14f76ad9886.1920x1080.jpg"),
      steam(2138330, "ss_3ab6296c6827b4f2fd825f52be317b748ccce079.1920x1080.jpg"),
    ],
    requisitos: REQUISITOS_CYBERPUNK,
    prefixo: "CP77P",
    vendas: 18,
    versoes: [{ plataforma: "steam", preco: 99.9, desconto: 40, lancamento: "2023-09-26", chaves: 5 }],
  },
  {
    slug: "cyberpunk-2077-ultimate-edition",
    titulo: "Cyberpunk 2077: Ultimate Edition",
    categoria: "SPECIAL_EDITION",
    base: "cyberpunk-2077",
    desenvolvedora: "CD PROJEKT RED",
    publicadora: "CD PROJEKT",
    capa: "img/cyberpunk-2077-ultimate-edition.jpg",
    trailer: "Ugb80d5lxEM",
    descricao: [
      "A Ultimate Edition reúne o jogo base Cyberpunk 2077 e a expansão Phantom Liberty em um único pacote, com todas as melhorias da atualização 2.0.",
      "Em Phantom Liberty, V entra em uma trama de espionagem em Dogtown, um novo distrito de Night City, ao lado do agente Solomon Reed, para resgatar a presidente da Nova União Americana. Novas habilidades, armas, implantes e veículos completam a experiência.",
    ],
    generos: ["acao", "rpg"],
    galeria: GALERIA_CYBERPUNK,
    requisitos: REQUISITOS_CYBERPUNK,
    prefixo: "CP77X",
    vendas: 27,
    versoes: [{ plataforma: "steam", preco: 199.99, desconto: 50, lancamento: "2023-12-05", chaves: 5 }],
  },
  {
    slug: "elden-ring",
    titulo: "Elden Ring",
    categoria: "GAME",
    desenvolvedora: "FromSoftware",
    publicadora: "Bandai Namco Entertainment",
    capa: steam(1245620, "capsule_616x353.jpg"),
    trailer: "E3Huy2cdih0",
    descricao: [
      "Levante-se, Maculado, e seja guiado pela graça para portar o poder do Anel Prístino e se tornar um Lorde Prístino nas Terras Intermédias.",
      "Explore um vasto mundo aberto cheio de masmorras, segredos e chefes desafiadores, e crie o seu personagem combinando armas, armaduras e magias do seu jeito.",
    ],
    generos: ["acao", "rpg", "soulslike"],
    galeria: [
      steam(1245620, "ss_943bf6fe62352757d9070c1d33e50b92fe8539f1.1920x1080.jpg"),
      steam(1245620, "ss_dcdac9e4b26ac0ee5248bfd2967d764fd00cdb42.1920x1080.jpg"),
      steam(1245620, "ss_3c41384a24d86dddd58a8f61db77f9dc0bfda8b5.1920x1080.jpg"),
      steam(1245620, "ss_e0316c76f8197405c1312d072b84331dd735d60b.1920x1080.jpg"),
    ],
    requisitos: {
      minimo: {
        so: "Windows 10/11 64 bits",
        processador: "Intel Core i5-8400 / AMD Ryzen 3 3300X",
        memoria: "12 GB",
        video: "GTX 1060 3 GB / RX 580 4 GB",
        espaco: "60 GB",
      },
      recomendado: {
        so: "Windows 10/11 64 bits",
        processador: "Intel Core i7-8700K / AMD Ryzen 5 3600X",
        memoria: "16 GB",
        video: "GTX 1070 8 GB / RX Vega 56 8 GB",
        espaco: "60 GB",
      },
    },
    prefixo: "ELDRN",
    vendas: 53,
    versoes: [{ plataforma: "steam", preco: 229.9, desconto: 22, lancamento: "2022-02-25", chaves: 5 }],
  },
  {
    slug: "grand-theft-auto-vi",
    titulo: "Grand Theft Auto VI",
    categoria: "GAME",
    desenvolvedora: "Rockstar North",
    publicadora: "Rockstar Games",
    capa: "img/grand-theft-auto-vi.jpg",
    trailer: "3JUboYgqIxc",
    descricao: [
      "Retorne a Vice City e arredores no próximo capítulo da série Grand Theft Auto. Crimes, reviravoltas e um mundo aberto em escala inédita aguardam em uma história de ambição e traição.",
    ],
    generos: ["acao", "mundo-aberto"],
    galeria: [igdb("scwpqj"), igdb("sc166fv"), igdb("sc10vlm")],
    requisitos: null,
    prefixo: "GTA6X",
    vendas: 60,
    versoes: [
      { plataforma: "playstation", preco: 299.99, desconto: null, lancamento: "2026-11-19", chaves: 5 },
      { plataforma: "xbox", preco: 299.99, desconto: null, lancamento: "2026-11-19", chaves: 0 },
    ],
  },
  {
    slug: "baldurs-gate-3",
    titulo: "Baldur's Gate 3",
    categoria: "GAME",
    desenvolvedora: "Larian Studios",
    publicadora: "Larian Studios",
    capa: steam(1086940, "capsule_616x353.jpg"),
    trailer: "1T22wNvoNiU",
    descricao: [
      "Reúna seu grupo e retorne aos Reinos Esquecidos em uma história de companheirismo e traição, sacrifício e sobrevivência, e a sedução do poder absoluto.",
      "Baseado nas regras de Dungeons & Dragons, cada escolha, diálogo e rolagem de dado muda o rumo da aventura, sozinho ou em cooperativo.",
    ],
    generos: ["rpg", "estrategia"],
    galeria: [
      steam(1086940, "ss_c73bc54415178c07fef85f54ee26621728c77504.1920x1080.jpg"),
      steam(1086940, "ss_73d93bea842b93914d966622104dcb8c0f42972b.1920x1080.jpg"),
      steam(1086940, "ss_cf936d31061b58e98e0c646aee00e6030c410cda.1920x1080.jpg"),
      steam(1086940, "ss_b6a6ee6e046426d08ceea7a4506a1b5f44181543.1920x1080.jpg"),
    ],
    requisitos: {
      minimo: {
        so: "Windows 10 64 bits",
        processador: "Intel i5-4690 / AMD FX 4350",
        memoria: "8 GB",
        video: "GTX 970 / RX 480 4 GB",
        espaco: "150 GB",
      },
      recomendado: {
        so: "Windows 10 64 bits",
        processador: "Intel i7-8700K / AMD Ryzen 5 3600",
        memoria: "16 GB",
        video: "RTX 2060 SUPER / RX 5700 XT",
        espaco: "150 GB",
      },
    },
    prefixo: "BG3XX",
    vendas: 47,
    // Esgotado de propósito, como no seed: mostra o selo e o botão desativado.
    versoes: [{ plataforma: "steam", preco: 199.99, desconto: 25, lancamento: "2023-08-03", chaves: 0 }],
  },
  {
    slug: "black-myth-wukong",
    titulo: "Black Myth: Wukong",
    categoria: "GAME",
    desenvolvedora: "Game Science",
    publicadora: "Game Science",
    capa: steam(2358720, "capsule_616x353.jpg"),
    trailer: "bzyMLoSwYvk",
    descricao: [
      "Inspirado no clássico chinês Jornada ao Oeste, este RPG de ação acompanha o Destinado em uma jornada repleta de mitos, criaturas lendárias e chefes memoráveis.",
      "Combate rápido, transformações e magias criam um desafio visualmente impressionante.",
    ],
    generos: ["acao"],
    galeria: [
      steam(2358720, "ss_86c4b7462bba219a0d0b89931a35812b9f188976.1920x1080.jpg"),
      steam(2358720, "ss_d9391ab31a4d15dddf7ba4949bfa44f5d9170580.1920x1080.jpg"),
      steam(2358720, "ss_524a39da392ee83dde091033562bc719d46b5838.1920x1080.jpg"),
      steam(2358720, "ss_968bbc9caceb7d798bd0c393e1e9b4c44ed6d835.1920x1080.jpg"),
    ],
    requisitos: {
      minimo: {
        so: "Windows 10 64 bits",
        processador: "Intel Core i5-8400 / AMD Ryzen 5 1600",
        memoria: "16 GB",
        video: "GTX 1060 6 GB / RX 580 8 GB",
        espaco: "130 GB",
      },
      recomendado: {
        so: "Windows 10 64 bits",
        processador: "Intel Core i7-9700 / AMD Ryzen 5 5500",
        memoria: "16 GB",
        video: "RTX 2060 / RX 5700 XT",
        espaco: "130 GB",
      },
    },
    prefixo: "WUKNG",
    vendas: 35,
    versoes: [{ plataforma: "steam", preco: 229.0, desconto: 13, lancamento: "2024-08-20", chaves: 5 }],
  },
  {
    slug: "forza-horizon-5",
    titulo: "Forza Horizon 5",
    categoria: "GAME",
    desenvolvedora: "Playground Games",
    publicadora: "Xbox Game Studios",
    capa: steam(1551360, "capsule_616x353.jpg"),
    trailer: "Rv7xLt5yNsM",
    descricao: [
      "Dirija em um mundo aberto vivo e em constante mudança, inspirado nas paisagens do México.",
      "Participe de corridas, expedições e eventos sazonais ao volante de centenas de carros, sozinho ou com amigos, e construa o seu próprio Horizon Festival.",
    ],
    generos: ["corrida"],
    galeria: [
      steam(1551360, "ss_cf56e25a0290556ba83229eb0ab370d10be0407c.1920x1080.jpg"),
      steam(1551360, "ss_00f0090174380eeaf8753bd3d1028b6772c3aebf.1920x1080.jpg"),
      steam(1551360, "ss_b65236b365315ebb6da6114ce42cd74b59cab3c8.1920x1080.jpg"),
      steam(1551360, "ss_0a13a7ccd38e7c3e6a5f1720050732833b53b6a8.1920x1080.jpg"),
    ],
    requisitos: {
      minimo: {
        so: "Windows 10 64 bits",
        processador: "Intel Core i5-4460 / AMD Ryzen 3 1200",
        memoria: "8 GB",
        video: "GTX 970 / RX 470",
        espaco: "110 GB",
      },
      recomendado: {
        so: "Windows 10 64 bits",
        processador: "Intel Core i5-8400 / AMD Ryzen 5 1500X",
        memoria: "16 GB",
        video: "GTX 1070 / RX 590",
        espaco: "110 GB",
      },
    },
    prefixo: "FH5XX",
    vendas: 22,
    versoes: [{ plataforma: "steam", preco: 249.0, desconto: 50, lancamento: "2021-11-09", chaves: 5 }],
  },
  {
    slug: "hades",
    titulo: "Hades",
    categoria: "GAME",
    desenvolvedora: "Supergiant Games",
    publicadora: "Supergiant Games",
    capa: steam(1145360, "capsule_616x353.jpg"),
    trailer: "Bz8l935Bv0Y",
    descricao: [
      "Desafie o deus dos mortos enquanto você batalha para sair do Submundo neste roguelike dos mesmos criadores de Bastion, Transistor e Pyre.",
      "Como Zagreus, o príncipe imortal do Submundo, use os poderes e as armas lendárias do Olimpo, fortaleça-se a cada tentativa de fuga e conheça uma história que avança a cada vez que você cai.",
    ],
    generos: ["acao", "indie", "rpg"],
    galeria: [
      steam(1145360, "ss_c0fed447426b69981cf1721756acf75369801b31.1920x1080.jpg"),
      steam(1145360, "ss_fa48b583bfd1423561c6efdd6690b30acd85887c.1920x1080.jpg"),
      steam(1145360, "ss_68300459a8c3daacb2ec687adcdbf4442fcc4f47.1920x1080.jpg"),
      steam(1145360, "ss_bcb499a0dd001f4101823f99ec5094d2872ba6ee.1920x1080.jpg"),
    ],
    requisitos: {
      minimo: {
        so: "Windows 7 SP1",
        processador: "Dual Core 2.4 GHz",
        memoria: "4 GB",
        video: "1 GB de VRAM / DirectX 10+",
        espaco: "15 GB",
      },
      recomendado: {
        so: "Windows 7 SP1",
        processador: "Dual Core 3.0 GHz+",
        memoria: "8 GB",
        video: "2 GB de VRAM / DirectX 10+",
        espaco: "20 GB",
      },
    },
    prefixo: "HADES",
    vendas: 30,
    versoes: [{ plataforma: "steam", preco: 73.99, desconto: 75, lancamento: "2020-09-17", chaves: 5 }],
  },
];

const CUPONS = [
  { codigo: "KEY10", tipo: "PERCENTUAL", valor: 10, minimo: null },
  { codigo: "BEMVINDO20", tipo: "FIXO", valor: 20, minimo: 100 },
];

const ASSUNTOS_SUPORTE = [
  "Problema com chave digital",
  "Dúvida sobre pagamento",
  "Solicitação de reembolso",
  "Outro assunto",
];
