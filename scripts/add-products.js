const fs = require('fs');
const existing = JSON.parse(fs.readFileSync('./data/products.json', 'utf8'));

const newProducts = [
  {
    "id": 42, "name": "Jaqueta Masculina Puffer Bobojaco Nylon Frio Inverno Luxo",
    "description": "Jaqueta masculina estilo puffer bobojaco em nylon. Ideal para dias frios de inverno com design moderno e luxo.",
    "price": 80.99, "old_price": 139.99, "category": "Moda", "brand": "", "platform": "mercadolivre",
    "affiliate_link": "https://produto.mercadolivre.com.br/MLB-6225077892-jaqueta-masculina-puffer-bobojaco-nylon-frio-inverno-luxo-_JM?searchVariation=190205643326&matt_event_ts=1782765391275&matt_d2id=adaf62ed-6154-4641-9a5d-0b7faf4f2943&matt_tracing_id=b7ebdcb5-2f9f-498b-b745-9c479f70da09#polycard_client=recommendations_home_affiliate-profile&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=aa69395c-7321-4ac5-8f3d-ddc44649acf7&tracking_id=8457611f-3b03-44ef-856f-80c6372435df&c_id=/home/card-featured/element&c_uid=6495ae0a-6b1d-450d-a8fc-a76b11a7c630",
    "image": "/images/42-jaqueta-puffer.webp", "emoji": "🧥", "badge": "desconto", "rating": 4.3, "reviews": 210,
    "tags": "Jaqueta, Puffer, Inverno, Masculina, Nylon", "featured": 0, "clicks": 0, "sort_order": 17
  },
  {
    "id": 43, "name": "Travesseiro Cervical Nasa Coluna Relax Carvão Ativado",
    "description": "Travesseiro cervical NASA com tecnologia de coluna relax e carvão ativado. Proporciona suporte ergonômico e sono reparador.",
    "price": 181.99, "old_price": 259.00, "category": "Casa", "brand": "", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/travesseiro-cervical-nasa-coluna-relax-carvo-ativado-cor-branco-e-cinza/p/MLB29553039?matt_event_ts=1782765391742&matt_d2id=78cf8a5a-bb9e-44e0-a213-f1479890e1fe&matt_tracing_id=d2a2edbb-c77a-4f4c-9b1c-63bab05ce468#polycard_client=recommendations_home_affiliate-profile&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=52ee8d20-7ebb-4da5-8695-780107aedc05&tracking_id=ac1390a1-59ee-4d88-b57c-3422d9c9777f&wid=MLB4386377708&sid=recos&c_id=/home/card-featured/element&c_uid=89ecd6c5-8b3f-4207-9108-caed5853a7e2",
    "image": "/images/43-travesseiro-nasa.webp", "emoji": "🛏️", "badge": "desconto", "rating": 4.6, "reviews": 890,
    "tags": "Travesseiro, Cervical, NASA, Carvão, Sono", "featured": 0, "clicks": 0, "sort_order": 16
  },
  {
    "id": 44, "name": "Parafusadeira Furadeira Impacto 21V Bivolt com Acessórios e Maleta",
    "description": "Parafusadeira furadeira de impacto a bateria 21V 3/8 bivolt 1400 RPM. Acompanha acessórios e maleta de transporte.",
    "price": 128.90, "old_price": 259.90, "category": "Casa", "brand": "The Black Tools", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/parafusadeira-furadeira-de-impacto-a-bateria-21v-38-bivolt-1400-rpm-com-acessorios-e-maleta-tb-21pzw-the-black-tools/p/MLB60012839?pdp_filters=item_id%3AMLB4248865607&matt_event_ts=1782765391923&matt_d2id=1b513ff7-43c1-490e-8084-59ee168afa11&matt_tracing_id=7eae8553-e5ba-40b4-b7fc-72d170624c2c#polycard_client=recommendations_home_affiliate-profile&wid=MLB4248865607&sid=recos&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=44ab59d1-8751-46e1-b8c2-3fd763a753d1&tracking_id=35d1bd9b-1b31-45e6-8e57-c8f812c6d372&c_id=/home/card-featured/element&c_uid=522865a9-45b5-4872-9647-dc64274803e7",
    "image": "/images/44-parafusadeira-21v.webp", "emoji": "🔧", "badge": "desconto", "rating": 4.5, "reviews": 430,
    "tags": "Parafusadeira, Furadeira, Impacto, 21V, Ferramenta", "featured": 0, "clicks": 0, "sort_order": 15
  },
  {
    "id": 45, "name": "Console PlayStation 5 Pro 2TB SSD - Branco",
    "description": "PlayStation 5 Pro com 2TB de armazenamento SSD. Performance máxima com gráficos em 4K, ray tracing avançado e carregamento instantâneo.",
    "price": 6999.00, "old_price": 7499.00, "category": "Tecnologia", "brand": "Sony", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/console-playstation-5-pro-2tb-branco-sony-bivolt-branco/p/MLB41975964?matt_event_ts=1782765392253&matt_d2id=d8b69595-d514-4fab-becb-af3e0a7bc8e2&matt_tracing_id=60e3d47f-1e6d-47f6-85b9-19e00d67b15e#polycard_client=recommendations_home_affiliate-profile&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=715d42df-3385-441f-bb93-d9a5fdc0b08d&tracking_id=044bb530-b36c-4b2b-b4d9-fd895ae0c4bf&wid=MLB4652760405&sid=recos&c_id=/home/card-featured/element&c_uid=12407f6a-c842-4631-b5fd-abaefc67316f",
    "image": "/images/45-ps5-pro.webp", "emoji": "🎮", "badge": "novo", "rating": 4.9, "reviews": 560,
    "tags": "PlayStation, PS5, Pro, 2TB, Sony, Console", "featured": 1, "clicks": 0, "sort_order": 14
  },
  {
    "id": 46, "name": "Apple iPhone 16e 128GB - Branco (Distribuidor Autorizado)",
    "description": "iPhone 16e com 128GB de armazenamento na cor branca. Chip A18, câmera de 48MP e bateria de longa duração. Distribuidor autorizado.",
    "price": 3699.00, "old_price": 5799.00, "category": "Tecnologia", "brand": "Apple", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/iphone-16e-128-gb-branco-distribuidor-autorizado/p/MLB1046217031?matt_event_ts=1782765392677&matt_d2id=7031b424-ac18-4639-aa81-c7b0c852b6d2&matt_tracing_id=6ba4dac1-9b24-4a82-9625-d5a74c01b881#polycard_client=recommendations_home_affiliate-profile&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=d7c06383-c7bf-43eb-a86c-63ca15ac6451&tracking_id=058a9f9b-3fc9-4ac6-89f1-cb4f6cee1541&wid=MLB5299082738&sid=recos&c_id=/home/card-featured/element&c_uid=ee34ca81-ac93-4907-b3d0-3c12d44c21af",
    "image": "/images/46-iphone-16e.webp", "emoji": "📱", "badge": "desconto", "rating": 4.8, "reviews": 420,
    "tags": "Apple, iPhone, 16e, 128GB, Branco", "featured": 1, "clicks": 0, "sort_order": 13
  },
  {
    "id": 47, "name": "Prancha Lizze Chapinha Profissional 480 Extreme 127V",
    "description": "Chapinha profissional Lizze 480 Extreme com tecnologia de aquecimento rápido. Ideal para alisamento perfeito e duradouro.",
    "price": 422.28, "old_price": 459.00, "category": "Beleza", "brand": "Lizze", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/prancha-lizze-chapinha-profissional-480-extreme/p/MLB24027627?matt_event_ts=1782765393082&matt_d2id=61356258-5f27-40cb-8a8f-9a17301ffa04&matt_tracing_id=ad20e66e-57d3-4c47-ba8d-ae3402f1568d#polycard_client=recommendations_home_affiliate-profile&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=083b8517-bb38-4b64-b5f9-a0f8c0555a96&tracking_id=8729ae1d-afc9-4b16-b5e5-c1f108b0a304&wid=MLB6149410898&sid=recos&c_id=/home/card-featured/element&c_uid=ed7887e5-e0c3-4fd5-8b09-a1ec34b26c97",
    "image": "/images/47-chapinha-lizze.webp", "emoji": "💇", "badge": "desconto", "rating": 4.6, "reviews": 320,
    "tags": "Chapinha, Prancha, Lizze, Profissional, Alisamento", "featured": 0, "clicks": 0, "sort_order": 12
  },
  {
    "id": 48, "name": "Kit 2 Câmeras Segurança IP WiFi Interna Externa Infravermelho",
    "description": "Kit com 2 câmeras de segurança IP WiFi com visão noturna infravermelho. Ideal para monitoramento interno e externo com app ICSEE.",
    "price": 183.99, "old_price": 339.00, "category": "Eletrônicos", "brand": "PS Imports", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/kit-2-cmera-seguranca-ip-interna-externa-wifi-icsee-infravermelho-prova-dagua-hw/p/MLB46836439?matt_event_ts=1782765397696&matt_d2id=d9a85b63-0dee-4d8f-8be6-89db7887f64f&matt_tracing_id=9e61534c-38cb-4050-894f-3f110571e5b7#polycard_client=recommendations_home_affiliate-profile&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=8823722a-5642-4127-845f-80b2ceb309cc&tracking_id=308e63da-7526-46a3-93a0-97e7b2cca098&wid=MLB4345150639&sid=recos&c_id=/home/card-featured/element&c_uid=7cdd59f5-5018-467d-aec0-74f18dee4e16",
    "image": "/images/48-camera-seguranca.webp", "emoji": "📹", "badge": "desconto", "rating": 4.4, "reviews": 580,
    "tags": "Camera, Segurança, WiFi, Infravermelho, ICSEE", "featured": 0, "clicks": 0, "sort_order": 11
  },
  {
    "id": 49, "name": "Panela de Pressão Vancouver 4.5L Antiaderente Tramontina",
    "description": "Panela de pressão Vancouver Tramontina em alumínio com revestimento antiaderente interno e externo. Capacidade de 4.5 litros.",
    "price": 179.90, "old_price": 213.14, "category": "Casa", "brand": "Tramontina", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/panela-de-presso-vancouver-20582620-em-aluminio-com-revestimento-interno-e-externo-antiaderente-grafite-tramontina/p/MLB10892513?matt_event_ts=1782765397948&matt_d2id=f7988b0c-17a2-4890-8026-9d4e94995c41&matt_tracing_id=cb4fc1f5-a8ce-4740-b009-9a6fcabaade5#polycard_client=recommendations_home_affiliate-profile&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=034530d5-5f5a-4146-bc8f-a6f737af9e77&tracking_id=7742a9e0-1926-4099-988a-d0f72afc0d7d&wid=MLB5739411488&sid=recos&c_id=/home/card-featured/element&c_uid=9f2ed73c-eb7c-4f13-bf49-3867c7f80927",
    "image": "/images/49-panela-pressao-tramontina.webp", "emoji": "🍲", "badge": "desconto", "rating": 4.8, "reviews": 1200,
    "tags": "Panela, Pressão, Tramontina, Antiaderente, Cozinha", "featured": 0, "clicks": 0, "sort_order": 10
  },
  {
    "id": 50, "name": "Máquina Inversora Solda Mig 160A 3 em 1 Tig Lift Acessórios",
    "description": "Máquina inversora de solda MIG 160A 3 em 1 com função TIG Lift. Acompanha acessórios. Ideal para trabalhos profissionais e hobby.",
    "price": 515.11, "old_price": 999.90, "category": "Casa", "brand": "Ismafer", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/maquina-inversora-solda-mig-160a-3-em-1-tig-lift-acessorios/up/MLBU3147529744?pdp_filters=item_id%3AMLB5365784650&matt_event_ts=1782765398333&matt_d2id=1f730cf2-ba62-40b1-b902-4bc3ef44a030&matt_tracing_id=b75021ec-f60b-4797-8242-79d373dd08ce#polycard_client=recommendations_home_affiliate-profile&wid=MLB5365784650&sid=recos&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=335ed56d-eab6-4375-bce1-9feba151daec&tracking_id=f64f76b7-e9bb-4bda-a9ec-cbb04c518172&c_id=/home/card-featured/element&c_uid=e773e11f-38c9-4509-bd79-903d500015e7",
    "image": "/images/50-maquina-solda.webp", "emoji": "🔩", "badge": "desconto", "rating": 4.5, "reviews": 190,
    "tags": "Máquina, Solda, Inversora, MIG, 160A, Ferramenta", "featured": 0, "clicks": 0, "sort_order": 9
  },
  {
    "id": 51, "name": "Forno Elétrico Philco 65L Dupla Resistência PFE65 220V",
    "description": "Forno elétrico Philco com 65 litros de capacidade e dupla resistência. Ideal para assados, gratinados e receitas de família.",
    "price": 564.95, "old_price": 699.00, "category": "Eletrônicos", "brand": "Philco", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/forno-eletrico-philco-65l-dupla-resistncia-pfe65/p/MLB47001375?matt_event_ts=1782765398674&matt_d2id=10295cf0-e640-4a10-b51f-829a122f5314&matt_tracing_id=903b7463-d625-4d3e-9b1f-a2369b54bf69#polycard_client=recommendations_home_affiliate-profile&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=d0726346-5309-47f2-9ae8-f9a407721348&tracking_id=eab94802-c506-48c4-bf86-2b83bd11fbbe&wid=MLB4036215763&sid=recos&c_id=/home/card-featured/element&c_uid=8006e739-b10f-4a67-bf68-db29a8a391f8",
    "image": "/images/51-forno-philco-65l.webp", "emoji": "🔥", "badge": "desconto", "rating": 4.6, "reviews": 350,
    "tags": "Forno, Elétrico, Philco, 65L, Cozinha", "featured": 0, "clicks": 0, "sort_order": 8
  },
  {
    "id": 52, "name": "Box Display Pokemon TCG MEW 4 Caos Ascendente - Português",
    "description": "Box display Pokemon TCG MEW 4 - Caos Ascendente em português. Contém boosters para colecionadores e jogadores do card game.",
    "price": 377.99, "old_price": 419.99, "category": "Tecnologia", "brand": "Pokemon", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/box-display-pokemon-tcg-me-4-caos-ascendente/p/MLB69246167?matt_event_ts=1782765399210&matt_d2id=6e8da630-2361-4f33-8977-89879f16bfed&matt_tracing_id=e4aa6315-b4bc-4ea0-b3ee-a549df0fcf68#polycard_client=recommendations_home_affiliate-profile&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=7312fb43-e1e3-4ce3-8cf3-da86cfb89658&tracking_id=bec51c5e-a760-49f2-be25-9bb1f5b0fcb6&wid=MLB6809416808&sid=recos&c_id=/home/card-featured/element&c_uid=ceb2b577-feb5-490c-b931-d13d3418aba2",
    "image": "/images/52-pokemon-box.webp", "emoji": "🎴", "badge": "desconto", "rating": 4.7, "reviews": 160,
    "tags": "Pokemon, TCG, Card Game, Display, Colecionável", "featured": 0, "clicks": 0, "sort_order": 7
  },
  {
    "id": 53, "name": "Apple iPhone 16 128GB - Rosa (Distribuidor Autorizado)",
    "description": "iPhone 16 com 128GB de armazenamento na cor rosa. Chip A18, câmera de 48MP, Dynamic Island e USB-C. Distribuidor autorizado Apple.",
    "price": 4737.00, "old_price": 7799.00, "category": "Tecnologia", "brand": "Apple", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/apple-iphone-16-128-gb-rosa-distribuidor-autorizado/p/MLB1040287802?matt_event_ts=1782765399503&matt_d2id=f687a664-7481-4026-9ac1-43173746d9e2&matt_tracing_id=21f3ee7e-630f-4832-b887-6217b073b7b9#polycard_client=recommendations_home_affiliate-profile&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=435106e9-303c-44e6-8e9b-3e4dfe415cfe&tracking_id=0f77c1df-a7bf-4c5a-9854-7ff3305dda81&wid=MLB5120624320&sid=recos&c_id=/home/card-featured/element&c_uid=395f026d-2231-4e48-8ff4-ba827f002bd3",
    "image": "/images/53-iphone-16-rosa.webp", "emoji": "📱", "badge": "desconto", "rating": 4.9, "reviews": 560,
    "tags": "Apple, iPhone, 16, 128GB, Rosa", "featured": 1, "clicks": 0, "sort_order": 6
  },
  {
    "id": 54, "name": "Kit Body Splash Masculino Barbarius + Enigma + Midtown 200ml",
    "description": "Kit com 3 body splash masculinos: Barbarius, Enigma e Midtown, 200ml cada. Fragrâncias marcantes para o dia a dia.",
    "price": 87.20, "old_price": 140.00, "category": "Beleza", "brand": "Primacial", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/kit-body-splash-masculino-barbarius-enigma-midtown-200ml/p/MLB68104527?pdp_filters=item_id%3AMLB4645102377&matt_event_ts=1782765405763&matt_d2id=14b48e88-1ce7-4063-8f76-089c57f9bd9c&matt_tracing_id=597ebe93-8a9f-4a2d-9689-f74fa408a8c8#polycard_client=recommendations_home_affiliate-profile&wid=MLB4645102377&sid=recos&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=0b3a95cf-b41f-46eb-bc19-ab5a551354fb&tracking_id=9527c915-fa76-4eab-9d7c-d2fab56351ad&c_id=/home/card-featured/element&c_uid=ea3289e9-b84c-4471-974c-2df5ffdba348",
    "image": "/images/54-kit-body-splash.webp", "emoji": "🧴", "badge": "desconto", "rating": 4.5, "reviews": 180,
    "tags": "Body Splash, Masculino, Kit, Fragrância, Perfume", "featured": 0, "clicks": 0, "sort_order": 5
  },
  {
    "id": 55, "name": "Jogo de Talheres Faqueiro Búzios Aço Inox 24 Peças Tramontina",
    "description": "Jogo de talheres faqueiro Búzios com 24 peças em aço inox da Tramontina. Design elegante e resistente para o dia a dia.",
    "price": 55.06, "old_price": 95.99, "category": "Casa", "brand": "Tramontina", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/jogo-talheres-faqueiro-buzios-aco-inox-24-pecas-tramontina/p/MLB35092029?matt_event_ts=1782765406050&matt_d2id=a92d197d-b57c-42cc-8159-62a695538562&matt_tracing_id=da53fb65-3817-4df1-adb8-d889423ef1dc#polycard_client=recommendations_home_affiliate-profile&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=f6178ed0-cf70-4efa-bdf4-947ed318de0e&tracking_id=5a89c272-58ba-4e13-85c5-fde3c40a227d&wid=MLB5456793742&sid=recos&c_id=/home/card-featured/element&c_uid=e87816e8-0feb-468d-89f6-7023080cc55f",
    "image": "/images/55-talheres-tramontina.webp", "emoji": "🍴", "badge": "desconto", "rating": 4.7, "reviews": 640,
    "tags": "Talheres, Faqueiro, Tramontina, Aço Inox, 24 Peças", "featured": 0, "clicks": 0, "sort_order": 4
  },
  {
    "id": 56, "name": "Wella Professionals Óleo Capilar Oil Reflections 100ml",
    "description": "Óleo capilar Wella Professionals Oil Reflections 100ml. Proporciona brilho intenso, maciez e proteção térmica para os cabelos.",
    "price": 107.91, "old_price": 119.90, "category": "Beleza", "brand": "Wella", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/wella-professionals-oleo-capilar-oil-reflections-100ml/p/MLB23186810?pdp_filters=item_id%3AMLB4702839503&matt_event_ts=1782765406456&matt_d2id=db214b9b-62f9-49fc-8c92-7edaa3f3a233&matt_tracing_id=9d90ebaf-cf62-4e41-878e-5558a7e29360#polycard_client=recommendations_home_affiliate-profile&wid=MLB4702839503&sid=recos&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=881d9f45-a4f6-4efe-80e5-0376e10d51a2&tracking_id=4ce73fb9-f62f-4116-98e1-2791f51fc334&c_id=/home/card-featured/element&c_uid=aa2ec696-db6a-4845-aca7-996ad398ccde",
    "image": "/images/56-wella-oleo.webp", "emoji": "✨", "badge": "desconto", "rating": 4.8, "reviews": 270,
    "tags": "Wella, Óleo, Capilar, Brilho, Tratamento", "featured": 0, "clicks": 0, "sort_order": 3
  },
  {
    "id": 57, "name": "Colchão Emma Original Casal - Tecnologia Alemã",
    "description": "Colchão Emma Original tamanho casal com tecnologia alemã de conforto. Camadas de espuma viscoelástica para suporte e alívio de pressão.",
    "price": 2135.00, "old_price": 5369.00, "category": "Casa", "brand": "Emma", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/colcho-emma-original-casal-tecnologia-alem-cor-brancocinza/p/MLB18724648?matt_event_ts=1782765406862&matt_d2id=3e56abe8-6923-44ee-a34a-7dc44d9d0797&matt_tracing_id=124c26c0-6407-4fa7-82d0-efb0a30859c3#polycard_client=recommendations_home_affiliate-profile&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=f7a0f9d3-63c7-4736-880c-797beb2b3aa1&tracking_id=b62b0e35-08c7-47ef-a1da-e293495e5434&wid=MLB2171368181&sid=recos&c_id=/home/card-featured/element&c_uid=ad8d1fef-ec14-4fd1-95df-d59f3154bd29",
    "image": "/images/57-colchao-emma.webp", "emoji": "🛏️", "badge": "desconto", "rating": 4.7, "reviews": 1100,
    "tags": "Colchão, Emma, Casal, Viscoelástico, Conforto", "featured": 1, "clicks": 0, "sort_order": 2
  },
  {
    "id": 58, "name": "Máscara Reconstrução Profunda Kérastase Resistance Therapiste 200ml",
    "description": "Máscara de reconstrução profunda Kérastase Resistance Therapiste para cabelos danificados. Recupera força e elasticidade dos fios.",
    "price": 244.01, "old_price": 399.90, "category": "Beleza", "brand": "Kérastase", "platform": "mercadolivre",
    "affiliate_link": "https://www.mercadolivre.com.br/mascara-de-reconstruco-profunda-para-cabelos-danificados-forca-e-elasticidade-resistance-therapiste-kerastase-200ml/p/MLB19462412?matt_event_ts=1782765407481&matt_d2id=aab8f1ae-abaa-49bd-9f8c-e1ef790452a8&matt_tracing_id=628ef8e2-2f87-436c-a4e4-f65e7d05bbb5#polycard_client=recommendations_home_affiliate-profile&reco_backend=item_decorator&reco_client=home_affiliate-profile&matt_tool_id=86860625&reco_item_pos=0&source=affiliate-profile&reco_backend_type=function&reco_id=d69f22ec-9ff8-4b3d-bcd6-e004b83e46b3&tracking_id=a18e2db4-119a-4cf1-91ae-8e97d1c297de&wid=MLB4592569844&sid=recos&c_id=/home/card-featured/element&c_uid=c6142028-7204-4f89-90cf-96115c6b72f2",
    "image": "/images/58-kerastase-mascara.webp", "emoji": "💆", "badge": "desconto", "rating": 4.8, "reviews": 350,
    "tags": "Kerastase, Máscara, Reconstrução, Cabelo, Tratamento", "featured": 0, "clicks": 0, "sort_order": 1
  }
];

const merged = [...existing, ...newProducts];
fs.writeFileSync('./data/products.json', JSON.stringify(merged, null, 2), 'utf8');
console.log('Total: ' + merged.length + ' products (' + existing.length + ' existing + ' + newProducts.length + ' new)');
